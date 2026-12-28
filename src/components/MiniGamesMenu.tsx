import { ArrowLeft, Gamepad2, Grid3X3, Play, Users, User } from 'lucide-react';
import { useEffect } from 'react';
import { audioService } from '../services/audioService';
import { PlayerCount } from '../types/game';

interface MiniGamesMenuProps {
  onBack: () => void;
  onLaunchSnake: (players: PlayerCount) => void;
  onLaunchTetris: (players: PlayerCount) => void;
}

export function MiniGamesMenu({
  onBack,
  onLaunchSnake,
  onLaunchTetris,
}: MiniGamesMenuProps) {
  useEffect(() => {
    audioService.playMusic('mainMenu');
  }, []);

  return (
    <div className="min-h-screen bg-[#090b10] text-zinc-100 flex flex-col px-6 py-8 md:px-14">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-6 pb-6 border-b border-white/10">
        <button
          onClick={() => {
            audioService.playSfx('ui_back');
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121620] hover:bg-[#1a202e] border border-white/10 text-sm font-medium text-zinc-200 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Main Menu
        </button>

        <div className="font-display text-2xl font-extrabold tracking-wide text-white whitespace-nowrap shrink-0">
          ARCADE MINI-GAMES
        </div>

        <div className="text-xs font-mono-tabular text-zinc-400 whitespace-nowrap shrink-0">
          1P Solo &middot; 2P Simultaneous
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto flex-1 flex flex-col justify-center py-8 space-y-8">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest">
            Bonus Arcade Mode
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold text-white">
            Select a Mini-Game
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl">
            Take a break from arena combat with classic arcade Snake and Tetris. Challenge yourself solo or duel a second player simultaneously on the same keyboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Snake Card */}
          <section className="bg-gradient-to-b from-[#141824] to-[#0e1119] border border-white/15 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-red-600/20 border border-red-500/40 flex items-center justify-center">
                    <Gamepad2 className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <h2 className="font-display text-3xl font-extrabold text-white leading-none">
                      SNAKE
                    </h2>
                    <p className="text-xs text-zinc-400 pt-1">
                      Arena Growth &middot; Simultaneous 2P Duel
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">
                Collect energy orbs to grow your serpent and rack up points without crashing into walls, yourself, or your rival. In 2-Player mode, both snakes slither live on the same arena.
              </p>

              <div className="bg-[#0a0d14] border border-white/10 rounded-lg p-3.5 space-y-1.5 text-xs font-mono-tabular text-zinc-300">
                <div className="flex justify-between gap-2">
                  <span className="text-blue-400 font-semibold">1P Controls:</span>
                  <span>W A S D or Arrow Keys</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-blue-400 font-semibold">2P Player 1 (Blue):</span>
                  <span>W / A / S / D</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-red-400 font-semibold">2P Player 2 (Red):</span>
                  <span>Arrow Keys</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  audioService.playSfx('ui_confirm');
                  onLaunchSnake(1);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-display text-lg font-bold tracking-wide cursor-pointer whitespace-nowrap"
              >
                <User className="w-4 h-4" />
                1 Player
              </button>
              <button
                onClick={() => {
                  audioService.playSfx('ui_confirm');
                  onLaunchSnake(2);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-lg font-bold tracking-wide cursor-pointer whitespace-nowrap"
              >
                <Users className="w-4 h-4" />
                2 Players
              </button>
            </div>
          </section>

          {/* Tetris Card */}
          <section className="bg-gradient-to-b from-[#141824] to-[#0e1119] border border-white/15 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center">
                    <Grid3X3 className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h2 className="font-display text-3xl font-extrabold text-white leading-none">
                      TETRIS
                    </h2>
                    <p className="text-xs text-zinc-400 pt-1">
                      7-Bag Falling Blocks &middot; Dual Real-Time Boards
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">
                Stack falling tetrominoes, rotate with wall-kicks, clear lines to advance levels, and outlast your opponent on simultaneous side-by-side boards.
              </p>

              <div className="bg-[#0a0d14] border border-white/10 rounded-lg p-3.5 space-y-1.5 text-xs font-mono-tabular text-zinc-300">
                <div className="flex justify-between gap-2">
                  <span className="text-blue-400 font-semibold">1P Controls:</span>
                  <span>WASD / Arrows + Space Drop</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-blue-400 font-semibold">2P Player 1:</span>
                  <span>A/D Move &middot; W Rot &middot; S/Space Drop</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-red-400 font-semibold">2P Player 2:</span>
                  <span>&larr;/&rarr; Move &middot; &uarr; Rot &middot; &darr;/Enter Drop</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  audioService.playSfx('ui_confirm');
                  onLaunchTetris(1);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-display text-lg font-bold tracking-wide cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                1 Player
              </button>
              <button
                onClick={() => {
                  audioService.playSfx('ui_confirm');
                  onLaunchTetris(2);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-lg font-bold tracking-wide cursor-pointer whitespace-nowrap"
              >
                <Users className="w-4 h-4" />
                2 Players
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
