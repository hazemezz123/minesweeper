import { CELL_STATE, DIFFICULTIES } from "./config.js";
import {
  createGame,
  revealCell,
  toggleFlag,
  checkWin,
  revealAllMines,
} from "./game.js";
import {
  renderDifficultyScreen,
  renderBoard,
  updateCellAt,
  updateMineCount,
  updateTimer,
  updateFace,
  showGameOver,
} from "./ui.js";

const app = document.getElementById("app");
let game = null;
let timerInterval = null;

renderDifficultyScreen(app, DIFFICULTIES, startGame);

function startGame(difficulty) {
  game = createGame(difficulty);
  renderBoard(app, game, handleReveal, handleFlag);
}

function handleReveal(index) {
  if (!game || game.state !== "playing") return;

  if (!game.timerStarted) {
    game.timerStarted = true;
    timerInterval = setInterval(() => {
      game.timer++;
      updateTimer(app, game.timer);
    }, 1000);
  }

  const cell = game.board[index];
  if (cell.state === CELL_STATE.FLAGGED) return;

  const revealed = revealCell(game, index);

  if (game.state === "lost") {
    clearInterval(timerInterval);
    revealAllMines(game);
    for (let i = 0; i < game.board.length; i++) {
      updateCellAt(app, i, game.board[i]);
    }
    updateFace(app, "lost");
    showGameOver(app, false);
    return;
  }

  for (const i of revealed) {
    updateCellAt(app, i, game.board[i]);
  }

  if (checkWin(game)) {
    clearInterval(timerInterval);
    updateFace(app, "won");
    showGameOver(app, true);
  }
}

function handleFlag(index) {
  if (!game || game.state !== "playing") return;
  const cell = game.board[index];
  if (cell.state === CELL_STATE.REVEALED) return;
  toggleFlag(game, index);
  updateCellAt(app, index, game.board[index]);
  updateMineCount(app, game.totalMines - game.flagCount);
}
