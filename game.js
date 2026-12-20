const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const board = [
    [1, 6, 2, 3, 4, 5, 0, 0],
    [-1, -6, -2, -3, -4, -5, 0, 0],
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
    ctx.fillRect(x + tileSize / 2 - 12, y + 48, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 40, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 14, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 10, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 8, y + 32, 4, 8);
    ctx.fillRect(x + tileSize / 2 - 12, y + 32, 4, 8);
    ctx.fillRect(x + tileSize / 2 + 4, y + 20, 4, 12);
    ctx.fillRect(x + tileSize / 2 - 8, y + 20, 4, 12);
    ctx.fillRect(x + tileSize / 2 + 8, y + 8, 4, 16);
    ctx.fillRect(x + tileSize / 2 - 12, y + 8, 4, 16);
    ctx.fillRect(x + tileSize / 2 - 8, y + 12, 16, 4);
    ctx.fillRect(x + tileSize / 2 - 4, y + 8, 8, 4);
    ctx.fillRect(x + tileSize / 2 - 8, y + 20, 12, 4);
    
    
    
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
    ctx.fillRect(x + tileSize / 2 - 8, y + 16, 16, 4);
    ctx.fillRect(x + tileSize / 2 - 4, y + 24, 8, 8);
    ctx.fillRect(x + tileSize / 2 - 8, y + 32, 16, 8);
    ctx.fillRect(x + tileSize / 2 - 10, y + 44, 20, 4);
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
    ctx.fillRect(x + tileSize / 2 - 12, y + 48, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 40, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 14, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 10, y + 44, 4, 4);
    
    ctx.fillRect(x + tileSize / 2 - 6, y + 36, 12, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 6, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 24, 4, 8);
    ctx.fillRect(x + tileSize / 2 + 8, y + 24, 4, 8);
    ctx.fillRect(x + tileSize / 2 - 10, y + 16, 4, 8);
    ctx.fillRect(x + tileSize / 2 + 6, y + 16, 4, 6);
    
    ctx.fillRect(x + tileSize / 2 - 2, y + 8, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 12, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, 4, 4);
    
    
    
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
    ctx.fillRect(x + tileSize / 2 - 2, y + 12, 4, 4);   
    ctx.fillRect(x + tileSize / 2 + 6, y + 20, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 6, y + 16, 12, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 20, 12, 4);
    ctx.fillRect(x + tileSize / 2 - 8, y + 24, 10, 4);
    ctx.fillRect(x + tileSize / 2 - 8, y + 28, 6, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 32, 12, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 28, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 6, y + 26, 2, 6);
    ctx.fillRect(x + tileSize / 2 - 10, y + 44, 20, 4);

    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 + 6, y + 26, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 4, y + 28, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 2, y + 28, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 2, y + 30, 2, 2);
    ctx.fillRect(x + tileSize / 2, y + 32, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 2, y + 32, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 4, y + 30, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 4, y + 28, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 2, y + 26, 2, 2);
    ctx.fillRect(x + tileSize / 2, y + 26, 2, 2);
    ctx.fillRect(x + tileSize / 2, y + 24, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 2, y + 22, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 4, y + 22, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 6, y + 20, 2, 2);
    
}

function drawQueen(x, y, color) {
    ctx.fillStyle = "black";
    ctx.fillRect(x + tileSize / 2 - 10, y + 48, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 40, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 12, y + 44, 4, 4);

    //right side
    ctx.fillRect(x + tileSize / 2 + 12, y + 36, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 14, y + 32, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 16, y + 28, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 18, y + 24, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 20, y + 20, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 18, y + 16, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 15, y + 20, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 13, y + 24, 3, 2);
    ctx.fillRect(x + tileSize / 2 + 12, y + 26, 3, 2);
    ctx.fillRect(x + tileSize / 2 + 11, y + 28, 3, 2);
    ctx.fillRect(x + tileSize / 2 + 9, y + 30, 3, 2);
    ctx.fillRect(x + tileSize / 2 + 9, y + 28, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 7, y + 28, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 6, y + 24, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 8, y + 20, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 10, y + 16, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 12, y + 12, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 9, y + 8, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 6, y + 12, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 4, y + 16, 3, 2);
    ctx.fillRect(x + tileSize / 2 + 2, y + 18, 4, 4);
    ctx.fillRect(x + tileSize / 2, y + 22, 4, 4);
    
    // left side
    ctx.fillRect(x + tileSize / 2 - 12, y + 36, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 14, y + 32, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 16, y + 28, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 18, y + 24, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 21, y + 20, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 18, y + 16, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 15, y + 20, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 13, y + 24, 3, 2);
    ctx.fillRect(x + tileSize / 2 - 12, y + 26, 3, 2);
    ctx.fillRect(x + tileSize / 2 - 11, y + 28, 3, 2);
    ctx.fillRect(x + tileSize / 2 - 9, y + 30, 3, 2);
    ctx.fillRect(x + tileSize / 2 - 9, y + 28, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 7, y + 28, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 24, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 8, y + 20, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 16, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 12, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 9, y + 8, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, 3, 4);
    ctx.fillRect(x + tileSize / 2 - 4, y + 16, 3, 2);
    ctx.fillRect(x + tileSize / 2 - 3, y + 18, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 1, y + 22, 4, 4);
    
    
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    
    // left
    ctx.fillRect(x + tileSize / 2 - 8, y + 44, 20, 4);
    ctx.fillRect(x + tileSize / 2 + 9, y + 12, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 7, y + 16, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 6, y + 18, 2, 6);
    ctx.fillRect(x + tileSize / 2 + 4, y + 22, 2, 6);
    ctx.fillRect(x + tileSize / 2 + 5, y + 28, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 5, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 9, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 12, y + 32, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 12, y + 30, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 14, y + 28, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 16, y + 24, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 15, y + 26, 1, 2);
    ctx.fillRect(x + tileSize / 2 + 18, y + 20, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 26, 4, 14);
    ctx.fillRect(x + tileSize / 2 + 6, y + 36, 6, 4);
    // right
    ctx.fillRect(x + tileSize / 2 + 11, y + 44, - 20, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, - 3, 4);
    ctx.fillRect(x + tileSize / 2 - 4, y + 16, - 3, 4);
    ctx.fillRect(x + tileSize / 2 - 3, y + 18, - 2, 6);
    ctx.fillRect(x + tileSize / 2 - 1, y + 22, - 2, 6);
    ctx.fillRect(x + tileSize / 2 - 2, y + 28, - 2, 4);
    ctx.fillRect(x + tileSize / 2 - 2, y + 32, - 4, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 32, - 4, 4);
    ctx.fillRect(x + tileSize / 2 - 9, y + 32, - 2, 4);
    ctx.fillRect(x + tileSize / 2 - 9, y + 30, - 2, 2);
    ctx.fillRect(x + tileSize / 2 - 11, y + 28, - 2, 4);
    ctx.fillRect(x + tileSize / 2 - 13, y + 24, - 2, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 26, - 1, 2);
    ctx.fillRect(x + tileSize / 2 - 15, y + 20, - 3, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 26, - 5, 14);
    ctx.fillRect(x + tileSize / 2 - 3, y + 36, - 6, 4);
        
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