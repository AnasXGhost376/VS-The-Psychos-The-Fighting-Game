export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export interface ActivePiece {
  type: TetrominoType;
  matrix: number[][];
  x: number;
  y: number;
}

export interface TetrisBoardState {
  cols: number;
  rows: number;
  grid: (TetrominoType | null)[][];
  active: ActivePiece;
  nextType: TetrominoType;
  bag: TetrominoType[];
  score: number;
  lines: number;
  level: number;
  gameOver: boolean;
}

export const TETROMINO_SHAPES: Record<TetrominoType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export const TETROMINO_COLORS: Record<TetrominoType, string> = {
  I: '#38bdf8',
  O: '#facc15',
  T: '#c084fc',
  S: '#4ade80',
  Z: '#ef4444',
  J: '#3b82f6',
  L: '#f97316',
};

function createBag(): TetrominoType[] {
  const types: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  return types;
}

function drawFromBag(bag: TetrominoType[]): { type: TetrominoType; bag: TetrominoType[] } {
  const source = bag.length > 0 ? [...bag] : createBag();
  const type = source.shift()!;
  return { type, bag: source.length > 0 ? source : createBag() };
}

export function createEmptyTetrisGrid(cols = 10, rows = 20): (TetrominoType | null)[][] {
  return Array.from({ length: rows }, () => Array<TetrominoType | null>(cols).fill(null));
}

function spawnPiece(type: TetrominoType, cols: number): ActivePiece {
  const matrix = TETROMINO_SHAPES[type].map((row) => [...row]);
  const x = Math.floor((cols - matrix[0].length) / 2);
  return { type, matrix, x, y: 0 };
}

export function createTetrisBoardState(cols = 10, rows = 20): TetrisBoardState {
  const first = drawFromBag([]);
  const second = drawFromBag(first.bag);
  return {
    cols,
    rows,
    grid: createEmptyTetrisGrid(cols, rows),
    active: spawnPiece(first.type, cols),
    nextType: second.type,
    bag: second.bag,
    score: 0,
    lines: 0,
    level: 1,
    gameOver: false,
  };
}

export function collidesTetris(
  grid: (TetrominoType | null)[][],
  piece: ActivePiece,
  offsetX = 0,
  offsetY = 0,
  testMatrix: number[][] = piece.matrix
): boolean {
  const rows = grid.length;
  const cols = grid[0].length;
  for (let r = 0; r < testMatrix.length; r++) {
    for (let c = 0; c < testMatrix[r].length; c++) {
      if (!testMatrix[r][c]) continue;
      const nx = piece.x + c + offsetX;
      const ny = piece.y + r + offsetY;
      if (nx < 0 || nx >= cols || ny >= rows) return true;
      if (ny >= 0 && grid[ny][nx] !== null) return true;
    }
  }
  return false;
}

export function rotateMatrixCW(matrix: number[][]): number[][] {
  const n = matrix.length;
  const out = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      out[c][n - 1 - r] = matrix[r][c];
    }
  }
  return out;
}

export function moveTetrisPiece(
  state: TetrisBoardState,
  dx: number
): TetrisBoardState {
  if (state.gameOver) return state;
  if (!collidesTetris(state.grid, state.active, dx, 0)) {
    return {
      ...state,
      active: { ...state.active, x: state.active.x + dx },
    };
  }
  return state;
}

export function rotateTetrisPiece(state: TetrisBoardState): TetrisBoardState {
  if (state.gameOver) return state;
  if (state.active.type === 'O') return state;
  const rotated = rotateMatrixCW(state.active.matrix);
  const kicks = [0, -1, 1, -2, 2];
  for (const kickX of kicks) {
    if (!collidesTetris(state.grid, state.active, kickX, 0, rotated)) {
      return {
        ...state,
        active: { ...state.active, matrix: rotated, x: state.active.x + kickX },
      };
    }
  }
  return state;
}

export function getTetrisGhostY(state: TetrisBoardState): number {
  let y = state.active.y;
  while (!collidesTetris(state.grid, state.active, 0, y - state.active.y + 1)) {
    y++;
  }
  return y;
}

function lockPieceAndAdvance(
  state: TetrisBoardState,
  extraDropPoints = 0
): { next: TetrisBoardState; clearedLines: number } {
  const nextGrid = state.grid.map((row) => [...row]);
  const { active } = state;

  for (let r = 0; r < active.matrix.length; r++) {
    for (let c = 0; c < active.matrix[r].length; c++) {
      if (!active.matrix[r][c]) continue;
      const gx = active.x + c;
      const gy = active.y + r;
      if (gy >= 0 && gy < state.rows && gx >= 0 && gx < state.cols) {
        nextGrid[gy][gx] = active.type;
      }
    }
  }

  const remainingRows = nextGrid.filter((row) => row.some((cell) => cell === null));
  const clearedLines = state.rows - remainingRows.length;
  while (remainingRows.length < state.rows) {
    remainingRows.unshift(Array<TetrominoType | null>(state.cols).fill(null));
  }

  const lineScores = [0, 100, 300, 500, 800];
  const lineBonus = (lineScores[clearedLines] ?? 800) * state.level;
  const totalLines = state.lines + clearedLines;
  const nextLevel = Math.floor(totalLines / 10) + 1;
  const nextScore = state.score + lineBonus + extraDropPoints;

  const drawn = drawFromBag(state.bag);
  const nextActive = spawnPiece(state.nextType, state.cols);
  const toppedOut = collidesTetris(remainingRows, nextActive, 0, 0);

  return {
    next: {
      ...state,
      grid: remainingRows,
      active: nextActive,
      nextType: drawn.type,
      bag: drawn.bag,
      score: nextScore,
      lines: totalLines,
      level: nextLevel,
      gameOver: toppedOut,
    },
    clearedLines,
  };
}

export function stepTetrisGravity(
  state: TetrisBoardState,
  isSoftDrop = false
): { next: TetrisBoardState; locked: boolean; clearedLines: number } {
  if (state.gameOver) {
    return { next: state, locked: false, clearedLines: 0 };
  }
  if (!collidesTetris(state.grid, state.active, 0, 1)) {
    return {
      next: {
        ...state,
        active: { ...state.active, y: state.active.y + 1 },
        score: isSoftDrop ? state.score + 1 : state.score,
      },
      locked: false,
      clearedLines: 0,
    };
  }
  const { next, clearedLines } = lockPieceAndAdvance(state, 0);
  return { next, locked: true, clearedLines };
}

export function hardDropTetrisPiece(state: TetrisBoardState): {
  next: TetrisBoardState;
  clearedLines: number;
} {
  if (state.gameOver) return { next: state, clearedLines: 0 };
  const ghostY = getTetrisGhostY(state);
  const dist = Math.max(0, ghostY - state.active.y);
  const droppedState: TetrisBoardState = {
    ...state,
    active: { ...state.active, y: ghostY },
  };
  return lockPieceAndAdvance(droppedState, dist * 2);
}

export function getTetrisDropIntervalMs(level: number): number {
  return Math.max(110, 720 - (level - 1) * 58);
}
