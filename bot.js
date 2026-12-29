let possibleMoves = 0;
let board;
let col;
let turn;
let difficulty;
let enPassantX;
let enPassantY;
let bKingCastle;
let bRCastle;
let bLCastle;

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
    console.log(numOfPossibleMoves(col * -1));
}

function numOfPossibleMoves(colr) {
    possibleMoves = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c] * colr > 0) {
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
                    kingClicking(c, r, colr, board);
                }
            }
        }
    }
    return possibleMoves;
}

function pawnClicking(x, y, colr, cBoard) {
    if (cBoard[y - 1 * colr * col][x] === 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x, colr)) {
        possibleMoves++;
    }
    if ((cBoard[y - 1 * colr * col][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x + 1, colr)) || (cBoard[y][enPassantX] === -1 * colr && y - 1 * colr * col === enPassantY && x + 1 === enPassantX && !leavesKingInCheckEnPassant(y, x, y - 1 * col * colr, x + 1, colr))) {
        possibleMoves++;
    }
    if ((cBoard[y - 1 * colr * col][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x - 1, colr)) || (cBoard[y][enPassantX] === -1 * colr && y - 1 * colr * col === enPassantY && x - 1 === enPassantX && !leavesKingInCheckEnPassant(y, x, y - 1 * col * colr, x - 1, colr))) {
        possibleMoves++;
    }
    if (y === (colr === col ? 6 : 1) && cBoard[y - 1 * colr * col][x] === 0 && cBoard[y - 2 * colr * col][x] === 0 && !leavesKingInCheck(y, x, y - 2 * colr * col, x, colr)) {
        possibleMoves++;
    }
    return;
}
function rookClicking(x, y, colr, cBoard) {
    // down
    for (let i = 1; i < cBoard.length; i++) {
        if (y + i >= 8 || cBoard[y + i][x] !== 0) {
            if (y + i < 8 && y + i > 0 && cBoard[y + i][x] * colr < 0 && !leavesKingInCheck(y, x, y + i, x, colr)) {
                possibleMoves++;
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x, colr)) {
            possibleMoves++;
        }
    }
    // up
    for (let i = 1; i < cBoard.length; i++) {
        if (y - i < 0 || cBoard[y - i][x] !== 0) {
            if (y - i >= 0 && y - i < 8 && cBoard[y - i][x] * colr < 0 && !leavesKingInCheck(y, x, y - i, x, colr)) {
                possibleMoves++;
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x, colr)) {
            possibleMoves++;
        }
    }
    // right
    for (let i = 1; i < cBoard[0].length; i++) {
        if (x + i >= 8 || cBoard[y][x + i] !== 0) {
            if (x + i < 8 && x + i >= 0 && cBoard[y][x + i] * colr < 0 && !leavesKingInCheck(y, x, y, x + i, colr)) {
                possibleMoves++;
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y, x + i, colr)) {
            possibleMoves++;
        }
    }
    // left
    for (let i = 1; i < cBoard[0].length; i++) {
        if (x - i < 0 || cBoard[y][x - i] !== 0) {
            if (x - i >= 0 && x - i < 8 && cBoard[y][x - i] * colr < 0 && !leavesKingInCheck(y, x, y, x - i, colr)) {
                possibleMoves++;
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y, x - i, colr)) {
            possibleMoves++;
        }
    }
    return;
}
function knightClicking(x, y, colr, cBoard) {
    // up
    // left
    if (y - 2 >= 0 && x - 1 >= 0 && cBoard[y - 2][x - 1] === 0) {
        if (!leavesKingInCheck(y, x, y - 2, x - 1, colr)) {
            possibleMoves++;
        }
    } else if (y - 2 >= 0 && x - 1 >= 0 && cBoard[y - 2][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y - 2, x - 1, colr)) {
        possibleMoves++;
    }
    
    // right
    if (x + 1 < 8 && y - 2 >= 0 && cBoard[y - 2][x + 1] === 0) {
        if (!leavesKingInCheck(y, x, y - 2, x + 1, colr)) {
            possibleMoves++;
        }
    } else if (x + 1 < 8 && y - 2 >= 0 && cBoard[y - 2][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y - 2, x + 1, colr)) {
        possibleMoves++;
    }
    
    // down
    // left
    if (y + 2 < 8 && x - 1 >= 0 && cBoard[y + 2][x - 1] === 0) {
        if (!leavesKingInCheck(y, x, y + 2, x - 1, colr)) {
            possibleMoves++;
        }
    } else if (y + 2 < 8 && x - 1 >= 0 && cBoard[y + 2][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y + 2, x - 1, colr)) {
        possibleMoves++;
    }
    
    // right
    if (y + 2 < 8 && x + 1 < 8 && cBoard[y + 2][x + 1] === 0) {
        if (!leavesKingInCheck(y, x, y + 2, x + 1, colr)) {
            possibleMoves++;
        }
    } else if (y + 2 < 8 && x + 1 < 8 && cBoard[y + 2][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y + 2, x + 1, colr)) {
        possibleMoves++;
    }
    
    // right
    // up
    if (y - 1 >= 0 && x + 2 < 8 && cBoard[y - 1][x + 2] === 0) {
        if (!leavesKingInCheck(y, x, y - 1, x + 2, colr)) {
            possibleMoves++;
        }
    } else if (y - 1 >= 0 && x + 2 < 8 && cBoard[y - 1][x + 2] * colr < 0 && !leavesKingInCheck(y, x, y - 1, x + 2, colr)) {
        possibleMoves++;
    }
    
    // down
    if (y + 1 < 8 && x + 2 < 8 && cBoard[y + 1][x + 2] === 0) {
        if (!leavesKingInCheck(y, x, y + 1, x + 2, colr)) {
            possibleMoves++;
        }
    } else if (y + 1 < 8 && x + 2 < 8 && cBoard[y + 1][x + 2] * colr < 0 && !leavesKingInCheck(y, x, y + 1, x + 2, colr)) {
        possibleMoves++;
    }
    
    // left
    // up
    if (y - 1 >= 0 && x - 2 >= 0 && cBoard[y - 1][x - 2] === 0) {
        if (!leavesKingInCheck(y, x, y - 1, x - 2, colr)) {
            possibleMoves++;
        }
    } else if (y - 1 >= 0 && x - 2 >= 0 && cBoard[y - 1][x - 2] * colr < 0 && !leavesKingInCheck(y, x, y - 1, x - 2, colr)) {
        possibleMoves++;
    }
    
    // down
    if (y + 1 < 8 && x - 2 >= 0 && cBoard[y + 1][x - 2] === 0) {
        if (!leavesKingInCheck(y, x, y + 1, x - 2, colr)) {
            possibleMoves++;
        }
    } else if (y + 1 < 8 && x - 2 >= 0 && cBoard[y + 1][x - 2] * colr < 0 && !leavesKingInCheck(y, x, y + 1, x - 2, colr)) {
        possibleMoves++;
    }
}
function bishopClicking(x, y, colr, cBoard) {
    // up right
    for (let i = 1; i < cBoard.length; i++) {
        if (x + i >= 8 || y - i < 0 || cBoard[y - i][x + i] !== 0) {
            if (x + i < 8 && y - i >= 0 && cBoard[y - i][x + i] * colr < 0 && !leavesKingInCheck(y, x, y - i, x + i, colr)) {
                possibleMoves++;
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x + i, colr)) {
            possibleMoves++;
        }
    }
    // up left
    for (let i = 1; i < cBoard.length; i++) {
        if (x - i < 0 || y - i < 0 || cBoard[y - i][x - i] !== 0) {
            if (x - i >= 0 && y - i >= 0 && cBoard[y - i][x - i] * colr < 0 && !leavesKingInCheck(y, x, y - i, x - i, colr)) {
                possibleMoves++;
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x - i, colr)) {
            possibleMoves++;
        }
    }
    // down right
    for (let i = 1; i < cBoard.length; i++) {
        if (x + i >= 8 || y + i >= 8 || cBoard[y + i][x + i] !== 0) {
            if (x + i < 8 && y + i < 8 && cBoard[y + i][x + i] * colr < 0 && !leavesKingInCheck(y, x, y + i, x + i, colr)) {
                possibleMoves++;
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x + i, colr)) {
            possibleMoves++;
        }
    }
    // down left
    for (let i = 1; i < cBoard.length; i++) {
        if (x - i < 0 || y + i >= 8 || cBoard[y + i][x - i] !== 0) {
            if (x - i >= 0 && y + i < 8 && cBoard[y + i][x - i] * colr < 0 && !leavesKingInCheck(y, x, y + i, x - i, colr)) {
                possibleMoves++;
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x - i, colr)) {
            possibleMoves++;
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
                if (!leavesKingInCheck(y, x, y + r, x + c, colr)) {
                    possibleMoves++;
                }
            } else if (y + r >= 0 && y + r <= 7 && x + c >= 0 && x + c <= 7 && cBoard[y + r][x + c] * colr < 0 && !leavesKingInCheck(y, x, y + r, x + c, colr)) {
                possibleMoves++;
            }
        }
    }
    if (colr === col * -1 && bKingCastle && !checkCheck(colr, board)) {
        if (bRCastle && board[0][7] === 2 * colr && cBoard[y][x + 1] === 0 && cBoard[y][x + 2] === 0 && (col === 1 || cBoard[y][x + 3] === 0)) {
            if (!leavesKingInCheck(y, x, y, x + 2, colr) && !leavesKingInCheck(y, x, y, x + 1, colr)) {
                possibleMoves++;
            }
        }
        if (bLCastle && cBoard[0][0] === 2 * colr && cBoard[y][x - 1] === 0 && cBoard[y][x - 2] === 0 && (col === -1 || cBoard[y][x - 3] === 0)) {
            if (!leavesKingInCheck(y, x, y, x - 2, colr) && !leavesKingInCheck(y, x, y, x - 1, colr)) {
                possibleMoves++;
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

function leavesKingInCheck(fromY, fromX, toY, toX, colr) {
    let boardCopy = structuredClone(board);
    boardCopy[toY][toX] = boardCopy[fromY][fromX];
    boardCopy[fromY][fromX] = 0;
    return checkCheck(colr, boardCopy);
}

function leavesKingInCheckEnPassant(fromY, fromX, toY, toX, colr) {
    let boardCopy = structuredClone(board);
    boardCopy[toY][toX] = boardCopy[fromY][fromX];
    boardCopy[fromY][fromX] = 0;
    boardCopy[fromY][toX] = 0;
    return checkCheck(colr, boardCopy);
}

function checkForCheckmate(colr) {
    if (!checkCheck(1 * colr, board)) return false;
    possibleMoves = 0;
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[0].length; c++) {
            if (board[r][c] === 1 * colr) {
                pawnClicking(c, r, false, colr);
            } else if (board[r][c] === 2 * colr) {
                rookClicking(c, r, false, colr);
            } else if (board[r][c] === 3 * colr) {
                knightClicking(c, r, false, colr);
            } else if (board[r][c] === 4 * colr) {
                bishopClicking(c, r, false, colr);
            } else if (board[r][c] === 5 * colr) {
                queenClicking(c, r, false, colr);
            } else if (board[r][c] === 6 * colr) {
                kingClicking(c, r, false, colr)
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
                pawnClicking(c, r, false, colr);
            } else if (board[r][c] === 2 * colr) {
                rookClicking(c, r, false, colr);
            } else if (board[r][c] === 3 * colr) {
                knightClicking(c, r, false, colr);
            } else if (board[r][c] === 4 * colr) {
                bishopClicking(c, r, false, colr);
            } else if (board[r][c] === 5 * colr) {
                queenClicking(c, r, false, colr);
            } else if (board[r][c] === 6 * colr) {
                kingClicking(c, r, false, colr)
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
