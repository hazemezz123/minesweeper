import { CELL_STATE, CELL_VALUE } from "./config.js";

export function createGame(difficulty) {
  const { rows, cols, mines } = difficulty;
  const board = Array.from({ length: rows * cols }, () => ({
    value: 0,
    state: CELL_STATE.HIDDEN,
  }));
  return {
    board,
    rows,
    cols,
    totalMines: mines,
    minesPlaced: false,
    flagCount: 0,
    state: "playing",
    timer: 0,
    timerStarted: false,
  };
}

export function getNeighbors(rows, cols, index) {
  const r = Math.floor(index / cols);
  const c = index % cols;
  const neighbors = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr,
        nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        neighbors.push(nr * cols + nc);
      }
    }
  }
  return neighbors;
}

export function placeMines(game, excludeIndex) {
  const { board, rows, cols, totalMines } = game;
  const total = rows * cols;
  const exclude = new Set([excludeIndex]);
  for (const n of getNeighbors(rows, cols, excludeIndex)) {
    exclude.add(n);
  }

  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  let placed = 0;
  for (const idx of indices) {
    if (placed >= totalMines) break;
    if (exclude.has(idx)) continue;
    board[idx].value = CELL_VALUE.MINE;
    placed++;
  }

  for (let i = 0; i < total; i++) {
    if (board[i].value === CELL_VALUE.MINE) continue;
    let count = 0;
    for (const ni of getNeighbors(rows, cols, i)) {
      if (board[ni].value === CELL_VALUE.MINE) count++;
    }
    board[i].value = count;
  }

  game.minesPlaced = true;
}

export function revealCell(game, index) {
  const { board, rows, cols } = game;
  const cell = board[index];
  if (cell.state !== CELL_STATE.HIDDEN) return [];

  if (!game.minesPlaced) {
    placeMines(game, index);
  }

  if (cell.value === CELL_VALUE.MINE) {
    cell.state = CELL_STATE.REVEALED;
    game.state = "lost";
    return [index];
  }

  const revealed = [];
  const queue = [index];
  const visited = new Set();

  while (queue.length > 0) {
    const i = queue.shift();
    if (visited.has(i)) continue;
    visited.add(i);

    const c = board[i];
    if (c.state === CELL_STATE.REVEALED || c.state === CELL_STATE.FLAGGED)
      continue;

    c.state = CELL_STATE.REVEALED;
    revealed.push(i);

    if (c.value === 0) {
      for (const ni of getNeighbors(rows, cols, i)) {
        if (!visited.has(ni)) queue.push(ni);
      }
    }
  }

  return revealed;
}

export function toggleFlag(game, index) {
  const cell = game.board[index];
  if (cell.state === CELL_STATE.REVEALED) return false;

  if (cell.state === CELL_STATE.FLAGGED) {
    cell.state = CELL_STATE.HIDDEN;
    game.flagCount--;
  } else {
    cell.state = CELL_STATE.FLAGGED;
    game.flagCount++;
  }
  return true;
}

export function checkWin(game) {
  if (game.state === "lost") return false;
  const { board, totalMines } = game;
  let revealed = 0;
  for (const cell of board) {
    if (cell.state === CELL_STATE.REVEALED) revealed++;
  }
  if (board.length - revealed === totalMines) {
    game.state = "won";
    return true;
  }
  return false;
}

export function revealAllMines(game) {
  for (const cell of game.board) {
    if (cell.value === CELL_VALUE.MINE && cell.state !== CELL_STATE.FLAGGED) {
      cell.state = CELL_STATE.REVEALED;
    }
  }
}
