const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const board = [
    [1, 3, 0, 0, 0, 0, 0, 0],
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
    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, 12, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 16, 4, 8);
    ctx.fillRect(x + tileSize / 2 + 6, y + 16, 4, 8);
    ctx.fillRect(x + tileSize / 2 - 6, y + 24, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 24, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 28, 16, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 28, 8, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 36, 4, 8);
    ctx.fillRect(x + tileSize / 2 + 6, y + 36, 4, 8);
    ctx.fillRect(x + tileSize / 2 - 14, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 10, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 48, 20, 4);
    
    ctx.fillStyle = "black";
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
    ctx.fillRect(x + tileSize / 2 - 6, y + 16, 12, 8);
    ctx.fillRect(x + tileSize / 2 - 2, y + 24, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 2, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 36, 12, 8);
    ctx.fillRect(x + tileSize / 2 - 10, y + 44, 20, 4);
}

// 1 pixel = 4

function drawRook(x, y, color) {
    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 - 6, y + 20, 12, 4);
    
    
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
}

function drawKnight(x, y, color) {
    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 - 12, y + 48, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 40, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 14, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 10, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 10, y + 32, 4, 8); 
    ctx.fillRect(x + tileSize / 2 + 12, y + 20, 4, 12);
    ctx.fillRect(x + tileSize / 2 + 10, y + 16, 4, 4); 
    ctx.fillRect(x + tileSize / 2 + 6, y + 12, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 6, y + 8, 12, 4); 
    ctx.fillRect(x + tileSize / 2 - 8, y + 4, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 10, y + 8, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 10, y + 12, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 14, y + 12, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 16, y + 16, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 18, y + 18, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 16, y + 22, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 16, y + 22, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 12, y + 26, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 8, y + 24, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 6, y + 28, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 8, y + 32, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 12, y + 36, 4, 4); 
    
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, 12, 4); 
    ctx.fillRect(x + tileSize / 2 - 12, y + 16, 22, 8); 
    ctx.fillRect(x + tileSize / 2 - 14, y + 20, 2, 2); 
    ctx.fillRect(x + tileSize / 2 - 12, y + 24, 4, 2); 
    ctx.fillRect(x + tileSize / 2 + 8, y + 20, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 4, y + 24, 16, 4); 
    ctx.fillRect(x + tileSize / 2 - 2, y + 28, 14, 4); 
    ctx.fillRect(x + tileSize / 2 - 4, y + 32, 14, 4); 
    ctx.fillRect(x + tileSize / 2 - 8, y + 36, 18, 4); 
    ctx.fillRect(x + tileSize / 2 - 10, y + 44, 20, 4); 

    //eyes (for some reason)
    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 - 4, y + 16, 4, 4); 
    ctx.fillRect(x + tileSize / 2 - 6, y + 18, 2, 2);
}

function drawBishop(x, y, color) {
    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, 12, 4);
    
    
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
}

function drawQueen(x, y, color) {
    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, 12, 4);
    
    
    
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
}

function drawKing(x, y, color) {
    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, 12, 4);



    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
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
            let xPos = c * tileSize + boardX;
            let yPos = r * tileSize;
            if (board[r][c] === 1) {
                drawPawn(xPos, yPos, "white");
            } else if (board[r][c] === -1) {
                drawPawn(xPos, yPos, "black");
            } else if (board[r][c] === 2) {
                drawKnight(xPos, yPos, "white");
            } else if (board[r][c] === -2) {
                drawKnight(xPos, yPos, "black");
            } else if (board[r][c] === 3) {
                drawRook(xPos, yPos, "white")
            } else if (board[r][c] === - 3) {
                drawRook(xPos, yPos, "black");
            } else if (board[r][c] === 4) {
                drawBishop(xPos, yPos, "white");
            } else if (board[r][c] === -4) {
                drawBishop(xPos, yPos, "black");
            } else if (board[r][c] === 5) {
                drawQueen(xPos, yPos, "white");
            } else if (board[r][c] === -5) {
                drawQueen(xPos, yPos, "black");
            } else if (board[r][c] === 6) {
                drawKing(xPos, yPos, "white");
            } else if (board[r][c] === -6) {
                drawKing(xPos, yPos, "black");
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