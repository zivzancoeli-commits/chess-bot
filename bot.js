importScripts("polyglot-keys.js");

let book = null;
fetch("gm2001.bin").then(r => r.arrayBuffer()).then(buf => {
    book = new DataView(buf);
});

let possibleMoves = 0;
let working = false;
let board;
let col;
let turn;
let difficulty;
let enPassantX;
let enPassantY;
let bKingCastle;
let bRCastle;
let bLCastle;
let time;

let moveList = [];

function addMove(fromY, fromX, toY, toX) {
    possibleMoves++;
    moveList.push({ fromY: fromY, fromX: fromX, toY: toY, toX: toX });
}

self.onmessage = function (e) {
    board = e.data.board;
    col = e.data.col;
    turn = e.data.turn;
    difficulty = e.data.difficulty;
    enPassantX = e.data.enPassantX;
    enPassantY = e.data.enPassantY;
    bKingCastle = e.data.bKingCastle;
    bRCastle = e.data.bRCastle;
    bLCastle = e.data.bLCastle;
    time = e.data.time;
    working = false;
}

function numOfPossibleMoves(colr, cBoard) {
    moveList = [];
    possibleMoves = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (cBoard[r][c] * colr > 0) {
                if (cBoard[r][c] === 1 * colr) {
                    pawnClicking(c, r, colr, cBoard);
                } else if (cBoard[r][c] === 2 * colr) {
                    rookClicking(c, r, colr, cBoard);
                } else if (cBoard[r][c] === 3 * colr) {
                    knightClicking(c, r, colr, cBoard);
                } else if (cBoard[r][c] === 4 * colr) {
                    bishopClicking(c, r, colr, cBoard);
                } else if (cBoard[r][c] === 5 * colr) {
                    queenClicking(c, r, colr, cBoard);
                } else if (cBoard[r][c] === 6 * colr) {
                    kingClicking(c, r, colr, cBoard);
                }
            }
        }
    }
    return possibleMoves;
}

function pawnClicking(x, y, colr, cBoard) {
    if (cBoard[y - 1 * colr * col][x] === 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x, colr, cBoard)) {
        addMove(y, x, y - 1 * colr * col, x);
    }
    if ((cBoard[y - 1 * colr * col][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x + 1, colr, cBoard)) || (cBoard[y][enPassantX] === -1 * colr && y - 1 * colr * col === enPassantY && x + 1 === enPassantX && !leavesKingInCheckEnPassant(y, x, y - 1 * col * colr, x + 1, colr, cBoard))) {
        addMove(y, x, y - 1 * colr * col, x + 1);
    }
    if ((cBoard[y - 1 * colr * col][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x - 1, colr, cBoard)) || (cBoard[y][enPassantX] === -1 * colr && y - 1 * colr * col === enPassantY && x - 1 === enPassantX && !leavesKingInCheckEnPassant(y, x, y - 1 * col * colr, x - 1, colr, cBoard))) {
        addMove(y, x, y - 1 * colr * col, x - 1);
    }
    if (y === (colr === col ? 6 : 1) && cBoard[y - 1 * colr * col][x] === 0 && cBoard[y - 2 * colr * col][x] === 0 && !leavesKingInCheck(y, x, y - 2 * colr * col, x, colr, cBoard)) {
        addMove(y, x, y - 2 * colr * col, x)
    }
    return;
}
function rookClicking(x, y, colr, cBoard) {
    // down
    for (let i = 1; i < cBoard.length; i++) {
        if (y + i >= 8 || cBoard[y + i][x] !== 0) {
            if (y + i < 8 && y + i > 0 && cBoard[y + i][x] * colr < 0 && !leavesKingInCheck(y, x, y + i, x, colr, cBoard)) {
                addMove(y, x, y + i, x);
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x, colr, cBoard)) {
            addMove(y, x, y + i, x);
        }
    }
    // up
    for (let i = 1; i < cBoard.length; i++) {
        if (y - i < 0 || cBoard[y - i][x] !== 0) {
            if (y - i >= 0 && y - i < 8 && cBoard[y - i][x] * colr < 0 && !leavesKingInCheck(y, x, y - i, x, colr, cBoard)) {
                addMove(y, x, y - i, x);
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x, colr, cBoard)) {
            addMove(y, x, y - i, x);
        }
    }
    // right
    for (let i = 1; i < cBoard[0].length; i++) {
        if (x + i >= 8 || cBoard[y][x + i] !== 0) {
            if (x + i < 8 && x + i >= 0 && cBoard[y][x + i] * colr < 0 && !leavesKingInCheck(y, x, y, x + i, colr, cBoard)) {
                addMove(y, x, y, x + i);
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y, x + i, colr, cBoard)) {
            addMove(y, x, y, x + i);
        }
    }
    // left
    for (let i = 1; i < cBoard[0].length; i++) {
        if (x - i < 0 || cBoard[y][x - i] !== 0) {
            if (x - i >= 0 && x - i < 8 && cBoard[y][x - i] * colr < 0 && !leavesKingInCheck(y, x, y, x - i, colr, cBoard)) {
                addMove(y, x, y, x - i);
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y, x - i, colr, cBoard)) {
            addMove(y, x, y, x - i);
        }
    }
    return;
}
function knightClicking(x, y, colr, cBoard) {
    // up
    // left
    if (y - 2 >= 0 && x - 1 >= 0 && cBoard[y - 2][x - 1] === 0) {
        if (!leavesKingInCheck(y, x, y - 2, x - 1, colr, cBoard)) {
            addMove(y, x, y - 2, x - 1)
        }
    } else if (y - 2 >= 0 && x - 1 >= 0 && cBoard[y - 2][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y - 2, x - 1, colr, cBoard)) {
        addMove(y, x, y - 2, x - 1)
    }
    
    // right
    if (x + 1 < 8 && y - 2 >= 0 && cBoard[y - 2][x + 1] === 0) {
        if (!leavesKingInCheck(y, x, y - 2, x + 1, colr, cBoard)) {
            addMove(y, x, y - 2, x + 1)
        }
    } else if (x + 1 < 8 && y - 2 >= 0 && cBoard[y - 2][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y - 2, x + 1, colr, cBoard)) {
        addMove(y, x, y - 2, x + 1)
    }
    
    // down
    // left
    if (y + 2 < 8 && x - 1 >= 0 && cBoard[y + 2][x - 1] === 0) {
        if (!leavesKingInCheck(y, x, y + 2, x - 1, colr, cBoard)) {
            addMove(y, x, y + 2, x - 1)
        }
    } else if (y + 2 < 8 && x - 1 >= 0 && cBoard[y + 2][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y + 2, x - 1, colr, cBoard)) {
        addMove(y, x, y + 2, x - 1)
    }
    
    // right
    if (y + 2 < 8 && x + 1 < 8 && cBoard[y + 2][x + 1] === 0) {
        if (!leavesKingInCheck(y, x, y + 2, x + 1, colr, cBoard)) {
            addMove(y, x, y + 2, x + 1)
        }
    } else if (y + 2 < 8 && x + 1 < 8 && cBoard[y + 2][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y + 2, x + 1, colr, cBoard)) {
        addMove(y, x, y + 2, x + 1)
    }
    
    // right
    // up
    if (y - 1 >= 0 && x + 2 < 8 && cBoard[y - 1][x + 2] === 0) {
        if (!leavesKingInCheck(y, x, y - 1, x + 2, colr, cBoard)) {
            addMove(y, x, y - 1, x + 2)
        }
    } else if (y - 1 >= 0 && x + 2 < 8 && cBoard[y - 1][x + 2] * colr < 0 && !leavesKingInCheck(y, x, y - 1, x + 2, colr, cBoard)) {
        addMove(y, x, y - 1, x + 2)
    }
    
    // down
    if (y + 1 < 8 && x + 2 < 8 && cBoard[y + 1][x + 2] === 0) {
        if (!leavesKingInCheck(y, x, y + 1, x + 2, colr, cBoard)) {
            addMove(y, x, y + 1, x + 2)
        }
    } else if (y + 1 < 8 && x + 2 < 8 && cBoard[y + 1][x + 2] * colr < 0 && !leavesKingInCheck(y, x, y + 1, x + 2, colr, cBoard)) {
        addMove(y, x, y + 1, x + 2)
    }
    
    // left
    // up
    if (y - 1 >= 0 && x - 2 >= 0 && cBoard[y - 1][x - 2] === 0) {
        if (!leavesKingInCheck(y, x, y - 1, x - 2, colr, cBoard)) {
            addMove(y, x, y - 1, x - 2)
        }
    } else if (y - 1 >= 0 && x - 2 >= 0 && cBoard[y - 1][x - 2] * colr < 0 && !leavesKingInCheck(y, x, y - 1, x - 2, colr, cBoard)) {
        addMove(y, x, y - 1, x - 2)
    }
    
    // down
    if (y + 1 < 8 && x - 2 >= 0 && cBoard[y + 1][x - 2] === 0) {
        if (!leavesKingInCheck(y, x, y + 1, x - 2, colr, cBoard)) {
            addMove(y, x, y + 1, x - 2)
        }
    } else if (y + 1 < 8 && x - 2 >= 0 && cBoard[y + 1][x - 2] * colr < 0 && !leavesKingInCheck(y, x, y + 1, x - 2, colr, cBoard)) {
        addMove(y, x, y + 1, x - 2)
    }
}
function bishopClicking(x, y, colr, cBoard) {
    // up right
    for (let i = 1; i < cBoard.length; i++) {
        if (x + i >= 8 || y - i < 0 || cBoard[y - i][x + i] !== 0) {
            if (x + i < 8 && y - i >= 0 && cBoard[y - i][x + i] * colr < 0 && !leavesKingInCheck(y, x, y - i, x + i, colr, cBoard)) {
                addMove(y, x, y - i, x + i);
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x + i, colr, cBoard)) {
            addMove(y, x, y - i, x + i);
        }
    }
    // up left
    for (let i = 1; i < cBoard.length; i++) {
        if (x - i < 0 || y - i < 0 || cBoard[y - i][x - i] !== 0) {
            if (x - i >= 0 && y - i >= 0 && cBoard[y - i][x - i] * colr < 0 && !leavesKingInCheck(y, x, y - i, x - i, colr, cBoard)) {
                addMove(y, x, y - i, x - i);
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x - i, colr, cBoard)) {
            addMove(y, x, y - i, x - i);
        }
    }
    // down right
    for (let i = 1; i < cBoard.length; i++) {
        if (x + i >= 8 || y + i >= 8 || cBoard[y + i][x + i] !== 0) {
            if (x + i < 8 && y + i < 8 && cBoard[y + i][x + i] * colr < 0 && !leavesKingInCheck(y, x, y + i, x + i, colr, cBoard)) {
                addMove(y, x, y + i, x + i);
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x + i, colr, cBoard)) {
            addMove(y, x, y + i, x + i);
        }
    }
    // down left
    for (let i = 1; i < cBoard.length; i++) {
        if (x - i < 0 || y + i >= 8 || cBoard[y + i][x - i] !== 0) {
            if (x - i >= 0 && y + i < 8 && cBoard[y + i][x - i] * colr < 0 && !leavesKingInCheck(y, x, y + i, x - i, colr, cBoard)) {
                addMove(y, x, y + i, x - i);
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x - i, colr, cBoard)) {
            addMove(y, x, y + i, x - i);
        }
    }
}
function queenClicking(x, y, colr, cBoard) {
    rookClicking(x, y, colr, cBoard);
    bishopClicking(x, y, colr, cBoard);
    return;
}
function kingClicking(x, y, colr, cBoard) {
    for (let r = -1; r < 2; r++) {
        for (let c = -1; c < 2; c++) {
            if (y + r >= 0 && y + r <= 7 && x + c >= 0 && x + c <= 7 && cBoard[y + r][x + c] === 0) {
                if (!leavesKingInCheck(y, x, y + r, x + c, colr, cBoard)) {
                    addMove(y, x, y + r, x + c)
                }
            } else if (y + r >= 0 && y + r <= 7 && x + c >= 0 && x + c <= 7 && cBoard[y + r][x + c] * colr < 0 && !leavesKingInCheck(y, x, y + r, x + c, colr, cBoard)) {
                addMove(y, x, y + r, x + c);
            }
        }
    }
    if (colr === col * -1 && bKingCastle && !checkCheck(colr, cBoard)) {
        if (bRCastle && cBoard[0][7] === 2 * colr && cBoard[y][x + 1] === 0 && cBoard[y][x + 2] === 0 && (col === 1 || cBoard[y][x + 3] === 0)) {
            if (!leavesKingInCheck(y, x, y, x + 2, colr, cBoard) && !leavesKingInCheck(y, x, y, x + 1, colr, cBoard)) {
                addMove(y, x, y, x + 2)
            }
        }
        if (bLCastle && cBoard[0][0] === 2 * colr && cBoard[y][x - 1] === 0 && cBoard[y][x - 2] === 0 && (col === -1 || cBoard[y][x - 3] === 0)) {
            if (!leavesKingInCheck(y, x, y, x - 2, colr, cBoard) && !leavesKingInCheck(y, x, y, x - 1, colr, cBoard)) {
                addMove(y, x, y, x - 2)
            }
        }
    }
    return;
}



function checkCheck(colr, checkBoard) {
    let kingR = -1;
    let kingC = -1;
    let otherR = -1;
    let otherC = -1;
    for (let r = 0; r < checkBoard.length; r++) {
        for (let c = 0; c < checkBoard[r].length; c++) {
            if (checkBoard[r][c] === colr * 6) {
                kingR = r;
                kingC = c;
            }
            if (checkBoard[r][c] === colr * -6) {
                otherR = r;
                otherC = c;
            }
        }
    }
    if (otherR !== -1 && kingR - otherR >= -1 && kingR - otherR <= 1 && kingC - otherC >= -1 && kingC - otherC <= 1) {
        return true
    }
    // rook/queen
    // up
    for (let i = 1; i < checkBoard.length; i++) {
        r = kingR - i;
        if (r >= 8 || r < 0) break;
        if (checkBoard[r][kingC] === colr * -2 || checkBoard[r][kingC] === colr *-5) return true
        if (checkBoard[r][kingC] !== 0) break;
    }
    // down
    for (let i = 1; i < checkBoard.length; i++) {
        r = kingR + i;
        if (r >= 8 || r < 0) break;
        if (checkBoard[r][kingC] === colr * -2 || checkBoard[r][kingC] === colr * -5) return true
        if (checkBoard[r][kingC] !== 0) break;
    }
    // left
    for (let i = 1; i < checkBoard.length; i++) {
        c = kingC - i;
        if (c >= 8 || c < 0) break;
        if (checkBoard[kingR][c] === colr * -2 || checkBoard[kingR][c] === colr * -5) return true
        if (checkBoard[kingR][c] !== 0) break;
    }
    // right
    for (let i = 1; i < checkBoard.length; i++) {
        c = kingC + i;
        if (c >= 8 || c < 0) break;
        if (checkBoard[kingR][c] === colr * -2 || checkBoard[kingR][c] === colr * -5) return true
        if (checkBoard[kingR][c] !== 0) break;
    }
    
    // bishop/queen
    //down-right
    for (let i = 1; i < checkBoard.length; i++) {
        r = kingR + i;
        c = kingC + i;
        if (r >= 8 || r < 0 || c >= 8 || c < 0) break;
        if (checkBoard[r][c] === colr * -4 || checkBoard[r][c] === colr * -5) return true
        if (checkBoard[r][c] !== 0) break;
    }
    // down-left
    for (let i = -1; i > -checkBoard.length; i--) {
        r = kingR - i;
        c = kingC + i;
        if (r >= 8 || r < 0 || c >= 8 || c < 0) break;
        if (checkBoard[r][c] === colr * -4 || checkBoard[r][c] === colr * -5) return true
        if (checkBoard[r][c] !== 0) break;
    }
    // up-right
    for (let i = 1; i < checkBoard.length; i++) {
        r = kingR - i;
        c = kingC + i;
        if (r >= 8 || r < 0 || c >= 8 || c < 0) break;
        if (checkBoard[r][c] === colr * -4 || checkBoard[r][c] === colr * -5) return true
        if (checkBoard[r][c] !== 0) break;
    }
    // up-left
    for (let i = -1; i > -checkBoard.length; i--) {
        r = kingR + i;
        c = kingC + i;
        if (r >= 8 || r < 0 || c >= 8 || c < 0) break;
        if (checkBoard[r][c] === colr * -4 || checkBoard[r][c] === colr * -5) return true
        if (checkBoard[r][c] !== 0) break;
    }

    // knight checks
    if (checkBoard[kingR - 2]?.[kingC - 1] === colr * -3 || checkBoard[kingR - 2]?.[kingC + 1] === colr * -3 || checkBoard[kingR - 1]?.[kingC + 2] === colr * -3 || checkBoard[kingR + 1]?.[kingC + 2] === colr * -3 || checkBoard[kingR + 2]?.[kingC + 1] === colr * -3 || checkBoard[kingR + 2]?.[kingC - 1] === colr * -3 || checkBoard[kingR + 1]?.[kingC - 2] === colr * -3 || checkBoard[kingR - 1]?.[kingC - 2] === colr * -3) return true;
    //pawn checks
    let pawnDir = (colr === col ? -1 : 1);
    if (checkBoard[kingR + pawnDir]?.[kingC + 1] === colr * -1 || checkBoard[kingR + pawnDir]?.[kingC - 1] === colr * -1) return true;
    return false;
}

function leavesKingInCheck(fromY, fromX, toY, toX, colr, cBoard) {
    let boardCopy = structuredClone(cBoard);
    boardCopy[toY][toX] = boardCopy[fromY][fromX];
    boardCopy[fromY][fromX] = 0;
    return checkCheck(colr, boardCopy);
}

function leavesKingInCheckEnPassant(fromY, fromX, toY, toX, colr, cBoard) {
    let boardCopy = structuredClone(cBoard);
    boardCopy[toY][toX] = boardCopy[fromY][fromX];
    boardCopy[fromY][fromX] = 0;
    boardCopy[fromY][toX] = 0;
    return checkCheck(colr, boardCopy);
}

function checkForCheckmate(colr, mateBoard) {
    if (!checkCheck(1 * colr, mateBoard)) return false;
    possibleMoves = 0;
    for (let r = 0; r < mateBoard.length; r++) {
        for (let c = 0; c < mateBoard[0].length; c++) {
            if (mateBoard[r][c] === 1 * colr) {
                pawnClicking(c, r, colr, mateBoard);
            } else if (mateBoard[r][c] === 2 * colr) {
                rookClicking(c, r, colr, mateBoard);
            } else if (mateBoard[r][c] === 3 * colr) {
                knightClicking(c, r, colr, mateBoard);
            } else if (mateBoard[r][c] === 4 * colr) {
                bishopClicking(c, r, colr, mateBoard);
            } else if (mateBoard[r][c] === 5 * colr) {
                queenClicking(c, r, colr, mateBoard);
            } else if (mateBoard[r][c] === 6 * colr) {
                kingClicking(c, r, colr, mateBoard);
            }
        }
    }
    if (possibleMoves === 0) {
        return true;
    } else return false;
}

function checkForDraw(colr) {
    if (checkCheck(1 * colr, board)) return false;
    possibleMoves = 0;
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[0].length; c++) {
            if (board[r][c] === 1 * colr) {
                pawnClicking(c, r, colr, board);
            } else if (board[r][c] === 2 * colr) {
                rookClicking(c, r, colr, board);
            } else if (board[r][c] === 3 * colr) {
                knightClicking(c, r, colr, board);
            } else if (board[r][c] === 4 * colr) {
                bishopClicking(c, r, colr, board);
            } else if (board[r][c] === 5 * colr) {
                queenClicking(c, r, colr, board);
            } else if (board[r][c] === 6 * colr) {
                kingClicking(c, r, colr, board)
            }
        }
    }
    if (possibleMoves === 0) {
        return true;
    } else return false;
}

function insufficientMaterial() {
    let checks = 0;
    let numOfKnights = 0;
    let numOfWBishops = 0;
    let numOfBBishops = 0;
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[r].length; c++) {
            if (board[r][c] === 1 || board[r][c] === 2 || board[r][c] === 5) {
                checks++;
            } else if (board[r][c] === 3) {
                numOfKnights++;
            } else if (board[r][c] === 4) {
                if (evenNumberCheck(r) && evenNumberCheck(c) || oddNumberCheck(r) && oddNumberCheck(c)) {
                    numOfWBishops++;
                } else {
                    numOfBBishops++;
                }
            }
        }
    }
    if (numOfKnights >= 2 || numOfKnights >= 1 && (numOfWBishops >= 1|| numOfBBishops >= 1) || numOfBBishops >= 1 && numOfWBishops >= 1) checks++;
    if (checks >= 1) {
        checks = 1;
    }

    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[r].length; c++) {
            if (board[r][c] === -1 || board[r][c] === -2 || board[r][c] === -5) {
                checks++;
            } else if (board[r][c] === -3) {
                numOfKnights++;
            } else if (board[r][c] === -4) {
                if (evenNumberCheck(r) && evenNumberCheck(c) || oddNumberCheck(r) && oddNumberCheck(c)) {
                    numOfWBishops++;
                } else {
                    numOfBBishops++;
                }
            }
        }
    }
    if (numOfKnights >= 2 || numOfKnights >= 1 && (numOfWBishops >= 1|| numOfBBishops >= 1) || numOfBBishops >= 1 && numOfWBishops >= 1) checks++;
    if (checks >= 1) return false;
    else return true;
}

function oddNumberCheck(num) {
    numberEven = Number.isInteger(num / 2);
    if (numberEven) {
       return false;
    } else {
        return true;
    }
}
function evenNumberCheck(num) {
    numberEven = Number.isInteger(num / 2);
    if (numberEven) {
       return true;
    } else {
        return false;
    }
}
function squareName(r, c) {
    let files = "abcdefgh";
    let file = files[col === 1 ? c : 7 - c];
    let rank = col === 1 ? 8 - r : r + 1;
    return file + rank;
}
function formatMove(pieceType, fromC, toR, toC, captured, promoLetter) {
    if (pieceType === 6 && Math.abs(toC - fromC) === 2) {
        let kingSide = col === 1 ? toC > fromC : toC < fromC;
        return kingSide ? "O-O" : "O-O-O";
    }
    let letters = { 1: "", 2: "R", 3: "N", 4: "B", 5: "Q", 6: "K" };
    let target = squareName(toR, toC);
    if (pieceType === 1) {
        let text = captured ? squareName(0, fromC)[0] + "x" + target : target;
        if (promoLetter) text += "=" + promoLetter;
        return text;
    }
    return letters[pieceType] + (captured ? "x" : "") + target;
}
function scoreBoard(cBoard) {
    let values = [0, 1, 5, 3, 3, 9, 0];
    let score = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            let piece = cBoard[r][c];
            if (piece * col < 0) {
                score += values[Math.abs(piece)];
            } else if (piece * col > 0) {
                score -= values[Math.abs(piece)];
            }
        }
    }
    return score;
}

function fastSearch(cBoard, depth, colr) {
    if (checkForCheckmate(colr, cBoard)) {
        if (colr === col) return 100000 + depth;
        return -100000 - depth;
    }
    if (depth === 0) return scoreBoard(cBoard);

    numOfPossibleMoves(colr, cBoard);
    let moves = moveList.slice();
    if (moves.length === 0) return 0;

    let best = colr === col ? Infinity : -Infinity;
    for (let i = 0; i < moves.length; i++) {
        let move = moves[i];
        let nextBoard = structuredClone(cBoard);
        nextBoard[move.toY][move.toX] = nextBoard[move.fromY][move.fromX];
        nextBoard[move.fromY][move.fromX] = 0;
        if (Math.abs(nextBoard[move.toY][move.toX]) === 1 && (move.toY === 0 || move.toY === 7)) {
            nextBoard[move.toY][move.toX] *= 5;
        }

        let score = fastSearch(nextBoard, depth - 1, colr * -1);
        if (colr === col) {
            if (score < best) best = score;
        } else {
            if (score > best) best = score;
        }
    }
    return best;
}

function deepSearch(cBoard, depth, colr, alpha, beta, extensions) {
    numOfPossibleMoves(colr, cBoard);
    let moves = moveList.slice();
    let inCheck = checkCheck(colr, cBoard);

    if (moves.length === 0) {
        if (!inCheck) return 0;
        if (colr === col) return 100000 + depth;
        return -100000 - depth;
    }
    
    if ((inCheck || moves.length === 1) && extensions < 4) {
        depth++;
        extensions++;
    }

    if (depth === 0) return scoreBoard(cBoard);

    let best = colr === col ? Infinity : -Infinity;
    for (let i = 0; i < moves.length; i++) {
        let move = moves[i];
        let nextBoard = structuredClone(cBoard);
        nextBoard[move.toY][move.toX] = nextBoard[move.fromY][move.fromX];
        nextBoard[move.fromY][move.fromX] = 0;
        if (Math.abs(nextBoard[move.toY][move.toX]) === 1 && (move.toY === 0 || move.toY === 7)) {
            nextBoard[move.toY][move.toX] *= 5;
        }

        let score = deepSearch(nextBoard, depth - 1, colr * -1, alpha, beta, extensions);
        if (colr === col) {
            if (score < best) best = score;
            if (best < beta) beta = best;
        } else {
            if (score > best) best = score;
            if (best > alpha) alpha = best;
        }
        if (alpha >= beta) break;
    }
    return best;
}

function getSquare(r, c) {
    if (col === 1) return board[r][c];
    return board[7 - r][7 - c];
}

function polyglotKey() {
    let key = 0n;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            let piece = getSquare(r, c);
            if (piece === 0) continue;
            let type = Math.abs(piece);
            let kind;
            if (type === 1) kind = 0;
            else if (type === 3) kind = 2;
            else if (type === 4) kind = 4;
            else if (type === 2) kind = 6;
            else if (type === 5) kind = 8;
            else kind = 10;
            if (piece > 0) kind++;
            key ^= POLYGLOT_RANDOM[64 * kind + 8 * (7 - r) + c];
        }
    }

    let whiteKingHome = getSquare(7, 4) === 6;
    let blackKingHome = getSquare(0, 4) === -6;
    if (col === -1 && !bKingCastle) whiteKingHome = false;
    if (col === 1 && !bKingCastle) blackKingHome = false;

    if (whiteKingHome && getSquare(7, 7) === 2) key ^= POLYGLOT_RANDOM[768];
    if (whiteKingHome && getSquare(7, 0) === 2) key ^= POLYGLOT_RANDOM[769];
    if (blackKingHome && getSquare(0, 7) === -2) key ^= POLYGLOT_RANDOM[770];
    if (blackKingHome && getSquare(0, 0) === -2) key ^= POLYGLOT_RANDOM[771];

    if (enPassantX !== -1) {
        let file = col === 1 ? enPassantX : 7 - enPassantX;
        let pawnRow = turn === 2 ? 4 : 3;
        let pawn = turn === 1 ? 1 : -1;
        let nextTo = false;
        if (file > 0 && getSquare(pawnRow, file - 1) === pawn) nextTo = true;
        if (file < 7 && getSquare(pawnRow, file + 1) === pawn) nextTo = true;
        if (nextTo) key ^= POLYGLOT_RANDOM[772 + file];
    }

    if (turn === 1) key ^= POLYGLOT_RANDOM[780];
    return key;
}

function getBookMove() {
    if (book === null) return null;
    let key = polyglotKey();

    let low = 0;
    let high = book.byteLength / 16 - 1;
    let found = -1;
    while (low <= high) {
        let mid = Math.floor((low + high) / 2);
        let k = book.getBigUint64(mid * 16, false);
        if (k === key) {
            found = mid;
            break;
        } else if (k < key) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    if (found === -1) return null;

    while (found > 0 && book.getBigUint64((found - 1) * 16, false) === key) {
        found--;
    }

    let moves = [];
    let weights = [];
    let total = 0;
    let i = found;
    while (i < book.byteLength / 16 && book.getBigUint64(i * 16, false) === key) {
        let weight = book.getUint16(i * 16 + 10, false);
        moves.push(book.getUint16(i * 16 + 8, false));
        weights.push(weight);
        total += weight;
        i++;
    }
    if (total === 0) return null;

    let pick = Math.random() * total;
    let chosen = moves[moves.length - 1];
    for (let j = 0; j < moves.length; j++) {
        pick -= weights[j];
        if (pick < 0) {
            chosen = moves[j];
            break;
        }
    }

    let toFile = chosen & 7;
    let toRow = (chosen >> 3) & 7;
    let fromFile = (chosen >> 6) & 7;
    let fromRow = (chosen >> 9) & 7;

    let fromY = 7 - fromRow;
    let fromX = fromFile;
    let toY = 7 - toRow;
    let toX = toFile;

    if (Math.abs(getSquare(fromY, fromX)) === 6 && Math.abs(toX - fromX) >= 3) {
        if (toX > fromX) toX = fromX + 2;
        else toX = fromX - 2;
    }

    if (col === -1) {
        fromY = 7 - fromY;
        fromX = 7 - fromX;
        toX = 7 - toX;
        toY = 7 - toY;
    }
    
    numOfPossibleMoves(col * -1, board);
    for (let j = 0; j < moveList.length; j++) {
        let m = moveList[j];
        if (m.fromY === fromY && m.fromX === fromX && m.toY === toY && m.toX === toX) {
            return m;
        }
    }
    return null;
}

function botMove() {
    let kingCol = col === 1 ? 4 : 3;
    if (board[0][kingCol] !== 6 * col * -1) bKingCastle = false;
    if (board[0][7] !== 2 * col * -1) bRCastle = false;
    if (board[0][0] !== 2 * col * -1) bLCastle = false;
    let bestMove = getBookMove();
    if (bestMove === null) {
        numOfPossibleMoves(col * -1, board);
        let botMoves = moveList.slice();
        let alpha = -Infinity;
        for (let i = 0; i < botMoves.length; i++) {
            let move = botMoves[i];
            let testBoard = structuredClone(board);
            testBoard[move.toY][move.toX] = testBoard[move.fromY][move.fromX];
            testBoard[move.fromY][move.fromX] = 0;
            if (Math.abs(testBoard[move.toY][move.toX]) === 1 && (move.toY === 0 || move.toY === 7)) {
                testBoard[move.toY][move.toX] *= 5;
            }
            if (difficulty === 2 && time > 60000) {
                move.score = deepSearch(testBoard, 3, col, alpha, Infinity, 0);
            } else move.score = fastSearch(testBoard, 1, col)
            if (move.score > alpha) alpha = move.score;
        }
        bestMove = botMoves[0]
        for (let i = 1; i < botMoves.length; i++) {
            if (botMoves[i].score > bestMove.score) {
                bestMove = botMoves[i];
            }
        }
    }

    let pieceType = Math.abs(board[bestMove.fromY][bestMove.fromX]);
    let captured = board[bestMove.toY][bestMove.toX] !== 0;
    let enPassantCapture = pieceType === 1 && bestMove.toX !== bestMove.fromX && board[bestMove.toY][bestMove.toX] === 0;
    if (enPassantCapture) {
        board[bestMove.fromY][bestMove.toX] = 0;
        captured = true;
    }
    board[bestMove.toY][bestMove.toX] = board[bestMove.fromY][bestMove.fromX];
    board[bestMove.fromY][bestMove.fromX] = 0;
    let promoted = pieceType === 1 && (bestMove.toY === 0 || bestMove.toY === 7);
    if (promoted) {
        board[bestMove.toY][bestMove.toX] *= 5;
    }
    if (pieceType === 6 && Math.abs(bestMove.toX - bestMove.fromX) === 2) {
        if (bestMove.toX > bestMove.fromX) {
            board[bestMove.fromY][bestMove.toX - 1] = board[bestMove.fromY][7];
            board[bestMove.fromY][7] = 0;
        } else {
            board[bestMove.fromY][bestMove.toX + 1] = board[bestMove.fromY][0];
            board[bestMove.fromY][0] = 0;
        }
        bKingCastle = false;
    }
    if (pieceType === 1 && Math.abs(bestMove.toY - bestMove.fromY) === 2) {
        enPassantX = bestMove.toX;
        enPassantY = bestMove.fromY + 1;
    } else {
        enPassantX = -1;
        enPassantY = -1;
    }

    let result = {
        board: board,
        moveName: formatMove(pieceType, bestMove.fromX, bestMove.toY, bestMove.toX, captured, promoted ? "Q" : ""),
        enPassantX: enPassantX,
        enPassantY: enPassantY,
        bKingCastle: bKingCastle,
        bRCastle: bRCastle,
        bLCastle: bLCastle
    };
    self.postMessage(result);
}

function botLoop() {
    if (turn === 1 && col === -1 || turn === 2 && col === 1) {
        if (!working) {
            botMove();
            working = true;
        }
    }
}

setInterval(botLoop, 1000)