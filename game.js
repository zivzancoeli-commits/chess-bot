const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let board = [
    [-2, -3, -4, -5, -6, -4, -3, -2],
    [-1, -1, -1, -1, -1, -1, -1, -1],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [2, 3, 4, 5, 6, 4, 3, 2]
];

let tileSize = (canvas.height / 8);
let boardSize = tileSize * 8;
let boardX = (canvas.width - boardSize) / 2;
let mouseX = -1;
let mouseY = -1;
let botThinking = false;
let turn = 1;
let promote = false;
let num = 0;
// Ignore it. It doesn't do much
let col = 1;
// 1 = white -1 = black

let pawnClick = false;
let rookClick = false;
let knightClick = false;
let bishopClick = false;
let queenClick = false;
let kingClick = false;
let pieceX = -1;
let pieceY = -1;
let pieceClick = false;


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
    ctx.fillRect(x + tileSize / 2 + 21, y + 20, 3, 4);
    ctx.fillRect(x + tileSize / 2 + 18, y + 16, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 15, y + 20, 4, 4);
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
    ctx.fillRect(x + tileSize / 2 - 19, y + 16, 4, 4);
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
    
    // right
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
    ctx.fillRect(x + tileSize / 2 + 2, y + 26, 4, 14);
    ctx.fillRect(x + tileSize / 2 + 6, y + 36, 6, 4);
    ctx.fillRect(x + tileSize / 2 + 18, y + 20, 3, 4);

    // left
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
    ctx.fillRect(x + tileSize / 2 - 12, y + 48, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 40, 24, 4);
    ctx.fillRect(x + tileSize / 2 - 14, y + 44, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 10, y + 44, 4, 4);
    
    // sides
    // left
    ctx.fillRect(x + tileSize / 2 - 16, y + 36, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 20, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 22, y + 28, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 24, y + 24, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 24, y + 20, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 22, y + 16, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 18, y + 14, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 14, y + 14, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 16, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 18, 4, 4);
    // right
    ctx.fillRect(x + tileSize / 2 + 12, y + 36, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 16, y + 32, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 18, y + 28, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 20, y + 24, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 20, y + 20, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 18, y + 16, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 14, y + 14, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 10, y + 14, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 6, y + 16, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 18, 4, 4);
    
    // middle
    // left
    ctx.fillRect(x + tileSize / 2 - 4, y + 24, 2, 4);
    ctx.fillRect(x + tileSize / 2 - 4, y + 28, 2, 4);
    ctx.fillRect(x + tileSize / 2 - 4, y + 30, 2, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 32, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 8, y + 32, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 10, y + 30, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 12, y + 28, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 14, y + 26, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 14, y + 24, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 12, y + 22, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 10, y + 22, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 8, y + 24, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 6, y + 24, 2, 2);
    // right
    ctx.fillRect(x + tileSize / 2 + 2, y + 24, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 28, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 30, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 4, y + 32, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 6, y + 32, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 8, y + 30, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 10, y + 28, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 12, y + 26, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 12, y + 24, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 10, y + 22, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 8, y + 22, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 6, y + 24, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 4, y + 24, 2, 2);
    
    // top
    ctx.fillRect(x + tileSize / 2 - 6, y + 2, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 2, y + 2, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 2, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 6, 4, 2);
    ctx.fillRect(x + tileSize / 2 - 6, y + 6, 4, 2);
    ctx.fillRect(x + tileSize / 2 + 6, y + 4, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 4, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 6, y + 8, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 10, y + 8, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 6, y + 12, 4, 2);
    ctx.fillRect(x + tileSize / 2 - 10, y + 12, 4, 2);
    ctx.fillRect(x + tileSize / 2 - 6, y + 12, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 12, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 6, y + 14, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 14, 4, 4);
    
    
    
    if (color === "white") {
        ctx.fillStyle = color;
    } else {
        ctx.fillStyle = "rgb(40, 40, 40)"
    }
    

    ctx.fillRect(x + tileSize / 2 - 10, y + 44, 20, 4);

    // left side
    ctx.fillRect(x + tileSize / 2 - 6, y + 8, 12, 4);
    ctx.fillRect(x + tileSize / 2 - 2, y + 4, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 2, y + 12, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 2, y + 16, 4, 24);
    ctx.fillRect(x + tileSize / 2 - 18, y + 18, 8, 4);
    ctx.fillRect(x + tileSize / 2 - 20, y + 20, 8, 4);
    ctx.fillRect(x + tileSize / 2 - 20, y + 24, 6, 4);
    ctx.fillRect(x + tileSize / 2 - 18, y + 28, 6, 4);
    ctx.fillRect(x + tileSize / 2 - 16, y + 32, 8, 4);
    ctx.fillRect(x + tileSize / 2 - 16, y + 28, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 36, 4, 4);
    ctx.fillRect(x + tileSize / 2 - 12, y + 28, 2, 4);
    ctx.fillRect(x + tileSize / 2 - 8, y + 34, 6, 6);
    ctx.fillRect(x + tileSize / 2 - 10, y + 20, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 8, y + 20, 2, 2);
    ctx.fillRect(x + tileSize / 2 - 8, y + 22, 6, 2);

    // right side
    ctx.fillRect(x + tileSize / 2 + 10, y + 18, 8, 4);
    ctx.fillRect(x + tileSize / 2 + 12, y + 20, 8, 4);
    ctx.fillRect(x + tileSize / 2 + 14, y + 24, 6, 4);
    ctx.fillRect(x + tileSize / 2 + 12, y + 28, 6, 4);
    ctx.fillRect(x + tileSize / 2 + 8, y + 32, 8, 4);
    ctx.fillRect(x + tileSize / 2 + 12, y + 28, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 8, y + 36, 4, 4);
    ctx.fillRect(x + tileSize / 2 + 12, y + 28, 2, 4);
    ctx.fillRect(x + tileSize / 2 + 2, y + 34, 6, 6);
    ctx.fillRect(x + tileSize / 2 + 6, y + 20, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 2, y + 22, 6, 2);
    ctx.fillRect(x + tileSize / 2 + 8, y + 20, 2, 2);
    ctx.fillRect(x + tileSize / 2 + 10, y + 30, 2, 2);

}

// take pieces missing
function pawnClicking(x, y) {
    if (y === 0) return;
    if (board[y - 1][x] === 0) {
        ctx.beginPath();
        ctx.arc(x * tileSize + boardX + tileSize / 2, (y - 1) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    if (y === 1) return;
    if (y === 6 && board[y - 1][x] === 0 && board[y - 2][x] === 0) {
        ctx.beginPath();
        ctx.arc(x * tileSize + boardX + tileSize / 2, (y - 2) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    return;
}
function rookClicking(x, y) {
    // down
    for (let i = 1; i < board.length; i++) {
        if (y + i >= 8 || board[y + i][x] !== 0) break;
        ctx.beginPath();
        ctx.arc(x * tileSize + boardX + tileSize / 2, (y + i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    // up
    for (let i = 1; i < board.length; i++) {
        if (y - i < 0 || board[y - i][x] !== 0) break;
        ctx.beginPath();
        ctx.arc(x * tileSize + boardX + tileSize / 2, (y - i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    // right
    for (let i = 1; i < board[0].length; i++) {
        if (x + i >= 8 || board[y][x + i] !== 0) break;
        ctx.beginPath();
        ctx.arc((x + i) * tileSize + tileSize / 2 + boardX, y * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    // left
    for (let i = 1; i < board[0].length; i++) {
        if (x - i < 0 || board[y][x - i] !== 0) break;
        ctx.beginPath();
        ctx.arc((x - i) * tileSize + tileSize / 2 + boardX, y * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    return;
}
function knightClicking(x, y) {
    // up
    // left
    if (y - 2 >= 0 && x - 1 >= 0 && board[y - 2][x - 1] === 0) {
        ctx.beginPath();
        ctx.arc((x - 0.5) * tileSize + boardX, (y - 1.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    
    // right
    if (x + 1 < 8 && y - 2 >= 0 && board[y - 2][x + 1] === 0) {
        ctx.beginPath();
        ctx.arc((x + 1.5) * tileSize + boardX, (y - 1.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    
    // down
    // left
    if (y + 2 < 8 && x - 1 >= 0 && board[y + 2][x - 1] === 0) {
        ctx.beginPath();
        ctx.arc((x - 0.5) * tileSize + boardX, (y + 2.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    
    // right
    if (y + 2 < 8 && x + 1 < 8 && board[y + 2][x + 1] === 0) {
        ctx.beginPath();
        ctx.arc((x + 1.5) * tileSize + boardX, (y + 2.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    
    // right
    // up
    if (y - 1 >= 0 && x + 2 < 8 && board[y - 1][x + 2] === 0) {
        ctx.beginPath();
        ctx.arc((x + 2.5) * tileSize + boardX, (y - 0.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    
    // down
    if (y + 1 < 8 && x + 2 < 8 && board[y + 1][x + 2] === 0) {
        ctx.beginPath();
        ctx.arc((x + 2.5) * tileSize + boardX, (y + 1.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    
    // left
    // up
    if (y - 1 >= 0 && x - 2 >= 0 && board[y - 1][x - 2] === 0) {
        ctx.beginPath();
        ctx.arc((x - 1.5) * tileSize + boardX, (y - 0.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    
    // down
    if (y + 1 < 8 && x - 2 >= 0 && board[y + 1][x - 2] === 0) {
        ctx.beginPath();
        ctx.arc((x - 1.5) * tileSize + boardX, (y + 1.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
}
function bishopClicking(x, y) {
    // up right
    for (let i = 1; i < board.length; i++) {
        if (x + i >= 8 || y - i < 0 || board[y - i][x + i] !== 0) break;
        ctx.beginPath();
        ctx.arc((x + i) * tileSize + boardX + tileSize / 2, (y - i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    // up left
    for (let i = 1; i < board.length; i++) {
        if (x - i < 0 || y - i < 0 || board[y - i][x - i] !== 0) break;
        ctx.beginPath();
        ctx.arc((x - i) * tileSize + boardX + tileSize / 2, (y - i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    // down right
    for (let i = 1; i < board.length; i++) {
        if (x + i >= 8 || y + i >= 8 || board[y + i][x + i] !== 0) break;
        ctx.beginPath();
        ctx.arc((x + i) * tileSize + boardX + tileSize / 2, (y + i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
    // down left
    for (let i = 1; i < board.length; i++) {
        if (x - i < 0 || y + i >= 8 || board[y + i][x - i] !== 0) break;
        ctx.beginPath();
        ctx.arc((x - i) * tileSize + boardX + tileSize / 2, (y + i) * tileSize + tileSize / 2, tileSize / 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fill();
    }
}
function queenClicking(x, y) {
    rookClicking(x, y);
    bishopClicking(x, y);
    return;
}
function kingClicking(x, y) {
    for (let r = -1; r < 2; r++) {
        for (let c = -1; c < 2; c++) {
            if (y + r >= 0 && y + r < 8 && x + c >= 0 && x + c < 8 && board[y + r][x + c] === 0) {
                ctx.beginPath();
                ctx.arc((x + c + 0.5) * tileSize + boardX, (y + r + 0.5) * tileSize, tileSize / 6, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
                ctx.fill();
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
    if (r !== pieceY - 1 && r !== pieceY - 2) return;
    if (r === pieceY - 2 && pieceY === 6 && board[pieceY - 1][pieceX] === 0 && board[pieceY - 2][pieceX] === 0 && pieceX === c) {
        boardCopy[r][c] = 1;
    } else if (r === pieceY - 1 && board[pieceY - 1][pieceX] === 0 && pieceX === c) {
        boardCopy[pieceY - 1][pieceX] = 1;
    } else if (r === pieceY - 1 && board[pieceY - 1][pieceX - 1] < 0 && c === pieceX - 1) {
        boardCopy[pieceY - 1][pieceX - 1] = 1;
    } else if (r === pieceY - 1 && board[pieceY - 1][pieceX + 1] < 0 && c === pieceX + 1) {
        boardCopy[pieceY - 1][pieceX + 1] = 1;
    } else return;
    boardCopy[pieceY][pieceX] = 0;
    if (checkCheck(1, boardCopy)) return;
    board = boardCopy;
    pieceX = -1;
    pieceY = -1;
    if (r !== 0) {
        turn = 2;
    }
    clicksToFalse();
    return;
}
// let boardCopy = structuredClone(board);
function rookMove(r, c) {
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
                                boardCopy[r][c] = 5
                            } else {
                                boardCopy[r][c] = 2;
                            }
                            moved = true;
                        }
                        con = false;
                    } else {
                        if (c === pieceX + i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5
                            } else {
                                boardCopy[r][c] = 2;
                            }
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
                                boardCopy[r][c] = 5
                            } else {
                                boardCopy[r][c] = 2;
                            }
                            moved = true;
                        }
                        con = false;
                    } else {
                        if (c === pieceX - i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5
                            } else {
                                boardCopy[r][c] = 2;
                            }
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
                                boardCopy[r][c] = 5
                            } else {
                                boardCopy[r][c] = 2;
                            }
                            moved = true;
                        }
                        con = false;
                    } else {
                        if (r === pieceY + i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5
                            } else {
                                boardCopy[r][c] = 2;
                            }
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
                                boardCopy[r][c] = 5
                            } else {
                                boardCopy[r][c] = 2;
                            }
                            moved = true;
                        }
                        con = false;
                    } else {
                        if (r === pieceY - i) {
                            if (queenClick) {
                                boardCopy[r][c] = 5
                            } else {
                                boardCopy[r][c] = 2;
                            }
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
    if (checkCheck(1, boardCopy)) return;
    board = boardCopy;
    pieceX = -1;
    pieceY = -1;
    turn = 2;
    clicksToFalse();
    return;
}
function knightMove(r, c) {
    let boardCopy = structuredClone(board);
    if (r === pieceY - 2 && c === pieceX - 1) {
        // up
        // left
        if (boardCopy[r][c] > 0) return;
        boardCopy[r][c] = 3;
    } else if (r === pieceY - 2 && c === pieceX + 1) {
        // right
        if (boardCopy[r][c] > 0) return;
        boardCopy[r][c] = 3;
    } else if (r === pieceY + 2 && c === pieceX - 1) {
        // down
        // left
        if (boardCopy[r][c] > 0) return;
        boardCopy[r][c] = 3;
    } else if (r === pieceY + 2 && c === pieceX + 1) {
        // right
        if (boardCopy[r][c] > 0) return;
        boardCopy[r][c] = 3;
    } else if (r === pieceY - 1 && c === pieceX + 2) {
        // right
        // up
        if (boardCopy[r][c] > 0) return;
        boardCopy[r][c] = 3;
    } else if (r === pieceY + 1 && c === pieceX + 2) {
        // down
        if (boardCopy[r][c] > 0) return;
        boardCopy[r][c] = 3;
    } else if (r === pieceY - 1 && c === pieceX - 2) {
        // left
        // up
        if (boardCopy[r][c] > 0) return;
        boardCopy[r][c] = 3;
    } else if (r === pieceY + 1 && c === pieceX - 2) {
        // down
        if (boardCopy[r][c] > 0) return;
        boardCopy[r][c] = 3;
    } else return;
    
    boardCopy[pieceY][pieceX] = 0;
    if (checkCheck(1, boardCopy)) return;
    board = boardCopy;
    pieceX = -1;
    pieceY = -1;
    turn = 2;
    clicksToFalse();
    return;
}
function bishopMove(r, c) {
    let boardCopy = structuredClone(board);
    let moved = false;
    if (Math.abs(r - pieceY) === Math.abs(c - pieceX)) {
        // up right
        if (r < pieceY && c > pieceX) {
            for (let i = 1; i < boardCopy.length; i++) {
                if (pieceY - i === r && pieceX + i === c && boardCopy[pieceY - i][pieceX + i] <= 0) {
                    if (queenClick) {
                        boardCopy[r][c] = 5
                    } else {
                        boardCopy[r][c] = 4;
                    }
                    moved = true;
                }
                if (boardCopy[pieceY - i][pieceX + i] !== 0) break;
            }
        // up left
        } else if (r < pieceY && c < pieceX) {
            for (let i = 1; i < boardCopy.length; i++) {
                if (pieceY - i === r && pieceX - i === c && boardCopy[pieceY - i][pieceX - i] <= 0) {
                    if (queenClick) {
                        boardCopy[r][c] = 5
                    } else {
                        boardCopy[r][c] = 4;
                    }
                    moved = true;
                }
                if (boardCopy[pieceY - i][pieceX - i] !== 0) break;
            }
            // down right
        } else if (r > pieceY && c > pieceX) {
            for (let i = 1; i < boardCopy.length; i++) {
                if (pieceY + i === r && pieceX + i === c && boardCopy[pieceY + i][pieceX + i] <= 0) {
                    if (queenClick) {
                        boardCopy[r][c] = 5
                    } else {
                        boardCopy[r][c] = 4;
                    }
                    moved = true;
                }
                if (boardCopy[pieceY + i][pieceX + i] !== 0) break;
            }
            // down left
        } else if (r > pieceY && pieceX > c) {
            for (let i = 1; i < boardCopy.length; i++) {
                if (pieceY + i === r && pieceX - i === c && boardCopy[pieceY + i][pieceX - i] <= 0) {
                    if (queenClick) {
                        boardCopy[r][c] = 5
                    } else {
                        boardCopy[r][c] = 4;
                    }
                    moved = true;
                }
                if (boardCopy[pieceY + i][pieceX - i] !== 0) break;
            }
        }
    } else return;
    if (!moved) return;
    boardCopy[pieceY][pieceX] = 0;
    if (checkCheck(1, boardCopy)) return;
    board = boardCopy;
    pieceX = -1;
    pieceY = -1;
    turn = 2;
    clicksToFalse();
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
    if (pieceY - r >= -1 && pieceY - r <= 1 && pieceX - c >= -1 && pieceX - c <= 1) {
        board[r][c] = 6;
    } else return;
    board[pieceY][pieceX] = 0;
    pieceX = -1;
    pieceY = -1;
    turn = 2;
    clicksToFalse();
    return;
}

// 1 = white
// -1 = blac
function checkCheck(col, checkBoard) {
    let kingR = -1;
    let kingC = -1;
    let otherR = -1;
    let otherC = -1;
    for (let r = 0; r < checkBoard.length; r++) {
        for (let c = 0; c < checkBoard[r].length; c++) {
            if (checkBoard[r][c] === col * 6) {
                kingR = r;
                kingC = c;
            }
            if (checkBoard[r][c] === col * -6) {
                otherR = r;
                otherC = c;
            }
        }
    }
    if (kingR - otherR >= -1 && kingR - otherR <= 1 && kingC - otherC >= -1 && kingC - otherC <= 1) {
        return true
    }
    // rook/queen
    // up
    for (let i = 1; i < checkBoard.length; i++) {
        r = kingR - i;
        if (r >= 8 || r < 0) break;
        if (checkBoard[r][kingC] === col * -2 || checkBoard[r][kingC] === col *-5) return true
        if (checkBoard[r][kingC] !== 0) break;
    }
    // down
    for (let i = 1; i < checkBoard.length; i++) {
        r = kingR + i;
        if (r >= 8 || r < 0) break;
        if (checkBoard[r][kingC] === col * -2 || checkBoard[r][kingC] === col * -5) return true
        if (checkBoard[r][kingC] !== 0) break;
    }
    // left
    for (let i = 1; i < checkBoard.length; i++) {
        c = kingC - i;
        if (c >= 8 || c < 0) break;
        if (checkBoard[kingR][c] === col * -2 || checkBoard[kingR][c] === col * -5) return true
        if (checkBoard[kingR][c] !== 0) break;
    }
    // right
    for (let i = 1; i < board.length; i++) {
        c = kingC + i;
        if (c >= 8 || c < 0) break;
        if (checkBoard[kingR][c] === col * -2 || checkBoard[kingR][c] === col * -5) return true
        if (checkBoard[kingR][c] !== 0) break;
    }
    
    // bishop/queen
    //down-right
    for (let i = 1; i < checkBoard.length; i++) {
        r = kingR + i;
        c = kingC + i;
        if (r >= 8 || r < 0 || c >= 8 || c < 0) break;
        if (checkBoard[r][c] === col * -4 || checkBoard[r][c] === col * -5) return true
        if (checkBoard[r][c] !== 0) break;
    }
    // down-left
    for (let i = -1; i > -checkBoard.length; i--) {
        r = kingR - i;
        c = kingC + i;
        if (r >= 8 || r < 0 || c >= 8 || c < 0) break;
        if (checkBoard[r][c] === col * -4 || checkBoard[r][c] === col * -5) return true
        if (checkBoard[r][c] !== 0) break;
    }
    // up-right
    for (let i = 1; i < checkBoard.length; i++) {
        r = kingR - i;
        c = kingC + i;
        if (r >= 8 || r < 0 || c >= 8 || c < 0) break;
        if (checkBoard[r][c] === col * -4 || checkBoard[r][c] === col * -5) return true
        if (checkBoard[r][c] !== 0) break;
    }
    // up-left
    for (let i = -1; i > -checkBoard.length; i--) {
        r = kingR + i;
        c = kingC + i;
        if (r >= 8 || r < 0 || c >= 8 || c < 0) break;
        if (checkBoard[r][c] === col * -4 || checkBoard[r][c] === col * -5) return true
        if (checkBoard[r][c] !== 0) break;
    }

    // knight checks
    if (checkBoard[kingR - 2]?.[kingC - 1] === col * -3 || checkBoard[kingR - 2]?.[kingC + 1] === col * -3 || checkBoard[kingR - 1]?.[kingC + 2] === col * -3 || checkBoard[kingR + 1]?.[kingC + 2] === col * -3 || checkBoard[kingR + 2]?.[kingC + 1] === col * -3 || checkBoard[kingR + 2]?.[kingC - 1] === col * -3 || checkBoard[kingR + 1]?.[kingC - 2] === col * -3 || checkBoard[kingR - 1]?.[kingC - 2] === col * -3) return true;
    //pawn checks
    if (checkBoard[kingR - col * 1]?.[kingC + 1] === col * -1 || checkBoard[kingR - col * 1]?.[kingC - 1] === col * -1) return true;
    return false;
}



canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    mouseX = (e.clientX - rect.left) * scaleX;
    mouseY = (e.clientY - rect.top) * scaleY;
});

canvas.addEventListener("click", () => {
    if (turn === 1 || turn === 2) {
        for (let r = 0; r < board.length; r++) {
            for (let c = 0; c < board[0].length; c++) {
                if (mouseX > c * tileSize + boardX && mouseX < c * tileSize + boardX + tileSize && mouseY > r * tileSize && mouseY < r * tileSize + tileSize) {
                    if (promote) {
                        for (let i = 0; i < board[0].length; i++) {
                            if (board[0][i] === 1) {
                                if (c === i) {
                                    if (r === 0) {
                                        board[0][i] = 5;
                                        turn = 2;
                                    } else if (r === 1) {
                                        board[0][i] = 3;
                                        turn = 2;
                                    } else if (r === 2) {
                                        board[0][i] = 2;
                                        turn = 2;
                                    } else if (r === 3) {
                                        board[0][i] = 4;
                                        turn = 2;
                                    } else if (r === 4) {
                                        // back one move (IDK how that's a problem for later)
                                    } else {
                                        return
                                    }
                                }
                            }
                        }
                    } else if (board[r][c] > 0) {
                        if (board[r][c] === 1) {
                            clicksToFalse();
                            pawnClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 2) {
                            clicksToFalse();
                            rookClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 3) {
                            clicksToFalse();
                            knightClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 4) {
                            clicksToFalse();
                            bishopClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 5) {
                            clicksToFalse();
                            queenClick = true;
                            pieceX = c;
                            pieceY = r;
                        } else if (board[r][c] === 6) {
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
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[0].length; c++) {
            let xPos = c * tileSize + boardX;
            let yPos = r * tileSize;
            if (board[r][c] === 1 * col) {
                drawPawn(xPos, yPos, "white");
            } else if (board[r][c] === -1 * col) {
                drawPawn(xPos, yPos, "black");
            } else if (board[r][c] === 2 * col) {
                drawRook(xPos, yPos, "white");
            } else if (board[r][c] === -2 * col) {
                drawRook(xPos, yPos, "black");
            } else if (board[r][c] === 3 * col) {
                drawKnight(xPos, yPos, "white")
            } else if (board[r][c] === - 3 * col) {
                drawKnight(xPos, yPos, "black");
            } else if (board[r][c] === 4 * col) {
                drawBishop(xPos, yPos, "white");
            } else if (board[r][c] === -4 * col) {
                drawBishop(xPos, yPos, "black");
            } else if (board[r][c] === 5 * col) {
                drawQueen(xPos, yPos, "white");
            } else if (board[r][c] === -5 * col) {
                drawQueen(xPos, yPos, "black");
            } else if (board[r][c] === 6 * col) {
                drawKing(xPos, yPos, "white");
            } else if (board[r][c] === -6 * col) {
                drawKing(xPos, yPos, "black");
            }
        }
    }
    
    // draw piece click
    if (pieceX !== -1 && pieceY !== -1) {
        if (pawnClick) {
            pawnClicking(pieceX, pieceY);
        } else if (rookClick) {
            rookClicking(pieceX, pieceY);
        } else if (knightClick) {
            knightClicking(pieceX, pieceY);
        } else if (bishopClick) {
            bishopClicking(pieceX, pieceY);
        } else if (queenClick) {
            queenClicking(pieceX, pieceY);
        } else if (kingClick) {
            kingClicking(pieceX, pieceY);
        }
    }

    for (let i = 0; i < board[0].length; i++) {
        if (board[0][i] === 1) {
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
            
            drawQueen(i * tileSize + boardX, 0, "white")
            drawKnight(i * tileSize + boardX, tileSize, "white")
            drawRook(i * tileSize + boardX, tileSize * 2, "white")
            drawBishop(i * tileSize + boardX, tileSize * 3, "white")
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

    /*if (turn === 2 && winner === 0) {
           ctx.textAlign = "center";
           ctx.fillStyle = "red";
           ctx.font = "28px sans-serif";
           ctx.fillText("Bot Thinking", canvas.width / 5 * 4 + 15, canvas.height / 3 - 80)
       
       if (!botThinking) {
           botThinking = true;
           setTimeout(() => {
               botMove();
               botThinking = false;
           }, 0);
       }
    }*/
    
    requestAnimationFrame(gameLoop);
}

gameLoop();