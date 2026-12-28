import { useEffect, useRef, useState } from 'react';
import { SELECT_ANIMATIONS } from '../data/selectAnimations';
import {
  FIGHTER_CANVAS_HEIGHT,
  FIGHTER_CANVAS_WIDTH,
  renderFighterToContext,
} from '../engine/FighterRig';
import { audioService } from '../services/audioService';
import { CharacterId, SkinId } from '../types/game';

interface FighterPreviewCanvasProps {
  characterId: CharacterId;
  skinId: SkinId;
  facing: 1 | -1;
  /** Increment to trigger the character's Selected Animation from the beginning */
  triggerKey: number;
  /** When true (e.g. hovering another slot rapidly), shows calm idle preview without spamming SFX or hard restarts */
  hoverOnly?: boolean;
  /** Side accent color for ambient lighting */
  sideAccent: 'blue' | 'red' | 'amber';
  /** Play subtle audio cues when Selected Animation runs */
  enableAudio?: boolean;
}

export function FighterPreviewCanvas({
  characterId,
  skinId,
  facing,
  triggerKey,
  hoverOnly = false,
  sideAccent,
  enableAudio = true,
}: FighterPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const firedCuesRef = useRef<Set<number>>(new Set());
  const startTimeRef = useRef<number>(0);
  const [phaseClass, setPhaseClass] = useState<'none' | 'mono' | 'distort' | 'flash'>('none');
  const [isPlayingSelect, setIsPlayingSelect] = useState(false);

  const meta = SELECT_ANIMATIONS[characterId];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const playIntro = !hoverOnly && !prefersReduced;
    firedCuesRef.current = new Set();
    startTimeRef.current = performance.now();
    setIsPlayingSelect(playIntro);
    setPhaseClass('none');

    let lastPhase: 'none' | 'mono' | 'distort' | 'flash' = 'none';
    let lastSettled = !playIntro;

    const tick = (now: number) => {
      const elapsedSec = (now - startTimeRef.current) / 1000;
      const settled = !playIntro || elapsedSec >= meta.durationSec;
      const progress = playIntro ? Math.min(1, elapsedSec / meta.durationSec) : 1;

      if (settled !== lastSettled) {
        lastSettled = settled;
        setIsPlayingSelect(false);
      }

      // Fire preview audio cues once per Selected Animation
      if (playIntro && enableAudio && !settled) {
        meta.cues.forEach((cue, idx) => {
          if (progress >= cue.t && !firedCuesRef.current.has(idx)) {
            firedCuesRef.current.add(idx);
            audioService.playSfx(cue.sfx);
          }
        });
      }

      // Drive preview-only backdrop distortion / monochrome / white flash cleanly without React churn
      let nextPhase: 'none' | 'mono' | 'distort' | 'flash' = 'none';
      if (playIntro && !settled) {
        if (meta.backdropEffect === 'chaos_monochrome' && progress >= 0.36 && progress <= 0.68) {
          nextPhase = 'mono';
        } else if (meta.backdropEffect === 'light_flash' && progress >= 0.56 && progress <= 0.68) {
          nextPhase = 'flash';
        } else if (
          (meta.backdropEffect === 'temporal_distort' && progress >= 0.44 && progress <= 0.72) ||
          (meta.backdropEffect === 'exe_glitch' && progress >= 0.28 && progress <= 0.7) ||
          (meta.backdropEffect === 'fear_distortion' && progress >= 0.3 && progress <= 0.78)
        ) {
          nextPhase = 'distort';
        }
      }
      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        setPhaseClass(nextPhase);
      }

      renderFighterToContext(ctx, FIGHTER_CANVAS_WIDTH, FIGHTER_CANVAS_HEIGHT, {
        characterId,
        skinId,
        animState: 'idle',
        stateProgress: 0,
        timeSec: now / 1000,
        // Preview-only: NEVER trigger real gameplay transformations or shields!
        isTransformed: false,
        exeShieldActive: false,
        luminousBarrierActive: false,
        lightCounterActive: false,
        hitFlash: false,
        facing,
        selectPreviewMode: true,
        selectProgress: progress,
        selectSettled: settled,
      });

      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);

    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };
  }, [characterId, skinId, facing, triggerKey, hoverOnly, enableAudio, meta]);

  const sideGlow =
    sideAccent === 'blue'
      ? 'rgba(59, 130, 246, 0.26)'
      : sideAccent === 'amber'
        ? 'rgba(245, 158, 11, 0.22)'
        : 'rgba(239, 68, 68, 0.26)';

  const isMonochromeBg = phaseClass === 'mono';
  const isDistortBg = phaseClass === 'distort';
  const isFlashBg = phaseClass === 'flash';

  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg bg-[#05070c] select-none">
      {/* Backdrop Layer (isolated so Shadow stays vivid color during monochrome Chaos Control!) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-all duration-200 ${
          isMonochromeBg ? 'grayscale contrast-150 brightness-75' : ''
        } ${isDistortBg ? 'scale-[1.03]' : ''}`}
      >
        {/* Character-themed radial lighting */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at 50% 44%, ${meta.accentHex}38 0%, ${sideGlow} 36%, rgba(5,7,12,0.92) 78%)`,
          }}
        />

        {/* Subtle metallic vertical grid lines */}
        <div
          className="absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(228,228,231,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(228,228,231,0.2) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
            maskImage: 'radial-gradient(circle at 50% 50%, black 25%, transparent 90%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 25%, transparent 90%)',
          }}
        />

        {/* Spotlight cone for Papyrus */}
        {meta.backdropEffect === 'stage_spotlight' && (
          <div
            className="absolute inset-x-0 top-0 h-full opacity-35"
            style={{
              background:
                'conic-gradient(from 165deg at 50% -10%, transparent 0deg, rgba(186,230,253,0.45) 18deg, rgba(249,115,22,0.25) 30deg, transparent 48deg)',
            }}
          />
        )}

        {/* Horizon floor glow */}
        <div
          className="absolute inset-x-4 bottom-[14%] h-[2px] opacity-65"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${meta.accentHex} 50%, transparent 100%)`,
          }}
        />

        {/* Subtle EXE scanline sweep */}
        <div
          className={`pointer-events-none absolute inset-x-0 h-20 opacity-[0.09] ${
            isDistortBg ? 'opacity-25' : ''
          } animate-cs-scan`}
          style={{
            background: `linear-gradient(to bottom, transparent, ${meta.accentHex}, transparent)`,
          }}
        />

        {/* Controlled EXE horizontal glitch bands (Exetior / Loid / Betty distortions) */}
        {(meta.backdropEffect === 'exe_glitch' || isDistortBg) && (
          <>
            <div
              className="absolute inset-x-0 top-[28%] h-[3px] animate-cs-glitch"
              style={{ backgroundColor: meta.accentHex }}
            />
            <div
              className="absolute inset-x-0 top-[62%] h-[2px] animate-cs-glitch"
              style={{ backgroundColor: meta.secondaryHex, animationDelay: '1.1s' }}
            />
          </>
        )}

        {/* Subtle monochrome indicator ring for Shadow Chaos Control preview */}
        {isMonochromeBg && (
          <div className="absolute inset-0 bg-zinc-200/10 ring-2 ring-inset ring-red-500/70" />
        )}
      </div>

      {/* Live Fighter Canvas (always rendered in FULL COLOR above backdrop!) */}
      <canvas
        ref={canvasRef}
        width={FIGHTER_CANVAS_WIDTH}
        height={FIGHTER_CANVAS_HEIGHT}
        className={`relative z-10 w-full h-full object-contain pointer-events-none translate-y-[4%] ${
          facing === -1 ? '-scale-x-[1.22] scale-y-[1.22]' : 'scale-[1.22]'
        }`}
      />

      {/* Crisp white flash overlay for Sotaku Light Flash Entrance */}
      {isFlashBg && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 bg-white/80 animate-cs-flash pointer-events-none"
        />
      )}

      {/* Subtle status badge showing active Selected Animation title */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <span
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/70 border text-[10px] font-mono-tabular uppercase tracking-[0.14em]"
          style={{
            borderColor: `${meta.accentHex}70`,
            color: isPlayingSelect ? '#ffffff' : '#d4d4d8',
          }}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${isPlayingSelect ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: meta.accentHex }}
          />
          {isPlayingSelect ? meta.title : meta.idleLabel}
        </span>
      </div>
    </div>
  );
}
