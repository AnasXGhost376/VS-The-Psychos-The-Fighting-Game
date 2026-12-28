import { PlayerCount } from '../types/game';

export type GridPoint = { x: number; y: number };
export type SnakeDir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type SnakeWallMode = 'solid' | 'wrap';
export type SnakeSpeedMode = 'normal' | 'fast';

export interface BonusFood {
  x: number;
  y: number;
  ttlTicks: number;
  maxTtlTicks: number;
}

export interface SnakeEatEvent {
  playerId: 1 | 2;
  x: number;
  y: number;
  points: number;
  isBonus: boolean;
}

export interface SnakeCrashEvent {
  playerId: 1 | 2;
  x: number;
  y: number;
}

export interface SnakePlayerState {
  id: 1 | 2;
  body: GridPoint[];
  prevBody: GridPoint[];
  dir: SnakeDir;
  pendingDirs: SnakeDir[];
  score: number;
  orbsEaten: number;
  alive: boolean;
  growBy: number;
}

export interface SnakeGameState {
  cols: number;
  rows: number;
  players: PlayerCount;
  wallMode: SnakeWallMode;
  speedMode: SnakeSpeedMode;
  snakes: SnakePlayerState[];
  foods: GridPoint[];
  bonusFood: BonusFood | null;
  tickCount: number;
  totalOrbsEaten: number;
  gameOver: boolean;
  winner: 1 | 2 | 'draw' | null;
  reason: string;
}

const DIR_DELTA: Record<SnakeDir, GridPoint> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const BONUS_ORB_INTERVAL = 5;
const BONUS_ORB_POINTS = 30;
const BONUS_ORB_GROWTH = 2;
const BONUS_ORB_TTL_TICKS = 42;

export function isOppositeSnakeDir(a: SnakeDir, b: SnakeDir): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export function spawnFoodPoint(
  cols: number,
  rows: number,
  snakes: SnakePlayerState[],
  existingFoods: GridPoint[],
  bonusFood?: BonusFood | null
): GridPoint | null {
  const occupied = new Set<string>();
  snakes.forEach((s) => s.body.forEach((p) => occupied.add(`${p.x},${p.y}`)));
  existingFoods.forEach((f) => occupied.add(`${f.x},${f.y}`));
  if (bonusFood) {
    occupied.add(`${bonusFood.x},${bonusFood.y}`);
  }

  const free: GridPoint[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!occupied.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(Math.random() * free.length)];
}

export function createSnakeState(
  players: PlayerCount,
  options?: { wallMode?: SnakeWallMode; speedMode?: SnakeSpeedMode }
): SnakeGameState {
  const cols = players === 1 ? 22 : 28;
  const rows = 20;
  const midY = Math.floor(rows / 2);

  const p1Body: GridPoint[] = [
    { x: 6, y: midY },
    { x: 5, y: midY },
    { x: 4, y: midY },
  ];

  const snakes: SnakePlayerState[] = [
    {
      id: 1,
      body: p1Body,
      prevBody: p1Body.map((p) => ({ ...p })),
      dir: 'RIGHT',
      pendingDirs: [],
      score: 0,
      orbsEaten: 0,
      alive: true,
      growBy: 0,
    },
  ];

  if (players === 2) {
    const p2Body: GridPoint[] = [
      { x: cols - 7, y: midY },
      { x: cols - 6, y: midY },
      { x: cols - 5, y: midY },
    ];
    snakes.push({
      id: 2,
      body: p2Body,
      prevBody: p2Body.map((p) => ({ ...p })),
      dir: 'LEFT',
      pendingDirs: [],
      score: 0,
      orbsEaten: 0,
      alive: true,
      growBy: 0,
    });
  }

  const foods: GridPoint[] = [];
  const foodCount = players === 2 ? 2 : 1;
  for (let i = 0; i < foodCount; i++) {
    const f = spawnFoodPoint(cols, rows, snakes, foods, null);
    if (f) foods.push(f);
  }

  return {
    cols,
    rows,
    players,
    wallMode: options?.wallMode ?? 'solid',
    speedMode: options?.speedMode ?? 'normal',
    snakes,
    foods,
    bonusFood: null,
    tickCount: 0,
    totalOrbsEaten: 0,
    gameOver: false,
    winner: null,
    reason: '',
  };
}

export function queueSnakeDirection(
  state: SnakeGameState,
  playerId: 1 | 2,
  nextDir: SnakeDir
): SnakeGameState {
  if (state.gameOver) return state;
  const snakes = state.snakes.map((s) => {
    if (s.id !== playerId || !s.alive) return s;
    const lastPlanned =
      s.pendingDirs.length > 0 ? s.pendingDirs[s.pendingDirs.length - 1] : s.dir;
    if (nextDir === lastPlanned || isOppositeSnakeDir(lastPlanned, nextDir)) {
      return s;
    }
    if (s.pendingDirs.length >= 2) return s;
    return {
      ...s,
      pendingDirs: [...s.pendingDirs, nextDir],
    };
  });
  return { ...state, snakes };
}

export function getSnakeTickIntervalMs(state: SnakeGameState): number {
  const maxScore = Math.max(...state.snakes.map((s) => s.score));
  const base = state.speedMode === 'fast' ? 92 : 126;
  const floor = state.speedMode === 'fast' ? 54 : 70;
  return Math.max(floor, base - Math.floor(maxScore / 40) * 5);
}

export function stepSnakeState(state: SnakeGameState): {
  next: SnakeGameState;
  ateFood: boolean;
  ateBonus: boolean;
  crashed: boolean;
  eatEvents: SnakeEatEvent[];
  crashEvents: SnakeCrashEvent[];
} {
  if (state.gameOver) {
    return {
      next: state,
      ateFood: false,
      ateBonus: false,
      crashed: false,
      eatEvents: [],
      crashEvents: [],
    };
  }

  let ateFood = false;
  let ateBonus = false;
  let crashed = false;
  const eatEvents: SnakeEatEvent[] = [];
  const crashEvents: SnakeCrashEvent[] = [];

  // 1. Resolve next direction & candidate head per snake
  const resolved = state.snakes.map((s) => {
    if (!s.alive) {
      return {
        snake: s,
        nextDir: s.dir,
        nextHead: s.body[0],
        eatsIndex: -1,
        eatsBonus: false,
      };
    }
    const [queued, ...rest] = s.pendingDirs;
    const nextDir = queued ?? s.dir;
    const delta = DIR_DELTA[nextDir];
    const head = s.body[0];
    let rawX = head.x + delta.x;
    let rawY = head.y + delta.y;

    if (state.wallMode === 'wrap') {
      rawX = (rawX + state.cols) % state.cols;
      rawY = (rawY + state.rows) % state.rows;
    }

    const nextHead = { x: rawX, y: rawY };
    const eatsIndex = state.foods.findIndex(
      (f) => f.x === nextHead.x && f.y === nextHead.y
    );
    const eatsBonus = Boolean(
      state.bonusFood &&
        state.bonusFood.x === nextHead.x &&
        state.bonusFood.y === nextHead.y
    );
    return {
      snake: { ...s, dir: nextDir, pendingDirs: rest },
      nextDir,
      nextHead,
      eatsIndex,
      eatsBonus,
    };
  });

  // 2. Build next bodies BEFORE collision check (tail vacates unless growing)
  const nextBodies = resolved.map(({ snake, nextHead, eatsIndex, eatsBonus }) => {
    if (!snake.alive) return snake.body;
    const willGrow = eatsIndex >= 0 || eatsBonus || snake.growBy > 0;
    const trimmed = willGrow ? snake.body : snake.body.slice(0, -1);
    return [nextHead, ...trimmed];
  });

  // 3. Detect wall (solid mode), self, and opposing-snake collisions simultaneously
  const deadFlags = resolved.map(({ snake, nextHead }, idx) => {
    if (!snake.alive) return true;
    // Wall check
    if (
      state.wallMode === 'solid' &&
      (nextHead.x < 0 ||
        nextHead.x >= state.cols ||
        nextHead.y < 0 ||
        nextHead.y >= state.rows)
    ) {
      return true;
    }
    // Self body collision
    const ownBody = nextBodies[idx];
    for (let i = 1; i < ownBody.length; i++) {
      if (ownBody[i].x === nextHead.x && ownBody[i].y === nextHead.y) {
        return true;
      }
    }
    // Other snake collision (2P)
    for (let otherIdx = 0; otherIdx < resolved.length; otherIdx++) {
      if (otherIdx === idx) continue;
      const otherBody = nextBodies[otherIdx];
      // Head-on tie check
      if (
        resolved[otherIdx].snake.alive &&
        resolved[otherIdx].nextHead.x === nextHead.x &&
        resolved[otherIdx].nextHead.y === nextHead.y
      ) {
        return true;
      }
      // Head into any segment of other snake
      for (let i = 0; i < otherBody.length; i++) {
        if (otherBody[i].x === nextHead.x && otherBody[i].y === nextHead.y) {
          return true;
        }
      }
    }
    return false;
  });

  // 4. Consume eaten foods / bonus orb & respawn replacements
  const eatenIndices = new Set<number>();
  let bonusConsumed = false;
  let totalOrbsEaten = state.totalOrbsEaten;

  const finalSnakes: SnakePlayerState[] = resolved.map(
    ({ snake, nextHead, eatsIndex, eatsBonus }, idx) => {
      const isDead = deadFlags[idx];
      if (isDead) {
        crashed = true;
        crashEvents.push({
          playerId: snake.id,
          x: Math.max(0, Math.min(state.cols - 1, snake.body[0].x)),
          y: Math.max(0, Math.min(state.rows - 1, snake.body[0].y)),
        });
        return {
          ...snake,
          prevBody: snake.body.map((p) => ({ ...p })),
          alive: false,
        };
      }

      let nextScore = snake.score;
      let nextOrbs = snake.orbsEaten;
      let nextGrow = Math.max(0, snake.growBy - 1);

      if (eatsIndex >= 0) {
        ateFood = true;
        eatenIndices.add(eatsIndex);
        nextScore += 10;
        nextOrbs += 1;
        totalOrbsEaten += 1;
        // Current step already grew by 1 via skipping tail trim
        nextGrow = snake.growBy;
        eatEvents.push({
          playerId: snake.id,
          x: nextHead.x,
          y: nextHead.y,
          points: 10,
          isBonus: false,
        });
      }

      if (eatsBonus) {
        ateBonus = true;
        ateFood = true;
        bonusConsumed = true;
        nextScore += BONUS_ORB_POINTS;
        nextOrbs += 1;
        totalOrbsEaten += 1;
        // Current step already grew by 1; queue the remaining bonus growth
        nextGrow += BONUS_ORB_GROWTH - 1;
        eatEvents.push({
          playerId: snake.id,
          x: nextHead.x,
          y: nextHead.y,
          points: BONUS_ORB_POINTS,
          isBonus: true,
        });
      }

      return {
        ...snake,
        prevBody: snake.body.map((p) => ({ ...p })),
        body: nextBodies[idx],
        score: nextScore,
        orbsEaten: nextOrbs,
        growBy: nextGrow,
        alive: true,
      };
    }
  );

  // Update bonus orb TTL / spawn logic
  let nextBonus: BonusFood | null = null;
  if (state.bonusFood && !bonusConsumed) {
    const remainingTtl = state.bonusFood.ttlTicks - 1;
    if (remainingTtl > 0) {
      nextBonus = { ...state.bonusFood, ttlTicks: remainingTtl };
    }
  }

  const remainingFoods = state.foods.filter((_, i) => !eatenIndices.has(i));
  const targetFoodCount = state.players === 2 ? 2 : 1;
  while (remainingFoods.length < targetFoodCount) {
    const spawned = spawnFoodPoint(
      state.cols,
      state.rows,
      finalSnakes,
      remainingFoods,
      nextBonus
    );
    if (!spawned) break;
    remainingFoods.push(spawned);
  }

  // Spawn Golden Bonus Orb every BONUS_ORB_INTERVAL total orbs eaten
  if (
    !nextBonus &&
    !bonusConsumed &&
    totalOrbsEaten > state.totalOrbsEaten &&
    totalOrbsEaten % BONUS_ORB_INTERVAL === 0
  ) {
    const bonusPt = spawnFoodPoint(
      state.cols,
      state.rows,
      finalSnakes,
      remainingFoods,
      null
    );
    if (bonusPt) {
      nextBonus = {
        x: bonusPt.x,
        y: bonusPt.y,
        ttlTicks: BONUS_ORB_TTL_TICKS,
        maxTtlTicks: BONUS_ORB_TTL_TICKS,
      };
    }
  }

  // 5. Evaluate Game Over & Winner
  let gameOver = false;
  let winner: 1 | 2 | 'draw' | null = null;
  let reason = '';

  if (state.players === 1) {
    if (!finalSnakes[0].alive) {
      gameOver = true;
      winner = null;
      reason =
        state.wallMode === 'wrap'
          ? 'Crashed into yourself'
          : 'Crashed into wall or self';
    }
  } else {
    const p1Alive = finalSnakes[0].alive;
    const p2Alive = finalSnakes[1].alive;
    if (!p1Alive && !p2Alive) {
      gameOver = true;
      if (finalSnakes[0].score > finalSnakes[1].score) winner = 1;
      else if (finalSnakes[1].score > finalSnakes[0].score) winner = 2;
      else winner = 'draw';
      reason = 'Simultaneous crash';
    } else if (!p1Alive) {
      gameOver = true;
      winner = 2;
      reason = 'Player 1 crashed';
    } else if (!p2Alive) {
      gameOver = true;
      winner = 1;
      reason = 'Player 2 crashed';
    }
  }

  return {
    next: {
      ...state,
      snakes: finalSnakes,
      foods: remainingFoods,
      bonusFood: nextBonus,
      tickCount: state.tickCount + 1,
      totalOrbsEaten,
      gameOver,
      winner,
      reason,
    },
    ateFood,
    ateBonus,
    crashed,
    eatEvents,
    crashEvents,
  };
}
