import { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Dumbbell,
  Eye,
  Flame,
  Gamepad2,
  LogOut,
  Settings,
  Swords,
  Zap,
} from 'lucide-react';
import { audioService } from '../services/audioService';
import { ScreenId } from '../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface MainMenuProps {
  onNavigate: (screen: ScreenId) => void;
}

interface MenuEntry {
  id: ScreenId;
  label: string;
  subtitle: string;
  tag: string;
  icon: typeof Swords;
  accent: 'red' | 'blue' | 'silver';
}

// Exact 8 primary options in exact required order
const MENU_ITEMS: MenuEntry[] = [
  {
    id: 'versus_setup',
    label: 'Versus Mode',
    subtitle: '1 on 1 or Tag 2 on 2 · Vs CPU or Local Player',
    tag: 'COMPETITIVE',
    icon: Swords,
    accent: 'red',
  },
  {
    id: 'survival_setup',
    label: 'Survival Mode',
    subtitle: 'Endless Psycho AI gauntlet · 10% HP recovery per win',
    tag: 'ENDURANCE',
    icon: Flame,
    accent: 'red',
  },
  {
    id: 'how_to_play',
    label: 'How to Play',
    subtitle: 'Combat systems, move lists, and control guide',
    tag: 'MANUAL',
    icon: BookOpen,
    accent: 'silver',
  },
  {
    id: 'training_setup',
    label: 'Training Mode',
    subtitle: 'Practice combos, specials, EXE, and Tag mechanics',
    tag: 'LAB',
    icon: Dumbbell,
    accent: 'blue',
  },
  {
    id: 'watch_setup',
    label: 'Watch Mode',
    subtitle: 'Spectate full AI vs AI battles at Psycho difficulty',
    tag: 'SPECTATE',
    icon: Eye,
    accent: 'blue',
  },
  {
    id: 'minigames_menu',
    label: 'Mini-Games',
    subtitle: 'Snake & Tetris · 1 Player or simultaneous 2 Players',
    tag: 'ARCADE',
    icon: Gamepad2,
    accent: 'blue',
  },
  {
    id: 'options',
    label: 'Options',
    subtitle: 'Controls, audio, difficulty, rounds, timer, and display',
    tag: 'SYSTEM',
    icon: Settings,
    accent: 'silver',
  },
  {
    id: 'title_menu',
    label: 'Exit',
    subtitle: 'Return to the Title Menu',
    tag: 'TITLE',
    icon: LogOut,
    accent: 'silver',
  },
];

export function MainMenu({ onNavigate }: MainMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    audioService.playMusic('mainMenu');
  }, []);

  const handleSelect = (id: ScreenId) => {
    audioService.unlock();
    audioService.playSfx('ui_confirm');
    onNavigate(id);
  };

  // Keyboard navigation across the 2-column × 4-row menu grid
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        audioService.playSfx('ui_move');
        setSelectedIndex((prev) => (prev + 2 < MENU_ITEMS.length ? prev + 2 : prev % 2));
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        audioService.playSfx('ui_move');
        setSelectedIndex((prev) =>
          prev - 2 >= 0 ? prev - 2 : MENU_ITEMS.length - 2 + (prev % 2)
        );
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        audioService.playSfx('ui_move');
        setSelectedIndex((prev) => (prev + 1) % MENU_ITEMS.length);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        audioService.playSfx('ui_move');
        setSelectedIndex((prev) => (prev - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
      } else if (e.code === 'Enter') {
        e.preventDefault();
        handleSelect(MENU_ITEMS[selectedIndex].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex]);

  const activeEntry = MENU_ITEMS[selectedIndex];

  const activeAccentText =
    activeEntry.accent === 'red'
      ? 'text-red-400'
      : activeEntry.accent === 'blue'
        ? 'text-blue-400'
        : 'text-zinc-200';

  const activeAccentBar =
    activeEntry.accent === 'red'
      ? 'from-red-600 via-red-400 to-transparent'
      : activeEntry.accent === 'blue'
        ? 'from-blue-600 via-blue-400 to-transparent'
        : 'from-zinc-200 via-zinc-400 to-transparent';

  return (
    <div className="relative min-h-screen bg-[#06080c] text-zinc-100 overflow-hidden flex flex-col justify-between px-6 py-5 md:px-12 md:py-7">
      {/* Layered Metallic Arena Atmosphere (Character-Free) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Opposite crimson / cobalt rim glows */}
        <div className="absolute -left-48 -top-32 w-[620px] h-[620px] rounded-full bg-red-700/18 blur-[150px]" />
        <div className="absolute -right-48 -bottom-32 w-[640px] h-[640px] rounded-full bg-blue-700/18 blur-[150px]" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[420px] rounded-full bg-zinc-400/[0.04] blur-[120px]" />

        {/* Subtle diagonal steel beam sweep */}
        <div className="animate-menu-sweep absolute inset-x-[-25%] top-[18%] h-72 bg-gradient-to-r from-transparent via-zinc-200/[0.06] to-transparent" />

        {/* Crisp tactical diagonal striping */}
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, #e4e4e7 0px, #e4e4e7 1px, transparent 1px, transparent 44px)',
          }}
        />

        {/* Perspective lower floor grid */}
        <div
          className="absolute inset-x-0 bottom-0 h-[44vh] opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(161,161,170,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(161,161,170,0.35) 1px, transparent 1px)',
            backgroundSize: '72px 44px',
            maskImage: 'linear-gradient(to top, black 10%, transparent 95%)',
            WebkitMaskImage: 'linear-gradient(to top, black 10%, transparent 95%)',
            transform: 'perspective(620px) rotateX(62deg) scale(1.35)',
            transformOrigin: 'bottom center',
          }}
        />

        {/* Outer metallic corner brackets */}
        <div className="absolute top-6 left-6 w-12 h-12 border-t-2 border-l-2 border-red-500/45" />
        <div className="absolute top-6 right-6 w-12 h-12 border-t-2 border-r-2 border-blue-500/45" />
        <div className="absolute bottom-6 left-6 w-12 h-12 border-b-2 border-l-2 border-zinc-400/30" />
        <div className="absolute bottom-6 right-6 w-12 h-12 border-b-2 border-r-2 border-zinc-400/30" />
      </div>

      {/* Top Metallic Header Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-6 pb-4 border-b border-zinc-400/15">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-block w-2 h-6 bg-gradient-to-b from-red-500 via-zinc-100 to-blue-500 shrink-0" />
          <span className="font-display text-xl font-extrabold tracking-[0.14em] bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent whitespace-nowrap">
            VS THE PSYCHOS
          </span>
          <span className="hidden sm:inline-block text-[11px] font-mono-tabular tracking-[0.2em] text-zinc-500 uppercase pl-2 border-l border-zinc-700">
            Beta Edition
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton />
          <button
            onClick={() => handleSelect('quick_versus_setup')}
            className="group inline-flex items-center gap-2 px-5 py-2 rounded-md bg-gradient-to-r from-red-700 via-red-600 to-red-700 hover:from-red-600 hover:via-red-500 hover:to-red-600 border border-red-300/45 text-xs font-bold tracking-[0.16em] uppercase text-white shadow-[0_0_24px_rgba(220,38,38,0.28)] transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            Quick Versus
          </button>
        </div>
      </header>

      {/* Center Monumental Title + Clean 2×4 Mode Console */}
      <main className="relative z-10 max-w-6xl w-full mx-auto flex-1 flex flex-col justify-center gap-8 py-6">
        {/* Hero Wordmark Block */}
        <section className="text-center space-y-3.5">
          <div className="flex items-center justify-center gap-4 text-[11px] font-mono-tabular tracking-[0.28em] uppercase text-zinc-400">
            <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-red-500/80" />
            <span className="text-zinc-300">1v1 &middot; TAG 2v2 &middot; SURVIVAL &middot; ARCADE</span>
            <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-blue-500/80" />
          </div>

          <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold tracking-[0.04em] leading-[0.88] bg-gradient-to-b from-white via-zinc-100 to-zinc-500 bg-clip-text text-transparent drop-shadow-[0_12px_35px_rgba(0,0,0,0.85)]">
            VS THE PSYCHOS
          </h1>

          <div className="flex items-center justify-center gap-3">
            <span className="h-[2px] w-16 sm:w-28 bg-gradient-to-r from-transparent via-red-500 to-zinc-200" />
            <span className="font-display text-lg sm:text-xl font-bold tracking-[0.38em] text-zinc-200 uppercase pl-[0.38em]">
              THE FIGHTING GAME
            </span>
            <span className="h-[2px] w-16 sm:w-28 bg-gradient-to-l from-transparent via-blue-500 to-zinc-200" />
          </div>
        </section>

        {/* Exact 8 Menu Options — Balanced 2-Column × 4-Row Metallic Grid */}
        <nav
          aria-label="Main Menu"
          className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-4xl w-full mx-auto"
        >
          {MENU_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = selectedIndex === idx;

            const activeShell =
              item.accent === 'red'
                ? 'border-red-500/80 bg-gradient-to-r from-red-950/80 via-[#171219] to-[#0f131c] shadow-[0_0_28px_rgba(220,38,38,0.26)]'
                : item.accent === 'blue'
                  ? 'border-blue-500/80 bg-gradient-to-r from-blue-950/80 via-[#111726] to-[#0f131c] shadow-[0_0_28px_rgba(37,99,235,0.26)]'
                  : 'border-zinc-200/70 bg-gradient-to-r from-zinc-800/80 via-[#171b26] to-[#0f131c] shadow-[0_0_24px_rgba(212,212,216,0.14)]';

            const activeBar =
              item.accent === 'red'
                ? 'bg-red-500'
                : item.accent === 'blue'
                  ? 'bg-blue-500'
                  : 'bg-zinc-200';

            const iconTone = isSelected
              ? item.accent === 'red'
                ? 'text-red-400 border-red-400/50 bg-red-950/50'
                : item.accent === 'blue'
                  ? 'text-blue-400 border-blue-400/50 bg-blue-950/50'
                  : 'text-white border-zinc-200/50 bg-zinc-800/80'
              : 'text-zinc-400 border-zinc-700/60 bg-[#0b0e15] group-hover:text-zinc-200';

            return (
              <button
                key={item.id}
                onMouseEnter={() => {
                  if (selectedIndex !== idx) {
                    setSelectedIndex(idx);
                    audioService.playSfx('ui_move');
                  }
                }}
                onFocus={() => setSelectedIndex(idx)}
                onClick={() => handleSelect(item.id)}
                className={`group relative overflow-hidden text-left px-5 py-3.5 rounded-lg border transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  isSelected
                    ? `${activeShell} -translate-y-0.5`
                    : 'bg-[#0d1118]/90 hover:bg-[#141a25] border-zinc-500/20 hover:border-zinc-300/40'
                }`}
              >
                {/* Leading metallic selection edge */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 inset-y-0 w-1 transition-opacity duration-150 ${activeBar} ${
                    isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
                  }`}
                />

                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className={`w-10 h-10 rounded-md border flex items-center justify-center shrink-0 transition-colors ${iconTone}`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono-tabular text-[10px] tracking-[0.18em] ${
                          isSelected ? 'text-zinc-200' : 'text-zinc-500'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="font-display text-2xl font-bold tracking-wide text-white leading-none whitespace-nowrap">
                        {item.label}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate mt-1">
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isSelected
                      ? 'text-white translate-x-1'
                      : 'text-zinc-600 group-hover:text-zinc-300'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Sleek Active Mode Readout Bar */}
        <div className="max-w-4xl w-full mx-auto relative overflow-hidden rounded-lg border border-zinc-400/15 bg-gradient-to-r from-[#10141d]/95 via-[#0b0e15]/95 to-[#10141d]/95 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r ${activeAccentBar}`}
          />
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`font-mono-tabular text-[10px] font-bold tracking-[0.22em] uppercase shrink-0 ${activeAccentText}`}
            >
              {activeEntry.tag}
            </span>
            <span className="text-zinc-600 shrink-0">/</span>
            <span className="text-xs text-zinc-300 truncate">{activeEntry.subtitle}</span>
          </div>
          <span className="text-[11px] font-mono-tabular text-zinc-500 whitespace-nowrap shrink-0">
            ENTER TO SELECT
          </span>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto pt-3 border-t border-zinc-400/15 flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono-tabular text-zinc-500">
        <span>Arrows / WASD + Enter or Click &middot; Quick Versus skips Character Select</span>
        <span>Music: Main Menu.mp3</span>
      </footer>
    </div>
  );
}
