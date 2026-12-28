import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getSkinAsset } from '../data/assets';
import { CHARACTERS } from '../data/characters';
import { getStageDefinition } from '../data/stages';
import { audioService } from '../services/audioService';
import { FighterSelection, MatchConfig } from '../types/game';
import { StagePreviewArtwork } from './StageSelectScreen';

interface VersusScreenProps {
  matchConfig: MatchConfig;
  onComplete: () => void;
}

function getModeDisplay(config: MatchConfig): string {
  const fmt = config.format === 'tag2v2' ? 'Tag 2v2' : '1v1';
  switch (config.mode) {
    case 'survival':
      return `Survival Mode · Battle ${config.survivalBattleNumber ?? 1} · ${fmt}`;
    case 'watch':
      return `Watch Mode · ${fmt}`;
    case 'training':
      return `Training Mode · ${fmt}`;
    case 'versus':
    default:
      return `Versus Mode · ${fmt} · ${config.opponentType === 'local' ? 'Local' : 'Vs CPU'}`;
  }
}

function getSideLabels(config: MatchConfig): { p1: string; p2: string } {
  switch (config.mode) {
    case 'watch':
      return { p1: 'CPU 1', p2: 'CPU 2' };
    case 'training':
      return { p1: 'Player 1', p2: 'Training Dummy' };
    case 'survival':
      return { p1: 'Player 1', p2: `Challenger #${config.survivalBattleNumber ?? 1}` };
    case 'versus':
    default:
      return {
        p1: 'Player 1',
        p2: config.opponentType === 'local' ? 'Player 2' : 'CPU',
      };
  }
}

interface FighterPortraitCardProps {
  selection: FighterSelection;
  side: 1 | 2;
  roleLabel: string;
  isPartner?: boolean;
}

function FighterPortraitCard({
  selection,
  side,
  roleLabel,
  isPartner = false,
}: FighterPortraitCardProps) {
  const [imgError, setImgError] = useState(false);
  const charDef = CHARACTERS[selection.characterId];
  const asset = getSkinAsset(selection.characterId, selection.skinId);

  useEffect(() => {
    setImgError(false);
  }, [asset.imagePath]);

  const accentColor = side === 1 ? '#3b82f6' : '#ef4444';
  const borderClass = side === 1 ? 'border-blue-400/65' : 'border-red-400/65';
  const glowShadow =
    side === 1
      ? '0 0 42px rgba(59, 130, 246, 0.34), 0 22px 60px rgba(0,0,0,0.8)'
      : '0 0 42px rgba(239, 68, 68, 0.34), 0 22px 60px rgba(0,0,0,0.8)';

  if (isPartner) {
    return (
      <div
        className={`flex items-center gap-3 rounded-lg bg-[#0b0f17]/92 border ${borderClass} p-2 shadow-xl max-w-[260px] ${
          side === 2 ? 'flex-row-reverse text-right' : 'flex-row text-left'
        }`}
      >
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-md overflow-hidden bg-[#121722] shrink-0 border border-white/10">
          {!imgError ? (
            <img
              src={asset.imagePath}
              alt={`${charDef.name} (${asset.label})`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center font-display text-2xl font-extrabold text-white/80"
              style={{
                background: `linear-gradient(135deg, ${asset.accentHex}55, #090c14)`,
              }}
            >
              {charDef.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0 px-1">
          <div
            className="text-[10px] font-mono-tabular tracking-[0.2em] uppercase"
            style={{ color: accentColor }}
          >
            Partner
          </div>
          <div className="font-display text-xl sm:text-2xl font-extrabold text-white leading-tight truncate">
            {charDef.name}
          </div>
          <div className="text-[10px] font-mono-tabular tracking-[0.14em] text-zinc-400 truncate">
            {asset.label}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-3 w-full max-w-[360px] ${side === 2 ? 'items-end' : 'items-start'}`}>
      {/* Side / Player readout */}
      <div
        className={`flex items-center gap-2.5 text-xs font-mono-tabular tracking-[0.24em] uppercase ${
          side === 2 ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <span
          className="h-0.5 w-8"
          style={{ backgroundColor: accentColor }}
        />
        <span style={{ color: side === 1 ? '#93c5fd' : '#fca5a5' }}>
          {roleLabel}
        </span>
      </div>

      {/* Main Skin-Specific Portrait Frame */}
      <div
        className={`relative w-full aspect-[4/5] max-h-[44vh] sm:max-h-[48vh] rounded-xl overflow-hidden border-2 ${borderClass} bg-[#090c14]`}
        style={{ boxShadow: glowShadow }}
      >
        {!imgError ? (
          <img
            src={asset.imagePath}
            alt={`${charDef.name} (${asset.label})`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center font-display text-7xl font-extrabold text-white/80"
            style={{
              background: `linear-gradient(145deg, ${asset.accentHex}55, #090c14 70%)`,
            }}
          >
            {charDef.name.slice(0, 2).toUpperCase()}
          </div>
        )}

        {/* Measured bottom scrim for name contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent"
        />

        {/* Character Name & Skin Label */}
        <div
          className={`absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col gap-0.5 ${
            side === 2 ? 'items-end text-right' : 'items-start text-left'
          }`}
        >
          <div className="font-display text-3xl sm:text-5xl font-extrabold tracking-wide text-white leading-[0.94] drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
            {charDef.name}
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono-tabular tracking-[0.16em] text-zinc-300">
            <span>{asset.label}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="truncate">{charDef.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VersusScreen({ matchConfig, onComplete }: VersusScreenProps) {
  const [isExiting, setIsExiting] = useState(false);
  const completedRef = useRef(false);
  const skipAllowedRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const guardTimerRef = useRef<number | null>(null);

  const stageId = matchConfig.mode === 'survival' ? 'training' : matchConfig.stageId;
  const activeStage = getStageDefinition(stageId);
  const modeDisplay = useMemo(() => getModeDisplay(matchConfig), [matchConfig]);
  const sideLabels = useMemo(() => getSideLabels(matchConfig), [matchConfig]);

  const p1Lead = matchConfig.p1Team[0];
  const p1Partner = matchConfig.format === 'tag2v2' ? matchConfig.p1Team[1] : undefined;
  const p2Lead = matchConfig.p2Team[0];
  const p2Partner = matchConfig.format === 'tag2v2' ? matchConfig.p2Team[1] : undefined;

  const triggerComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setIsExiting(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    exitTimerRef.current = window.setTimeout(
      () => {
        onComplete();
      },
      prefersReduced ? 40 : 260
    );
  }, [onComplete]);

  useEffect(() => {
    // Transition seamlessly into the selected stage's soundtrack as the clash appears
    audioService.playMusic(activeStage.musicTrackId);
    audioService.playSfx('super_flash');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    guardTimerRef.current = window.setTimeout(() => {
      skipAllowedRef.current = true;
    }, 350);

    autoTimerRef.current = window.setTimeout(
      () => {
        triggerComplete();
      },
      prefersReduced ? 1200 : 2500
    );

    const onKeyDown = (e: KeyboardEvent) => {
      if (!skipAllowedRef.current) return;
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
        e.preventDefault();
        triggerComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (guardTimerRef.current !== null) window.clearTimeout(guardTimerRef.current);
      if (autoTimerRef.current !== null) window.clearTimeout(autoTimerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, [activeStage.musicTrackId, triggerComplete]);

  const handleScreenClick = () => {
    if (!skipAllowedRef.current) return;
    triggerComplete();
  };

  if (!p1Lead || !p2Lead) return null;

  return (
    <div
      onClick={handleScreenClick}
      className={`fixed inset-0 z-50 overflow-hidden bg-[#05070b] text-zinc-100 flex flex-col justify-between px-5 py-6 md:px-12 md:py-8 select-none cursor-pointer transition-opacity duration-[260ms] ${
        isExiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Selected Stage Artwork Backdrop behind dramatic crimson vs cobalt split scrim */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 opacity-45 scale-[1.04]">
          <StagePreviewArtwork stageId={activeStage.id} large />
        </div>
        <div className="absolute inset-0 bg-black/58" />

        {/* Dramatic opposing team light wash */}
        <div
          className="absolute inset-y-0 left-0 w-[62%] bg-gradient-to-r from-blue-900/55 via-blue-950/25 to-transparent"
          style={{ clipPath: 'polygon(0 0, 92% 0, 68% 100%, 0 100%)' }}
        />
        <div
          className="absolute inset-y-0 right-0 w-[62%] bg-gradient-to-l from-red-900/55 via-red-950/25 to-transparent"
          style={{ clipPath: 'polygon(32% 0, 100% 0, 100% 100%, 8% 100%)' }}
        />

        {/* Diagonal clash energy slash */}
        <div className="animate-vs-slash absolute left-1/2 top-[-20%] bottom-[-20%] w-[3px] -translate-x-1/2 bg-gradient-to-b from-transparent via-white to-transparent shadow-[0_0_28px_rgba(255,255,255,0.85)]" />

        {/* Outer metallic corner brackets */}
        <div className="absolute top-5 left-5 w-10 h-10 border-t-2 border-l-2 border-blue-400/60" />
        <div className="absolute top-5 right-5 w-10 h-10 border-t-2 border-r-2 border-red-400/60" />
        <div className="absolute bottom-5 left-5 w-10 h-10 border-b-2 border-l-2 border-zinc-300/35" />
        <div className="absolute bottom-5 right-5 w-10 h-10 border-b-2 border-r-2 border-zinc-300/35" />
      </div>

      {/* Top Mode & Title Strip */}
      <header className="relative z-10 max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
        <span className="text-xs font-mono-tabular tracking-[0.22em] text-zinc-300 uppercase whitespace-nowrap">
          {modeDisplay}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerComplete();
          }}
          className="px-4 py-1.5 rounded-md bg-black/55 hover:bg-black/80 border border-white/20 text-[11px] font-mono-tabular tracking-[0.18em] text-zinc-200 uppercase cursor-pointer transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Skip
        </button>
      </header>

      {/* Main Fighter Face-Off Stage */}
      <main className="relative z-10 max-w-7xl w-full mx-auto flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 py-4">
        {/* Player 1 Side */}
        <div className="animate-vs-left flex flex-col items-start gap-3 w-full max-w-[360px]">
          <FighterPortraitCard
            selection={p1Lead}
            side={1}
            roleLabel={sideLabels.p1}
          />
          {p1Partner && (
            <FighterPortraitCard
              selection={p1Partner}
              side={1}
              roleLabel={sideLabels.p1}
              isPartner
            />
          )}
        </div>

        {/* Center Prominent VS Graphic */}
        <div className="animate-vs-slam relative flex items-center justify-center shrink-0 px-2 lg:px-4">
          <div
            aria-hidden="true"
            className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-br from-blue-600/35 via-white/10 to-red-600/35 blur-[36px]"
          />
          <span
            className="relative font-display font-extrabold italic tracking-tight leading-none text-[clamp(4.5rem,9vw,8rem)] bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent drop-shadow-[0_12px_28px_rgba(0,0,0,0.95)]"
            style={{
              WebkitTextStroke: '2px rgba(255,255,255,0.22)',
            }}
          >
            VS
          </span>
        </div>

        {/* Player 2 Side */}
        <div className="animate-vs-right flex flex-col items-end gap-3 w-full max-w-[360px]">
          <FighterPortraitCard
            selection={p2Lead}
            side={2}
            roleLabel={sideLabels.p2}
          />
          {p2Partner && (
            <FighterPortraitCard
              selection={p2Partner}
              side={2}
              roleLabel={sideLabels.p2}
              isPartner
            />
          )}
        </div>
      </main>

      {/* Bottom Selected Stage Banner */}
      <footer className="animate-vs-stage relative z-10 max-w-4xl w-full mx-auto text-center space-y-1.5 pt-2">
        <div className="flex items-center justify-center gap-3">
          <span
            className="h-[2px] w-12 sm:w-24"
            style={{
              background: `linear-gradient(to right, transparent, ${activeStage.accentHex})`,
            }}
          />
          <span className="text-[11px] font-mono-tabular tracking-[0.26em] text-zinc-300 uppercase whitespace-nowrap">
            Stage
          </span>
          <span
            className="h-[2px] w-12 sm:w-24"
            style={{
              background: `linear-gradient(to left, transparent, ${activeStage.accentHex})`,
            }}
          />
        </div>
        <div className="font-display text-3xl sm:text-5xl font-extrabold tracking-[0.06em] uppercase text-white leading-none drop-shadow-[0_6px_22px_rgba(0,0,0,0.95)]">
          {activeStage.name}
        </div>
      </footer>
    </div>
  );
}
