// Run: node tests/eval.test.js
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const evalCode = fs.readFileSync(path.join(__dirname, "..", "eval.js"), "utf8");

// Fake DOM so this still works if eval.js ever reads the page.
const fakeEl = { style: {}, textContent: "" };
const document = {
    getElementById: function () {
        return fakeEl;
    }
};

const ctx = {
    console: console,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    Date: Date,
    Math: Math,
    document: document
};
vm.createContext(ctx);
vm.runInContext(evalCode, ctx);

let failed = 0;
let passed = 0;

function assert(name, cond, extra) {
    if (cond) {
        passed++;
        console.log("  ok    " + name);
    } else {
        failed++;
        console.log("  FAIL  " + name + (extra !== undefined ? " — " + extra : ""));
    }
}

function close(a, b, eps) {
    return Math.abs(a - b) <= (eps === undefined ? 0.08 : eps);
}

function search(pos, ply) {
    return ctx.evalSearchSync(pos, ply, 200000);
}

function start(col) {
    return ctx.evalStartPosition(col);
}

console.log("syntax");
assert("eval.js loaded in vm", typeof ctx.evalPerft === "function");

console.log("\nperft from the start (col = 1, White at the bottom)");
{
    let pos = start(1);
    let p1 = ctx.evalPerft(pos, 1);
    let p2 = ctx.evalPerft(pos, 2);
    let p3 = ctx.evalPerft(pos, 3);
    assert("depth 1 = 20", p1 === 20, p1);
    assert("depth 2 = 400", p2 === 400, p2);
    assert("depth 3 = 8902", p3 === 8902, p3);
}

console.log("\nperft from the start (col = -1, Black at the bottom)");
{
    let pos = start(-1);
    let p1 = ctx.evalPerft(pos, 1);
    let p2 = ctx.evalPerft(pos, 2);
    let p3 = ctx.evalPerft(pos, 3);
    assert("depth 1 = 20", p1 === 20, p1);
    assert("depth 2 = 400", p2 === 400, p2);
    assert("depth 3 = 8902", p3 === 8902, p3);
}

function rookMateIn1(playerColor) {
    // White: Kc1, Rb1, Ra7. Black: Kh8.  Rb8# is mate in 1.
    let pos = ctx.evalEmptyPos(playerColor, 1);
    ctx.evalPut(pos, 6, 2, 1);
    ctx.evalPut(pos, 2, 1, 1);
    ctx.evalPut(pos, 2, 0, 7);
    ctx.evalPut(pos, -6, 7, 8);
    ctx.evalFindKings(pos);
    return pos;
}

function twoRookMateIn2(playerColor) {
    // White: Kc1, Rb4, Ra2. Black: Kh7.
    // Mate in 2, and Black has more than one legal reply on the way
    // (so it should score 0.5, not get shortened to 1).
    let pos = ctx.evalEmptyPos(playerColor, 1);
    ctx.evalPut(pos, 6, 2, 1);
    ctx.evalPut(pos, 2, 1, 4);
    ctx.evalPut(pos, 2, 0, 2);
    ctx.evalPut(pos, -6, 7, 7);
    ctx.evalFindKings(pos);
    return pos;
}

function forcedReplyMate(playerColor) {
    // White: Kg5, Ra1. Black: Kh8, pg7.
    // Ra8+ Kh7 Kg6# — Black has only one legal reply, so mate in 2
    // is scored like mate in 1.
    let pos = ctx.evalEmptyPos(playerColor, 1);
    ctx.evalPut(pos, 6, 6, 5);
    ctx.evalPut(pos, 2, 0, 1);
    ctx.evalPut(pos, -6, 7, 8);
    ctx.evalPut(pos, -1, 6, 7);
    ctx.evalFindKings(pos);
    return pos;
}

function extraKnightNoMate(playerColor) {
    // K+N vs K cannot mate. Score should be a tiny material bonus.
    let pos = ctx.evalEmptyPos(playerColor, 1);
    ctx.evalPut(pos, 6, 0, 1);
    ctx.evalPut(pos, 3, 1, 1);
    ctx.evalPut(pos, -6, 7, 8);
    ctx.evalFindKings(pos);
    return pos;
}

console.log("\nmate in 1 (both orientations)");
[1, -1].forEach(function (col) {
    let pos = rookMateIn1(col);
    let r = search(pos, 3);
    assert("col=" + col + " finds mate", r.isMate === true && r.matingSide === 1, JSON.stringify(r));
    assert("col=" + col + " scores ~1", close(r.score, 1, 0.08), r.score);
    assert("col=" + col + " attacker moves is 1", r.attackerMoves === 1, r.attackerMoves);
});

console.log("\nmate in 2, more than one defender reply (both orientations)");
[1, -1].forEach(function (col) {
    let pos = twoRookMateIn2(col);
    let legal = ctx.evalLegalMoves(pos).length;
    let r = search(pos, 4);
    assert("col=" + col + " has several White moves", legal > 1, legal);
    assert("col=" + col + " finds mate", r.isMate === true && r.matingSide === 1, JSON.stringify(r));
    assert("col=" + col + " scores ~0.5", close(r.score, 0.5, 0.08), JSON.stringify(r));
});

console.log("\nforced-reply line scores as shorter (both orientations)");
[1, -1].forEach(function (col) {
    let pos = forcedReplyMate(col);
    let r = search(pos, 4);
    assert("col=" + col + " finds mate", r.isMate === true && r.matingSide === 1, JSON.stringify(r));
    assert("col=" + col + " attacker played 2 moves", r.attackerMoves === 2, r.attackerMoves);
    assert("col=" + col + " counted a forced reply", r.forcedReplies >= 1, r.forcedReplies);
    assert("col=" + col + " scores like mate in 1 (~1)", close(r.score, 1, 0.08), JSON.stringify(r));
});

console.log("\nno mate → near 0 (start position)");
[1, -1].forEach(function (col) {
    let r = search(start(col), 3);
    assert("col=" + col + " is not a mate", r.isMate === false, JSON.stringify(r));
    assert("col=" + col + " score near 0", Math.abs(r.score) < 0.05, r.score);
});

console.log("\nmaterial bonus is small");
[1, -1].forEach(function (col) {
    let r = search(extraKnightNoMate(col), 4);
    assert("col=" + col + " is not a mate", r.isMate === false, JSON.stringify(r));
    assert("col=" + col + " |score| well below mate in 3 (0.25)", Math.abs(r.score) < 0.05, r.score);
    assert("col=" + col + " still a tiny White plus", r.score > 0, r.score);
});

console.log("\nBlack mate in 1 is a negative score");
[1, -1].forEach(function (col) {
    let pos = ctx.evalEmptyPos(col, -1);
    ctx.evalPut(pos, -6, 2, 1);
    ctx.evalPut(pos, -2, 1, 1);
    ctx.evalPut(pos, -2, 0, 7);
    ctx.evalPut(pos, 6, 7, 8);
    ctx.evalFindKings(pos);
    let r = search(pos, 3);
    assert("col=" + col + " Black mates", r.isMate === true && r.matingSide === -1, JSON.stringify(r));
    assert("col=" + col + " scores ~ -1", close(r.score, -1, 0.08), r.score);
});

console.log("\npromotion generates four moves");
{
    let pos = ctx.evalEmptyPos(1, 1);
    ctx.evalPut(pos, 6, 2, 1);
    ctx.evalPut(pos, 1, 0, 7);
    ctx.evalPut(pos, -6, 7, 8);
    ctx.evalFindKings(pos);
    let promos = ctx.evalLegalMoves(pos).filter(function (m) { return m.promo; });
    assert("White pawn on a7 has 4 promotions", promos.length === 4, promos.length);
}

console.log("\ncastling and en passant (move generator extras)");
{
    // White to castle both ways, col=1.
    let pos = ctx.evalEmptyPos(1, 1);
    ctx.evalPut(pos, 6, 4, 1);
    ctx.evalPut(pos, 2, 0, 1);
    ctx.evalPut(pos, 2, 7, 1);
    ctx.evalPut(pos, -6, 4, 8);
    pos.pKingCastle = true;
    pos.pRCastle = true;
    pos.pLCastle = true;
    ctx.evalFindKings(pos);
    let moves = ctx.evalLegalMoves(pos);
    let castles = moves.filter(function (m) { return m.castle; });
    assert("col=1 White has 2 castle moves", castles.length === 2, castles.length);

    // Same chess position with the board flipped (human is Black).
    pos = ctx.evalEmptyPos(-1, 1);
    ctx.evalPut(pos, 6, 4, 1);
    ctx.evalPut(pos, 2, 0, 1);
    ctx.evalPut(pos, 2, 7, 1);
    ctx.evalPut(pos, -6, 4, 8);
    pos.bKingCastle = true;
    pos.bRCastle = true;
    pos.bLCastle = true;
    ctx.evalFindKings(pos);
    moves = ctx.evalLegalMoves(pos);
    castles = moves.filter(function (m) { return m.castle; });
    assert("col=-1 White has 2 castle moves", castles.length === 2, castles.length);

    // Black to castle, sitting at the top of a White-at-bottom board.
    pos = ctx.evalEmptyPos(1, -1);
    ctx.evalPut(pos, -6, 4, 8);
    ctx.evalPut(pos, -2, 0, 8);
    ctx.evalPut(pos, -2, 7, 8);
    ctx.evalPut(pos, 6, 4, 1);
    pos.bKingCastle = true;
    pos.bRCastle = true;
    pos.bLCastle = true;
    ctx.evalFindKings(pos);
    moves = ctx.evalLegalMoves(pos);
    castles = moves.filter(function (m) { return m.castle; });
    assert("col=1 Black has 2 castle moves", castles.length === 2, castles.length);
}

{
    // White pawn e5, Black pawn d5, EP target d6: White can capture exd6 e.p.
    let pos = ctx.evalEmptyPos(1, 1);
    ctx.evalPut(pos, 6, 4, 1);
    ctx.evalPut(pos, 1, 4, 5);
    ctx.evalPut(pos, -1, 3, 5);
    ctx.evalPut(pos, -6, 4, 8);
    let d6 = ctx.evalSquare(1, 3, 6);
    pos.epX = d6.c;
    pos.epY = d6.r;
    ctx.evalFindKings(pos);
    let moves = ctx.evalLegalMoves(pos);
    let ep = moves.filter(function (m) { return m.isEP; });
    assert("col=1 generates the e.p. capture", ep.length === 1, ep.length);

    pos = ctx.evalEmptyPos(-1, 1);
    ctx.evalPut(pos, 6, 4, 1);
    ctx.evalPut(pos, 1, 4, 5);
    ctx.evalPut(pos, -1, 3, 5);
    ctx.evalPut(pos, -6, 4, 8);
    d6 = ctx.evalSquare(-1, 3, 6);
    pos.epX = d6.c;
    pos.epY = d6.r;
    ctx.evalFindKings(pos);
    moves = ctx.evalLegalMoves(pos);
    ep = moves.filter(function (m) { return m.isEP; });
    assert("col=-1 generates the e.p. capture", ep.length === 1, ep.length);
}

console.log("\nsliced bar search (setTimeout path)");
ctx.evalStartBarSearch(start(1), function () {}, function (r) {
    assert("sliced search returned a score", typeof r.score === "number", r && r.score);
    assert("start position is not a mate", r.isMate === false, JSON.stringify(r));
    assert("sliced score near 0", Math.abs(r.score) < 0.05, r.score);

    console.log("\n" + passed + " passed, " + failed + " failed");
    process.exit(failed === 0 ? 0 : 1);
});
