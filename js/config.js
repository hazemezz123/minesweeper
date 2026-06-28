export const CELL_STATE = { HIDDEN: 0, REVEALED: 1, FLAGGED: 2 };
export const CELL_VALUE = { MINE: -1 };
export const DIFFICULTIES = [
  { name: "Beginner", rows: 9, cols: 9, mines: 10 },
  { name: "Intermediate", rows: 16, cols: 16, mines: 40 },
  { name: "Expert", rows: 16, cols: 30, mines: 99 },
];
