// Look-ahead evaluator for the evaluation bar.
//
// This file does NOT use the game's click/move functions. Those are tied to
// the human player and change the real board. Everything here works on a
// copy of a position.
//
// ---------------------------------------------------------------------------
// Scoring rule (read this if you want to tune the bar)
// ---------------------------------------------------------------------------
// The bar is NOT a material count. It is a signed "threat" score:
//
//   score = (White's best mate points) - (Black's best mate points)
//         + a tiny material bonus
//
// Minimax (each side plays its best moves) already picks ONE best line per
// side, so we do not add up every mating idea. That would count the same
// attack more than once.
//
// Mate points, before shortening:
//   mate in 1  ->  1
//   mate in 2  ->  0.5
//   mate in 3  ->  0.25
//   each extra attacker move halves the points
//
// "Mate in N" counts the attacker's own moves until mate (White-White-White
// is mate in 3, even though Black also moved in between).
//
// Forced-reply shortening:
//   If the defender had only ONE legal move on a ply, that ply does not
//   make the mate "longer" for scoring. We subtract those forced replies
//   from N (minimum N is still 1).
//
//   Example: mate in 3 where Black had only one legal move each time
//   scores like mate in 1 (1 point).
//
//   If the defender had several moves, but every one still got mated, the
//   mate is real (they cannot escape). We still score it using the longest
//   defense they have. We only shorten when they had no choice of move.
//
// Material:
//   Captures along the searched line add a bonus that is always much
//   smaller than the shallowest mate this search could find. A queen
//   cannot outscore even a far-away mate.
//
// Depth:
//   How far we look is picked from piece count, number of legal moves,
//   and a node budget. Knobs are in EVAL_SETTINGS below.
//
// The page:
//   Search runs in short setTimeout slices so the board stays clickable.
//   That also works when you open index.html from disk (file://), where
//   Web Workers usually fail.

// =============================================================================
// Settings — change these when you want to tune the bar
// =============================================================================
var EVAL_SETTINGS = {
    // Default look-ahead in half-moves (ply). 3 finds mate in 1 and mate in 2.
    basePly: 3,

    // Never search shallower / deeper than this, after bonuses and penalties.
    minPly: 2,
    maxPly: 6,

    // Endgame: fewer pieces, smaller tree, so add extra ply.
    fewPieces: 12,
    fewPiecesExtraPly: 1,
    veryFewPieces: 6,
    veryFewPiecesExtraPly: 1,

    // Busy positions: lots of legal moves, so look a bit less far.
    manyMoves: 28,
    manyMovesLessPly: 1,

    // Quiet / checking positions: few legal moves, so look a bit further.
    fewMoves: 8,
    fewMovesExtraPly: 1,

    // Stop deepening after this many positions. Depth 3 from the start is
    // about 9,000 nodes; 15,000 is enough for that plus some extra.
    maxNodes: 15000,

    // Yield to the browser at least this often (milliseconds) so the page
    // does not freeze. One root move is searched per slice when possible.
    sliceMs: 8,

    // Wait this long between slices. 0 is "next chance the browser has".
    sliceGapMs: 0,

    // Material bonus cap as a fraction of the smallest possible mate score
    // at this search depth. 0.15 means "even a 39-point lead is only 15% of
    // the weakest mate we could still see".
    materialMateFraction: 0.15,

    // Simple alpha-beta cutoffs. Turn off if a search result looks wrong
    // and you want to check the plain minimax.
    useAlphaBeta: true
};

// Piece values for the small material bonus (same idea as the old bar).
const EVAL_PIECE_VALUE = [0, 1, 5, 3, 3, 9, 0];

const EVAL_KNIGHT_JUMPS = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
];
const EVAL_KING_STEPS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
];
const EVAL_ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const EVAL_BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

// =============================================================================
// Board helpers
// =============================================================================

function evalOnBoard(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
}

// Player's pawns always walk toward row 0 (up the screen). The other side
// walks toward row 7. That stays true when the human plays Black and the
// array is flipped.
function evalPawnDy(side, playerColor) {
    return side === playerColor ? -1 : 1;
}

function evalPawnStartRow(side, playerColor) {
    return side === playerColor ? 6 : 1;
}

function evalPromoRow(side, playerColor) {
    return side === playerColor ? 0 : 7;
}

function evalKingFile(playerColor) {
    return playerColor === 1 ? 4 : 3;
}

function evalKingRow(side, playerColor) {
    return side === playerColor ? 7 : 0;
}

function evalCopyBoard(board) {
    let copy = [];
    for (let r = 0; r < 8; r++) {
        copy[r] = [];
        for (let c = 0; c < 8; c++) {
            copy[r][c] = board[r][c];
        }
    }
    return copy;
}

function evalCopyPos(pos) {
    return {
        board: evalCopyBoard(pos.board),
        side: pos.side,
        playerColor: pos.playerColor,
        epX: pos.epX,
        epY: pos.epY,
        pKingCastle: pos.pKingCastle,
        pRCastle: pos.pRCastle,
        pLCastle: pos.pLCastle,
        bKingCastle: pos.bKingCastle,
        bRCastle: pos.bRCastle,
        bLCastle: pos.bLCastle,
        whiteKingR: pos.whiteKingR,
        whiteKingC: pos.whiteKingC,
        blackKingR: pos.blackKingR,
        blackKingC: pos.blackKingC
    };
}

function evalEmptyBoard() {
    let board = [];
    for (let r = 0; r < 8; r++) {
        board[r] = [];
        for (let c = 0; c < 8; c++) {
            board[r][c] = 0;
        }
    }
    return board;
}

function evalEmptyPos(playerColor, side) {
    return {
        board: evalEmptyBoard(),
        side: side,
        playerColor: playerColor,
        epX: -1,
        epY: -1,
        pKingCastle: false,
        pRCastle: false,
        pLCastle: false,
        bKingCastle: false,
        bRCastle: false,
        bLCastle: false,
        whiteKingR: -1,
        whiteKingC: -1,
        blackKingR: -1,
        blackKingC: -1
    };
}

// Starting position. White always moves first (side = 1), even if the
// human is Black and the array is flipped.
function evalStartPosition(playerColor) {
    let board;
    if (playerColor === 1) {
        board = [
            [-2, -3, -4, -5, -6, -4, -3, -2],
            [-1, -1, -1, -1, -1, -1, -1, -1],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [2, 3, 4, 5, 6, 4, 3, 2]
        ];
    } else {
        board = [
            [2, 3, 4, 6, 5, 4, 3, 2],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [-1, -1, -1, -1, -1, -1, -1, -1],
            [-2, -3, -4, -6, -5, -4, -3, -2]
        ];
    }
    let pos = {
        board: board,
        side: 1,
        playerColor: playerColor,
        epX: -1,
        epY: -1,
        pKingCastle: true,
        pRCastle: true,
        pLCastle: true,
        bKingCastle: true,
        bRCastle: true,
        bLCastle: true,
        whiteKingR: -1,
        whiteKingC: -1,
        blackKingR: -1,
        blackKingC: -1
    };
    evalFindKings(pos);
    return pos;
}

// Chess file 0=a .. 7=h, rank 1..8 → row/col on this game's board array.
function evalSquare(playerColor, file, rank) {
    if (playerColor === 1) {
        return { r: 8 - rank, c: file };
    }
    return { r: rank - 1, c: 7 - file };
}

function evalPut(pos, piece, file, rank) {
    let sq = evalSquare(pos.playerColor, file, rank);
    pos.board[sq.r][sq.c] = piece;
}

function evalFindKings(pos) {
    pos.whiteKingR = -1;
    pos.whiteKingC = -1;
    pos.blackKingR = -1;
    pos.blackKingC = -1;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (pos.board[r][c] === 6) {
                pos.whiteKingR = r;
                pos.whiteKingC = c;
            } else if (pos.board[r][c] === -6) {
                pos.blackKingR = r;
                pos.blackKingC = c;
            }
        }
    }
}

function evalKingOf(pos, side) {
    if (side === 1) {
        return { r: pos.whiteKingR, c: pos.whiteKingC };
    }
    return { r: pos.blackKingR, c: pos.blackKingC };
}

function evalMaterialWhite(board) {
    let score = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            let piece = board[r][c];
            if (piece > 0) {
                score += EVAL_PIECE_VALUE[piece];
            } else if (piece < 0) {
                score -= EVAL_PIECE_VALUE[-piece];
            }
        }
    }
    return score;
}

function evalCountPieces(board) {
    let n = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c] !== 0) n++;
        }
    }
    return n;
}

// =============================================================================
// Attacks and check
// =============================================================================

// Does `bySide` attack square (r, c)? Used for check and for castling
// through check. This is "could a piece capture here", not a full legal move.
function evalIsAttacked(pos, r, c, bySide) {
    let board = pos.board;
    let dy = evalPawnDy(bySide, pos.playerColor);

    // Pawns capture one step forward-diagonal.
    let pr = r - dy;
    if (evalOnBoard(pr, c - 1) && board[pr][c - 1] === 1 * bySide) return true;
    if (evalOnBoard(pr, c + 1) && board[pr][c + 1] === 1 * bySide) return true;

    for (let i = 0; i < EVAL_KNIGHT_JUMPS.length; i++) {
        let nr = r + EVAL_KNIGHT_JUMPS[i][0];
        let nc = c + EVAL_KNIGHT_JUMPS[i][1];
        if (evalOnBoard(nr, nc) && board[nr][nc] === 3 * bySide) return true;
    }

    for (let i = 0; i < EVAL_KING_STEPS.length; i++) {
        let nr = r + EVAL_KING_STEPS[i][0];
        let nc = c + EVAL_KING_STEPS[i][1];
        if (evalOnBoard(nr, nc) && board[nr][nc] === 6 * bySide) return true;
    }

    if (evalSliderHits(board, r, c, bySide, EVAL_ROOK_DIRS, 2, 5)) return true;
    if (evalSliderHits(board, r, c, bySide, EVAL_BISHOP_DIRS, 4, 5)) return true;
    return false;
}

function evalSliderHits(board, r, c, bySide, dirs, pieceA, pieceB) {
    for (let d = 0; d < dirs.length; d++) {
        let dr = dirs[d][0];
        let dc = dirs[d][1];
        let nr = r + dr;
        let nc = c + dc;
        while (evalOnBoard(nr, nc)) {
            let piece = board[nr][nc];
            if (piece !== 0) {
                if (piece === pieceA * bySide || piece === pieceB * bySide) {
                    return true;
                }
                break;
            }
            nr += dr;
            nc += dc;
        }
    }
    return false;
}

function evalInCheck(pos, side) {
    let king = evalKingOf(pos, side);
    if (king.r < 0) return false;
    return evalIsAttacked(pos, king.r, king.c, -side);
}

// =============================================================================
// Move generation (legal moves for whoever is pos.side)
// =============================================================================

function evalPushMove(list, fromY, fromX, toY, toX, extra) {
    let move = {
        fromY: fromY,
        fromX: fromX,
        toY: toY,
        toX: toX,
        promo: 0,
        isEP: false,
        castle: false
    };
    if (extra) {
        if (extra.promo) move.promo = extra.promo;
        if (extra.isEP) move.isEP = true;
        if (extra.castle) {
            move.castle = true;
            move.castleRookFromX = extra.castleRookFromX;
            move.castleRookToX = extra.castleRookToX;
        }
    }
    list.push(move);
}

function evalAddPromos(list, fromY, fromX, toY, toX) {
    evalPushMove(list, fromY, fromX, toY, toX, { promo: 5 });
    evalPushMove(list, fromY, fromX, toY, toX, { promo: 2 });
    evalPushMove(list, fromY, fromX, toY, toX, { promo: 4 });
    evalPushMove(list, fromY, fromX, toY, toX, { promo: 3 });
}

function evalAddPawnMoves(pos, r, c, side, list) {
    let board = pos.board;
    let dy = evalPawnDy(side, pos.playerColor);
    let startRow = evalPawnStartRow(side, pos.playerColor);
    let promo = evalPromoRow(side, pos.playerColor);
    let y1 = r + dy;

    if (evalOnBoard(y1, c) && board[y1][c] === 0) {
        if (y1 === promo) {
            evalAddPromos(list, r, c, y1, c);
        } else {
            evalPushMove(list, r, c, y1, c);
            let y2 = r + dy * 2;
            if (r === startRow && evalOnBoard(y2, c) && board[y2][c] === 0) {
                evalPushMove(list, r, c, y2, c);
            }
        }
    }

    for (let dx = -1; dx <= 1; dx += 2) {
        let tx = c + dx;
        let ty = y1;
        if (!evalOnBoard(ty, tx)) continue;
        if (board[ty][tx] * side < 0) {
            if (ty === promo) {
                evalAddPromos(list, r, c, ty, tx);
            } else {
                evalPushMove(list, r, c, ty, tx);
            }
        } else if (ty === pos.epY && tx === pos.epX) {
            evalPushMove(list, r, c, ty, tx, { isEP: true });
        }
    }
}

function evalAddSliderMoves(pos, r, c, side, dirs, list) {
    let board = pos.board;
    for (let d = 0; d < dirs.length; d++) {
        let dr = dirs[d][0];
        let dc = dirs[d][1];
        let nr = r + dr;
        let nc = c + dc;
        while (evalOnBoard(nr, nc)) {
            let piece = board[nr][nc];
            if (piece === 0) {
                evalPushMove(list, r, c, nr, nc);
            } else {
                if (piece * side < 0) {
                    evalPushMove(list, r, c, nr, nc);
                }
                break;
            }
            nr += dr;
            nc += dc;
        }
    }
}

function evalAddKnightMoves(pos, r, c, side, list) {
    for (let i = 0; i < EVAL_KNIGHT_JUMPS.length; i++) {
        let nr = r + EVAL_KNIGHT_JUMPS[i][0];
        let nc = c + EVAL_KNIGHT_JUMPS[i][1];
        if (!evalOnBoard(nr, nc)) continue;
        if (pos.board[nr][nc] * side <= 0) {
            evalPushMove(list, r, c, nr, nc);
        }
    }
}

function evalAddKingMoves(pos, r, c, side, list) {
    for (let i = 0; i < EVAL_KING_STEPS.length; i++) {
        let nr = r + EVAL_KING_STEPS[i][0];
        let nc = c + EVAL_KING_STEPS[i][1];
        if (!evalOnBoard(nr, nc)) continue;
        if (pos.board[nr][nc] * side <= 0) {
            evalPushMove(list, r, c, nr, nc);
        }
    }
}

function evalAddCastling(pos, side, list) {
    let playerColor = pos.playerColor;
    let row = evalKingRow(side, playerColor);
    let kingFile = evalKingFile(playerColor);
    let kingRight = side === playerColor ? pos.pKingCastle : pos.bKingCastle;
    let rightR = side === playerColor ? pos.pRCastle : pos.bRCastle;
    let rightL = side === playerColor ? pos.pLCastle : pos.bLCastle;

    if (!kingRight) return;
    if (pos.board[row][kingFile] !== 6 * side) return;
    if (evalIsAttacked(pos, row, kingFile, -side)) return;

    // Toward file 7 (right side of the array).
    if (rightR && pos.board[row][7] === 2 * side) {
        let empty = pos.board[row][kingFile + 1] === 0 && pos.board[row][kingFile + 2] === 0;
        if (kingFile === 3) {
            empty = empty && pos.board[row][6] === 0;
        }
        if (empty
            && !evalIsAttacked(pos, row, kingFile + 1, -side)
            && !evalIsAttacked(pos, row, kingFile + 2, -side)) {
            evalPushMove(list, row, kingFile, row, kingFile + 2, {
                castle: true,
                castleRookFromX: 7,
                castleRookToX: kingFile + 1
            });
        }
    }

    // Toward file 0 (left side of the array).
    if (rightL && pos.board[row][0] === 2 * side) {
        let empty = pos.board[row][kingFile - 1] === 0 && pos.board[row][kingFile - 2] === 0;
        if (kingFile === 4) {
            empty = empty && pos.board[row][1] === 0;
        }
        if (empty
            && !evalIsAttacked(pos, row, kingFile - 1, -side)
            && !evalIsAttacked(pos, row, kingFile - 2, -side)) {
            evalPushMove(list, row, kingFile, row, kingFile - 2, {
                castle: true,
                castleRookFromX: 0,
                castleRookToX: kingFile - 1
            });
        }
    }
}

function evalPseudoMoves(pos) {
    let list = [];
    let side = pos.side;
    let board = pos.board;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            let piece = board[r][c];
            if (piece * side <= 0) continue;
            let kind = piece * side;
            if (kind === 1) evalAddPawnMoves(pos, r, c, side, list);
            else if (kind === 2) evalAddSliderMoves(pos, r, c, side, EVAL_ROOK_DIRS, list);
            else if (kind === 3) evalAddKnightMoves(pos, r, c, side, list);
            else if (kind === 4) evalAddSliderMoves(pos, r, c, side, EVAL_BISHOP_DIRS, list);
            else if (kind === 5) {
                evalAddSliderMoves(pos, r, c, side, EVAL_ROOK_DIRS, list);
                evalAddSliderMoves(pos, r, c, side, EVAL_BISHOP_DIRS, list);
            } else if (kind === 6) evalAddKingMoves(pos, r, c, side, list);
        }
    }
    evalAddCastling(pos, side, list);
    return list;
}

// Legal = pseudo-legal, except the moving side's king may not be in check
// after the move. We make the move, look, then undo.
function evalLegalMoves(pos) {
    let pseudo = evalPseudoMoves(pos);
    let legal = [];
    let side = pos.side;
    for (let i = 0; i < pseudo.length; i++) {
        let move = pseudo[i];
        evalMakeMove(pos, move);
        if (!evalInCheck(pos, side)) {
            legal.push(move);
        }
        evalUnmakeMove(pos, move);
    }
    return legal;
}

function evalSortMoves(moves, pos) {
    // Captures and promotions first. Helps the search find useful lines sooner.
    for (let i = 0; i < moves.length; i++) {
        let m = moves[i];
        m.order = 0;
        if (m.promo) m.order += 20;
        if (m.isEP) m.order += 10;
        else if (pos && pos.board[m.toY][m.toX] !== 0) m.order += 8;
    }
    moves.sort(function (a, b) {
        return b.order - a.order;
    });
}

// =============================================================================
// Make / unmake (always paired so the position can be reused)
// =============================================================================

function evalMakeMove(pos, m) {
    m.prevEpX = pos.epX;
    m.prevEpY = pos.epY;
    m.prevPKing = pos.pKingCastle;
    m.prevPR = pos.pRCastle;
    m.prevPL = pos.pLCastle;
    m.prevBKing = pos.bKingCastle;
    m.prevBR = pos.bRCastle;
    m.prevBL = pos.bLCastle;
    m.prevWhiteKR = pos.whiteKingR;
    m.prevWhiteKC = pos.whiteKingC;
    m.prevBlackKR = pos.blackKingR;
    m.prevBlackKC = pos.blackKingC;

    let piece = pos.board[m.fromY][m.fromX];
    m.piece = piece;

    if (m.isEP) {
        m.captured = pos.board[m.fromY][m.toX];
        pos.board[m.fromY][m.toX] = 0;
        pos.board[m.toY][m.toX] = piece;
    } else {
        m.captured = pos.board[m.toY][m.toX];
        if (m.promo) {
            pos.board[m.toY][m.toX] = m.promo * (piece > 0 ? 1 : -1);
        } else {
            pos.board[m.toY][m.toX] = piece;
        }
    }
    pos.board[m.fromY][m.fromX] = 0;

    if (m.castle) {
        let row = m.fromY;
        let rook = pos.board[row][m.castleRookFromX];
        pos.board[row][m.castleRookFromX] = 0;
        pos.board[row][m.castleRookToX] = rook;
    }

    pos.epX = -1;
    pos.epY = -1;
    if (Math.abs(piece) === 1 && Math.abs(m.toY - m.fromY) === 2) {
        pos.epX = m.fromX;
        pos.epY = (m.fromY + m.toY) / 2;
    }

    if (piece === 6) {
        pos.whiteKingR = m.toY;
        pos.whiteKingC = m.toX;
        if (pos.playerColor === 1) pos.pKingCastle = false;
        else pos.bKingCastle = false;
    } else if (piece === -6) {
        pos.blackKingR = m.toY;
        pos.blackKingC = m.toX;
        if (pos.playerColor === -1) pos.pKingCastle = false;
        else pos.bKingCastle = false;
    }

    if (m.fromY === 7 && m.fromX === 0) pos.pLCastle = false;
    if (m.fromY === 7 && m.fromX === 7) pos.pRCastle = false;
    if (m.fromY === 0 && m.fromX === 0) pos.bLCastle = false;
    if (m.fromY === 0 && m.fromX === 7) pos.bRCastle = false;

    let capY = m.isEP ? m.fromY : m.toY;
    let capX = m.toX;
    if (m.captured === 2 || m.captured === -2) {
        if (capY === 7 && capX === 0) pos.pLCastle = false;
        if (capY === 7 && capX === 7) pos.pRCastle = false;
        if (capY === 0 && capX === 0) pos.bLCastle = false;
        if (capY === 0 && capX === 7) pos.bRCastle = false;
    }

    pos.side = -pos.side;
}

function evalUnmakeMove(pos, m) {
    pos.side = -pos.side;

    pos.epX = m.prevEpX;
    pos.epY = m.prevEpY;
    pos.pKingCastle = m.prevPKing;
    pos.pRCastle = m.prevPR;
    pos.pLCastle = m.prevPL;
    pos.bKingCastle = m.prevBKing;
    pos.bRCastle = m.prevBR;
    pos.bLCastle = m.prevBL;
    pos.whiteKingR = m.prevWhiteKR;
    pos.whiteKingC = m.prevWhiteKC;
    pos.blackKingR = m.prevBlackKR;
    pos.blackKingC = m.prevBlackKC;

    pos.board[m.fromY][m.fromX] = m.piece;

    if (m.castle) {
        let row = m.fromY;
        let rook = pos.board[row][m.castleRookToX];
        pos.board[row][m.castleRookToX] = 0;
        pos.board[row][m.castleRookFromX] = rook;
        pos.board[m.toY][m.toX] = 0;
    } else if (m.isEP) {
        pos.board[m.toY][m.toX] = 0;
        pos.board[m.fromY][m.toX] = m.captured;
    } else {
        pos.board[m.toY][m.toX] = m.captured;
    }
}

// =============================================================================
// Perft (counts legal move trees — used by tests)
// =============================================================================

function evalPerft(pos, depth) {
    if (depth === 0) return 1;
    let moves = evalLegalMoves(pos);
    if (depth === 1) return moves.length;
    let n = 0;
    for (let i = 0; i < moves.length; i++) {
        evalMakeMove(pos, moves[i]);
        n += evalPerft(pos, depth - 1);
        evalUnmakeMove(pos, moves[i]);
    }
    return n;
}

// =============================================================================
// Search
// =============================================================================

function evalMatePoints(attackerMoves, forcedReplies) {
    let n = attackerMoves - forcedReplies;
    if (n < 1) n = 1;
    return 1 / Math.pow(2, n - 1);
}

function evalMaterialScale(maxPly) {
    let maxAttacker = Math.ceil(maxPly / 2);
    if (maxAttacker < 1) maxAttacker = 1;
    let smallestMate = 1 / Math.pow(2, maxAttacker - 1);
    return (smallestMate * EVAL_SETTINGS.materialMateFraction) / 39;
}

function evalPackScore(isMate, matingSide, attackerMoves, forcedReplies, board, materialScale) {
    let mat = evalMaterialWhite(board) * materialScale;
    if (!isMate) {
        return { score: mat, isMate: false, matingSide: 0, attackerMoves: 0, forcedReplies: 0 };
    }
    let pts = evalMatePoints(attackerMoves, forcedReplies);
    return {
        score: matingSide * pts + mat,
        isMate: true,
        matingSide: matingSide,
        attackerMoves: attackerMoves,
        forcedReplies: forcedReplies
    };
}

// Pick child `a` over `b` for the side to move.
// Score comes first. If two mates score the same (mate in 1 vs a fully
// forced mate in 2 both equal 1), keep the faster actual mate.
function evalChildBetter(a, b, side) {
    let wantMax = side === 1;
    if (a.score > b.score + 1e-10) return wantMax;
    if (a.score < b.score - 1e-10) return !wantMax;
    if (a.isMate && b.isMate && a.matingSide === b.matingSide) {
        if (a.attackerMoves === b.attackerMoves) return false;
        let faster = a.attackerMoves < b.attackerMoves;
        if (a.matingSide === side) return faster;
        return !faster;
    }
    return false;
}

function evalSearchNode(pos, depthLeft, ply, alpha, beta, ctx) {
    ctx.nodes++;
    if (ctx.nodes > ctx.maxNodes) {
        ctx.outOfNodes = true;
        return evalPackScore(false, 0, 0, 0, pos.board, ctx.materialScale);
    }

    let moves = evalLegalMoves(pos);

    if (moves.length === 0) {
        if (evalInCheck(pos, pos.side)) {
            let attackerMoves = Math.ceil(ply / 2);
            if (attackerMoves < 1) attackerMoves = 1;
            return evalPackScore(true, -pos.side, attackerMoves, 0, pos.board, ctx.materialScale);
        }
        // Stalemate is a draw, not a material win.
        return { score: 0, isMate: false, matingSide: 0, attackerMoves: 0, forcedReplies: 0 };
    }

    if (depthLeft <= 0) {
        return evalPackScore(false, 0, 0, 0, pos.board, ctx.materialScale);
    }

    evalSortMoves(moves, pos);

    let isWhite = pos.side === 1;
    let best = null;

    for (let i = 0; i < moves.length; i++) {
        evalMakeMove(pos, moves[i]);
        let child = evalSearchNode(pos, depthLeft - 1, ply + 1, alpha, beta, ctx);
        evalUnmakeMove(pos, moves[i]);

        if (ctx.outOfNodes) {
            return child;
        }

        if (best === null || evalChildBetter(child, best, pos.side)) {
            best = child;
        }

        if (EVAL_SETTINGS.useAlphaBeta) {
            if (isWhite) {
                if (child.score > alpha) alpha = child.score;
            } else {
                if (child.score < beta) beta = child.score;
            }
            if (alpha >= beta) break;
        }
    }

    // Defender had only one legal move, and still got mated: shorten N.
    if (best && best.isMate && best.matingSide !== pos.side && moves.length === 1) {
        best = evalPackScore(
            true,
            best.matingSide,
            best.attackerMoves,
            best.forcedReplies + 1,
            pos.board,
            ctx.materialScale
        );
    }

    return best;
}

function evalChoosePly(pos) {
    let pieces = evalCountPieces(pos.board);
    let legal = evalLegalMoves(pos).length;
    let ply = EVAL_SETTINGS.basePly;

    if (pieces <= EVAL_SETTINGS.fewPieces) {
        ply += EVAL_SETTINGS.fewPiecesExtraPly;
    }
    if (pieces <= EVAL_SETTINGS.veryFewPieces) {
        ply += EVAL_SETTINGS.veryFewPiecesExtraPly;
    }
    if (legal >= EVAL_SETTINGS.manyMoves) {
        ply -= EVAL_SETTINGS.manyMovesLessPly;
    }
    if (legal <= EVAL_SETTINGS.fewMoves) {
        ply += EVAL_SETTINGS.fewMovesExtraPly;
    }

    if (ply < EVAL_SETTINGS.minPly) ply = EVAL_SETTINGS.minPly;
    if (ply > EVAL_SETTINGS.maxPly) ply = EVAL_SETTINGS.maxPly;
    return ply;
}

function evalNewCtx(maxPly, maxNodes) {
    return {
        nodes: 0,
        maxNodes: maxNodes,
        outOfNodes: false,
        materialScale: evalMaterialScale(maxPly)
    };
}

// Blocking search. Tests use this. The browser uses the sliced version.
function evalSearchSync(pos, maxPly, maxNodes) {
    pos = evalCopyPos(pos);
    evalFindKings(pos);
    if (maxPly === undefined) maxPly = evalChoosePly(pos);
    if (maxNodes === undefined) maxNodes = EVAL_SETTINGS.maxNodes;

    let ctx = evalNewCtx(maxPly, maxNodes);
    let best = null;

    for (let depth = 1; depth <= maxPly; depth++) {
        ctx.outOfNodes = false;
        let result = evalSearchNode(pos, depth, 0, -100, 100, ctx);
        if (ctx.outOfNodes) break;
        best = result;
        best.plyReached = depth;
        best.nodes = ctx.nodes;
        if (ctx.nodes >= maxNodes) break;
    }

    if (best === null) {
        best = evalPackScore(false, 0, 0, 0, pos.board, ctx.materialScale);
        best.plyReached = 0;
        best.nodes = ctx.nodes;
    }
    return best;
}

// =============================================================================
// Time-sliced search for the evaluation bar (does not freeze the page)
// =============================================================================

let evalBarGen = 0;
let evalBarTimer = null;

function evalCancelBarSearch() {
    evalBarGen++;
    if (evalBarTimer !== null) {
        clearTimeout(evalBarTimer);
        evalBarTimer = null;
    }
}

function evalStartBarSearch(pos, onThink, onDone) {
    evalCancelBarSearch();
    let myGen = evalBarGen;
    pos = evalCopyPos(pos);
    evalFindKings(pos);

    if (onThink) onThink();

    let maxPly = evalChoosePly(pos);
    let ctx = evalNewCtx(maxPly, EVAL_SETTINGS.maxNodes);

    // Depth 1 is a handful of nodes. Do it now so we always have something.
    let best = evalSearchNode(pos, 1, 0, -100, 100, ctx);
    best.plyReached = 1;
    best.nodes = ctx.nodes;

    let depth = 2;
    let rootMoves = [];
    let rootIndex = 0;
    let rootBest = null;
    let rootAlpha = -100;
    let rootBeta = 100;

    function finish() {
        if (myGen !== evalBarGen) return;
        evalBarTimer = null;
        best.nodes = ctx.nodes;
        onDone(best);
    }

    function beginDepth() {
        if (myGen !== evalBarGen) return;
        if (depth > maxPly || ctx.nodes >= EVAL_SETTINGS.maxNodes) {
            finish();
            return;
        }
        ctx.outOfNodes = false;
        rootMoves = evalLegalMoves(pos);
        evalSortMoves(rootMoves, pos);
        rootIndex = 0;
        rootBest = null;
        rootAlpha = -100;
        rootBeta = 100;

        if (rootMoves.length === 0) {
            best = evalSearchNode(pos, 1, 0, -100, 100, ctx);
            best.plyReached = depth;
            best.nodes = ctx.nodes;
            finish();
            return;
        }
        slice();
    }

    function slice() {
        if (myGen !== evalBarGen) return;
        let t0 = Date.now();

        while (rootIndex < rootMoves.length && Date.now() - t0 < EVAL_SETTINGS.sliceMs) {
            let move = rootMoves[rootIndex];
            evalMakeMove(pos, move);
            let child = evalSearchNode(pos, depth - 1, 1, rootAlpha, rootBeta, ctx);
            evalUnmakeMove(pos, move);

            if (ctx.outOfNodes) {
                // Keep the last fully finished depth instead of a half tree.
                finish();
                return;
            }

            if (rootBest === null || evalChildBetter(child, rootBest, pos.side)) {
                rootBest = child;
            }

            if (EVAL_SETTINGS.useAlphaBeta) {
                if (pos.side === 1 && child.score > rootAlpha) rootAlpha = child.score;
                if (pos.side === -1 && child.score < rootBeta) rootBeta = child.score;
            }

            rootIndex++;
        }

        if (rootIndex < rootMoves.length) {
            evalBarTimer = setTimeout(slice, EVAL_SETTINGS.sliceGapMs);
            return;
        }

        if (rootBest && rootBest.isMate && rootBest.matingSide !== pos.side && rootMoves.length === 1) {
            rootBest = evalPackScore(
                true,
                rootBest.matingSide,
                rootBest.attackerMoves,
                rootBest.forcedReplies + 1,
                pos.board,
                ctx.materialScale
            );
        }

        if (rootBest) {
            best = rootBest;
            best.plyReached = depth;
            best.nodes = ctx.nodes;
        }

        depth++;
        evalBarTimer = setTimeout(beginDepth, EVAL_SETTINGS.sliceGapMs);
    }

    evalBarTimer = setTimeout(beginDepth, 0);
}
