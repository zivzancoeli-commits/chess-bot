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
function setupBoard() {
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
}
setupBoard();

let history = [structuredClone(board)];
let moves = 0; // for 50 move rule that's really 100
let preMoves = 0; // for 50 move rule that's really 100

let playerMoved = false;

let difficulty = 1;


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
let playerTime = 5 * 60 * 1000;
let botTime = 5 * 60 * 1000;
let lastTick = performance.now();

let preFromX = -1;
let preFromY = -1;
let preToX = -1;
let preToY = -1;

function clearPremove() {
    preFromX = -1;
    preFromY = -1;
    preToX = -1;
    preToY = -1;
}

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
        bLCastle: bLCastle,
        playerTime: playerTime,
        botTime: botTime
    });
}
saveState();

let worker = new Worker("bot.js");
let stockFish = new Worker("stockfish-19-lite-single.js");
let sfTurn = 1;

stockFish.onmessage = function (e) {
    let line = e.data;
    if (!line.startsWith("info depth") || !line.includes(" score ")) return;

    let parts = line.split(" ");
    let i = parts.indexOf("score");
    let type = parts[i + 1];
    let value = Number(parts[i + 2]);
    let sign = sfTurn === 1 ? 1 : -1;

    if (type === "cp") {
        let cp = value * sign;
        setEvalBarVisuals(50 + cp / 10, (cp / 100).toFixed(1), "sf-fill", "sf-text");
    } else {
        let whiteMates = value > 0 ? sign === 1 : sign === -1;
        setEvalBarVisuals(whiteMates ? 100 : 0, "M" + Math.abs(value), "sf-fill", "sf-text");
    }
};

let reviewer = new Worker("stockfish-19-lite-single.js");
let reviewScores = [];
let reviewMarks = [];
let reviewIndex = 0;
let reviewing = false;
let lastScore = 0;

function reviewFEN(b, t) {
    let saved = [board, turn, enPassantX, pKingCastle, bKingCastle];
    board = b;
    turn = t;
    enPassantX = -1;
    pKingCastle = true;
    bKingCastle = true;
    let fen = getFEN();
    board = saved[0];
    turn = saved[1];
    enPassantX = saved[2];
    pKingCastle = saved[3];
    bKingCastle = saved[4];
    return fen;
}

function reviewNext() {
    let btn = document.getElementById("review-btn");
    if (reviewIndex >= history.length) {
        finishReview();
        btn.textContent = "Review";
        reviewing = false;
        return;
    }
    btn.textContent = "Reviewing " + reviewIndex + "/" + (history.length - 1);
    lastScore = 0;
    let t = reviewIndex % 2 === 0 ? 1 : 2;
    reviewer.postMessage("position fen " + reviewFEN(history[reviewIndex], t));
    reviewer.postMessage("go depth 10");
}

reviewer.onmessage = function (e) {
    let line = e.data;
    let sign = reviewIndex % 2 === 0 ? 1 : -1;

    if (line.startsWith("info") && line.includes(" score ")) {
        let parts = line.split(" ");
        let i = parts.indexOf("score");
        let type = parts[i + 1];
        let value = Number(parts[i + 2]);
        if (type === "cp") {
            lastScore = value * sign;
        } else if (value > 0) {
            lastScore = 10000 * sign;
        } else {
            lastScore = -10000 * sign;
        }
    }

    if (line.startsWith("bestmove")) {
        reviewScores.push(lastScore);
        reviewIndex++;
        reviewNext();
    }
};

function finishReview() {
    reviewMarks = [];
    for (let i = 1; i < history.length; i++) {
        let sign = (i - 1) % 2 === 0 ? 1 : -1;
        let before = Math.max(-1000, Math.min(1000, reviewScores[i - 1] * sign));
        let after = Math.max(-1000, Math.min(1000, reviewScores[i] * sign));
        let loss = before - after;
        if (loss >= 300) reviewMarks.push("??");
        else if (loss >= 150) reviewMarks.push("?");
        else if (loss >= 70) reviewMarks.push("?!");
        else reviewMarks.push("");
    }
    renderMoveList();
}

document.getElementById("review-btn").addEventListener("click", () => {
    if (winner === 0 || reviewing) return;
    reviewing = true;
    reviewScores = [];
    reviewIndex = 0;
    reviewNext();
});

let moveSound = new Audio("sounds/move.mp3");
let captureSound = new Audio("sounds/capture.mp3");
let checkSound = new Audio("sounds/check.mp3");
let gameOverSound = new Audio("sounds/gameover.mp3");

function playSound(sound) {
    sound.currentTime = 0;
    sound.play();
}

function countPieces(b) {
    let count = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (b[r][c] !== 0) count++;
        }
    }
    return count;
}

function updateStockfish() {
    sfTurn = turn;
    stockFish.postMessage("stop");
    stockFish.postMessage("position fen " + getFEN());
    stockFish.postMessage("go depth 15");
}

worker.onmessage = function (e) {
    let move = e.data;
    botThinking = false;
    botMove(move);
};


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



function botMove(result) {
    board = result.board;
    history.push(structuredClone(board));
    moveIndex = history.length - 1;
    moveLog.push(result.moveName);
    enPassantX = result.enPassantX;
    enPassantY = result.enPassantY;
    bKingCastle = result.bKingCastle;
    bRCastle = result.bRCastle;
    bLCastle = result.bLCastle;
    if (turn === 1) {
        turn = 2;
    } else turn = 1;
    endMove();
    if (preToX !== -1 && winner === 0) {
        let piece = board[preFromY][preFromX];
        if (piece * col > 0) {
            clicksToFalse();
            pieceX = preFromX;
            pieceY = preFromY;
            pieceClick = true;
            let type = Math.abs(piece);
            if (type === 1) {
                pawnClick = true;
                pawnMove(preToY, preToX);
            } else if (type === 2) {
                rookClick = true;
                rookMove(preToY, preToX)
            } else if (type === 3) {
                knightClick = true;
                knightMove(preToY, preToX);
            } else if (type === 4) {
                bishopClick = true;
                bishopMove(preToY, preToX);
            } else if (type === 5) {
                queenClick = true;
                queenMove(preToY, preToX);
            } else if (type === 6) {
                kingClick = true;
                kingMove(preToY, preToX);
            }
        }
        clicksToFalse();
        pieceX = -1;
        pieceY = -1;
        clearPremove();
    }
    if (preFromX !== -1 && preToX === -1) {
        let piece = board[preFromY][preFromX];
        let x = preFromX;
        let y = preFromY;
        clearPremove();
        if (piece * col > 0 && winner === 0) {
            clicksToFalse();
            pieceX = x;
            pieceY = y;
            pieceClick = true;
            let type = Math.abs(piece);
            if (type === 1) pawnClick = true;
            else if (type === 2) rookClick = true;
            else if (type === 3) knightClick = true;
            else if (type === 4) bishopClick = true;
            else if (type === 5) queenClick = true;
            else if (type === 6) kingClick = true;
        } else {
            dragging = false;
        }
    }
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




function updateTimer() {
    let now = performance.now();
    let passed = now - lastTick;
    lastTick = now;
    document.getElementById("top-clock").classList.toggle("low", botTime < 10000)
    document.getElementById("bottom-clock").classList.toggle("low", playerTime < 10000);
    if (!playerMoved) return;

    if (winner !== 0) return;

    if (turn === 1 && col === 1 || turn === 2 && col === -1) {
        playerTime -= passed;
    } else {
        botTime -= passed;
    }

    if (playerTime <= 0) {
        playerTime = 0;
        if (col === 1) {
            winner = -1;
        } else winner = 1;
    }
    if (botTime <= 0) {
        botTime = 0;
        if (col === 1) {
            winner = 1;
        } else winner = -1;
    }

    let topClock = document.getElementById("top-clock");
    let bottomClock = document.getElementById("bottom-clock");
    topClock.textContent = formatTime(botTime);
    bottomClock.textContent = formatTime(playerTime);
}

function formatTime(ms) {
    let totalSeconds = Math.ceil(ms / 1000);
    let minutes = Math.floor(totalSeconds / 60);
    let seconds = totalSeconds % 60;
    return minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
}

setInterval(updateTimer, 100);

let topClock = document.getElementById("top-clock");
let bottomClock = document.getElementById("bottom-clock");
topClock.textContent = formatTime(botTime);
bottomClock.textContent = formatTime(playerTime);

let chosenCol = 1;
let chosenMinutes = 5;
let chosenMode = 2;

function chooseColor(c, button) {
    chosenCol = c;
    let buttons = document.getElementsByClassName("color-btn");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("selected");
    }
    button.classList.add("selected");
}

function chooseTime(minutes, button) {
    chosenMinutes = minutes;
    let buttons = document.getElementsByClassName("time-btn");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("selected");
    }
    button.classList.add("selected");
}

function chooseMode(mode, button) {
    chosenMode = mode;
    let buttons = document.getElementsByClassName("mode-btn");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("selected");
    }
    button.classList.add("selected");
}

function startGame() {
    col = chosenCol;
    difficulty = chosenMode;
    winner = 0;
    turn = 1;
    moves = 0;
    moveLog = [];
    reviewMarks = [];
    pKingCastle = true;
    pRCastle = true;
    pLCastle = true;
    bKingCastle = true;
    bRCastle = true;
    bLCastle = true;
    enPassantX = -1;
    enPassantY = -1;
    promote = false;
    playerMoved = false;
    pieceX = -1;
    pieceY = -1;
    clicksToFalse();
    clearPremove();
    renderMoveList();
    setupBoard();
    history = [structuredClone(board)];
    moveIndex = 0;
    positions = [getPositionKey()];

    playerTime = chosenMinutes * 60 * 1000;
    botTime = chosenMinutes * 60 * 1000;
    stateHistory = [];
    saveState();
    document.getElementById("top-clock").textContent = formatTime(botTime);
    document.getElementById("bottom-clock").textContent = formatTime(playerTime);

    document.getElementById("start-menu").style.display = "none";
    updateEvalBoard();
    updateStockfish();
    if (col === -1) {
        startBot();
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
    if ((board[y - 1 * colr * col][x + 1] * colr < 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x + 1, colr)) || (board[y][enPassantX] === -1 * colr && y - 1 * colr * col === enPassantY && x + 1 === enPassantX && !leavesKingInCheckEnPassant(y, x, y - 1 * col * colr, x + 1, colr))) {
        if (draw) {
            drawHollowRect((x + 1) * tileSize + boardX, (y - 1) * tileSize, tileSize, tileSize, 6, "rgba(0, 0, 0, 0.4)");
        }
        possibleMoves++;
    }
    if ((board[y - 1 * colr * col][x - 1] * colr < 0 && !leavesKingInCheck(y, x, y - 1 * colr * col, x - 1, colr)) || (board[y][enPassantX] === -1 * colr && y - 1 * colr * col === enPassantY && x - 1 === enPassantX && !leavesKingInCheckEnPassant(y, x, y - 1 * col * colr, x - 1, colr))) {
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
    } else if (r === pieceY - 1 && r === enPassantY && c === enPassantX && (c === pieceX - 1 || c === pieceX + 1) && board[pieceY][c] === -1 * col) {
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
    playerMoved = true;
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
    playerMoved = true;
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
    playerMoved = true;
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
    playerMoved = true;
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
    playerMoved = true;
    if (turn === 1) {
        turn = 2;
    } else turn = 1;
    clicksToFalse();
    endMove();
    return;
}

// 1 = white
// -1 = black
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
    let sideToMove = turn === 1 ? 1 : -1;
    if (winner !== 0) {
        playSound(gameOverSound);
    } else if (checkCheck(sideToMove, board)) {
        playSound(checkSound);
    } else if (countPieces(board) < countPieces(history[history.length - 2])) {
        playSound(captureSound);
    } else {
        playSound(moveSound);
    }
    if (winner === 0 && (turn === 1 && col === -1 || turn === 2 && col === 1)) {
        startBot();
    }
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
                let mark = reviewMarks[idx] || "";
                cell.textContent = moveLog[idx] + mark;
                if (mark === "??") cell.style.color = "#fa412d";
                else if (mark === "?") cell.style.color = "#ffa459";
                else if (mark === "?!") cell.style.color = "#f7c631";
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
    updateStockfish();
}

function startBot() {
    botThinking = true;
    let position = {
        board: board,
        turn: turn,
        col: col,
        difficulty: difficulty,
        enPassantX: enPassantX,
        enPassantY: enPassantY,
        bKingCastle: bKingCastle,
        bRCastle: bRCastle,
        bLCastle: bLCastle,
        time: botTime
    };
    worker.postMessage(position);
}

function getSquare(r, c) {
    if (col === 1) return board[r][c];
    return board[7 - r][7 - c];
}

function getFEN() {
    let letters = ["", "p", "r", "n", "b", "q", "k"];
    let fen = "";
    for (let r = 0; r < 8; r++) {
        let empty = 0;
        for (let c = 0; c < 8; c++) {
            let piece = getSquare(r, c);
            if (piece === 0) {
                empty++;
            } else {
                if (empty > 0) {
                    fen += empty;
                    empty = 0;
                }
                let letter = letters[Math.abs(piece)];
                if (piece > 0) letter = letter.toUpperCase();
                fen += letter;
            }
        }
        if (empty > 0) fen += empty;
        if (r < 7) fen += "/";
    }

    fen += turn === 1 ? " w " : " b ";

    let whiteKing = col === 1 ? pKingCastle : bKingCastle;
    let blackKing = col === 1 ? bKingCastle : pKingCastle;
    let castle = "";
    if (whiteKing && getSquare(7, 4) === 6 && getSquare(7, 7) === 2) castle += "K";
    if (whiteKing && getSquare(7, 4) === 6 && getSquare(7, 0) === 2) castle += "Q";
    if (blackKing && getSquare(0, 4) === -6 && getSquare(0, 7) === -2) castle += "k";
    if (blackKing && getSquare(0, 4) === -6 && getSquare(0, 0) === -2) castle += "q";
    fen += castle === "" ? "-" : castle;

    if (enPassantX === -1) {
        fen += " -";
    } else {
        let file = col === 1 ? enPassantX : 7 - enPassantX;
        let rank = col === 1 ? 8 - enPassantY : enPassantY + 1;
        fen += " " + "abcdefgh"[file] + rank;
    }
    return fen + " 0 1";
}


function handleClick() {
    if (moveIndex !== history.length - 1 || winner !== 0) return;
    if (turn === 1 && col === 1 || turn === 2 && col === -1) {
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
    } else {
        let r = Math.floor(mouseY / tileSize);
        let c = Math.floor((mouseX - boardX) / tileSize);
        if (r < 0 || r > 7 || c < 0 || c > 7) return;

        if (preFromX === -1 || preToX !== -1) {
            clearPremove();
            if (board[r][c] * col > 0) {
                preFromX = c;
                preFromY = r;
            }
        } else if (r === preFromY && c === preFromX) {
            clearPremove();
        } else {
            preToX = c;
            preToY = r;
        }
    }
}

function updateCaptured() {
    let b = history[moveIndex];
    let start = [0, 8, 2, 2, 2, 1];
    let symbols = ["", "\u265F", "\u265C", "\u265E", "\u265D", "\u265B"];
    let values = [0, 1, 5, 3, 3, 9];
    let order = [1, 3, 4, 2, 5];
    let whiteText = "";
    let blackText = "";
    let material = 0;

    for (let i = 0; i < order.length; i++) {
        let p = order[i];
        let whiteCount = 0;
        let blackCount = 0;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (b[r][c] === p) whiteCount++;
                if (b[r][c] === -p) blackCount++;
            }
        }
        material += (whiteCount - blackCount) * values[p];
        for (let j = blackCount; j < start[p]; j++) whiteText += symbols[p];
        for (let j = whiteCount; j < start[p]; j++) blackText += symbols[p];
    }

    if (material > 0) whiteText += " +" + material;
    if (material < 0) blackText += " +" + (-material);

    let playerText = col === 1 ? whiteText : blackText;
    let botText = col === 1 ? blackText : whiteText;
    document.getElementById("top-captured").textContent = botText;
    document.getElementById("bottom-captured").textContent = playerText;
}

let dragging = false;
let dragX = -1;
let dragY = -1;

let animIndex = 0;
let animStart = 0;
let animMoves = [];
let animTime = 150;

let marks = [];
let arrows = [];
let rightR = -1;
let rightC = -1;

function drawArrow(a) {
    let x1 = boardX + (a.fromC + 0.5) * tileSize;
    let y1 = (a.fromR + 0.5) * tileSize;
    let x2 = boardX + (a.toC + 0.5) * tileSize;
    let y2 = (a.toR + 0.5) * tileSize;
    let angle = Math.atan2(y2 - y1, x2 - x1);
    let head = tileSize * 0.4;
    let endX = x2 - Math.cos(angle) * head;
    let endY = y2 - Math.sin(angle) * head;

    ctx.save();
    ctx.strokeStyle = "rgba(255, 170, 0, 0.8)";
    ctx.fillStyle = "rgba(255, 170, 0, 0.8)";
    ctx.lineWidth = tileSize * 0.18;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(endX + Math.cos(angle + Math.PI / 2) * head * 0.6, endY + Math.sin(angle + Math.PI / 2) * head * 0.6);
    ctx.lineTo(endX + Math.cos(angle - Math.PI / 2) * head * 0.6, endY + Math.sin(angle - Math.PI / 2) * head * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawPieceAt(piece, x, y) {
    let color = piece > 0 ? "white" : "black";
    let type = Math.abs(piece);
    if (type === 1) drawPawn(x, y, color);
    else if (type === 2) drawRook(x, y, color);
    else if (type === 3) drawKnight(x, y, color);
    else if (type === 4) drawBishop(x, y, color);
    else if (type === 5) drawQueen(x, y, color);
    else if (type === 6) drawKing(x, y, color);
}

canvas.addEventListener("pointerdown", (e) => {
    updateMouse(e);
    if (e.button === 2) {
        clearPremove();
        rightR = Math.floor(mouseY / tileSize);
        rightC = Math.floor((mouseX - boardX) / tileSize);
        return;
    }
    marks = [];
    arrows = [];
    handleClick();
    let r = Math.floor(mouseY / tileSize)
    let c = Math.floor((mouseX - boardX) / tileSize);
    if (pieceX === c && pieceY === r || preFromX === c && preFromY === r && preToX === -1) {
        dragging = true;
        dragX = c;
        dragY = r;
    }
});

canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
});

window.addEventListener("pointerup", (e) => {
    updateMouse(e);
    if (e.button === 2) {
        let r = Math.floor(mouseY / tileSize);
        let c = Math.floor((mouseX - boardX) / tileSize);
        if (rightR === -1 || r < 0 || r > 7 || c < 0 || c > 7) {
            rightR = -1;
            return;
        }
        if (r === rightR && c === rightC) {
            let found = -1;
            for (let i = 0; i < marks.length; i++) {
                if (marks[i].r === r && marks[i].c === c) found = i;
            }
            if (found !== -1) marks.splice(found, 1);
            else marks.push({ r: r, c: c });
        } else {
            let found = -1;
            for (let i = 0; i < arrows.length; i++) {
                let a = arrows[i];
                if (a.fromR === rightR && a.fromC === rightC && a.toR === r && a.toC === c) found = i;
            }
            if (found !== -1) arrows.splice(found, 1);
            else arrows.push({ fromR: rightR, fromC: rightC, toR: r, toC: c });
        }
        rightR = -1;
        return;
    }
    if (!dragging) return;
    dragging = false;
    let r = Math.floor(mouseY / tileSize)
    let c = Math.floor((mouseX - boardX) / tileSize);
    if (r === dragY && c === dragX) return;
    handleClick();
    animIndex = moveIndex;
});

function updateMouse(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouseX = (e.clientX - rect.left) * scaleX;
    mouseY = (e.clientY - rect.top) * scaleY;
}

window.addEventListener("pointermove", updateMouse);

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
    if (promote || history.length <= 1 || botThinking) return;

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
    playerTime = s.playerTime;
    botTime = s.botTime;

    winner = 0;
    promote = false;
    pieceX = -1;
    pieceY = -1;
    clearPremove();
    clicksToFalse();
    renderMoveList();
});

document.getElementById("new-btn").addEventListener("click", () => {
    if (botThinking) return;
    document.getElementById("start-menu").style.display = "flex";
});

document.getElementById("resign-btn").addEventListener("click", () => {
    if (winner !== 0 || botThinking) return;
    winner = col * -1;
});

updateEvalBoard();
updateStockfish();

function gameLoop() {
    updateCaptured();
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

    if (moveIndex > 0) {
        let before = history[moveIndex - 1];
        let after = history[moveIndex];
        ctx.fillStyle = "rgba(255, 255, 0, 0.3)";
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (before[r][c] !== after[r][c]) {
                    ctx.fillRect(boardX + c * tileSize, r * tileSize, tileSize, tileSize);
                }
            }
        }
    }

    for (let k = 1; k >= -1; k -= 2) {
        if (checkCheck(k, history[moveIndex])) {
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (history[moveIndex][r][c] === 6 * k) {
                        ctx.fillStyle = "rgba(255, 0, 0, 0.6)";
                        ctx.fillRect(boardX + c * tileSize, r * tileSize, tileSize, tileSize);
                    }
                }
            }
        }
    }

    ctx.fillStyle = "rgba(255, 255, 0, 0.3)";
    if (preFromX !== -1) {
        ctx.fillRect(boardX + preFromX * tileSize, preFromY * tileSize, tileSize, tileSize);
    }
    if (preToX !== -1) {
        ctx.fillRect(boardX + preToX * tileSize, preToY * tileSize, tileSize, tileSize);
    }

    ctx.fillStyle = "rgba(235, 97, 80, 0.8)";
    for (let i = 0; i < marks.length; i++) {
        ctx.fillRect(boardX + marks[i].c * tileSize, marks[i].r * tileSize, tileSize, tileSize);
    }

    ctx.save();
    ctx.font = "bold " + (tileSize * 0.2) + "px sans-serif";
    let files = "abcdefgh";
    for (let i = 0; i < 8; i++) {
        let file = col === 1 ? files[i] : files[7 - i];
        let rank = col === 1 ? 8 - i : i + 1;

        if (i % 2 === 0) {
            ctx.fillStyle = "rgb(116, 142, 85)";
        } else {
            ctx.fillStyle = "rgb(235, 236, 211)";
        }
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(rank, boardX + 3, i * tileSize + 2);
        
        if (i % 2 === 1) {
            ctx.fillStyle = "rgb(116, 142, 85)";
        } else {
            ctx.fillStyle = "rgb(235, 236, 211)";
        }
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText(file, boardX + (i + 1) * tileSize - 3, 8 * tileSize - 2);
    }
    ctx.restore();
    
    let shownBoard = history[moveIndex];
    if (preToX !== -1 && moveIndex === history.length - 1) {
        shownBoard = structuredClone(shownBoard);
        shownBoard[preToY][preToX] = shownBoard[preFromY][preFromX];
        shownBoard[preFromY][preFromX] = 0;
    }

    if (moveIndex !== animIndex) {
        animMoves = [];
        marks = [];
        arrows = [];
        if (moveIndex === animIndex + 1) {
            let before = history[moveIndex - 1];
            let after = history[moveIndex];
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (after[r][c] === 0 || after[r][c] === before[r][c]) continue;
                    for (let r2 = 0; r2 < 8; r2++) {
                        for (let c2 = 0; c2 < 8; c2++) {
                            if (before[r2][c2] === after[r][c] && after[r2][c2] === 0) {
                                animMoves.push({ fromR: r2, fromC: c2, toR: r, toC: c, piece: after[r][c] });
                            }
                        }
                    }
                }
            }
        }
        animIndex = moveIndex;
        animStart = performance.now();
    }
    let progress = (performance.now() - animStart) / animTime;
    let animating = progress < 1 && animMoves.length > 0;

    //drawPieces
    for (let r = 0; r < shownBoard.length; r++) {
        for (let c = 0; c < shownBoard[0].length; c++) {
            let xPos = c * tileSize + boardX;
            let yPos = r * tileSize;
            if (dragging && r === dragY && c === dragX) continue;
            let skip = false;
            if (animating) {
                for (let i = 0; i < animMoves.length; i++) {
                    if (animMoves[i].toR === r && animMoves[i].toC === c) skip = true;
                }
            }
            if (skip) continue;
            if (shownBoard[r][c] === 1) {
                drawPawn(xPos, yPos, "white");
            } else if (shownBoard[r][c] === -1) {
                drawPawn(xPos, yPos, "black");
            } else if (shownBoard[r][c] === 2) {
                drawRook(xPos, yPos, "white");
            } else if (shownBoard[r][c] === -2) {
                drawRook(xPos, yPos, "black");
            } else if (shownBoard[r][c] === 3) {
                drawKnight(xPos, yPos, "white")
            } else if (shownBoard[r][c] === - 3) {
                drawKnight(xPos, yPos, "black");
            } else if (shownBoard[r][c] === 4) {
                drawBishop(xPos, yPos, "white");
            } else if (shownBoard[r][c] === -4) {
                drawBishop(xPos, yPos, "black");
            } else if (shownBoard[r][c] === 5) {
                drawQueen(xPos, yPos, "white");
            } else if (shownBoard[r][c] === -5) {
                drawQueen(xPos, yPos, "black");
            } else if (shownBoard[r][c] === 6) {
                drawKing(xPos, yPos, "white");
            } else if (shownBoard[r][c] === -6) {
                drawKing(xPos, yPos, "black");
            }
        }
    }
    
    if (animating) {
        for (let i = 0; i < animMoves.length; i++) {
            let m = animMoves[i];
            let x = boardX + (m.fromC + (m.toC - m.fromC) * progress) * tileSize;
            let y = (m.fromR + (m.toR - m.fromR) * progress) * tileSize;
            drawPieceAt(m.piece, x, y);
        }
    }

    for (let i = 0; i < arrows.length; i++) {
        drawArrow(arrows[i]);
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

    if (dragging) {
        let piece = board[dragY][dragX];
        let color = piece > 0 ? "white" : "black";
        let x = mouseX - tileSize / 2;
        let y = mouseY - tileSize / 2;
        let type = Math.abs(piece);
        if (type === 1) drawPawn(x, y, color)
        else if (type === 2) drawRook(x, y, color)
        else if (type === 3) drawKnight(x, y, color)
        else if (type === 4) drawBishop(x, y, color)
        else if (type === 5) drawQueen(x, y, color)
        else if (type === 6) drawKing(x, y, color)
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