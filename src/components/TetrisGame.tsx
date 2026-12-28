import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react';
import {
  createTetrisBoardState,
  getTetrisDropIntervalMs,
  getTetrisGhostY,
  hardDropTetrisPiece,
  moveTetrisPiece,
  rotateTetrisPiece,
  stepTetrisGravity,
  TETROMINO_COLORS,
  TETROMINO_SHAPES,
  TetrisBoardState,
} from '../minigames/tetrisLogic';
import { audioService } from '../services/audioService';
import { PlayerCount } from '../types/game';

interface TetrisGameProps {
  players: PlayerCount;
  onBackToMiniGames: () => void;
  onBackToMainMenu: () => void;
}

const CELL_PX = 24;
const TETRIS_BEST_KEY = 'vs_the_psychos_tetris_best_v1';

function loadTetrisBest(): number {
  try {
    const val = Number(localStorage.getItem(TETRIS_BEST_KEY));
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function renderBoardCanvas(
  canvas: HTMLCanvasElement | null,
  board: TetrisBoardState,
  accentHex: string
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = board.cols * CELL_PX;
  const h = board.rows * CELL_PX;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#090c12';
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= board.cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * CELL_PX, 0);
    ctx.lineTo(c * CELL_PX, h);
    ctx.stroke();
  }
  for (let r = 0; r <= board.rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * CELL_PX);
    ctx.lineTo(w, r * CELL_PX);
    ctx.stroke();
  }

  // Locked blocks
  for (let r = 0; r < board.rows; r++) {
    for (let c = 0; c < board.cols; c++) {
      const cell = board.grid[r][c];
      if (!cell) continue;
      ctx.fillStyle = TETROMINO_COLORS[cell];
      ctx.fillRect(
        c * CELL_PX + 1.5,
        r * CELL_PX + 1.5,
        CELL_PX - 3,
        CELL_PX - 3
      );
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(c * CELL_PX + 2, r * CELL_PX + 2, CELL_PX - 4, 4);
    }
  }

  // Ghost piece
  if (!board.gameOver) {
    const ghostY = getTetrisGhostY(board);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.38;
    for (let r = 0; r < board.active.matrix.length; r++) {
      for (let c = 0; c < board.active.matrix[r].length; c++) {
        if (!board.active.matrix[r][c]) continue;
        const gx = board.active.x + c;
        const gy = ghostY + r;
        if (gy >= 0) {
          ctx.strokeRect(
            gx * CELL_PX + 2,
            gy * CELL_PX + 2,
            CELL_PX - 4,
            CELL_PX - 4
          );
        }
      }
    }
    ctx.globalAlpha = 1;

    // Active piece
    const activeColor = TETROMINO_COLORS[board.active.type];
    for (let r = 0; r < board.active.matrix.length; r++) {
      for (let c = 0; c < board.active.matrix[r].length; c++) {
        if (!board.active.matrix[r][c]) continue;
        const ax = board.active.x + c;
        const ay = board.active.y + r;
        if (ay >= 0) {
          ctx.fillStyle = activeColor;
          ctx.fillRect(
            ax * CELL_PX + 1.5,
            ay * CELL_PX + 1.5,
            CELL_PX - 3,
            CELL_PX - 3
          );
          ctx.fillStyle = 'rgba(255,255,255,0.24)';
          ctx.fillRect(ax * CELL_PX + 2, ay * CELL_PX + 2, CELL_PX - 4, 4);
        }
      }
    }
  }
}

export function TetrisGame({
  players,
  onBackToMiniGames,
  onBackToMainMenu,
}: TetrisGameProps) {
  const [boards, setBoards] = useState<TetrisBoardState[]>(() =>
    players === 1
      ? [createTetrisBoardState()]
      : [createTetrisBoardState(), createTetrisBoardState()]
  );
  const [paused, setPaused] = useState(false);
  const [bestScore, setBestScore] = useState<number>(loadTetrisBest);

  const c1Ref = useRef<HTMLCanvasElement | null>(null);
  const c2Ref = useRef<HTMLCanvasElement | null>(null);
  const boardsRef = useRef<TetrisBoardState[]>(boards);
  boardsRef.current = boards;

  const allEnded =
    players === 1
      ? boards[0].gameOver
      : boards.every((b) => b.gameOver);

  // Sync best score
  useEffect(() => {
    const high = Math.max(...boards.map((b) => b.score));
    if (high > bestScore) {
      setBestScore(high);
      try {
        localStorage.setItem(TETRIS_BEST_KEY, String(high));
      } catch {
        // ignore
      }
    }
  }, [boards, bestScore]);

  const restart = useCallback(() => {
    audioService.playSfx('ui_confirm');
    setBoards(
      players === 1
        ? [createTetrisBoardState()]
        : [createTetrisBoardState(), createTetrisBoardState()]
    );
    setPaused(false);
  }, [players]);

  useEffect(() => {
    setBoards(
      players === 1
        ? [createTetrisBoardState()]
        : [createTetrisBoardState(), createTetrisBoardState()]
    );
    setPaused(false);
  }, [players]);

  // Simultaneous keyboard controls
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
        const finished =
          players === 1
            ? boardsRef.current[0].gameOver
            : boardsRef.current.every((b) => b.gameOver);
        if (!finished) setPaused((p) => !p);
        return;
      }
      if (paused) return;

      const updateBoard = (
        idx: 0 | 1,
        fn: (b: TetrisBoardState) => TetrisBoardState
      ) => {
        setBoards((prev) =>
          prev.map((b, i) => (i === idx && !b.gameOver ? fn(b) : b))
        );
      };

      if (players === 1) {
        switch (e.code) {
          case 'KeyA':
          case 'ArrowLeft':
            updateBoard(0, (b) => moveTetrisPiece(b, -1));
            break;
          case 'KeyD':
          case 'ArrowRight':
            updateBoard(0, (b) => moveTetrisPiece(b, 1));
            break;
          case 'KeyW':
          case 'ArrowUp':
            updateBoard(0, (b) => rotateTetrisPiece(b));
            audioService.playSfx('ui_move');
            break;
          case 'KeyS':
          case 'ArrowDown':
            updateBoard(0, (b) => stepTetrisGravity(b, true).next);
            break;
          case 'Space':
          case 'KeyF':
            updateBoard(0, (b) => {
              const res = hardDropTetrisPiece(b);
              if (res.clearedLines > 0) audioService.playSfx('super_flash');
              else audioService.playSfx('light_hit');
              return res.next;
            });
            break;
        }
      } else {
        // Simultaneous 2-Player Controls
        switch (e.code) {
          // P1 (WASD + Space/F)
          case 'KeyA':
            updateBoard(0, (b) => moveTetrisPiece(b, -1));
            break;
          case 'KeyD':
            updateBoard(0, (b) => moveTetrisPiece(b, 1));
            break;
          case 'KeyW':
            updateBoard(0, (b) => rotateTetrisPiece(b));
            audioService.playSfx('ui_move');
            break;
          case 'KeyS':
            updateBoard(0, (b) => stepTetrisGravity(b, true).next);
            break;
          case 'Space':
          case 'KeyF':
            updateBoard(0, (b) => {
              const res = hardDropTetrisPiece(b);
              if (res.clearedLines > 0) audioService.playSfx('super_flash');
              else audioService.playSfx('light_hit');
              return res.next;
            });
            break;
          // P2 (Arrow Keys + Enter/Slash)
          case 'ArrowLeft':
            updateBoard(1, (b) => moveTetrisPiece(b, -1));
            break;
          case 'ArrowRight':
            updateBoard(1, (b) => moveTetrisPiece(b, 1));
            break;
          case 'ArrowUp':
            updateBoard(1, (b) => rotateTetrisPiece(b));
            audioService.playSfx('ui_move');
            break;
          case 'ArrowDown':
            updateBoard(1, (b) => stepTetrisGravity(b, true).next);
            break;
          case 'Enter':
          case 'Slash':
            updateBoard(1, (b) => {
              const res = hardDropTetrisPiece(b);
              if (res.clearedLines > 0) audioService.playSfx('super_flash');
              else audioService.playSfx('light_hit');
              return res.next;
            });
            break;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [players, paused]);

  // Independent gravity intervals for P1 and P2 so 2P boards run simultaneously at their own levels
  useEffect(() => {
    if (paused || boards[0].gameOver) return;
    const ms = getTetrisDropIntervalMs(boards[0].level);
    const t = window.setInterval(() => {
      setBoards((prev) => {
        if (prev[0].gameOver) return prev;
        const res = stepTetrisGravity(prev[0], false);
        if (res.clearedLines > 0) audioService.playSfx('super_flash');
        if (res.next.gameOver) audioService.playSfx('ko');
        return prev.map((b, i) => (i === 0 ? res.next : b));
      });
    }, ms);
    return () => window.clearInterval(t);
  }, [paused, boards[0].gameOver, boards[0].level]);

  useEffect(() => {
    if (players !== 2 || paused || !boards[1] || boards[1].gameOver) return;
    const ms = getTetrisDropIntervalMs(boards[1].level);
    const t = window.setInterval(() => {
      setBoards((prev) => {
        if (!prev[1] || prev[1].gameOver) return prev;
        const res = stepTetrisGravity(prev[1], false);
        if (res.clearedLines > 0) audioService.playSfx('super_flash');
        if (res.next.gameOver) audioService.playSfx('ko');
        return prev.map((b, i) => (i === 1 ? res.next : b));
      });
    }, ms);
    return () => window.clearInterval(t);
  }, [players, paused, boards[1]?.gameOver, boards[1]?.level]);

  // Canvas painting
  useEffect(() => {
    renderBoardCanvas(c1Ref.current, boards[0], '#3b82f6');
    if (players === 2 && boards[1]) {
      renderBoardCanvas(c2Ref.current, boards[1], '#ef4444');
    }
  }, [boards, players]);

  const get2PWinnerBanner = () => {
    if (players !== 2 || !boards[1]) return '';
    if (boards[0].score > boards[1].score) return 'PLAYER 1 WINS BY SCORE!';
    if (boards[1].score > boards[0].score) return 'PLAYER 2 WINS BY SCORE!';
    return 'DRAW GAME!';
  };

  const renderNextPreview = (board: TetrisBoardState) => {
    const shape = TETROMINO_SHAPES[board.nextType];
    const color = TETROMINO_COLORS[board.nextType];
    return (
      <div className="bg-[#0a0d14] border border-white/10 rounded-lg p-3 flex flex-col items-center gap-2">
        <span className="text-[11px] font-mono-tabular text-zinc-400">NEXT</span>
        <div
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${shape[0].length}, 14px)`,
          }}
        >
          {shape.flatMap((row, r) =>
            row.map((val, c) => (
              <div
                key={`${r}-${c}`}
                className="w-3.5 h-3.5 rounded-[2px]"
                style={{
                  backgroundColor: val ? color : 'transparent',
                }}
              />
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#090b10] text-zinc-100 flex flex-col px-6 py-6 md:px-14">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 pb-4 border-b border-white/10">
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
          TETRIS &middot; {players === 1 ? '1 PLAYER' : '2 PLAYERS SIMULTANEOUS'}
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

      <main className="max-w-6xl w-full mx-auto flex-1 flex flex-col items-center justify-center py-5 gap-5">
        {/* Top Action Bar */}
        <div className="w-full max-w-3xl flex flex-wrap items-center justify-between gap-3 bg-[#121620] border border-white/10 rounded-xl px-5 py-3">
          <div className="flex items-center gap-5 font-mono-tabular text-sm">
            <span>
              BEST: <strong className="text-amber-300">{bestScore}</strong>
            </span>
            {players === 2 && boards[1] && (
              <span className="text-xs text-zinc-400">
                Simultaneous Duel &middot; Highest Score Wins When Both Finish
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPaused((p) => !p)}
              disabled={allEnded}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a202e] hover:bg-[#252e42] border border-white/10 text-xs font-semibold text-zinc-200 disabled:opacity-40 cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={restart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
          </div>
        </div>

        {/* Boards */}
        <div className="relative flex flex-wrap items-start justify-center gap-8">
          {boards.map((board, idx) => {
            const isP1 = idx === 0;
            return (
              <div
                key={idx}
                className="flex items-start gap-4 bg-[#121620] border border-white/10 rounded-xl p-4"
              >
                <div className="relative rounded-lg overflow-hidden border border-white/15 bg-[#090c12]">
                  <canvas
                    ref={isP1 ? c1Ref : c2Ref}
                    width={board.cols * CELL_PX}
                    height={board.rows * CELL_PX}
                    className="block"
                  />
                  {board.gameOver && !allEnded && (
                    <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 text-center">
                      <div>
                        <div className="font-display text-2xl font-extrabold text-red-400">
                          TOPPED OUT
                        </div>
                        <div className="text-xs font-mono-tabular text-zinc-300 mt-1">
                          Final: {board.score}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-28 space-y-3">
                  <div
                    className={`font-display text-xl font-extrabold ${
                      isP1 ? 'text-blue-400' : 'text-red-400'
                    }`}
                  >
                    {players === 1 ? 'PLAYER 1' : isP1 ? 'PLAYER 1' : 'PLAYER 2'}
                  </div>
                  {renderNextPreview(board)}
                  <div className="bg-[#0a0d14] border border-white/10 rounded-lg p-3 space-y-2 text-xs font-mono-tabular">
                    <div>
                      <div className="text-zinc-500">SCORE</div>
                      <div className="text-base font-bold text-white">{board.score}</div>
                    </div>
                    <div>
                      <div className="text-zinc-500">LINES</div>
                      <div className="text-sm font-bold text-zinc-200">{board.lines}</div>
                    </div>
                    <div>
                      <div className="text-zinc-500">LEVEL</div>
                      <div className="text-sm font-bold text-amber-300">{board.level}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {(paused || allEnded) && (
            <div className="absolute inset-0 bg-black/80 rounded-xl flex items-center justify-center p-6 z-20">
              <div className="max-w-sm w-full bg-[#121620] border border-white/15 rounded-xl p-6 text-center space-y-4">
                <div className="font-display text-3xl font-extrabold text-white">
                  {allEnded
                    ? players === 2
                      ? get2PWinnerBanner()
                      : 'GAME OVER'
                    : 'PAUSED'}
                </div>
                {allEnded && (
                  <p className="text-xs font-mono-tabular text-zinc-300">
                    {players === 1
                      ? `Score ${boards[0].score} · ${boards[0].lines} Lines · Level ${boards[0].level}`
                      : `P1: ${boards[0].score} (${boards[0].lines}L) vs P2: ${boards[1]?.score ?? 0} (${boards[1]?.lines ?? 0}L)`}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  {!allEnded && (
                    <button
                      onClick={() => setPaused(false)}
                      className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-display text-lg font-bold cursor-pointer"
                    >
                      Resume
                    </button>
                  )}
                  <button
                    onClick={restart}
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

        <div className="text-xs font-mono-tabular text-zinc-400 text-center">
          {players === 1
            ? 'Move: A/D or ←/→ · Rotate: W or ↑ · Soft Drop: S or ↓ · Hard Drop: Space · Pause: P / Esc'
            : 'P1: A/D Move, W Rotate, S Soft Drop, Space/F Hard Drop · P2: ←/→ Move, ↑ Rotate, ↓ Soft Drop, Enter or / Hard Drop'}
        </div>
      </main>
    </div>
  );
}
