import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw, Sparkles, Zap } from 'lucide-react';
import {
  createSnakeState,
  getSnakeTickIntervalMs,
  GridPoint,
  queueSnakeDirection,
  SnakeDir,
  SnakeGameState,
  SnakePlayerState,
  SnakeSpeedMode,
  SnakeWallMode,
  stepSnakeState,
} from '../minigames/snakeLogic';
import { audioService } from '../services/audioService';
import { PlayerCount } from '../types/game';

interface SnakeGameProps {
  players: PlayerCount;
  onBackToMiniGames: () => void;
  onBackToMainMenu: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ScorePopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

const SNAKE_BEST_KEY = 'vs_the_psychos_snake_best_v1';
const CELL_PX = 24;

function loadSnakeBest(): number {
  try {
    const val = Number(localStorage.getItem(SNAKE_BEST_KEY));
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function interpPoint(
  prev: GridPoint,
  curr: GridPoint,
  alpha: number,
  cols: number,
  rows: number
): { x: number; y: number } {
  const dx = curr.x - prev.x;
  const dy = curr.y - prev.y;
  // Avoid sliding straight across the board when wrapping around edges
  if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || Math.abs(dx) >= cols - 1 || Math.abs(dy) >= rows - 1) {
    return { x: curr.x, y: curr.y };
  }
  return {
    x: prev.x + dx * alpha,
    y: prev.y + dy * alpha,
  };
}

function drawSnake(
  ctx: CanvasRenderingContext2D,
  snake: SnakePlayerState,
  alpha: number,
  cols: number,
  rows: number,
  nowSec: number
) {
  const isP1 = snake.id === 1;
  const primary = isP1 ? '#3b82f6' : '#ef4444';
  const bright = isP1 ? '#93c5fd' : '#fca5a5';
  const deep = isP1 ? '#1d4ed8' : '#b91c1c';
  const glow = isP1 ? 'rgba(59, 130, 246, 0.55)' : 'rgba(239, 68, 68, 0.55)';

  const points = snake.body.map((curr, idx) => {
    const prev = snake.prevBody[idx] ?? snake.prevBody[snake.prevBody.length - 1] ?? curr;
    const p = snake.alive ? interpPoint(prev, curr, alpha, cols, rows) : curr;
    return {
      x: p.x * CELL_PX + CELL_PX / 2,
      y: p.y * CELL_PX + CELL_PX / 2,
    };
  });

  if (points.length === 0) return;

  // Draw tapered capsule connectors for smooth continuous body
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = points.length - 1; i >= 1; i--) {
    const pCurr = points[i];
    const pPrev = points[i - 1];
    // Skip wrapped segment connector line
    if (Math.abs(pCurr.x - pPrev.x) > CELL_PX * 1.5 || Math.abs(pCurr.y - pPrev.y) > CELL_PX * 1.5) {
      continue;
    }
    const t = i / Math.max(1, points.length - 1);
    const width = CELL_PX * (0.76 - t * 0.34);

    if (snake.alive) {
      ctx.strokeStyle = deep;
      ctx.lineWidth = width + 2;
      ctx.beginPath();
      ctx.moveTo(pCurr.x, pCurr.y);
      ctx.lineTo(pPrev.x, pPrev.y);
      ctx.stroke();

      ctx.strokeStyle = primary;
      ctx.lineWidth = width - 1;
      ctx.beginPath();
      ctx.moveTo(pCurr.x, pCurr.y);
      ctx.lineTo(pPrev.x, pPrev.y);
      ctx.stroke();

      // Subtle dorsal sheen stripe on alternating segments
      if (i % 2 === 1) {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = Math.max(2, width * 0.28);
        ctx.beginPath();
        ctx.moveTo(pCurr.x, pCurr.y);
        ctx.lineTo(pPrev.x, pPrev.y);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(pCurr.x, pCurr.y);
      ctx.lineTo(pPrev.x, pPrev.y);
      ctx.stroke();
    }
  }

  // Head
  const head = points[0];
  let angle = 0;
  if (snake.dir === 'DOWN') angle = Math.PI / 2;
  else if (snake.dir === 'LEFT') angle = Math.PI;
  else if (snake.dir === 'UP') angle = -Math.PI / 2;

  ctx.translate(head.x, head.y);
  ctx.rotate(angle);

  // Periodic tongue flick while alive
  if (snake.alive && Math.sin(nowSec * 9 + snake.id * 2.1) > 0.72) {
    const ext = CELL_PX * 0.52;
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(CELL_PX * 0.34, 0);
    ctx.lineTo(ext, 0);
    ctx.lineTo(ext + 3.5, -2.8);
    ctx.moveTo(ext, 0);
    ctx.lineTo(ext + 3.5, 2.8);
    ctx.stroke();
  }

  if (snake.alive) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 14;
  }

  // Rounded head plate
  ctx.fillStyle = snake.alive ? bright : '#52525b';
  ctx.beginPath();
  ctx.roundRect(-CELL_PX * 0.44, -CELL_PX * 0.4, CELL_PX * 0.88, CELL_PX * 0.8, 7);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = snake.alive ? deep : '#27272a';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Inner metallic forehead highlight
  if (snake.alive) {
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.roundRect(-CELL_PX * 0.34, -CELL_PX * 0.28, CELL_PX * 0.62, CELL_PX * 0.56, 5);
    ctx.fill();
  }

  // Eyes (or X eyes when crashed)
  const eyeX = CELL_PX * 0.14;
  const eyeOffsets = [-CELL_PX * 0.18, CELL_PX * 0.18];
  if (snake.alive) {
    eyeOffsets.forEach((eyeY) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 3.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.arc(eyeX + 1.1, eyeY, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.8;
    eyeOffsets.forEach((eyeY) => {
      ctx.beginPath();
      ctx.moveTo(eyeX - 2.2, eyeY - 2.2);
      ctx.lineTo(eyeX + 2.2, eyeY + 2.2);
      ctx.moveTo(eyeX + 2.2, eyeY - 2.2);
      ctx.lineTo(eyeX - 2.2, eyeY + 2.2);
      ctx.stroke();
    });
  }

  ctx.restore();
}

export function SnakeGame({
  players,
  onBackToMiniGames,
  onBackToMainMenu,
}: SnakeGameProps) {
  const [wallMode, setWallMode] = useState<SnakeWallMode>('solid');
  const [speedMode, setSpeedMode] = useState<SnakeSpeedMode>('normal');
  const [gameState, setGameState] = useState<SnakeGameState>(() =>
    createSnakeState(players, { wallMode: 'solid', speedMode: 'normal' })
  );
  const [paused, setPaused] = useState(false);
  const [bestScore, setBestScore] = useState<number>(loadSnakeBest);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<SnakeGameState>(gameState);
  const pausedRef = useRef(paused);
  const accumulatorRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const popupsRef = useRef<ScorePopup[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const shakeTimerRef = useRef(0);

  stateRef.current = gameState;
  pausedRef.current = paused;

  const spawnBurst = useCallback(
    (gridX: number, gridY: number, color: string, count: number, speed = 110) => {
      const cx = gridX * CELL_PX + CELL_PX / 2;
      const cy = gridY * CELL_PX + CELL_PX / 2;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.45;
        const mag = speed * (0.45 + Math.random() * 0.75);
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag,
          radius: 1.8 + Math.random() * 2.4,
          color,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
        });
      }
    },
    []
  );

  const restart = useCallback(
    (nextWallMode: SnakeWallMode = wallMode, nextSpeedMode: SnakeSpeedMode = speedMode) => {
      audioService.playSfx('ui_confirm');
      particlesRef.current = [];
      popupsRef.current = [];
      shockwavesRef.current = [];
      accumulatorRef.current = 0;
      shakeTimerRef.current = 0;
      const fresh = createSnakeState(players, {
        wallMode: nextWallMode,
        speedMode: nextSpeedMode,
      });
      stateRef.current = fresh;
      setGameState(fresh);
      setPaused(false);
    },
    [players, wallMode, speedMode]
  );

  useEffect(() => {
    particlesRef.current = [];
    popupsRef.current = [];
    shockwavesRef.current = [];
    accumulatorRef.current = 0;
    const fresh = createSnakeState(players, { wallMode, speedMode });
    stateRef.current = fresh;
    setGameState(fresh);
    setPaused(false);
    // Reset cleanly when player count changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [players]);

  const toggleWallMode = () => {
    const next: SnakeWallMode = wallMode === 'solid' ? 'wrap' : 'solid';
    setWallMode(next);
    restart(next, speedMode);
  };

  const toggleSpeedMode = () => {
    const next: SnakeSpeedMode = speedMode === 'normal' ? 'fast' : 'normal';
    setSpeedMode(next);
    audioService.playSfx('ui_move');
    setGameState((prev) => {
      const updated = { ...prev, speedMode: next };
      stateRef.current = updated;
      return updated;
    });
  };

  // Keyboard controls (1P supports WASD + Arrows; 2P splits WASD for P1 & Arrows for P2)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
          e.code
        )
      ) {
        e.preventDefault();
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!stateRef.current.gameOver) {
          setPaused((prev) => !prev);
        }
        return;
      }
      if (e.code === 'KeyR' && stateRef.current.gameOver) {
        restart();
        return;
      }
      if (pausedRef.current || stateRef.current.gameOver) return;

      const wasdMap: Record<string, SnakeDir> = {
        KeyW: 'UP',
        KeyS: 'DOWN',
        KeyA: 'LEFT',
        KeyD: 'RIGHT',
      };
      const arrowMap: Record<string, SnakeDir> = {
        ArrowUp: 'UP',
        ArrowDown: 'DOWN',
        ArrowLeft: 'LEFT',
        ArrowRight: 'RIGHT',
      };

      if (players === 1) {
        const dir = wasdMap[e.code] ?? arrowMap[e.code];
        if (dir) {
          const next = queueSnakeDirection(stateRef.current, 1, dir);
          stateRef.current = next;
          setGameState(next);
        }
      } else {
        const p1Dir = wasdMap[e.code];
        const p2Dir = arrowMap[e.code];
        if (p1Dir) {
          const next = queueSnakeDirection(stateRef.current, 1, p1Dir);
          stateRef.current = next;
          setGameState(next);
        }
        if (p2Dir) {
          const next = queueSnakeDirection(stateRef.current, 2, p2Dir);
          stateRef.current = next;
          setGameState(next);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [players, restart]);

  // Smooth 60fps requestAnimationFrame loop handling discrete ticks + interpolation + VFX
  useEffect(() => {
    let rafId = 0;

    const frame = (nowMs: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = nowMs;
      const dtSec = Math.min(0.05, (nowMs - lastFrameRef.current) / 1000);
      lastFrameRef.current = nowMs;
      const nowSec = nowMs / 1000;

      const curr = stateRef.current;
      const tickMs = getSnakeTickIntervalMs(curr);

      if (!pausedRef.current && !curr.gameOver) {
        accumulatorRef.current += dtSec * 1000;
        let steppedState = curr;
        let didStep = false;

        while (accumulatorRef.current >= tickMs && !steppedState.gameOver) {
          accumulatorRef.current -= tickMs;
          const res = stepSnakeState(steppedState);
          steppedState = res.next;
          didStep = true;

          if (res.eatEvents.length > 0) {
            audioService.playSfx(res.ateBonus ? 'super_flash' : 'ui_confirm');
            res.eatEvents.forEach((ev) => {
              const color = ev.isBonus
                ? '#fde047'
                : ev.playerId === 1
                  ? '#60a5fa'
                  : '#f87171';
              spawnBurst(ev.x, ev.y, color, ev.isBonus ? 18 : 10, ev.isBonus ? 145 : 95);
              popupsRef.current.push({
                x: ev.x * CELL_PX + CELL_PX / 2,
                y: ev.y * CELL_PX + CELL_PX / 2,
                text: ev.isBonus ? `+${ev.points} ★` : `+${ev.points}`,
                color: ev.isBonus ? '#fef08a' : '#f4f4f5',
                life: ev.isBonus ? 0.95 : 0.65,
                maxLife: ev.isBonus ? 0.95 : 0.65,
              });
              if (ev.isBonus) {
                shockwavesRef.current.push({
                  x: ev.x * CELL_PX + CELL_PX / 2,
                  y: ev.y * CELL_PX + CELL_PX / 2,
                  radius: 6,
                  maxRadius: 46,
                  color: '#facc15',
                  life: 0.45,
                  maxLife: 0.45,
                });
              }
            });
          }

          if (res.crashed) {
            audioService.playSfx('ko');
            shakeTimerRef.current = 0.28;
            res.crashEvents.forEach((ev) => {
              const c = ev.playerId === 1 ? '#60a5fa' : '#f87171';
              spawnBurst(ev.x, ev.y, c, 20, 160);
              shockwavesRef.current.push({
                x: ev.x * CELL_PX + CELL_PX / 2,
                y: ev.y * CELL_PX + CELL_PX / 2,
                radius: 8,
                maxRadius: 68,
                color: c,
                life: 0.52,
                maxLife: 0.52,
              });
            });
          }
        }

        if (didStep) {
          stateRef.current = steppedState;
          setGameState(steppedState);
          const high = Math.max(...steppedState.snakes.map((s) => s.score));
          setBestScore((prevBest) => {
            if (high > prevBest) {
              try {
                localStorage.setItem(SNAKE_BEST_KEY, String(high));
              } catch {
                // ignore
              }
              return high;
            }
            return prevBest;
          });
        }
      }

      // Update VFX
      particlesRef.current = particlesRef.current.filter((p) => {
        p.life -= dtSec;
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        p.vx *= 0.94;
        p.vy *= 0.94;
        return p.life > 0;
      });
      popupsRef.current = popupsRef.current.filter((pop) => {
        pop.life -= dtSec;
        pop.y -= 32 * dtSec;
        return pop.life > 0;
      });
      shockwavesRef.current = shockwavesRef.current.filter((sw) => {
        sw.life -= dtSec;
        const progress = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.radius = 6 + (sw.maxRadius - 6) * progress;
        return sw.life > 0;
      });
      if (shakeTimerRef.current > 0) {
        shakeTimerRef.current = Math.max(0, shakeTimerRef.current - dtSec);
      }

      // Draw canvas
      const canvas = canvasRef.current;
      const renderState = stateRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = renderState.cols * CELL_PX;
          const h = renderState.rows * CELL_PX;
          const alpha =
            pausedRef.current || renderState.gameOver
              ? 1
              : Math.min(1, accumulatorRef.current / tickMs);

          ctx.save();
          if (shakeTimerRef.current > 0) {
            const amp = shakeTimerRef.current * 18;
            ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
          }

          // Arena base gradient
          const bg = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.72);
          bg.addColorStop(0, '#0f1420');
          bg.addColorStop(1, '#07090e');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          // Subtle alternating tile shading
          for (let y = 0; y < renderState.rows; y++) {
            for (let x = 0; x < renderState.cols; x++) {
              if ((x + y) % 2 === 0) {
                ctx.fillStyle = 'rgba(255,255,255,0.022)';
                ctx.fillRect(x * CELL_PX, y * CELL_PX, CELL_PX, CELL_PX);
              }
            }
          }

          // Regular Energy Orbs
          renderState.foods.forEach((food, idx) => {
            const cx = food.x * CELL_PX + CELL_PX / 2;
            const cy = food.y * CELL_PX + CELL_PX / 2;
            const pulse = 1 + Math.sin(nowSec * 5.2 + idx * 1.4) * 0.12;

            const orbGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, CELL_PX * 0.62 * pulse);
            orbGlow.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
            orbGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
            ctx.fillStyle = orbGlow;
            ctx.beginPath();
            ctx.arc(cx, cy, CELL_PX * 0.62 * pulse, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#eab308';
            ctx.beginPath();
            ctx.arc(cx, cy, CELL_PX * 0.28 * pulse, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(cx - 2, cy - 2, CELL_PX * 0.11, 0, Math.PI * 2);
            ctx.fill();
          });

          // Golden Bonus Orb with shrinking TTL arc
          if (renderState.bonusFood) {
            const bf = renderState.bonusFood;
            const cx = bf.x * CELL_PX + CELL_PX / 2;
            const cy = bf.y * CELL_PX + CELL_PX / 2;
            const ratio = Math.max(0, bf.ttlTicks / bf.maxTtlTicks);
            const pulse = 1 + Math.sin(nowSec * 9.5) * 0.14;

            const aura = ctx.createRadialGradient(cx, cy, 2, cx, cy, CELL_PX * 0.8 * pulse);
            aura.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
            aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(cx, cy, CELL_PX * 0.8 * pulse, 0, Math.PI * 2);
            ctx.fill();

            // Rotating golden diamond
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(nowSec * 2.8);
            const r = CELL_PX * 0.3 * pulse;
            ctx.fillStyle = '#fde047';
            ctx.strokeStyle = '#fef9c3';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.lineTo(r, 0);
            ctx.lineTo(0, r);
            ctx.lineTo(-r, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // Countdown ring
            ctx.strokeStyle = ratio > 0.3 ? '#facc15' : '#f87171';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(
              cx,
              cy,
              CELL_PX * 0.44,
              -Math.PI / 2,
              -Math.PI / 2 + Math.PI * 2 * ratio
            );
            ctx.stroke();
          }

          // Snakes
          renderState.snakes.forEach((snake) => {
            drawSnake(ctx, snake, alpha, renderState.cols, renderState.rows, nowSec);
          });

          // Shockwaves
          shockwavesRef.current.forEach((sw) => {
            const a = Math.max(0, sw.life / sw.maxLife);
            ctx.strokeStyle = sw.color;
            ctx.globalAlpha = a * 0.8;
            ctx.lineWidth = 2.5 * a;
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          });

          // Particles
          particlesRef.current.forEach((p) => {
            const a = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = a;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * a, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          });

          // Floating Score Popups
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          popupsRef.current.forEach((pop) => {
            const a = Math.max(0, pop.life / pop.maxLife);
            ctx.globalAlpha = a;
            ctx.fillStyle = '#090b10';
            ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, pop.x, pop.y);
            ctx.globalAlpha = 1;
          });

          // Arena edge signifier: solid crimson wall vs dashed cyan wrap portal
          ctx.save();
          if (renderState.wallMode === 'wrap') {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
            ctx.lineWidth = 3;
            ctx.setLineDash([10, 8]);
            ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
          } else {
            ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
            ctx.lineWidth = 3;
            ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
          }
          ctx.restore();

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    lastFrameRef.current = null;
    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [spawnBurst]);

  const p1 = gameState.snakes[0];
  const p2 = gameState.snakes[1];

  return (
    <div className="min-h-screen bg-[#07090d] text-zinc-100 flex flex-col px-6 py-6 md:px-14">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 pb-4 border-b border-white/10">
        <button
          onClick={() => {
            audioService.playSfx('ui_back');
            onBackToMiniGames();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121620] hover:bg-[#1a202e] border border-white/10 text-sm font-medium text-zinc-200 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Mini-Games
        </button>

        <div className="font-display text-2xl font-extrabold tracking-wide text-white whitespace-nowrap shrink-0">
          SNAKE &middot; {players === 1 ? '1 PLAYER' : '2 PLAYERS SIMULTANEOUS'}
        </div>

        <button
          onClick={() => {
            audioService.playSfx('ui_back');
            onBackToMainMenu();
          }}
          className="px-4 py-2 rounded-lg bg-[#121620] hover:bg-[#1a202e] border border-white/10 text-sm font-medium text-zinc-300 cursor-pointer whitespace-nowrap shrink-0"
        >
          Main Menu
        </button>
      </header>

      <main className="max-w-5xl w-full mx-auto flex-1 flex flex-col items-center justify-center py-5 gap-4">
        {/* HUD & Mode Controls Strip */}
        <div
          className="w-full flex flex-wrap items-center justify-between gap-3 bg-[#10141e] border border-white/10 rounded-xl px-5 py-3 shadow-lg"
          style={{ maxWidth: gameState.cols * CELL_PX }}
        >
          <div className="flex flex-wrap items-center gap-5 font-mono-tabular text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.7)]" />
              <span className="text-blue-400 font-semibold">P1</span>
              <span className="font-bold text-white">{p1.score}</span>
              <span className="text-[11px] text-zinc-500">LEN {p1.body.length}</span>
            </div>
            {p2 && (
              <div className="flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.7)]" />
                <span className="text-red-400 font-semibold">P2</span>
                <span className="font-bold text-white">{p2.score}</span>
                <span className="text-[11px] text-zinc-500">LEN {p2.body.length}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <span className="text-zinc-400">BEST</span>
              <span className="font-bold text-amber-300">{bestScore}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={toggleWallMode}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                wallMode === 'wrap'
                  ? 'bg-sky-950/70 border-sky-400/50 text-sky-200 hover:bg-sky-900/70'
                  : 'bg-red-950/60 border-red-400/40 text-red-200 hover:bg-red-900/60'
              }`}
              title="Toggle arena boundary mode (restarts round)"
            >
              Walls: {wallMode === 'wrap' ? 'Wrap' : 'Solid'}
            </button>
            <button
              onClick={toggleSpeedMode}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                speedMode === 'fast'
                  ? 'bg-amber-950/70 border-amber-400/50 text-amber-200 hover:bg-amber-900/70'
                  : 'bg-[#171c29] border-white/10 text-zinc-200 hover:bg-[#22293b]'
              }`}
              title="Toggle snake speed"
            >
              <Zap className="w-3 h-3" />
              {speedMode === 'fast' ? 'Turbo' : 'Normal'}
            </button>
            <button
              onClick={() => setPaused((p) => !p)}
              disabled={gameState.gameOver}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a202e] hover:bg-[#252e42] border border-white/10 text-xs font-semibold text-zinc-200 disabled:opacity-40 cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={() => restart()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
          </div>
        </div>

        {/* Canvas Arena */}
        <div
          className={`relative rounded-xl overflow-hidden shadow-2xl bg-[#07090e] border ${
            wallMode === 'wrap'
              ? 'border-sky-400/40 shadow-[0_0_32px_rgba(56,189,248,0.14)]'
              : 'border-red-500/35 shadow-[0_0_32px_rgba(220,38,38,0.14)]'
          }`}
        >
          <canvas
            ref={canvasRef}
            width={gameState.cols * CELL_PX}
            height={gameState.rows * CELL_PX}
            className="block max-w-full h-auto"
          />

          {(paused || gameState.gameOver) && (
            <div className="absolute inset-0 bg-black/78 backdrop-blur-[2px] flex items-center justify-center p-6">
              <div className="max-w-sm w-full bg-[#121620] border border-white/15 rounded-xl p-6 text-center space-y-4 shadow-2xl">
                <div className="font-display text-3xl font-extrabold text-white">
                  {gameState.gameOver
                    ? players === 2
                      ? gameState.winner === 1
                        ? 'PLAYER 1 WINS!'
                        : gameState.winner === 2
                          ? 'PLAYER 2 WINS!'
                          : 'DRAW CRASH!'
                      : 'GAME OVER'
                    : 'PAUSED'}
                </div>
                {gameState.gameOver && (
                  <p className="text-xs font-mono-tabular text-zinc-300">
                    {gameState.reason} &middot;{' '}
                    {players === 1
                      ? `Score: ${p1.score} (Len ${p1.body.length})`
                      : `P1: ${p1.score} vs P2: ${p2?.score ?? 0}`}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  {!gameState.gameOver && (
                    <button
                      onClick={() => setPaused(false)}
                      className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-display text-lg font-bold cursor-pointer"
                    >
                      Resume
                    </button>
                  )}
                  <button
                    onClick={() => restart()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-lg font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Restart
                  </button>
                  <button
                    onClick={onBackToMainMenu}
                    className="px-5 py-2.5 rounded-lg bg-[#1a202e] hover:bg-[#252e42] border border-white/10 text-zinc-200 font-display text-lg font-bold cursor-pointer"
                  >
                    Main Menu
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Legend & Controls Footer */}
        <div
          className="w-full flex flex-wrap items-center justify-between gap-3 text-xs font-mono-tabular text-zinc-400"
          style={{ maxWidth: gameState.cols * CELL_PX }}
        >
          <span>
            {players === 1
              ? 'Move: W A S D or Arrows · Pause: P / Esc'
              : 'P1 (Blue): W A S D · P2 (Red): Arrows · Pause: P / Esc'}
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-300/90">
            <Sparkles className="w-3.5 h-3.5" />
            Golden Orb every 5 pickups (+30 pts, +2 len)
          </span>
        </div>
      </main>
    </div>
  );
}
