const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let tileSize = (canvas.height / 8);
let boardSize = tileSize * 8;
// let boardX = (canvas.width - boardSize) / 2;
let boardX = 0;
let mouseX = -1;
let mouseY = -1;
let botThinking = false;
let turn = 1;
let winner = 0; // 0 no one, 1 white, -1 black, 2 tie
let promote = false;
let num = 0;
let moveIndex = 0;
// Ignore it. It doesn't do much
let col = 1;
// 1 = white -1 = black
let possibleMoves = 0;
let board;
if (col === 1) {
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

let history = [structuredClone(board)];
let moves = 0; // for 50 move rule that's really 100
let preMoves = 0; // for 50 move rule that's really 100


// for castling
let pKingCastle = true;
let pRCastle = true;
let pLCastle = true;
let bKingCastle = true;
let bRCastle = true;
let bLCastle = true;

let enPassantX = -1;
let enPassantY = -1;

let pawnClick = false;
let rookClick = false;
let knightClick = false;
let bishopClick = false;
let queenClick = false;
let kingClick = false;
let pieceX = -1;
let pieceY = -1;
let pieceClick = false;
let positions = [getPositionKey()];

let promoFromC = -1;
let promoCaptured = false;
let moveLog = [];
let stateHistory = [];
function saveState() {
    stateHistory.push({
        turn: turn,
        moves: moves,
        positions: structuredClone(positions),
        enPassantX: enPassantX,
        enPassantY: enPassantY,
        pKingCastle: pKingCastle,
        pRCastle: pRCastle,
        pLCastle: pLCastle,
        bKingCastle: bKingCastle,
        bRCastle: bRCastle,
        bLCastle: bLCastle
    });
}
saveState();


function reset() {
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[r].length; c++) {
            board[r][c] = 0;
        }
    }
    turn = 1;
    winner = 0;
    return;
}



function botMove() {
    // move
}

// tilesize / 8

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
function drawPawn(x, y, color) {
    ctx.font = (tileSize * 0.8) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (color === "white") {
        ctx.fillStyle = "white";
        ctx.font = (tileSize * 0.7) + "px sans-serif";
        ctx.fillText("\u265F", x + tileSize / 2, y + tileSize / 2 + 2);
        ctx.fillStyle = "black";
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillText("\u2659", x + tileSize / 2, y + tileSize / 2);
    } else {
        ctx.fillStyle = "black";
        ctx.fillText("\u265F", x + tileSize / 2, y + tileSize / 2);
    }
}
function drawRook(x, y, color) {
    ctx.font = (tileSize * 0.8) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (color === "white") {
        ctx.fillStyle = "white";
        ctx.font = (tileSize * 0.7) + "px sans-serif";
        ctx.fillText("\u265C", x + tileSize / 2, y + tileSize / 2 + 2);
        ctx.fillStyle = "black";
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillText("\u2656", x + tileSize / 2, y + tileSize / 2);
    } else {
        ctx.fillStyle = "black";
        ctx.fillText("\u265C", x + tileSize / 2, y + tileSize / 2);
    }
}
function drawKnight(x, y, color) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (color === "white") {
        ctx.fillStyle = "white";
        ctx.font = (tileSize * 0.7) + "px sans-serif";
        ctx.fillText("\u265E", x + tileSize / 2, y + tileSize / 2 + 2);
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillStyle = "black";
        ctx.fillText("\u2658", x + tileSize / 2, y + tileSize / 2);
    } else {
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillStyle = "black";
        ctx.fillText("\u265E", x + tileSize / 2, y + tileSize / 2);
    }
}
function drawBishop(x, y, color) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (color === "white") {
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillStyle = "white";
        ctx.fillText("\u265D", x + tileSize / 2, y + tileSize / 2);
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillStyle = "black";
        ctx.fillText("\u2657", x + tileSize / 2, y + tileSize / 2);
    } else {
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillStyle = "black";
        ctx.fillText("\u265D", x + tileSize / 2, y + tileSize / 2);
    }
}
function drawQueen(x, y, color) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (color === "white") {
        ctx.font = (tileSize * 0.7) + "px sans-serif";
        ctx.fillStyle = "white";
        ctx.fillText("\u265B", x + tileSize / 2, y + tileSize / 2 + 2);
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillStyle = "black";
        ctx.fillText("\u2655", x + tileSize / 2, y + tileSize / 2);
    } else {
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillStyle = "black";
        ctx.fillText("\u265B", x + tileSize / 2, y + tileSize / 2);
    }
}
function drawKing(x, y, color) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (color === "white") {
        ctx.fillStyle = "white";
        ctx.font = (tileSize * 0.7) + "px sans-serif";
        ctx.fillText("\u265A", x + tileSize / 2, y + tileSize / 2);
        ctx.fillStyle = "black";
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillText("\u2654", x + tileSize / 2, y + tileSize / 2);
    } else {
        ctx.fillStyle = "black";
        ctx.font = (tileSize * 0.8) + "px sans-serif";
        ctx.fillText("\u265A", x + tileSize / 2, y + tileSize / 2);
    }
}

// if (moveIndex !== history.length - 1) return;
function pawnClicking(x, y, draw, colr) {
    if (y === (colr === col ? 0 : 7) || moveIndex !== history.length - 1) return;
    if (board[y - 1 * colr * col][x] === 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x, colr)) {
        if (draw) {
            ctx.beginPath();
            ctx.arc(x * tileSize + boardX + tileSize / 2, (y - 1) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
            ctx.fill();
        }
        possibleMoves++;
    }
    if ((board[y - 1 * colr * col][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x + 1, colr)) || (y - 1 * colr * col === enPassantY && x + 1 === enPassantX && !leavesKingInCheckEnPassant(y, x, y - 1 * col * colr, x + 1, colr))) {
        if (draw) {
            drawHollowRect((x + 1) * tileSize + boardX, (y - 1) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
        possibleMoves++;
    }
    if ((board[y - 1 * colr * col][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x - 1, colr)) || (y - 1 * colr * col === enPassantY && x - 1 === enPassantX && !leavesKingInCheckEnPassant(y, x, y - 1 * col * colr, x - 1, colr))) {
        if (draw) {
            drawHollowRect((x - 1) * tileSize + boardX, (y - 1) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
        possibleMoves++;
    }
    if (y === (colr === col ? 6 : 1) && board[y - 1 * colr * col][x] === 0 && board[y - 2 * colr * col][x] === 0 && !leavesKingInCheck(y, x, y - 2 * colr * col, x, colr)) {
        if (draw) {
            ctx.beginPath();
            ctx.arc(x * tileSize + boardX + tileSize / 2, (y - 2) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
            ctx.fill();
        }
        possibleMoves++;
    }
    return;
}

function rookClicking(x, y, draw, colr) {
    if (moveIndex !== history.length - 1) return;
    // down
    for (let i = 1; i < board.length; i++) {
        if (y + i >= 8 || board[y + i][x] !== 0) {
            if (y + i < 8 && y + i > 0 && board[y + i][x] * colr < 0 && !leavesKingInCheck(y, x, y + i, x, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect(x * tileSize + boardX, (y + i) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
                }
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc(x * tileSize + boardX + tileSize / 2, (y + i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    }
    // up
    for (let i = 1; i < board.length; i++) {
        if (y - i < 0 || board[y - i][x] !== 0) {
            if (y - i >= 0 && y - i < 8 && board[y - i][x] * colr < 0 && !leavesKingInCheck(y, x, y - i, x, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect(x * tileSize + boardX, (y - i) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
                }
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc(x * tileSize + boardX + tileSize / 2, (y - i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    }
    // right
    for (let i = 1; i < board[0].length; i++) {
        if (x + i >= 8 || board[y][x + i] !== 0) {
            if (x + i < 8 && x + i >= 0 && board[y][x + i] * colr < 0 && !leavesKingInCheck(y, x, y, x + i, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect((x + i) * tileSize + boardX, y * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
                }
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y, x + i, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x + i) * tileSize + tileSize / 2 + boardX, y * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    }
    // left
    for (let i = 1; i < board[0].length; i++) {
        if (x - i < 0 || board[y][x - i] !== 0) {
            if (x - i >= 0 && x - i < 8 && board[y][x - i] * colr < 0 && !leavesKingInCheck(y, x, y, x - i, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect((x - i) * tileSize + boardX, y * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
                }
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y, x - i, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x - i) * tileSize + tileSize / 2 + boardX, y * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    }
    return;
}
function knightClicking(x, y, draw, colr) {
    if (moveIndex !== history.length - 1) return;
    // up
    // left
    if (y - 2 >= 0 && x - 1 >= 0 && board[y - 2][x - 1] === 0) {
        if (!leavesKingInCheck(y, x, y - 2, x - 1, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x - 0.5) * tileSize + boardX, (y - 1.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    } else if (y - 2 >= 0 && x - 1 >= 0 && board[y - 2][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y - 2, x - 1, colr)) {
        possibleMoves++;
        if (draw) {
            drawHollowRect((x - 1) * tileSize + boardX, (y - 2) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
    }
    
    // right
    if (x + 1 < 8 && y - 2 >= 0 && board[y - 2][x + 1] === 0) {
        if (!leavesKingInCheck(y, x, y - 2, x + 1, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x + 1.5) * tileSize + boardX, (y - 1.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    } else if (x + 1 < 8 && y - 2 >= 0 && board[y - 2][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y - 2, x + 1, colr)) {
        possibleMoves++;
        if (draw) {
            drawHollowRect((x + 1) * tileSize + boardX, (y - 2) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
    }
    
    // down
    // left
    if (y + 2 < 8 && x - 1 >= 0 && board[y + 2][x - 1] === 0) {
        if (!leavesKingInCheck(y, x, y + 2, x - 1, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x - 0.5) * tileSize + boardX, (y + 2.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    } else if (y + 2 < 8 && x - 1 >= 0 && board[y + 2][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y + 2, x - 1, colr)) {
        possibleMoves++;
        if (draw) {
            drawHollowRect((x - 1) * tileSize + boardX, (y + 2) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
    }
    
    // right
    if (y + 2 < 8 && x + 1 < 8 && board[y + 2][x + 1] === 0) {
        if (!leavesKingInCheck(y, x, y + 2, x + 1, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x + 1.5) * tileSize + boardX, (y + 2.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    } else if (y + 2 < 8 && x + 1 < 8 && board[y + 2][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y + 2, x + 1, colr)) {
        possibleMoves++;
        if (draw) {
            drawHollowRect((x + 1) * tileSize + boardX, (y + 2) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
    }
    
    // right
    // up
    if (y - 1 >= 0 && x + 2 < 8 && board[y - 1][x + 2] === 0) {
        if (!leavesKingInCheck(y, x, y - 1, x + 2, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x + 2.5) * tileSize + boardX, (y - 0.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    } else if (y - 1 >= 0 && x + 2 < 8 && board[y - 1][x + 2] * colr < 0 && !leavesKingInCheck(y, x, y - 1, x + 2, colr)) {
        possibleMoves++;
        if (draw) {
            drawHollowRect((x + 2) * tileSize + boardX, (y - 1) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
    }
    
    // down
    if (y + 1 < 8 && x + 2 < 8 && board[y + 1][x + 2] === 0) {
        if (!leavesKingInCheck(y, x, y + 1, x + 2, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x + 2.5) * tileSize + boardX, (y + 1.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    } else if (y + 1 < 8 && x + 2 < 8 && board[y + 1][x + 2] * colr < 0 && !leavesKingInCheck(y, x, y + 1, x + 2, colr)) {
        possibleMoves++;
        if (draw) {
            drawHollowRect((x + 2) * tileSize + boardX, (y + 1) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
    }
    
    // left
    // up
    if (y - 1 >= 0 && x - 2 >= 0 && board[y - 1][x - 2] === 0) {
        if (!leavesKingInCheck(y, x, y - 1, x - 2, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x - 1.5) * tileSize + boardX, (y - 0.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    } else if (y - 1 >= 0 && x - 2 >= 0 && board[y - 1][x - 2] * colr < 0 && !leavesKingInCheck(y, x, y - 1, x - 2, colr)) {
        possibleMoves++;
        if (draw) {
            drawHollowRect((x - 2) * tileSize + boardX, (y - 1) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
    }
    
    // down
    if (y + 1 < 8 && x - 2 >= 0 && board[y + 1][x - 2] === 0) {
        if (!leavesKingInCheck(y, x, y + 1, x - 2, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x - 1.5) * tileSize + boardX, (y + 1.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    } else if (y + 1 < 8 && x - 2 >= 0 && board[y + 1][x - 2] * colr < 0 && !leavesKingInCheck(y, x, y + 1, x - 2, colr)) {
        possibleMoves++;
        if (draw) {
            drawHollowRect((x - 2) * tileSize + boardX, (y + 1) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
    }
}
function bishopClicking(x, y, draw, colr) {
    if (moveIndex !== history.length - 1) return;
    // up right
    for (let i = 1; i < board.length; i++) {
        if (x + i >= 8 || y - i < 0 || board[y - i][x + i] !== 0) {
            if (x + i < 8 && y - i >= 0 && board[y - i][x + i] * colr < 0 && !leavesKingInCheck(y, x, y - i, x + i, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect((x + i) * tileSize + boardX, (y - i) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
                }
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x + i, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x + i) * tileSize + boardX + tileSize / 2, (y - i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    }
    // up left
    for (let i = 1; i < board.length; i++) {
        if (x - i < 0 || y - i < 0 || board[y - i][x - i] !== 0) {
            if (x - i >= 0 && y - i >= 0 && board[y - i][x - i] * colr < 0 && !leavesKingInCheck(y, x, y - i, x - i, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect((x - i) * tileSize + boardX, (y - i) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
                }
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y - i, x - i, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x - i) * tileSize + boardX + tileSize / 2, (y - i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    }
    // down right
    for (let i = 1; i < board.length; i++) {
        if (x + i >= 8 || y + i >= 8 || board[y + i][x + i] !== 0) {
            if (x + i < 8 && y + i < 8 && board[y + i][x + i] * colr < 0 && !leavesKingInCheck(y, x, y + i, x + i, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect((x + i) * tileSize + boardX, (y + i) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
                }
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x + i, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x + i) * tileSize + boardX + tileSize / 2, (y + i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    }
    // down left
    for (let i = 1; i < board.length; i++) {
        if (x - i < 0 || y + i >= 8 || board[y + i][x - i] !== 0) {
            if (x - i >= 0 && y + i < 8 && board[y + i][x - i] * colr < 0 && !leavesKingInCheck(y, x, y + i, x - i, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect((x - i) * tileSize + boardX, (y + i) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
                }
            }
            break;
        }
        if (!leavesKingInCheck(y, x, y + i, x - i, colr)) {
            possibleMoves++;
            if (draw) {
                ctx.beginPath();
                ctx.arc((x - i) * tileSize + boardX + tileSize / 2, (y + i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
            }
        }
    }
}
// drawHollowRect(x * tileSize + boardX, y * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
function queenClicking(x, y, draw, colr) {
    rookClicking(x, y, draw, colr);
    bishopClicking(x, y, draw, colr);
    return;
}
function kingClicking(x, y, draw, colr) {
    if (moveIndex !== history.length - 1) return;
    for (let r = -1; r < 2; r++) {
        for (let c = -1; c < 2; c++) {
            if (y + r >= 0 && y + r <= 7 && x + c >= 0 && x + c <= 7 && board[y + r][x + c] === 0) {
                if (!leavesKingInCheck(y, x, y + r, x + c, colr)) {
                    possibleMoves++;
                    if (draw) {
                        ctx.beginPath();
                        ctx.arc((x + c + 0.5) * tileSize + boardX, (y + r + 0.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                        ctx.fill();
                    }
                }
            } else if (y + r >= 0 && y + r <= 7 && x + c >= 0 && x + c <= 7 && board[y + r][x + c] * colr < 0 && !leavesKingInCheck(y, x, y + r, x + c, colr)) {
                possibleMoves++;
                if (draw) {
                    drawHollowRect((x + c) * tileSize + boardX, (y + r) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)")
                }
            }
        }
    }
    if (colr === col && pKingCastle && !checkCheck(colr, board)) {
        if (pRCastle && board[7][7] === 2 * colr && board[y][x + 1] === 0 && board[y][x + 2] === 0 && (col === 1 || board[y][x + 3] === 0)) {
            if (!leavesKingInCheck(y, x, y, x + 2, colr) && !leavesKingInCheck(y, x, y, x + 1, colr)) {
                possibleMoves++;
                if (draw) {
                    ctx.beginPath();
                    ctx.arc((x + 2) * tileSize + boardX + tileSize / 2 , y * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                    ctx.fill();
                }
            }
        }
        if (pLCastle && board[7][0] === 2 * colr && board[y][x - 1] === 0 && board[y][x - 2] === 0 && (col === -1 || board[y][x - 3] === 0)) {
            if (!leavesKingInCheck(y, x, y, x - 2, colr) && !leavesKingInCheck(y, x, y, x - 1, colr)) {
                possibleMoves++;
                if (draw) {
                    ctx.beginPath();
                    ctx.arc((x - 2) * tileSize + boardX + tileSize / 2 , y * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
                    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                    ctx.fill();
                }
            }
        }
    }
    return;
}


function clicksToFalse() {
    pawnClick = false;
    rookClick = false;
    knightClick = false;
    bishopClick = false;
    queenClick = false;
    kingClick = false;
    pieceClick = false;
}


function pawnMove(r, c) {
    let boardCopy = structuredClone(board);
    preMoves = moves;
    if (r !== pieceY - 1 && r !== pieceY - 2) return;
    if (r === pieceY - 2 && pieceY === 6 && board[pieceY - 1][pieceX] === 0 && board[pieceY - 2][pieceX] === 0 && pieceX === c) {
        boardCopy[r][c] = 1 * col;
        preMoves = 0;
    } else if (r === pieceY - 1 && board[pieceY - 1][pieceX] === 0 && pieceX === c) {
        boardCopy[pieceY - 1][pieceX] = 1 * col;
        preMoves = 0;
    } else if (r === pieceY - 1 && board[pieceY - 1][pieceX - 1] * col < 0 && c === pieceX - 1) {
        boardCopy[pieceY - 1][pieceX - 1] = 1 * col;
        preMoves = 0;
    } else if (r === pieceY - 1 && board[pieceY - 1][pieceX + 1] * col < 0 && c === pieceX + 1) {
        boardCopy[pieceY - 1][pieceX + 1] = 1 * col;
        preMoves = 0;
    } else if (r === pieceY - 1 && r === enPassantY && c === enPassantX && (c === pieceX - 1 || c === pieceX + 1)) {
        boardCopy[enPassantY][enPassantX] = 1 * col;
        boardCopy[pieceY][c] = 0;
        preMoves = 0;
    } else return;
    boardCopy[pieceY][pieceX] = 0;
    if (checkCheck(col, boardCopy)) return;
    let captured = board[r][c] !== 0 || (r === enPassantY && c === enPassantX);
    let fromC = pieceX;
    board = boardCopy;
    if (r === pieceY - 2) {
        enPassantX = c;
        enPassantY = 5
    } else {
        enPassantX = -1;
        enPassantY = -1;
    }
    history.push(structuredClone(board));
    moveIndex = history.length - 1;
    pieceX = -1;
    pieceY = -1;
    if (r !== 0) {
        moves = preMoves;
        if (turn === 1) {
            turn = 2;
        } else turn = 1;
        moveLog.push(formatMove(1, fromC, r, c, captured));
        endMove();
    } else {
        promoFromC = fromC;
        promoCaptured = captured;
    }
    clicksToFalse();
    return;
}
function rookMove(r, c) {
    preMoves = moves;
    let boardCopy = structuredClone(board);
    let con = true;
    let moved = false;
    if (r !== pieceY && c !== pieceX) return;
    if (r === pieceY) {
        if (c > pieceX) {
            for (let i = 1; i < boardCopy.length - pieceX; i++) {
                if (con) {
                    if (boardCopy[pieceY][pieceX + i] !== 0) {
                        if (c === pieceX + i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5 * col;
                            } else {
                                boardCopy[r][c] = 2 * col;
                            }
                            moved = true;
                            preMoves = 0;
                        }
                        con = false;
                    } else {
                        if (c === pieceX + i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5 * col;
                            } else {
                                boardCopy[r][c] = 2 * col;
                            }
                            preMoves++;
                            moved = true;
                            con = false;
                        }
                    }
                }
            }
        } else {
            for (let i = 1; i <= pieceX; i++) {
                if (con) {
                    if (boardCopy[pieceY][pieceX - i] !== 0) {
                        if (c === pieceX - i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5 * col;
                            } else {
                                boardCopy[r][c] = 2 * col;
                            }
                            preMoves = 0;
                            moved = true;
                        }
                        con = false;
                    } else {
                        if (c === pieceX - i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5 * col;
                            } else {
                                boardCopy[r][c] = 2 * col;
                            }
                            preMoves++;
                            moved = true;
                            con = false;
                        }
                    }
                }
            }
        }
    } else {
        if (r > pieceY) {
            for (let i = 1; i < boardCopy.length - pieceY; i++) {
                if (con) {
                    if (boardCopy[pieceY + i][pieceX] !== 0) {
                        if (r === pieceY + i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5 * col
                            } else {
                                boardCopy[r][c] = 2 * col;
                            }
                            preMoves = 0;
                            moved = true;
                        }
                        con = false;
                    } else {
                        if (r === pieceY + i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5 * col;
                            } else {
                                boardCopy[r][c] = 2 * col;
                            }
                            preMoves++;
                            moved = true;
                            con = false;
                        }
                    }
                }
            }
        } else {
            for (let i = 1; i <= pieceY; i++) {
                if (con) {
                    if (boardCopy[pieceY - i][pieceX] !== 0) {
                        if (r === pieceY - i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5 * col;
                            } else {
                                boardCopy[r][c] = 2 * col;
                            }
                            preMoves = 0;
                            moved = true;
                        }
                        con = false;
                    } else {
                        if (r === pieceY - i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5 * col;
                            } else {
                                boardCopy[r][c] = 2 * col;
                            }
                            preMoves++;
                            moved = true;
                            con = false;
                        }
                    }
                }
            }
        }
    }
    if (!moved) return;
    boardCopy[pieceY][pieceX] = 0;
    if (checkCheck(col, boardCopy)) return;
    if (pieceX === 0 && pieceY === 7) pLCastle = false;
    if (pieceX === 7 && pieceY === 7) pRCastle = false;
    moveLog.push(formatMove(queenClick ? 5 : 2, pieceX, r, c, board[r][c] !== 0));
    board = boardCopy;
    history.push(structuredClone(board));
    moveIndex = history.length - 1;
    moves = preMoves;
    enPassantX = -1;
    enPassantY = -1;
    pieceX = -1;
    pieceY = -1;
    if (turn === 1) {
        turn = 2;
    } else turn = 1;
    clicksToFalse();
    endMove();
    return;
}
function knightMove(r, c) {
    preMoves = moves;
    let boardCopy = structuredClone(board);
    if (r === pieceY - 2 && c === pieceX - 1) {
        // up
        // left
        if (boardCopy[r][c] * col > 0) return;
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 3 * col;
    } else if (r === pieceY - 2 && c === pieceX + 1) {
        // right
        if (boardCopy[r][c] * col > 0) return;
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 3 * col;
    } else if (r === pieceY + 2 && c === pieceX - 1) {
        // down
        // left
        if (boardCopy[r][c] * col > 0) return;
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 3 * col;
    } else if (r === pieceY + 2 && c === pieceX + 1) {
        // right
        if (boardCopy[r][c] * col > 0) return;
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 3 * col;
    } else if (r === pieceY - 1 && c === pieceX + 2) {
        // right
        // up
        if (boardCopy[r][c] * col > 0) return;
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 3 * col;
    } else if (r === pieceY + 1 && c === pieceX + 2) {
        // down
        if (boardCopy[r][c] * col > 0) return;
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 3 * col;
    } else if (r === pieceY - 1 && c === pieceX - 2) {
        // left
        // up
        if (boardCopy[r][c] * col > 0) return;
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 3 * col;
    } else if (r === pieceY + 1 && c === pieceX - 2) {
        // down
        if (boardCopy[r][c] * col > 0) return;
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 3 * col;
    } else return;
    
    boardCopy[pieceY][pieceX] = 0;
    if (checkCheck(col, boardCopy)) return;
    moveLog.push(formatMove(3, pieceX, r, c, board[r][c] !== 0));
    board = boardCopy;
    history.push(structuredClone(board));
    moves = preMoves;
    moveIndex = history.length - 1;
    enPassantX = -1;
    enPassantY = -1;
    pieceX = -1;
    pieceY = -1;
    if (turn === 1) {
        turn = 2;
    } else turn = 1;
    clicksToFalse();
    endMove();
    return;
}
function bishopMove(r, c) {
    let boardCopy = structuredClone(board);
    let moved = false;
    preMoves = moves;
    if (Math.abs(r - pieceY) === Math.abs(c - pieceX)) {
        // up right
        if (r < pieceY && c > pieceX) {
            for (let i = 1; i < boardCopy.length; i++) {
                if (pieceY - i === r && pieceX + i === c && boardCopy[pieceY - i][pieceX + i] * col <= 0) {
                    if (boardCopy[r][c] === 0) {
                        preMoves++;
                    } else preMoves = 0;
                    if (queenClick) {
                        boardCopy[r][c] = 5 * col;
                    } else {
                        boardCopy[r][c] = 4 * col;
                    }
                    moved = true;
                }
                if (boardCopy[pieceY - i][pieceX + i] !== 0) break;
            }
            // up left
        } else if (r < pieceY && c < pieceX) {
            for (let i = 1; i < boardCopy.length; i++) {
                if (pieceY - i === r && pieceX - i === c && boardCopy[pieceY - i][pieceX - i] * col <= 0) {
                    if (boardCopy[r][c] === 0) {
                        preMoves++;
                    } else preMoves = 0;
                    if (queenClick) {
                        boardCopy[r][c] = 5 * col;
                    } else {
                        boardCopy[r][c] = 4 * col;
                    }
                    moved = true;
                }
                if (boardCopy[pieceY - i][pieceX - i] !== 0) break;
            }
            // down right
        } else if (r > pieceY && c > pieceX) {
            for (let i = 1; i < boardCopy.length; i++) {
                if (pieceY + i === r && pieceX + i === c && boardCopy[pieceY + i][pieceX + i] * col <= 0) {
                    if (boardCopy[r][c] === 0) {
                        preMoves++;
                    } else preMoves = 0;
                    if (queenClick) {
                        boardCopy[r][c] = 5 * col;
                    } else {
                        boardCopy[r][c] = 4 * col;
                    }
                    moved = true;
                }
                if (boardCopy[pieceY + i][pieceX + i] !== 0) break;
            }
            // down left
        } else if (r > pieceY && pieceX > c) {
            for (let i = 1; i < boardCopy.length; i++) {
                if (pieceY + i === r && pieceX - i === c && boardCopy[pieceY + i][pieceX - i] * col <= 0) {
                    if (boardCopy[r][c] === 0) {
                        preMoves++;
                    } else preMoves = 0;
                    if (queenClick) {
                        boardCopy[r][c] = 5 * col;
                    } else {
                        boardCopy[r][c] = 4 * col;
                    }
                    moved = true;
                }
                if (boardCopy[pieceY + i][pieceX - i] !== 0) break;
            }
        }
    } else return;
    if (!moved) return;
    boardCopy[pieceY][pieceX] = 0;
    if (checkCheck(col, boardCopy)) return;
    moveLog.push(formatMove(queenClick ? 5 : 4, pieceX, r, c, board[r][c] !== 0));
    board = boardCopy;
    moves = preMoves;
    history.push(structuredClone(board));
    moveIndex = history.length - 1;
    enPassantX = -1;
    enPassantY = -1;
    pieceX = -1;
    pieceY = -1;
    if (turn === 1) {
        turn = 2;
    } else turn = 1;
    clicksToFalse();
    endMove();
    return;
}
function queenMove(r, c) {
    if (r === pieceY || c === pieceX) {
        rookMove(r, c);
    } else {
        bishopMove(r, c);
    }
}
function kingMove(r, c) {
    let boardCopy = structuredClone(board);
    preMoves = moves;
    if (pieceY - r >= -1 && pieceY - r <= 1 && pieceX - c >= -1 && pieceX - c <= 1) {
        if (boardCopy[r][c] === 0) {
            preMoves++;
        } else preMoves = 0;
        boardCopy[r][c] = 6 * col;
    } else if (r === 7 && (c === 2 || c === 1)) {
        if (col === 1) {
            if (pKingCastle && pLCastle && boardCopy[7][1] === 0 && boardCopy[7][2] === 0 && boardCopy[7][3] === 0 && !leavesKingInCheck(7, 4, 7, 3, 1) && boardCopy[7][0] === 2 && c === 2 && !checkCheck(col, boardCopy)) {
                boardCopy[7][2] = 6;
                boardCopy[7][3] = 2;
                boardCopy[7][0] = 0;
                preMoves++;
            } else return;
        } else {
            if (pKingCastle && pLCastle && boardCopy[7][1] === 0 && boardCopy[7][2] === 0 && !leavesKingInCheck(7, 3, 7, 2, -1) && boardCopy[7][0] === -2 && c === 1) {
                if (!checkCheck(col, boardCopy)) {
                    boardCopy[7][1] = -6;
                    boardCopy[7][2] = -2;
                    boardCopy[7][0] = 0;
                    preMoves++;
                } else return;
            } else return;
        }
    } else if (r === 7 && (c === 6 || c === 5)) {
        if (col === 1) {
            if (pKingCastle && pRCastle && boardCopy[7][5] === 0 && boardCopy[7][6] === 0 && !leavesKingInCheck(7, 4, 7, 5, 1) && boardCopy[7][7] === 2 && c === 6) {
                if (!checkCheck(col, boardCopy)) {
                    boardCopy[7][7] = 0;
                    boardCopy[7][5] = 2;
                    boardCopy[7][6] = 6;
                    preMoves++;
                } else return;
            } else return;
        } else {
            if (pKingCastle && pRCastle && boardCopy[7][4] === 0 && boardCopy[7][5] === 0 && boardCopy[7][6] === 0 && !leavesKingInCheck(7, 3, 7, 4, -1) && boardCopy[7][7] === -2 && c === 5) {
                if (!checkCheck(col, boardCopy)) {
                    boardCopy[7][7] = 0;
                    boardCopy[7][4] = -2;
                    boardCopy[7][5] = -6;
                    preMoves++;
                } else return;
            } else return;
        }
    } else return;
    boardCopy[pieceY][pieceX] = 0;
    if (checkCheck(col, boardCopy)) return;
    if (c - pieceX === 2 || c - pieceX === -2) {
        if ((col === 1 && c === 6) || (col === -1 && c === 1)) {
            moveLog.push("O-O");
        } else {
            moveLog.push("O-O-O");
        }
    } else {
        moveLog.push(formatMove(6, pieceX, r, c, board[r][c] !== 0));
    }
    board = boardCopy;
    history.push(structuredClone(board));
    moves = preMoves;
    moveIndex = history.length - 1;
    enPassantX = -1;
    enPassantY = -1;
    pKingCastle = false;
    pieceX = -1;
    pieceY = -1;
    if (turn === 1) {
        turn = 2;
    } else turn = 1;
    clicksToFalse();
    endMove();
    return;
}

// 1 = white
// -1 = blac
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

function drawHollowRect(x, y, w, h, thickness, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, thickness);
    ctx.fillRect(x, y + h - thickness, w, thickness);
    ctx.fillRect(x, y + thickness, thickness, h - thickness * 2);
    ctx.fillRect(x + w - thickness, y + thickness, thickness, h - thickness * 2);
}


// for white or whatever the player is, I guess for now
function endMove() {
    if (moves === 0) {
        positions = [];
    }
    let key = getPositionKey();
    positions.push(key);
    let count = 0;
    for (let i = 0; i < positions.length; i++) {
        if (positions[i] === key) {
            count++;
        }
    }
    if (turn === 1 && checkForCheckmate(1)) {
        winner = -1;
    } else if (turn === 2 && checkForCheckmate(-1)) {
        winner = 1;
    } else if (moves >= 100) {
        winner = 2;
    } else if (turn === 1 && checkForDraw(1)) {
        winner = 2;
    } else if (turn === 2 && checkForDraw(-1)) {
        winner = 2;
    } else if (insufficientMaterial()) {
        winner = 2;
    } else if (count >= 3) {
        winner = 2;
    }
    saveState();
    renderMoveList();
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

function getPositionKey() {
    return board.toString()
        + "|" + turn
        + "|" + (pKingCastle && pRCastle)
        + "|" + (pKingCastle && pLCastle)
        + "|" + (bKingCastle && bRCastle)
        + "|" + (bKingCastle && bLCastle)
        + "|" + enPassantX + "," + enPassantY;
}

function squareName(r, c) {
    let files = "abcdefgh";
    let file = files[col === 1 ? c : 7 - c];
    let rank = col === 1 ? 8 - r : r + 1;
    return file + rank;
}

function formatMove(pieceType, fromC, toR, toC, captured, promoLetter) {
    let letters = { 1: "", 2: "R", 3: "N", 4: "B", 5: "Q", 6: "K" };
    let target = squareName(toR, toC);
    if (pieceType === 1) {
        let text = captured ? squareName(0, fromC)[0] + "x" + target : target;
        if (promoLetter) text += "=" + promoLetter;
        return text;
    }
    return letters[pieceType] + (captured ? "x" : "") + target;
}

function renderMoveList() {
    let list = document.getElementById("move-list");
    list.innerHTML = "";

    for (let i = 0; i < moveLog.length; i += 2) {
        let row = document.createElement("div");
        row.className = "move-row";

        let numDiv = document.createElement("div");
        numDiv.className = "move-num";
        numDiv.textContent = (i / 2 + 1) + ".";
        row.appendChild(numDiv);

        for (let offset = 0; offset < 2; offset++) {
            let idx = i + offset;
            let cell = document.createElement("div");
            if (idx < moveLog.length) {
                cell.className = "move-cell" + (moveIndex === idx + 1 ? " active" : "");
                cell.textContent = moveLog[idx];
                cell.addEventListener("click", () => {
                    moveIndex = idx + 1;
                    clicksToFalse();
                    pieceX = -1;
                    pieceY = -1;
                    renderMoveList();
                });
            }
            row.appendChild(cell);
        }
        list.appendChild(row);
    }
    list.scrollTop = list.scrollHeight;
    updateEvalBoard();
}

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

function setEvalBarVisuals(whitePercent, label) {
    let fill = document.getElementById("eval-fill");
    let text = document.getElementById("eval-text");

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

window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && moveIndex > 0) {
        moveIndex--;
        clicksToFalse();
    } else if (e.key === "ArrowRight" && moveIndex < history.length - 1) {
        moveIndex++;
        clicksToFalse();
    } else if (e.key === "ArrowUp") {
        moveIndex = 0;
    } else if (e.key === "ArrowDown") {
        moveIndex = history.length - 1;
    }
    renderMoveList();
});

canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    mouseX = (e.clientX - rect.left) * scaleX;
    mouseY = (e.clientY - rect.top) * scaleY;
});

canvas.addEventListener("click", () => {
    if (moveIndex !== history.length - 1 || winner !== 0) return;
    if (turn === 1 || turn === 2) {
        for (let r = 0; r < board.length; r++) {
            for (let c = 0; c < board[0].length; c++) {
                if (mouseX > c * tileSize + boardX && mouseX < c * tileSize + boardX + tileSize && mouseY > r * tileSize && mouseY < r * tileSize + tileSize) {
                    if (promote) {
                        for (let i = 0; i < board[0].length; i++) {
                            if (board[0][i] === 1 * col) {
                                if (c === i) {
                                    if (r === 0) {
                                        board[0][i] = 5 * col;
                                        history[history.length - 1] = structuredClone(board);
                                        if (col === 1) {
                                            turn = 2;
                                        } else turn = 1;
                                        moves = 0;
                                        moveLog.push(formatMove(1, promoFromC, 0, i, promoCaptured, "Q"));
                                        endMove();
                                    } else if (r === 1) {
                                        board[0][i] = 3 * col;
                                        history[history.length - 1] = structuredClone(board);
                                        if (col === 1) {
                                            turn = 2;
                                        } else turn = 1;
                                        moves = 0;
                                        moveLog.push(formatMove(1, promoFromC, 0, i, promoCaptured, "N"));
                                        endMove();
                                    } else if (r === 2) {
                                        board[0][i] = 2 * col;
                                        history[history.length - 1] = structuredClone(board);
                                        if (col === 1) {
                                            turn = 2;
                                        } else turn = 1;
                                        moves = 0;
                                        moveLog.push(formatMove(1, promoFromC, 0, i, promoCaptured, "R"));
                                        endMove();
                                    } else if (r === 3) {
                                        board[0][i] = 4 * col;
                                        history[history.length - 1] = structuredClone(board);
                                        if (col === 1) {
                                            turn = 2;
                                        } else turn = 1;
                                        moves = 0;
                                        moveLog.push(formatMove(1, promoFromC, 0, i, promoCaptured, "B"));
                                        endMove();
                                    } else if (r === 4) {
                                        history.pop();
                                        moveIndex = history.length - 1;
                                        board = structuredClone(history[moveIndex]);
                                        promote = false;
                                    } else {
                                        return
                                    }
                                }
                            }
                        }
                    } else if (board[r][c] * col > 0) {
                        if (board[r][c] === 1 * col) {
                            clicksToFalse();
                            pawnClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 2 * col) {
                            clicksToFalse();
                            rookClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 3 * col) {
                            clicksToFalse();
                            knightClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 4 * col) {
                            clicksToFalse();
                            bishopClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 5 * col) {
                            clicksToFalse();
                            queenClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 6 * col) {
                            clicksToFalse();
                            kingClick = true;
                            pieceX = c;
                            pieceY = r;
                        }
                    } else if (pieceClick) {
                        if (pawnClick) {
                            pawnMove(r, c);
                        } else if (rookClick) {
                            rookMove(r, c);
                        } else if (knightClick) {
                            knightMove(r, c);
                        } else if (bishopClick) {
                            bishopMove(r, c);
                        } else if (queenClick) {
                            queenMove(r, c);
                        } else if (kingClick) {
                            kingMove(r, c);
                        }
                    } else {
                        pieceX = -1;
                        pieceY = -1;
                    }
                }
            }
        }
    }
});

document.getElementById("prev-btn").addEventListener("click", () => {
    if (moveIndex > 0) {
        moveIndex--;
        clicksToFalse();
        pieceX = -1;
        pieceY = -1;
        renderMoveList();
    }
});

document.getElementById("next-btn").addEventListener("click", () => {
    if (moveIndex < history.length - 1) {
        moveIndex++;
        clicksToFalse();
        pieceX = -1;
        pieceY = -1;
        renderMoveList();
    }
});

document.getElementById("undo-btn").addEventListener("click", () => {
    if (promote || history.length <= 1) return;

    let steps = history.length >= 3 ? 2 : 1;
    for (let i = 0; i < steps; i++) {
        history.pop();
        moveLog.pop();
        stateHistory.pop();
    }
    
    moveIndex = history.length - 1;
    board = structuredClone(history[moveIndex]);

    let s = stateHistory[stateHistory.length - 1];
    turn = s.turn;
    moves = s.moves;
    positions = structuredClone(s.positions);
    enPassantX = s.enPassantX;
    enPassantY = s.enPassantY;
    pKingCastle = s.pKingCastle;
    pRCastle = s.pRCastle;
    pLCastle = s.pLCastle;
    bKingCastle = s.bKingCastle;
    bRCastle = s.bRCastle;
    bLCastle = s.bLCastle;

    winner = 0;
    promote = false;
    pieceX = -1;
    pieceY = -1;
    clicksToFalse();
    renderMoveList();
});

updateEvalBoard();

function gameLoop() {
    if (pawnClick || rookClick || knightClick || bishopClick || kingClick || queenClick) pieceClick = true;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[0].length; c++) {
            if (oddNumberCheck(r) && oddNumberCheck(c) || evenNumberCheck(r) && evenNumberCheck(c)) {
                ctx.fillStyle = "rgb(235, 236, 211)";
            } else {
                ctx.fillStyle = "rgb(116, 142, 85)";
            }
            ctx.fillRect(boardX + c * tileSize, r * tileSize, tileSize, tileSize);
        }
    }
    
    //drawPieces
    for (let r = 0; r < history[moveIndex].length; r++) {
        for (let c = 0; c < history[moveIndex][0].length; c++) {
            let xPos = c * tileSize + boardX;
            let yPos = r * tileSize;
            if (history[moveIndex][r][c] === 1) {
                drawPawn(xPos, yPos, "white");
            } else if (history[moveIndex][r][c] === -1) {
                drawPawn(xPos, yPos, "black");
            } else if (history[moveIndex][r][c] === 2) {
                drawRook(xPos, yPos, "white");
            } else if (history[moveIndex][r][c] === -2) {
                drawRook(xPos, yPos, "black");
            } else if (history[moveIndex][r][c] === 3) {
                drawKnight(xPos, yPos, "white")
            } else if (history[moveIndex][r][c] === - 3) {
                drawKnight(xPos, yPos, "black");
            } else if (history[moveIndex][r][c] === 4) {
                drawBishop(xPos, yPos, "white");
            } else if (history[moveIndex][r][c] === -4) {
                drawBishop(xPos, yPos, "black");
            } else if (history[moveIndex][r][c] === 5) {
                drawQueen(xPos, yPos, "white");
            } else if (history[moveIndex][r][c] === -5) {
                drawQueen(xPos, yPos, "black");
            } else if (history[moveIndex][r][c] === 6) {
                drawKing(xPos, yPos, "white");
            } else if (history[moveIndex][r][c] === -6) {
                drawKing(xPos, yPos, "black");
            }
        }
    }
    
    // draw piece click
    if (pieceX !== -1 && pieceY !== -1) {
        if (pawnClick) {
            pawnClicking(pieceX, pieceY, true, col);
        } else if (rookClick) {
            rookClicking(pieceX, pieceY, true, col);
        } else if (knightClick) {
            knightClicking(pieceX, pieceY, true, col);
        } else if (bishopClick) {
            bishopClicking(pieceX, pieceY, true, col);
        } else if (queenClick) {
            queenClicking(pieceX, pieceY, true, col);
        } else if (kingClick) {
            kingClicking(pieceX, pieceY, true, col);
        }
    }

    for (let i = 0; i < board[0].length; i++) {
        if (board[0][i] === 1 * col) {
            promote = true;
            if (mouseX > i * tileSize + boardX && mouseX < i * tileSize + boardX + tileSize && mouseY > 0 && mouseY < tileSize) {
                ctx.fillStyle = "rgb(200, 200, 200)"
            } else {
                ctx.fillStyle = "white";
            }
            ctx.fillRect(i * tileSize + boardX, 0, tileSize, tileSize)

            if (mouseX > i * tileSize + boardX && mouseX < i * tileSize + boardX + tileSize && mouseY > tileSize && mouseY < tileSize * 2) {
                ctx.fillStyle = "rgb(200, 200, 200)"
            } else {
                ctx.fillStyle = "white";
            }
            ctx.fillRect(i * tileSize + boardX, tileSize, tileSize, tileSize)

            if (mouseX > i * tileSize + boardX && mouseX < i * tileSize + boardX + tileSize && mouseY > tileSize * 2 && mouseY < tileSize * 3) {
                ctx.fillStyle = "rgb(200, 200, 200)"
            } else {
                ctx.fillStyle = "white";
            }
            ctx.fillRect(i * tileSize + boardX, tileSize * 2, tileSize, tileSize)

            if (mouseX > i * tileSize + boardX && mouseX < i * tileSize + boardX + tileSize && mouseY > tileSize * 3 && mouseY < tileSize * 4) {
                ctx.fillStyle = "rgb(200, 200, 200)"
            } else {
                ctx.fillStyle = "white";
            }
            ctx.fillRect(i * tileSize + boardX, tileSize * 3, tileSize, tileSize)
            
            drawQueen(i * tileSize + boardX, 0, col === 1 ? "white" : "black")
            drawKnight(i * tileSize + boardX, tileSize, col === 1 ? "white" : "black")
            drawRook(i * tileSize + boardX, tileSize * 2, col === 1 ? "white" : "black")
            drawBishop(i * tileSize + boardX, tileSize * 3, col === 1 ? "white" : "black")
            if (mouseX > i * tileSize + boardX && mouseX < i * tileSize + boardX + tileSize && mouseY > tileSize * 4 && mouseY < tileSize * 4.5) {
                ctx.fillStyle = "rgb(200, 200, 200)"
            } else {
                ctx.fillStyle = "rgb(241, 241, 241)";
            }
            ctx.fillRect(i * tileSize + boardX, tileSize * 4, tileSize, tileSize / 2);
            ctx.font = "18px sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "rgb(38, 38, 38)";
            ctx.fillText("x", i * tileSize + boardX + tileSize / 2, tileSize * 4.35);
        } else num++;
    }
    if (num === 8) promote = false;
    num = 0;

    ctx.fillStyle = "rgb(25, 130, 255)";
    ctx.font = "110px sans-serif";
    ctx.textAlign = "center";
    if (winner === col) {
        ctx.fillText("You won!", canvas.width / 2, canvas.height / 2);
    } else if (winner === col * -1) {
        ctx.fillText("You lost", canvas.width / 2, canvas.height / 2);
    } else if (winner === 2) {
        ctx.fillText("Tie", canvas.width / 2, canvas.height / 2);
    }
    
    requestAnimationFrame(gameLoop);
}

gameLoop();