function evaluateBoard(b) {
    let values = { 1: 1, 2: 5, 3: 3, 4: 3, 5: 9, 6: 0 };
    let score = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            let piece = b[r][c];
            if (piece > 0) {
                score += values[piece];
            } else if (piece < 0) {
                score -= values[-piece];
            }
        }
    }
    return score;
}

let EVAL_SETTINGS = {
    basePly: 3,
    minPly: 2,
    maxPly: 6,
    fewPieces: 12,
    veryFewPieces: 6,
    manyMoves: 28,
    fewMoves: 8,
    maxNodes: 100000000,
    sliceMs: 8,
    materialMateFraction: 0.15,
    timeMs: 400,
    kingZoneDistance: 2,
    fullWidthPlies: 1,
    quiescenceLimit: 6
};

let evalPieceValues = [0, 1, 5, 3, 3, 9, 0];
let evalKnightJumps = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
];
let evalRookDirections = [[-1, 0], [1, 0], [0, -1], [0, 1]];
let evalBishopDirections = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
let evalKingSteps = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1], [0, 1],
    [1, -1], [1, 0], [1, 1]
];
let evalTable = {};
let evalTableSize = 0;

function evalIsOnBoard(row, column) {
    if (row < 0 || row > 7) {
        return false;
    }
    if (column < 0 || column > 7) {
        return false;
    }
    return true;
}

function evalCopyBoard(boardToCopy) {
    let copy = [];
    for (let row = 0; row < 8; row++) {
        copy.push(boardToCopy[row].slice());
    }
    return copy;
}

function evalFindKings(position) {
    position.whiteKingR = -1;
    position.whiteKingC = -1;
    position.blackKingR = -1;
    position.blackKingC = -1;
    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            let piece = position.board[row][column];
            if (piece === 6) {
                position.whiteKingR = row;
                position.whiteKingC = column;
            } else if (piece === -6) {
                position.blackKingR = row;
                position.blackKingC = column;
            }
        }
    }
}

function evalIsAttacked(position, row, column, attackingSide) {
    let squares = position.board;
    let pawnRow = row + 1;
    if (attackingSide !== position.playerColor) {
        pawnRow = row - 1;
    }
    for (let pawnColumn = column - 1; pawnColumn <= column + 1; pawnColumn += 2) {
        if (evalIsOnBoard(pawnRow, pawnColumn)) {
            if (squares[pawnRow][pawnColumn] === attackingSide) {
                return true;
            }
        }
    }

    for (let i = 0; i < evalKnightJumps.length; i++) {
        let knightRow = row + evalKnightJumps[i][0];
        let knightColumn = column + evalKnightJumps[i][1];
        if (evalIsOnBoard(knightRow, knightColumn)) {
            if (squares[knightRow][knightColumn] === 3 * attackingSide) {
                return true;
            }
        }
    }

    for (let i = 0; i < evalKingSteps.length; i++) {
        let rowStep = evalKingSteps[i][0];
        let columnStep = evalKingSteps[i][1];
        let slidingPiece = 4;
        if (rowStep === 0 || columnStep === 0) {
            slidingPiece = 2;
        }

        let checkRow = row + rowStep;
        let checkColumn = column + columnStep;
        let distance = 1;
        while (evalIsOnBoard(checkRow, checkColumn)) {
            let piece = squares[checkRow][checkColumn];
            if (piece !== 0) {
                if (distance === 1 && piece === 6 * attackingSide) {
                    return true;
                }
                if (piece === slidingPiece * attackingSide || piece === 5 * attackingSide) {
                    return true;
                }
                break;
            }
            checkRow += rowStep;
            checkColumn += columnStep;
            distance++;
        }
    }
    return false;
}

function evalInCheck(position, side) {
    let kingRow = position.blackKingR;
    let kingColumn = position.blackKingC;
    if (side === 1) {
        kingRow = position.whiteKingR;
        kingColumn = position.whiteKingC;
    }
    if (kingRow < 0) {
        return false;
    }
    return evalIsAttacked(position, kingRow, kingColumn, -side);
}

function evalAddMove(moves, fromRow, fromColumn, toRow, toColumn) {
    let move = {
        fromY: fromRow,
        fromX: fromColumn,
        toY: toRow,
        toX: toColumn
    };
    moves.push(move);
}

function evalAddPawnMove(position, moves, fromRow, fromColumn, toRow, toColumn) {
    if (toRow === 0 || toRow === 7) {
        let promotionChoices = [5, 2, 4, 3];
        for (let i = 0; i < promotionChoices.length; i++) {
            evalAddMove(moves, fromRow, fromColumn, toRow, toColumn);
            let move = moves[moves.length - 1];
            move.promo = promotionChoices[i];
        }
    } else {
        evalAddMove(moves, fromRow, fromColumn, toRow, toColumn);
        let move = moves[moves.length - 1];
        let movedDiagonally = fromColumn !== toColumn;
        let targetIsEmpty = position.board[toRow][toColumn] === 0;
        if (movedDiagonally && targetIsEmpty) {
            move.isEP = true;
        }
    }
}

function evalAddPawnMoves(position, row, column, moves) {
    let squares = position.board;
    let side = position.side;
    let forward = 1;
    let startRow = 1;
    if (side === position.playerColor) {
        forward = -1;
        startRow = 6;
    }
    let nextRow = row + forward;
    if (!evalIsOnBoard(nextRow, column)) {
        return;
    }

    if (squares[nextRow][column] === 0) {
        evalAddPawnMove(position, moves, row, column, nextRow, column);
        let doubleRow = row + forward * 2;
        if (row === startRow && squares[doubleRow][column] === 0) {
            evalAddMove(moves, row, column, doubleRow, column);
        }
    }

    for (let captureColumn = column - 1; captureColumn <= column + 1; captureColumn += 2) {
        if (!evalIsOnBoard(nextRow, captureColumn)) {
            continue;
        }
        let target = squares[nextRow][captureColumn];
        let isEnemy = target * side < 0;
        let isEnPassantSquare = nextRow === position.epY && captureColumn === position.epX;
        if (isEnemy || isEnPassantSquare) {
            evalAddPawnMove(position, moves, row, column, nextRow, captureColumn);
        }
    }
}

function evalAddCastling(position, moves) {
    let side = position.side;
    let isPlayer = side === position.playerColor;
    let row = 0;
    let kingCanCastle = position.bKingCastle;
    let rightRookCanCastle = position.bRCastle;
    let leftRookCanCastle = position.bLCastle;
    if (isPlayer) {
        row = 7;
        kingCanCastle = position.pKingCastle;
        rightRookCanCastle = position.pRCastle;
        leftRookCanCastle = position.pLCastle;
    }

    let kingColumn = 3;
    if (position.playerColor === 1) {
        kingColumn = 4;
    }
    if (!kingCanCastle) {
        return;
    }
    if (position.board[row][kingColumn] !== 6 * side) {
        return;
    }
    if (evalIsAttacked(position, row, kingColumn, -side)) {
        return;
    }

    for (let direction = 1; direction >= -1; direction -= 2) {
        let rookColumn = 7;
        let rookCanCastle = rightRookCanCastle;
        if (direction === -1) {
            rookColumn = 0;
            rookCanCastle = leftRookCanCastle;
        }
        if (!rookCanCastle) {
            continue;
        }
        if (position.board[row][rookColumn] !== 2 * side) {
            continue;
        }

        let pathIsClear = true;
        for (let column = kingColumn + direction; column !== rookColumn; column += direction) {
            if (position.board[row][column] !== 0) {
                pathIsClear = false;
            }
        }
        let middleColumn = kingColumn + direction;
        let endColumn = kingColumn + direction * 2;
        if (evalIsAttacked(position, row, middleColumn, -side)) {
            pathIsClear = false;
        }
        if (evalIsAttacked(position, row, endColumn, -side)) {
            pathIsClear = false;
        }
        if (pathIsClear) {
            evalAddMove(moves, row, kingColumn, row, endColumn);
            moves[moves.length - 1].castle = true;
        }
    }
}

function evalPinnedSquares(position, side) {
    let pinned = [];
    for (let i = 0; i < 64; i++) {
        pinned.push(false);
    }
    let kingRow = position.blackKingR;
    let kingColumn = position.blackKingC;
    if (side === 1) {
        kingRow = position.whiteKingR;
        kingColumn = position.whiteKingC;
    }
    if (kingRow < 0) {
        return pinned;
    }

    for (let d = 0; d < evalKingSteps.length; d++) {
        let rowStep = evalKingSteps[d][0];
        let columnStep = evalKingSteps[d][1];
        let slidingPiece = 4;
        if (rowStep === 0 || columnStep === 0) {
            slidingPiece = 2;
        }
        let row = kingRow + rowStep;
        let column = kingColumn + columnStep;
        let seenRow = -1;
        let seenColumn = -1;
        while (evalIsOnBoard(row, column)) {
            let piece = position.board[row][column];
            if (piece !== 0) {
                if (seenRow === -1) {
                    if (piece * side <= 0) {
                        break;
                    }
                    seenRow = row;
                    seenColumn = column;
                } else {
                    if (piece === -slidingPiece * side || piece === -5 * side) {
                        pinned[seenRow * 8 + seenColumn] = true;
                    }
                    break;
                }
            }
            row += rowStep;
            column += columnStep;
        }
    }
    return pinned;
}

function evalLegalMoves(position) {
    let possible = [];
    let side = position.side;
    let squares = position.board;

    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            let pieceType = squares[row][column] * side;
            if (pieceType <= 0) {
                continue;
            }
            if (pieceType === 1) {
                evalAddPawnMoves(position, row, column, possible);
                continue;
            }

            let directions = evalKingSteps;
            if (pieceType === 2) {
                directions = evalRookDirections;
            } else if (pieceType === 3) {
                directions = evalKnightJumps;
            } else if (pieceType === 4) {
                directions = evalBishopDirections;
            }

            for (let d = 0; d < directions.length; d++) {
                let rowStep = directions[d][0];
                let columnStep = directions[d][1];
                let nextRow = row + rowStep;
                let nextColumn = column + columnStep;

                while (evalIsOnBoard(nextRow, nextColumn)) {
                    let target = squares[nextRow][nextColumn];
                    let isOwnPiece = target * side > 0;
                    if (isOwnPiece) {
                        break;
                    }
                    evalAddMove(possible, row, column, nextRow, nextColumn);

                    if (target !== 0) {
                        break;
                    }
                    if (pieceType === 3 || pieceType === 6) {
                        break;
                    }
                    nextRow += rowStep;
                    nextColumn += columnStep;
                }
            }
        }
    }
    evalAddCastling(position, possible);

    let inCheck = evalInCheck(position, side);
    let pinned = evalPinnedSquares(position, side);
    let kingRow = position.blackKingR;
    let kingColumn = position.blackKingC;
    if (side === 1) {
        kingRow = position.whiteKingR;
        kingColumn = position.whiteKingC;
    }

    let legal = [];
    for (let i = 0; i < possible.length; i++) {
        let move = possible[i];
        let movesKing = move.fromY === kingRow && move.fromX === kingColumn;
        let pieceIsPinned = pinned[move.fromY * 8 + move.fromX];
        let needsCheck = inCheck || movesKing || pieceIsPinned || move.isEP;
        if (!needsCheck) {
            legal.push(move);
            continue;
        }
        evalMakeMove(position, move);
        if (!evalInCheck(position, side)) {
            legal.push(move);
        }
        evalUndoMove(position, move);
    }
    return legal;
}

function evalSameMove(first, second) {
    if (!second) {
        return false;
    }
    if (first.fromY !== second.fromY || first.fromX !== second.fromX) {
        return false;
    }
    if (first.toY !== second.toY || first.toX !== second.toX) {
        return false;
    }
    let firstPromo = first.promo || 0;
    let secondPromo = second.promo || 0;
    return firstPromo === secondPromo;
}

function evalSortMoves(moves, position, bestMove) {
    for (let i = 0; i < moves.length; i++) {
        let move = moves[i];
        move.order = 0;
        if (evalSameMove(move, bestMove)) {
            move.order = 1000;
            continue;
        }
        if (move.promo) {
            move.order += 20;
        }
        let captured = position.board[move.toY][move.toX];
        if (move.isEP) {
            captured = -position.side;
        }
        if (captured !== 0) {
            let victim = evalPieceValues[Math.abs(captured)];
            let attacker = evalPieceValues[Math.abs(position.board[move.fromY][move.fromX])];
            move.order += 10 + victim * 2 - attacker / 10;
        }
    }
    moves.sort(function (first, second) {
        return second.order - first.order;
    });
}

function evalPositionKey(position) {
    let key = "";
    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            key += position.board[row][column] + ",";
        }
    }
    key += position.side + "," + position.epX + "," + position.epY + ",";
    if (position.pKingCastle) key += "1"; else key += "0";
    if (position.pRCastle) key += "1"; else key += "0";
    if (position.pLCastle) key += "1"; else key += "0";
    if (position.bKingCastle) key += "1"; else key += "0";
    if (position.bRCastle) key += "1"; else key += "0";
    if (position.bLCastle) key += "1"; else key += "0";
    return key;
}

function evalRememberMove(key, move) {
    if (evalTableSize > 200000) {
        evalTable = {};
        evalTableSize = 0;
    }
    if (!evalTable[key]) {
        evalTableSize++;
    }
    evalTable[key] = move;
}

function evalRemoveCastleRight(position, row, column) {
    if (row === 7 && column === 0) {
        position.pLCastle = false;
    } else if (row === 7 && column === 7) {
        position.pRCastle = false;
    } else if (row === 0 && column === 0) {
        position.bLCastle = false;
    } else if (row === 0 && column === 7) {
        position.bRCastle = false;
    }
}

function evalMoveCastlingRook(position, move, undo) {
    let row = move.fromY;
    let rookStart = 0;
    if (move.toX > move.fromX) {
        rookStart = 7;
    }
    let rookEnd = (move.fromX + move.toX) / 2;
    let fromColumn = rookStart;
    let toColumn = rookEnd;
    if (undo) {
        fromColumn = rookEnd;
        toColumn = rookStart;
    }
    position.board[row][toColumn] = position.board[row][fromColumn];
    position.board[row][fromColumn] = 0;
}

function evalMakeMove(position, move) {
    let squares = position.board;
    let piece = squares[move.fromY][move.fromX];
    let capturedRow = move.toY;
    if (move.isEP) {
        capturedRow = move.fromY;
    }

    move.savedSide = position.side;
    move.savedEpX = position.epX;
    move.savedEpY = position.epY;
    move.savedPKingCastle = position.pKingCastle;
    move.savedPRCastle = position.pRCastle;
    move.savedPLCastle = position.pLCastle;
    move.savedBKingCastle = position.bKingCastle;
    move.savedBRCastle = position.bRCastle;
    move.savedBLCastle = position.bLCastle;
    move.savedWhiteKingR = position.whiteKingR;
    move.savedWhiteKingC = position.whiteKingC;
    move.savedBlackKingR = position.blackKingR;
    move.savedBlackKingC = position.blackKingC;
    move.piece = piece;
    move.captured = squares[capturedRow][move.toX];

    squares[capturedRow][move.toX] = 0;
    squares[move.toY][move.toX] = piece;
    if (move.promo) {
        squares[move.toY][move.toX] = move.promo * position.side;
    }
    squares[move.fromY][move.fromX] = 0;

    if (move.castle) {
        evalMoveCastlingRook(position, move, false);
    }

    position.epX = -1;
    position.epY = -1;
    let rowsMoved = Math.abs(move.toY - move.fromY);
    if (Math.abs(piece) === 1 && rowsMoved === 2) {
        position.epX = move.fromX;
        position.epY = (move.fromY + move.toY) / 2;
    }

    if (Math.abs(piece) === 6) {
        if (piece === 6) {
            position.whiteKingR = move.toY;
            position.whiteKingC = move.toX;
        } else {
            position.blackKingR = move.toY;
            position.blackKingC = move.toX;
        }
        if (position.side === position.playerColor) {
            position.pKingCastle = false;
        } else {
            position.bKingCastle = false;
        }
    }

    evalRemoveCastleRight(position, move.fromY, move.fromX);
    if (Math.abs(move.captured) === 2) {
        evalRemoveCastleRight(position, capturedRow, move.toX);
    }
    position.side = -position.side;
}

function evalUndoMove(position, move) {
    let squares = position.board;
    squares[move.fromY][move.fromX] = move.piece;
    squares[move.toY][move.toX] = 0;

    let capturedRow = move.toY;
    if (move.isEP) {
        capturedRow = move.fromY;
    }
    squares[capturedRow][move.toX] = move.captured;

    if (move.castle) {
        evalMoveCastlingRook(position, move, true);
    }

    position.side = move.savedSide;
    position.epX = move.savedEpX;
    position.epY = move.savedEpY;
    position.pKingCastle = move.savedPKingCastle;
    position.pRCastle = move.savedPRCastle;
    position.pLCastle = move.savedPLCastle;
    position.bKingCastle = move.savedBKingCastle;
    position.bRCastle = move.savedBRCastle;
    position.bLCastle = move.savedBLCastle;
    position.whiteKingR = move.savedWhiteKingR;
    position.whiteKingC = move.savedWhiteKingC;
    position.blackKingR = move.savedBlackKingR;
    position.blackKingC = move.savedBlackKingC;
}

function evalCalculateScore(position, searchInfo, matingSide, attackerMoves, forcedReplies) {
    let material = 0;
    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            let piece = position.board[row][column];
            if (piece > 0) {
                material += evalPieceValues[piece];
            } else if (piece < 0) {
                material -= evalPieceValues[-piece];
            }
        }
    }

    let score = material * searchInfo.materialScale;
    let isMate = false;
    if (matingSide !== 0) {
        isMate = true;
        let mateLength = attackerMoves - forcedReplies;
        if (mateLength < 1) {
            mateLength = 1;
        }
        let matePoints = 1 / Math.pow(2, mateLength - 1);
        score += matingSide * matePoints;
    }

    return {
        score: score,
        isMate: isMate,
        matingSide: matingSide,
        attackerMoves: attackerMoves,
        forcedReplies: forcedReplies
    };
}

function evalIsBetterResult(candidate, best, side) {
    if (best === null) {
        return true;
    }

    let difference = candidate.score - best.score;
    if (difference > 0.0000000001) {
        return side === 1;
    }
    if (difference < -0.0000000001) {
        return side === -1;
    }

    let sameSideMates = candidate.isMate && best.isMate && candidate.matingSide === best.matingSide;
    if (sameSideMates) {
        if (candidate.matingSide === side) {
            return candidate.attackerMoves < best.attackerMoves;
        } else {
            return candidate.attackerMoves > best.attackerMoves;
        }
    }
    return false;
}

function evalShortenMate(best, position, moves, searchInfo) {
    let defenderHadOneMove = moves.length === 1;
    if (best.isMate && best.matingSide !== position.side && defenderHadOneMove) {
        let forcedReplies = best.forcedReplies + 1;
        return evalCalculateScore(position, searchInfo, best.matingSide, best.attackerMoves, forcedReplies);
    }
    return best;
}

function evalIsCapture(position, move) {
    if (move.isEP || move.promo) {
        return true;
    }
    return position.board[move.toY][move.toX] !== 0;
}

function evalIsForcingMove(position, move, enemyKingRow, enemyKingColumn) {
    if (evalIsCapture(position, move) || move.castle) {
        return true;
    }
    let rowGap = Math.abs(move.toY - enemyKingRow);
    let columnGap = Math.abs(move.toX - enemyKingColumn);
    if (Math.max(rowGap, columnGap) <= EVAL_SETTINGS.kingZoneDistance) {
        return true;
    }
    evalMakeMove(position, move);
    let givesCheck = evalInCheck(position, position.side);
    evalUndoMove(position, move);
    return givesCheck;
}

function evalChooseMoves(position, moves, movesPlayed, inCheck) {
    if (inCheck || movesPlayed < EVAL_SETTINGS.fullWidthPlies) {
        return moves;
    }
    let enemyKingRow = position.whiteKingR;
    let enemyKingColumn = position.whiteKingC;
    if (position.side === 1) {
        enemyKingRow = position.blackKingR;
        enemyKingColumn = position.blackKingC;
    }
    let chosen = [];
    for (let i = 0; i < moves.length; i++) {
        if (evalIsForcingMove(position, moves[i], enemyKingRow, enemyKingColumn)) {
            chosen.push(moves[i]);
        }
    }
    if (chosen.length === 0) {
        return moves;
    }
    return chosen;
}

function evalSearch(position, depthLeft, movesPlayed, alpha, beta, searchInfo) {
    searchInfo.positionsChecked++;
    if (searchInfo.positionsChecked > EVAL_SETTINGS.maxNodes) {
        searchInfo.limitReached = true;
        return evalCalculateScore(position, searchInfo, 0, 0, 0);
    }
    if (searchInfo.deadline && (searchInfo.positionsChecked & 1023) === 0) {
        if (Date.now() > searchInfo.deadline) {
            searchInfo.limitReached = true;
            return evalCalculateScore(position, searchInfo, 0, 0, 0);
        }
    }

    let moves = evalLegalMoves(position);
    if (moves.length === 0) {
        if (evalInCheck(position, position.side)) {
            let attackerMoves = Math.ceil(movesPlayed / 2);
            if (attackerMoves < 1) {
                attackerMoves = 1;
            }
            return evalCalculateScore(position, searchInfo, -position.side, attackerMoves, 0);
        }
        return {
            score: 0,
            isMate: false,
            matingSide: 0,
            attackerMoves: 0,
            forcedReplies: 0
        };
    }

    let inCheck = evalInCheck(position, position.side);
    if (inCheck && depthLeft < 3) {
        depthLeft++;
    }
    if (depthLeft <= 0) {
        return evalQuiescence(position, movesPlayed, alpha, beta, searchInfo, 0, moves, inCheck);
    }

    let key = evalPositionKey(position);
    evalSortMoves(moves, position, evalTable[key]);
    let searched = evalChooseMoves(position, moves, movesPlayed, inCheck);
    let best = null;
    let bestMove = null;
    for (let i = 0; i < searched.length; i++) {
        let move = searched[i];
        evalMakeMove(position, move);
        let result = evalSearch(position, depthLeft - 1, movesPlayed + 1, alpha, beta, searchInfo);
        evalUndoMove(position, move);

        if (searchInfo.limitReached) {
            return result;
        }
        if (evalIsBetterResult(result, best, position.side)) {
            best = result;
            bestMove = move;
        }

        if (position.side === 1 && result.score > alpha) {
            alpha = result.score;
        } else if (position.side === -1 && result.score < beta) {
            beta = result.score;
        }
        if (alpha >= beta) {
            break;
        }
    }
    if (bestMove) {
        evalRememberMove(key, bestMove);
    }
    return evalShortenMate(best, position, moves, searchInfo);
}

function evalQuiescence(position, movesPlayed, alpha, beta, searchInfo, quietDepth, moves, inCheck) {
    searchInfo.positionsChecked++;
    if (searchInfo.positionsChecked > EVAL_SETTINGS.maxNodes) {
        searchInfo.limitReached = true;
        return evalCalculateScore(position, searchInfo, 0, 0, 0);
    }
    if (searchInfo.deadline && (searchInfo.positionsChecked & 1023) === 0) {
        if (Date.now() > searchInfo.deadline) {
            searchInfo.limitReached = true;
            return evalCalculateScore(position, searchInfo, 0, 0, 0);
        }
    }

    if (moves.length === 0) {
        if (inCheck) {
            let attackerMoves = Math.ceil(movesPlayed / 2);
            if (attackerMoves < 1) {
                attackerMoves = 1;
            }
            return evalCalculateScore(position, searchInfo, -position.side, attackerMoves, 0);
        }
        return {
            score: 0,
            isMate: false,
            matingSide: 0,
            attackerMoves: 0,
            forcedReplies: 0
        };
    }

    let best = null;
    if (!inCheck) {
        best = evalCalculateScore(position, searchInfo, 0, 0, 0);
        if (position.side === 1 && best.score > alpha) {
            alpha = best.score;
        } else if (position.side === -1 && best.score < beta) {
            beta = best.score;
        }
        if (alpha >= beta) {
            return best;
        }
    }

    if (quietDepth >= EVAL_SETTINGS.quiescenceLimit) {
        if (best) {
            return best;
        }
        return evalCalculateScore(position, searchInfo, 0, 0, 0);
    }

    let key = evalPositionKey(position);
    evalSortMoves(moves, position, evalTable[key]);
    let bestMove = null;
    for (let i = 0; i < moves.length; i++) {
        let move = moves[i];
        if (!inCheck && !evalIsCapture(position, move)) {
            continue;
        }
        evalMakeMove(position, move);
        let nextMoves = evalLegalMoves(position);
        let nextInCheck = evalInCheck(position, position.side);
        let result = evalQuiescence(position, movesPlayed + 1, alpha, beta, searchInfo, quietDepth + 1, nextMoves, nextInCheck);
        evalUndoMove(position, move);

        if (searchInfo.limitReached) {
            return result;
        }
        if (evalIsBetterResult(result, best, position.side)) {
            best = result;
            bestMove = move;
        }
        if (position.side === 1 && result.score > alpha) {
            alpha = result.score;
        } else if (position.side === -1 && result.score < beta) {
            beta = result.score;
        }
        if (alpha >= beta) {
            break;
        }
    }

    if (bestMove) {
        evalRememberMove(key, bestMove);
    }
    if (!best) {
        best = evalCalculateScore(position, searchInfo, 0, 0, 0);
    }
    return evalShortenMate(best, position, moves, searchInfo);
}

function evalChooseDepth(position) {
    let pieceCount = 0;
    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            if (position.board[row][column] !== 0) {
                pieceCount++;
            }
        }
    }

    let legalMoveCount = evalLegalMoves(position).length;
    let depth = EVAL_SETTINGS.basePly;
    if (pieceCount <= EVAL_SETTINGS.fewPieces) {
        depth++;
    }
    if (pieceCount <= EVAL_SETTINGS.veryFewPieces) {
        depth++;
    }
    if (legalMoveCount >= EVAL_SETTINGS.manyMoves) {
        depth--;
    }
    if (legalMoveCount <= EVAL_SETTINGS.fewMoves) {
        depth++;
    }

    if (depth < EVAL_SETTINGS.minPly) {
        depth = EVAL_SETTINGS.minPly;
    }
    if (depth > EVAL_SETTINGS.maxPly) {
        depth = EVAL_SETTINGS.maxPly;
    }
    return depth;
}

let evalSearchId = 0;
let evalSearchTimer = null;

function evalCancelBarSearch() {
    evalSearchId++;
    if (evalSearchTimer !== null) {
        clearTimeout(evalSearchTimer);
        evalSearchTimer = null;
    }
}

function evalStartBarSearch(startingPosition, onThink, onDone) {
    evalCancelBarSearch();
    let thisSearchId = evalSearchId;
    let position = structuredClone(startingPosition);
    evalFindKings(position);
    if (onThink) {
        onThink();
    }

    let maxDepth = EVAL_SETTINGS.maxPly;
    if (maxDepth < 12) {
        maxDepth = 12;
    }
    let longestMate = Math.ceil(maxDepth / 2);
    if (longestMate < 1) {
        longestMate = 1;
    }
    let smallestMatePoints = 1 / Math.pow(2, longestMate - 1);
    let materialScale = smallestMatePoints * EVAL_SETTINGS.materialMateFraction / 39;

    let searchInfo = {
        positionsChecked: 0,
        limitReached: false,
        materialScale: materialScale,
        deadline: Date.now() + EVAL_SETTINGS.timeMs
    };
    evalTable = {};
    evalTableSize = 0;
    let best = evalSearch(position, 1, 0, -100, 100, searchInfo);
    let depth = 2;
    let firstMoves = [];
    let moveNumber = 0;
    let depthBest = null;
    let alpha = -100;
    let beta = 100;
    let startingNewDepth = true;

    function searchSomeMoves() {
        if (thisSearchId !== evalSearchId) {
            return;
        }

        if (startingNewDepth) {
            if (depth > maxDepth || searchInfo.positionsChecked >= EVAL_SETTINGS.maxNodes) {
                onDone(best);
                return;
            }
            firstMoves = evalLegalMoves(position);
            if (firstMoves.length === 0) {
                onDone(best);
                return;
            }
            evalSortMoves(firstMoves, position);
            moveNumber = 0;
            depthBest = null;
            alpha = -100;
            beta = 100;
            startingNewDepth = false;
        }

        let startTime = Date.now();
        while (moveNumber < firstMoves.length) {
            let timeUsed = Date.now() - startTime;
            if (timeUsed >= EVAL_SETTINGS.sliceMs) {
                break;
            }

            let move = firstMoves[moveNumber];
            evalMakeMove(position, move);
            let result = evalSearch(position, depth - 1, 1, alpha, beta, searchInfo);
            evalUndoMove(position, move);

            if (searchInfo.limitReached) {
                onDone(best);
                return;
            }
            if (evalIsBetterResult(result, depthBest, position.side)) {
                depthBest = result;
            }
            if (position.side === 1 && result.score > alpha) {
                alpha = result.score;
            } else if (position.side === -1 && result.score < beta) {
                beta = result.score;
            }
            moveNumber++;
        }

        if (moveNumber === firstMoves.length) {
            best = evalShortenMate(depthBest, position, firstMoves, searchInfo);
            startingNewDepth = true;
            depth++;
        }
        evalSearchTimer = setTimeout(searchSomeMoves, 0);
    }

    evalSearchTimer = setTimeout(searchSomeMoves, 0);
}

function getEvalPosition() {
    let stateIndex = moveIndex;
    if (stateIndex >= stateHistory.length) {
        stateIndex = stateHistory.length - 1;
    }
    let state = stateHistory[stateIndex];

    let sideToMove = -1;
    if (state.turn === 1) {
        sideToMove = 1;
    }

    let position = {
        board: evalCopyBoard(history[moveIndex]),
        side: sideToMove,
        playerColor: col,
        epX: state.enPassantX,
        epY: state.enPassantY,
        pKingCastle: state.pKingCastle,
        pRCastle: state.pRCastle,
        pLCastle: state.pLCastle,
        bKingCastle: state.bKingCastle,
        bRCastle: state.bRCastle,
        bLCastle: state.bLCastle,
        whiteKingR: -1,
        whiteKingC: -1,
        blackKingR: -1,
        blackKingC: -1
    };
    evalFindKings(position);
    return position;
}

function setEvalBarVisuals(whitePercent, label, fillId = "eval-fill", textId = "eval-text") {
    let fill = document.getElementById(fillId);
    let text = document.getElementById(textId);

    if (whitePercent > 100) {
        whitePercent = 100;
    }
    if (whitePercent < 0) {
        whitePercent = 0;
    }
    fill.style.height = whitePercent + "%";

    if (col === 1) {
        fill.style.bottom = "0";
        fill.style.top = "auto";
    } else {
        fill.style.top = "0";
        fill.style.bottom = "auto";
    }

    text.textContent = label;
    let whiteAhead = whitePercent >= 50;
    if (whiteAhead) {
        text.style.color = "#403d39";
    } else {
        text.style.color = "#ffffff";
    }

    let whiteAtBottom = col === 1;
    if (whiteAhead === whiteAtBottom) {
        text.style.bottom = "4px";
        text.style.top = "auto";
    } else {
        text.style.top = "4px";
        text.style.bottom = "auto";
    }
}

function updateEvalBoard() {
    let viewingLatest = moveIndex === history.length - 1;
    if (viewingLatest && winner !== 0) {
        evalCancelBarSearch();
        if (winner === 1) {
            setEvalBarVisuals(100, "1-0");
        } else if (winner === -1) {
            setEvalBarVisuals(0, "0-1");
        } else {
            setEvalBarVisuals(50, "½");
        }
        return;
    }

    let position = getEvalPosition();
    let text = document.getElementById("eval-text");

    function showThinking() {
        text.textContent = "…";
    }

    function showResult(result) {
        let score = result.score;
        let whitePercent = 50 + score * 50;
        let label = Math.abs(score).toFixed(1);
        setEvalBarVisuals(whitePercent, label);
    }

    evalStartBarSearch(position, showThinking, showResult);
}
