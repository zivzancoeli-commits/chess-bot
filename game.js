const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const board = [
    [1, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0]
];

let tileSize = (canvas.height / 8);
let boardSize = tileSize * 8;
let boardX = (canvas.width - boardSize) / 2;
let mouseX = -1;
let mouseY = -1;
let botThinking = false;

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

function oddNumberCheck(num) {
    if (num === 1 || num === 3 || num === 5 || num === 7 || num === 9) {
        return true;
    } else {
        return false;
    }
}

function evenNumberCheck(num) {
    if (num === 0 || num === 2 || num === 4 || num === 6 || num === 8 || num === 10) {
        return true;
    } else {
        return false;
    }
}

function botMove() {
    // move
}

function drawPawn(x, y, color) {
    let xPos = x * tileSize + boardX;
    let yPos = y * tileSize;
    ctx.fillStyle = "black";
}

function drawRook(x, y, color) {
    //
}

function drawKnight(x, y, color) {
    //
}

function drawBishop(x, y, color) {
    //
}

function drawQueen(x, y, color) {
    //
}

function drawKing(x, y, color) {
    //
}





canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    mouseX = (e.clientX - rect.left) * scaleX;
    mouseY = (e.clientY - rect.top) * scaleY;
});

canvas.addEventListener("click", () => {
    // example button
    //if (mouseX > canvas.width / 5 * 4 - 45 && mouseX < canvas.width / 5 * 4 + 75 && mouseY > canvas.height / 3 - 20 && mouseY < canvas.height / 3 + 20)
});

function gameLoop() {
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
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[0].length; c++) {
            if (board[r][c] === 1) {
                drawPawn(c, r, "white");
            }
        }
    }
    
    //if (turn === 2 && winner === 0) {
        //    ctx.textAlign = "center";
        //    ctx.fillStyle = "red";
        //    ctx.font = "28px sans-serif";
        //    ctx.fillText("Bot Thinking", canvas.width / 5 * 4 + 15, canvas.height / 3 - 80)
    //    
    //    if (!botThinking) {
    //        botThinking = true;
    //        setTimeout(() => {
    //            botMove();
    //            botThinking = false;
    //        }, 0);
    //    }
    //}
    
    requestAnimationFrame(gameLoop);
}

gameLoop();