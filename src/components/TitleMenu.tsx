import { useCallback, useEffect, useRef, useState } from 'react';
import titleArenaBackdrop from '../assets/images/title_arena_backdrop_1798382547597.jpg';
import { audioService } from '../services/audioService';

interface TitleMenuProps {
  onStart: () => void;
}

const EMBERS = [
  { left: '12%', bottom: '12%', size: 4, delay: '0s', duration: '6.2s', color: '#f87171' },
  { left: '22%', bottom: '6%', size: 3, delay: '1.4s', duration: '7.1s', color: '#ef4444' },
  { left: '34%', bottom: '10%', size: 3, delay: '2.8s', duration: '5.8s', color: '#fca5a5' },
  { left: '46%', bottom: '4%', size: 2.5, delay: '0.6s', duration: '6.6s', color: '#e4e4e7' },
  { left: '62%', bottom: '8%', size: 3, delay: '1.9s', duration: '6.9s', color: '#93c5fd' },
  { left: '74%', bottom: '14%', size: 4, delay: '3.2s', duration: '6.0s', color: '#60a5fa' },
  { left: '84%', bottom: '6%', size: 3, delay: '0.9s', duration: '7.4s', color: '#3b82f6' },
  { left: '90%', bottom: '12%', size: 2.5, delay: '2.3s', duration: '5.9s', color: '#bfdbfe' },
];

export function TitleMenu({ onStart }: TitleMenuProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const startedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    audioService.playMusic('mainMenu');
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleStart = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    audioService.unlock();
    audioService.playSfx('ui_confirm');
    setIsLeaving(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delayMs = prefersReduced ? 40 : 240;

    timerRef.current = window.setTimeout(() => {
      onStart();
    }, delayMs);
  }, [onStart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStart]);

  return (
    <div
      className={`relative min-h-screen w-full overflow-hidden bg-[#06080c] text-zinc-100 flex flex-col justify-between select-none transition-opacity duration-200 ${
        isLeaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Cinematic Arena Backdrop with CSS fallback */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {!imgFailed ? (
          <img
            src={titleArenaBackdrop}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center animate-title-zoom"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-red-950/50 via-[#06080c] to-blue-950/50" />
        )}

        {/* Measured contrast scrim for crisp headline legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/40 to-black/90" />
        <div className="absolute inset-0 bg-radial from-black/20 via-black/35 to-black/80" />

        {/* Subtle diagonal steel beam sweep matching Main Menu */}
        <div className="animate-menu-sweep absolute inset-x-[-25%] top-[20%] h-72 bg-gradient-to-r from-transparent via-zinc-100/[0.06] to-transparent" />

        {/* Subtle opposing crimson / cobalt atmospheric glow */}
        <div className="absolute -left-32 top-1/4 w-[480px] h-[480px] rounded-full bg-red-600/18 blur-[140px]" />
        <div className="absolute -right-32 top-1/4 w-[480px] h-[480px] rounded-full bg-blue-600/18 blur-[140px]" />

        {/* Floating atmospheric embers */}
        {EMBERS.map((ember, idx) => (
          <span
            key={idx}
            className="animate-title-ember absolute rounded-full"
            style={{
              left: ember.left,
              bottom: ember.bottom,
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              backgroundColor: ember.color,
              boxShadow: `0 0 10px ${ember.color}`,
              animationDelay: ember.delay,
              animationDuration: ember.duration,
            }}
          />
        ))}

        {/* Metallic corner brackets echoing Main Menu framing */}
        <div className="absolute top-6 left-6 w-12 h-12 border-t-2 border-l-2 border-red-500/55" />
        <div className="absolute top-6 right-6 w-12 h-12 border-t-2 border-r-2 border-blue-500/55" />
        <div className="absolute bottom-6 left-6 w-12 h-12 border-b-2 border-l-2 border-zinc-300/35" />
        <div className="absolute bottom-6 right-6 w-12 h-12 border-b-2 border-r-2 border-zinc-300/35" />
      </div>

      {/* Subtle Top Spacer / Metadata Line */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-6 pt-8 md:px-12 flex items-center justify-center">
        <div className="flex items-center gap-4 text-[11px] font-mono-tabular tracking-[0.26em] text-zinc-300/90">
          <span className="h-px w-10 sm:w-20 bg-gradient-to-r from-transparent to-red-500/80" />
          <span className="whitespace-nowrap">BETA EDITION</span>
          <span className="h-px w-10 sm:w-20 bg-gradient-to-l from-transparent to-blue-500/80" />
        </div>
      </div>

      {/* Center Monumental Official Title & Start CTA */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-6 py-10 flex flex-col items-center justify-center text-center gap-10">
        <div className="space-y-4 animate-title-enter">
          <h1
            className="font-display font-extrabold tracking-[0.04em] leading-[0.88] text-[clamp(3.6rem,11vw,8.25rem)] bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent drop-shadow-[0_14px_42px_rgba(0,0,0,0.92)]"
            style={{ textWrap: 'balance' }}
          >
            VS THE PSYCHOS
          </h1>

          <div className="flex items-center justify-center gap-3 sm:gap-5">
            <span className="h-[2px] w-14 sm:w-32 bg-gradient-to-r from-transparent via-red-500 to-zinc-100" />
            <span className="font-display text-xl sm:text-3xl font-bold tracking-[0.34em] text-zinc-100 pl-[0.34em] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] whitespace-nowrap">
              THE FIGHTING GAME
            </span>
            <span className="h-[2px] w-14 sm:w-32 bg-gradient-to-l from-transparent via-blue-500 to-zinc-100" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 animate-title-enter">
          <button
            type="button"
            onClick={handleStart}
            className="animate-title-cta group relative overflow-hidden inline-flex items-center justify-center px-14 py-4 rounded-md bg-gradient-to-r from-red-700 via-red-600 to-red-700 hover:from-red-600 hover:via-red-500 hover:to-red-600 border border-red-200/60 font-display text-3xl font-extrabold tracking-[0.22em] text-white pl-[calc(3.5rem+0.22em)] shadow-[0_0_38px_rgba(220,38,38,0.42),0_12px_32px_rgba(0,0,0,0.65)] transition-transform duration-150 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
            />
            Start
          </button>

          <p className="text-xs font-mono-tabular tracking-[0.2em] text-zinc-300/80">
            Press Enter or Space to start
          </p>
        </div>
      </main>

      {/* Quiet Bottom Framing */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-6 pb-7 md:px-12 flex items-center justify-center text-[11px] font-mono-tabular tracking-[0.14em] text-zinc-400/85">
        <span className="whitespace-nowrap">VS The Psychos: The Fighting Game</span>
      </footer>
    </div>
  );
}
