// game.test.js — run with: node js/game.test.js
import {
  createGame,
  placeMines,
  revealCell,
  toggleFlag,
  checkWin,
  revealAllMines,
  getNeighbors,
} from "./game.js";
import { CELL_STATE, CELL_VALUE, DIFFICULTIES } from "./config.js";

const g = createGame(DIFFICULTIES[0]);
console.assert(g.rows === 9, "rows");
console.assert(g.cols === 9, "cols");
console.assert(g.totalMines === 10, "mines");
console.assert(g.board.length === 81, "board size");
console.assert(g.state === "playing", "state");
console.assert(!g.minesPlaced, "mines not placed");

placeMines(g, 40);
console.assert(g.minesPlaced, "mines placed");
let mineCount = g.board.filter((c) => c.value === CELL_VALUE.MINE).length;
console.assert(mineCount === 10, `expected 10 mines, got ${mineCount}`);

let sum = g.board.reduce((a, c) => a + (c.value > 0 ? c.value : 0), 0);
console.assert(sum > 0, "adjacency computed");

// Test revealCell on a non-mine cell
const revealIdx = g.board.findIndex((c) => c.value !== CELL_VALUE.MINE);
const revealed = revealCell(g, revealIdx);
console.assert(revealed.length > 0, "cells revealed");
console.assert(
  g.board[revealIdx].state === CELL_STATE.REVEALED,
  "cell revealed",
);

// Find a hidden cell for flag test (far from center to avoid flood fill)
const flagIdx = g.board.findIndex((c) => c.state === CELL_STATE.HIDDEN);

// Test toggleFlag
toggleFlag(g, flagIdx);
console.assert(g.board[flagIdx].state === CELL_STATE.FLAGGED, "flag added");
console.assert(g.flagCount === 1, "flag count");
toggleFlag(g, flagIdx);
console.assert(g.board[flagIdx].state === CELL_STATE.HIDDEN, "flag removed");
console.assert(g.flagCount === 0, "flag count");

// Test checkWin - create full board with all but mines revealed
const g2 = createGame(DIFFICULTIES[0]);
placeMines(g2, 0);
console.assert(!checkWin(g2), "not won yet");
for (let i = 0; i < g2.board.length; i++) {
  if (g2.board[i].value !== CELL_VALUE.MINE) {
    g2.board[i].state = CELL_STATE.REVEALED;
  }
}
console.assert(checkWin(g2), "should be won");
console.assert(g2.state === "won", "state = won");

// Test revealAllMines
const g3 = createGame(DIFFICULTIES[0]);
placeMines(g3, 0);
revealAllMines(g3);
const mines = g3.board.filter((c) => c.value === CELL_VALUE.MINE);
console.assert(
  mines.every((c) => c.state === CELL_STATE.REVEALED),
  "all mines revealed",
);

// Test mine reveal = game over
const g4 = createGame(DIFFICULTIES[0]);
placeMines(g4, 0);
const mineIdx = g4.board.findIndex((c) => c.value === CELL_VALUE.MINE);
if (mineIdx !== -1) {
  revealCell(g4, mineIdx);
  console.assert(g4.state === "lost", "game lost on mine");
}

// Test deferred mine placement (revealCell without explicit placeMines)
const g5 = createGame(DIFFICULTIES[0]);
console.assert(!g5.minesPlaced, "fresh game no mines");
revealCell(g5, 0);
console.assert(g5.minesPlaced, "mines placed on first reveal");
console.assert(g5.state === "playing", "still playing after first reveal");

console.log("reveal/flag/win/loss: OK");
