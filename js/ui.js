import { CELL_STATE, CELL_VALUE } from "./config.js";

export const SVG_FLAG =
  '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 21V3l14 6-14 6z" fill="currentColor"/><path d="M4 21h2v-3H4v3z" fill="currentColor"/></svg>';

export const SVG_MINE =
  '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="6" fill="currentColor"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.5 4.5l2 2M17.5 17.5l2 2M4.5 19.5l2-2M17.5 6.5l2-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

export function renderDifficultyScreen(container, difficulties, onSelect) {
  container.innerHTML = "";
  container.className = "screen-difficulty";

  const title = document.createElement("h1");
  title.textContent = "Minesweeper";
  container.appendChild(title);

  for (const d of difficulties) {
    const btn = document.createElement("button");
    btn.className = "difficulty-btn";
    btn.innerHTML = `<span class="name">${d.name}</span><span class="info">${d.cols}&times;${d.rows} &middot; ${d.mines} mines</span>`;
    btn.addEventListener("click", () => onSelect(d));
    container.appendChild(btn);
  }
}

function cellStateClass(data) {
  if (data.state === CELL_STATE.HIDDEN) return "hidden";
  if (data.state === CELL_STATE.FLAGGED) return "flagged";
  if (data.value === CELL_VALUE.MINE) return "revealed mine";
  if (data.value > 0) return `revealed n${data.value}`;
  return "revealed";
}

function cellInner(data) {
  if (data.state === CELL_STATE.FLAGGED) return SVG_FLAG;
  if (data.state === CELL_STATE.REVEALED && data.value === CELL_VALUE.MINE)
    return SVG_MINE;
  if (data.state === CELL_STATE.REVEALED && data.value > 0) return data.value;
  return "";
}

function updateCell(cell, data) {
  cell.className = "cell " + cellStateClass(data);
  cell.innerHTML = cellInner(data);
}

export function renderBoard(container, game, onReveal, onFlag) {
  container.innerHTML = "";
  container.className = "screen-game";

  const header = document.createElement("div");
  header.className = "game-header";

  const mineDisplay = document.createElement("span");
  mineDisplay.id = "mine-count";
  mineDisplay.textContent = game.totalMines - game.flagCount;

  const face = document.createElement("span");
  face.id = "face-btn";
  face.textContent = "\u{1F642}";
  face.addEventListener("click", () => location.reload());

  const timerDisplay = document.createElement("span");
  timerDisplay.id = "timer";
  timerDisplay.textContent = "0";

  header.appendChild(mineDisplay);
  header.appendChild(face);
  header.appendChild(timerDisplay);
  container.appendChild(header);

  const grid = document.createElement("div");
  grid.className = "board";
  grid.style.gridTemplateColumns = `repeat(${game.cols}, 30px)`;

  for (let i = 0; i < game.board.length; i++) {
    const cell = document.createElement("button");
    cell.dataset.index = i;
    updateCell(cell, game.board[i]);
    cell.addEventListener("click", (e) => {
      e.preventDefault();
      onReveal(i);
    });
    cell.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      onFlag(i);
    });
    grid.appendChild(cell);
  }

  container.appendChild(grid);
}

export function updateCellAt(container, index, data) {
  const cells = container.querySelectorAll(".cell");
  updateCell(cells[index], data);
}

export function updateMineCount(container, count) {
  const el = container.querySelector("#mine-count");
  if (el) el.textContent = count;
}

export function updateTimer(container, seconds) {
  const el = container.querySelector("#timer");
  if (el) el.textContent = seconds;
}

export function updateFace(container, state) {
  const el = container.querySelector("#face-btn");
  if (el) {
    if (state === "won") el.textContent = "\u{1F60E}";
    else if (state === "lost") el.textContent = "\u{1F480}";
    else el.textContent = "\u{1F642}";
  }
}

export function showGameOver(container, won) {
  const overlay = document.createElement("div");
  overlay.className = "overlay";

  const dialog = document.createElement("div");
  dialog.className = "dialog";

  const msg = document.createElement("h2");
  msg.textContent = won ? "You Won!" : "Game Over";

  const btn = document.createElement("button");
  btn.className = "play-again-btn";
  btn.textContent = "Play Again";
  btn.addEventListener("click", () => location.reload());

  dialog.appendChild(msg);
  dialog.appendChild(btn);
  overlay.appendChild(dialog);
  container.appendChild(overlay);
}
