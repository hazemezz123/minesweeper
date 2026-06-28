# Minesweeper

Classic Minesweeper as a browser game. Zero dependencies, no build step.

## Play

Open `index.html` in any browser. Choose a difficulty:

- **Beginner** — 9×9, 10 mines
- **Intermediate** — 16×16, 40 mines
- **Expert** — 30×16, 99 mines

Left-click to reveal a cell. Right-click to flag/unflag a mine. First click is always safe.

## Structure

```
minesweeper/
├── index.html      — entry point
├── style.css       — all styling
├── js/
│   ├── config.js   — difficulty presets, constants
│   ├── game.js     — board logic, mine placement, reveal, flag, win/loss
│   ├── ui.js       — DOM rendering, cell updates, dialogs
│   └── app.js      — event wiring, timer, screen transitions
└── game.test.js    — unit tests (run with `node js/game.test.js`)
```
