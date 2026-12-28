import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Shuffle,
  Sparkles,
  Users,
} from 'lucide-react';
import { getSkinAsset, SKIN_ASSETS } from '../data/assets';
import { CHARACTERS, CHARACTER_LIST } from '../data/characters';
import { SELECT_ANIMATIONS } from '../data/selectAnimations';
import { audioService } from '../services/audioService';
import {
  CharacterId,
  FighterSelection,
  MatchFormat,
  SkinId,
} from '../types/game';
import { FighterPreviewCanvas } from './FighterPreviewCanvas';

const GRID_ROWS = 5;
const GRID_COLS = 7;
const TOTAL_GRID_SLOTS = GRID_ROWS * GRID_COLS; // 35 total positions (5 x 7)
const MAX_PLAYABLE_CAPACITY = 35; // All 35 grid slots are playable roster positions

export interface CharacterSelectScreenProps {
  modeTitle: string;
  modeBadge: string;
  subtitle: string;
  format: MatchFormat;
  onFormatChange?: (next: MatchFormat) => void;
  side1Label: string;
  side2Label?: string;
  /** When true (Survival Mode), hides Side 2 selection and renders `side2CustomPanel` */
  singleSideMode?: boolean;
  side2CustomPanel?: React.ReactNode;
  /** True for Vs Local Player — enables independent WASD/Space P2 cursor navigation */
  isLocalMultiplayer?: boolean;
  /** Primary action button label (e.g. "Enter Training Stage", "Start AI Match") */
  startLabel: string;
  startAccent?: 'red' | 'blue';
  p1Team: FighterSelection[];
  p2Team?: FighterSelection[];
  onUpdateSlot: (side: 1 | 2, slotIdx: 0 | 1, charId: CharacterId, skinId?: SkinId) => void;
  onRandomizeSlot: (side: 1 | 2, slotIdx: 0 | 1) => void;
  hasConflict?: boolean;
  onBack: () => void;
  onStart: () => void;
  /** Optional extra button rendered in the header action bar (used by Training Mode for Tutorial) */
  headerExtraAction?: React.ReactNode;
}

type ActiveTarget = { side: 1 | 2; slotIdx: 0 | 1 };

export function CharacterSelectScreen({
  modeTitle,
  modeBadge,
  subtitle,
  format,
  onFormatChange,
  side1Label,
  side2Label = 'Player 2',
  singleSideMode = false,
  side2CustomPanel,
  isLocalMultiplayer = false,
  startLabel,
  startAccent = 'red',
  p1Team,
  p2Team = [],
  onUpdateSlot,
  onRandomizeSlot,
  hasConflict = false,
  onBack,
  onStart,
  headerExtraAction,
}: CharacterSelectScreenProps) {
  const teamSize = format === '1v1' ? 1 : 2;
  const activeP1 = p1Team.slice(0, teamSize);
  const activeP2 = singleSideMode ? [] : p2Team.slice(0, teamSize);

  const [activeTarget, setActiveTarget] = useState<ActiveTarget>({ side: 1, slotIdx: 0 });
  const [hoveredCharId, setHoveredCharId] = useState<CharacterId | null>(null);
  const [lockedSlots, setLockedSlots] = useState<Record<string, boolean>>({});
  const [p1Trigger, setP1Trigger] = useState(1);
  const [p2Trigger, setP2Trigger] = useState(1);
  const [lockFlashKey, setLockFlashKey] = useState<string | null>(null);

  // Ensure activeTarget stays valid when switching between 1v1 and Tag 2v2
  useEffect(() => {
    if (format === '1v1' && activeTarget.slotIdx === 1) {
      setActiveTarget((prev) => ({ ...prev, slotIdx: 0 }));
    }
    if (singleSideMode && activeTarget.side === 2) {
      setActiveTarget({ side: 1, slotIdx: 0 });
    }
  }, [format, singleSideMode, activeTarget.slotIdx, activeTarget.side]);

  // Helper: check if skin is taken by opposing side for the SAME character
  const isSkinTakenByOpponent = useCallback(
    (side: 1 | 2, charId: CharacterId, skinId: SkinId): boolean => {
      if (singleSideMode) return false;
      const oppTeam = side === 1 ? activeP2 : activeP1;
      return oppTeam.some((m) => m.characterId === charId && m.skinId === skinId);
    },
    [activeP1, activeP2, singleSideMode]
  );

  // Helper: prevent duplicate character within the SAME team in Tag 2v2
  const isDuplicateOnOwnTeam = useCallback(
    (side: 1 | 2, slotIdx: 0 | 1, charId: CharacterId): boolean => {
      if (format !== 'tag2v2') return false;
      const team = side === 1 ? activeP1 : activeP2;
      const otherIdx = slotIdx === 0 ? 1 : 0;
      return team[otherIdx]?.characterId === charId;
    },
    [activeP1, activeP2, format]
  );

  const slotKey = (side: 1 | 2, slotIdx: 0 | 1) => `${side}-${slotIdx}`;

  // Ordered sequence of selectable slots for confirmation advancement
  const orderedSlots = useMemo<ActiveTarget[]>(() => {
    const slots: ActiveTarget[] = [{ side: 1, slotIdx: 0 }];
    if (format === 'tag2v2') slots.push({ side: 1, slotIdx: 1 });
    if (!singleSideMode) {
      slots.push({ side: 2, slotIdx: 0 });
      if (format === 'tag2v2') slots.push({ side: 2, slotIdx: 1 });
    }
    return slots;
  }, [format, singleSideMode]);

  const allSlotsLocked = orderedSlots.every((s) => lockedSlots[slotKey(s.side, s.slotIdx)]);

  const triggerPreviewAnim = useCallback((side: 1 | 2) => {
    if (side === 1) setP1Trigger((k) => k + 1);
    else setP2Trigger((k) => k + 1);
  }, []);

  const selectCharacterForTarget = useCallback(
    (target: ActiveTarget, charId: CharacterId, playConfirm = false) => {
      if (isDuplicateOnOwnTeam(target.side, target.slotIdx, charId)) {
        audioService.playSfx('ui_back');
        return;
      }
      onUpdateSlot(target.side, target.slotIdx, charId);
      triggerPreviewAnim(target.side);
      setHoveredCharId(null);
      if (playConfirm) {
        audioService.playSfx('ui_confirm');
        const k = slotKey(target.side, target.slotIdx);
        setLockedSlots((prev) => ({ ...prev, [k]: true }));
        setLockFlashKey(`${k}-${Date.now()}`);
      }
    },
    [isDuplicateOnOwnTeam, onUpdateSlot, triggerPreviewAnim]
  );

  const handleConfirmCurrent = useCallback(() => {
    const k = slotKey(activeTarget.side, activeTarget.slotIdx);
    const currentSel =
      activeTarget.side === 1
        ? p1Team[activeTarget.slotIdx]
        : p2Team[activeTarget.slotIdx];

    if (!currentSel) return;

    // If every slot is already locked in and there are no skin conflicts, launch match!
    if (allSlotsLocked && !hasConflict) {
      audioService.playSfx('ui_confirm');
      onStart();
      return;
    }

    audioService.playSfx('ui_confirm');
    triggerPreviewAnim(activeTarget.side);
    setLockedSlots((prev) => ({ ...prev, [k]: true }));
    setLockFlashKey(`${k}-${Date.now()}`);

    // Advance smoothly to next unlocked slot
    const curIndex = orderedSlots.findIndex(
      (s) => s.side === activeTarget.side && s.slotIdx === activeTarget.slotIdx
    );
    const nextUnlocked =
      orderedSlots.find((s, i) => i > curIndex && !lockedSlots[slotKey(s.side, s.slotIdx)]) ||
      orderedSlots.find((s) => !lockedSlots[slotKey(s.side, s.slotIdx)] && (s.side !== activeTarget.side || s.slotIdx !== activeTarget.slotIdx));

    if (nextUnlocked) {
      setActiveTarget(nextUnlocked);
    }
  }, [
    activeTarget,
    allSlotsLocked,
    hasConflict,
    lockedSlots,
    onStart,
    orderedSlots,
    p1Team,
    p2Team,
    triggerPreviewAnim,
  ]);

  // Grid navigation helper that strictly skips empty/reserved slots & respects duplicate-teammate rule
  const moveGridCursor = useCallback(
    (target: ActiveTarget, dx: number, dy: number) => {
      const team = target.side === 1 ? p1Team : p2Team;
      const curChar = team[target.slotIdx]?.characterId;
      const curIdx = Math.max(
        0,
        CHARACTER_LIST.findIndex((c) => c.id === curChar)
      );
      const total = CHARACTER_LIST.length;

      let nextIdx = curIdx;
      if (dx !== 0) {
        for (let step = 1; step <= total; step++) {
          const cand = (curIdx + dx * step + total) % total;
          if (!isDuplicateOnOwnTeam(target.side, target.slotIdx, CHARACTER_LIST[cand].id)) {
            nextIdx = cand;
            break;
          }
        }
      } else if (dy !== 0) {
        // Navigate visually across rows in the 7-column grid, wrapping cleanly over populated roster entries
        const row = Math.floor(curIdx / GRID_COLS);
        const col = curIdx % GRID_COLS;
        const numRows = Math.max(1, Math.ceil(total / GRID_COLS));
        for (let rStep = 1; rStep <= numRows; rStep++) {
          const targetRow = (row + dy * rStep + numRows) % numRows;
          const cand = Math.min(total - 1, targetRow * GRID_COLS + col);
          if (cand !== curIdx && !isDuplicateOnOwnTeam(target.side, target.slotIdx, CHARACTER_LIST[cand].id)) {
            nextIdx = cand;
            break;
          }
        }
        // Fallback linear step if only 1 populated row exists
        if (nextIdx === curIdx && total > 1) {
          for (let step = 1; step <= total; step++) {
            const cand = (curIdx + dy * step + total) % total;
            if (!isDuplicateOnOwnTeam(target.side, target.slotIdx, CHARACTER_LIST[cand].id)) {
              nextIdx = cand;
              break;
            }
          }
        }
      }

      if (nextIdx !== curIdx) {
        const nextCharId = CHARACTER_LIST[nextIdx].id;
        onUpdateSlot(target.side, target.slotIdx, nextCharId);
        triggerPreviewAnim(target.side);
        setHoveredCharId(null);
      }
    },
    [isDuplicateOnOwnTeam, onUpdateSlot, p1Team, p2Team, triggerPreviewAnim]
  );

  // Full Keyboard Navigation (Arrows + Enter + Escape + independent WASD for P2 in Local Versus)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        audioService.playSfx('ui_back');
        onBack();
        return;
      }
      if (e.code === 'Enter') {
        e.preventDefault();
        handleConfirmCurrent();
        return;
      }
      if (e.code === 'ArrowRight') {
        e.preventDefault();
        moveGridCursor(activeTarget, 1, 0);
        return;
      }
      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        moveGridCursor(activeTarget, -1, 0);
        return;
      }
      if (e.code === 'ArrowDown') {
        e.preventDefault();
        moveGridCursor(activeTarget, 0, 1);
        return;
      }
      if (e.code === 'ArrowUp') {
        e.preventDefault();
        moveGridCursor(activeTarget, 0, -1);
        return;
      }
      if (e.code === 'Tab') {
        e.preventDefault();
        const curIdx = orderedSlots.findIndex(
          (s) => s.side === activeTarget.side && s.slotIdx === activeTarget.slotIdx
        );
        const next = orderedSlots[(curIdx + 1) % orderedSlots.length];
        setActiveTarget(next);
        audioService.playSfx('ui_move');
        return;
      }

      // Independent P2 controls in Local Versus (WASD moves P2 active slot)
      if (isLocalMultiplayer && !singleSideMode) {
        const p2Target: ActiveTarget = {
          side: 2,
          slotIdx: activeTarget.side === 2 ? activeTarget.slotIdx : 0,
        };
        if (e.code === 'KeyD') {
          e.preventDefault();
          moveGridCursor(p2Target, 1, 0);
        } else if (e.code === 'KeyA') {
          e.preventDefault();
          moveGridCursor(p2Target, -1, 0);
        } else if (e.code === 'KeyS') {
          e.preventDefault();
          moveGridCursor(p2Target, 0, 1);
        } else if (e.code === 'KeyW') {
          e.preventDefault();
          moveGridCursor(p2Target, 0, -1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTarget,
    handleConfirmCurrent,
    isLocalMultiplayer,
    moveGridCursor,
    onBack,
    orderedSlots,
    singleSideMode,
  ]);

  // Build preview panel for Side 1 or Side 2
  const renderPreviewPanel = (side: 1 | 2) => {
    const team = side === 1 ? activeP1 : activeP2;
    const isTargetingThisSide = activeTarget.side === side;
    const slotIdx: 0 | 1 = isTargetingThisSide ? activeTarget.slotIdx : 0;
    const selected = team[slotIdx] ?? team[0];
    if (!selected) return null;

    // Show hovered character smoothly on the currently active side ONLY (never restarts opposite side!)
    const isHoveringThisSide = isTargetingThisSide && hoveredCharId !== null;
    const previewCharId = isHoveringThisSide ? hoveredCharId! : selected.characterId;
    const previewSkinId = isHoveringThisSide
      ? SKIN_ASSETS[previewCharId][0].id
      : selected.skinId;

    const charDef = CHARACTERS[previewCharId];
    const skins = SKIN_ASSETS[selected.characterId];
    const animMeta = SELECT_ANIMATIONS[previewCharId];
    const isLocked = Boolean(lockedSlots[slotKey(side, slotIdx)]);
    const isBlue = side === 1;
    const accentColor = isBlue ? 'text-blue-400' : 'text-red-400';
    const borderActive = isBlue
      ? 'border-blue-500/75 shadow-[0_0_28px_rgba(59,130,246,0.18)]'
      : 'border-red-500/75 shadow-[0_0_28px_rgba(239,68,68,0.18)]';

    return (
      <section
        className={`relative flex flex-col gap-3 rounded-xl bg-gradient-to-b from-[#111520]/95 via-[#0b0e15]/95 to-[#080a0f]/95 border p-3.5 transition-all ${
          isTargetingThisSide ? borderActive : 'border-zinc-700/60'
        } ${lockFlashKey?.startsWith(slotKey(side, slotIdx)) ? 'animate-cs-lock' : ''}`}
      >
        {/* Header Badge + Random + Replay Anim */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2 h-5 rounded-sm shrink-0 ${
                isBlue ? 'bg-blue-500' : 'bg-red-500'
              }`}
            />
            <span className={`font-display text-lg font-extrabold tracking-wide uppercase truncate ${accentColor}`}>
              {side === 1 ? side1Label : side2Label}
            </span>
            {isLocked && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[9px] font-mono-tabular font-bold text-emerald-300 uppercase shrink-0">
                <Check className="w-2.5 h-2.5" />
                Locked
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerPreviewAnim(side);
                audioService.playSfx('ui_move');
              }}
              className="p-1.5 rounded bg-[#181e2c] hover:bg-[#232c40] border border-white/10 text-zinc-300 hover:text-white cursor-pointer transition-colors"
              title={`Replay ${animMeta.title}`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onRandomizeSlot(side, slotIdx);
                triggerPreviewAnim(side);
                setHoveredCharId(null);
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#181e2c] hover:bg-[#232c40] border border-white/10 text-[10px] font-semibold text-zinc-200 cursor-pointer transition-colors"
              title="Random fighter & available skin"
            >
              <Shuffle className="w-3 h-3" />
              Random
            </button>
          </div>
        </div>

        {/* Tag 2v2 Primary / Partner Selector */}
        {format === 'tag2v2' && (
          <div className="grid grid-cols-2 gap-1.5">
            {([0, 1] as const).map((idx) => {
              const member = team[idx];
              if (!member) return null;
              const isSlotActive = isTargetingThisSide && activeTarget.slotIdx === idx;
              const memberLocked = Boolean(lockedSlots[slotKey(side, idx)]);
              const memberAsset = getSkinAsset(member.characterId, member.skinId);
              return (
                <button
                  key={`${side}-slot-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveTarget({ side, slotIdx: idx });
                    audioService.playSfx('ui_move');
                  }}
                  className={`flex items-center gap-2 p-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                    isSlotActive
                      ? isBlue
                        ? 'bg-blue-950/60 border-blue-400/80 text-white'
                        : 'bg-red-950/60 border-red-400/80 text-white'
                      : 'bg-[#0f131c] border-white/10 text-zinc-400 hover:border-white/25'
                  }`}
                >
                  <img
                    src={memberAsset.imagePath}
                    alt={CHARACTERS[member.characterId].name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded object-cover object-top shrink-0 border border-white/15"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[9px] font-mono-tabular uppercase tracking-wider text-zinc-400 leading-none">
                      {idx === 0 ? 'Primary' : 'Partner'} {memberLocked ? '· OK' : ''}
                    </div>
                    <div className="font-display text-sm font-bold leading-tight truncate">
                      {CHARACTERS[member.characterId].name}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Cinematic Live Preview Area */}
        <div className="relative h-[265px] xl:h-[300px] w-full rounded-lg border border-white/10 overflow-hidden shadow-inner">
          <FighterPreviewCanvas
            characterId={previewCharId}
            skinId={previewSkinId}
            facing={side === 1 ? 1 : -1}
            triggerKey={side === 1 ? p1Trigger : p2Trigger}
            hoverOnly={isHoveringThisSide}
            sideAccent={isBlue ? 'blue' : 'red'}
            enableAudio={isTargetingThisSide}
          />
          {isHoveringThisSide && (
            <div className="absolute bottom-2 right-2 z-20 px-2 py-0.5 rounded bg-black/75 border border-white/15 text-[9px] font-mono-tabular uppercase tracking-widest text-zinc-300">
              Preview
            </div>
          )}
        </div>

        {/* Character Name, Title & Identity */}
        <div className="space-y-1 animate-cs-reveal" key={previewCharId}>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-3xl font-extrabold text-white leading-none tracking-wide truncate">
              {charDef.name}
            </h3>
            <span className="text-[10px] font-mono-tabular text-zinc-400 uppercase tracking-wider shrink-0">
              {charDef.title}
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-snug break-words">{charDef.fightingIdentity}</p>
          <div className="flex items-start gap-1.5 text-[10px] font-mono-tabular text-zinc-300 pt-0.5 leading-snug">
            <Sparkles className="w-3 h-3 shrink-0 mt-0.5" style={{ color: animMeta.accentHex }} />
            <span className="break-words">{animMeta.title} — {animMeta.subtitle}</span>
          </div>
        </div>

        {/* Approved Skin Selector (preserves character & enforces opposing exclusivity!) */}
        <div className="space-y-1.5 pt-1 border-t border-white/10">
          <div className="flex items-center justify-between text-[10px] font-mono-tabular uppercase tracking-wider text-zinc-400">
            <span>Approved Skins</span>
            <span className="text-zinc-500">Cosmetic Only</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {skins.map((skin) => {
              const isSelected = selected.skinId === skin.id;
              const lockedByOpponent =
                !isSelected && isSkinTakenByOpponent(side, selected.characterId, skin.id);
              return (
                <button
                  key={skin.id}
                  type="button"
                  disabled={lockedByOpponent}
                  onClick={() => {
                    onUpdateSlot(side, slotIdx, selected.characterId, skin.id);
                    setActiveTarget({ side, slotIdx });
                  }}
                  className={`px-2 py-1.5 rounded-md border text-[10px] font-bold tracking-wide transition-all truncate ${
                    lockedByOpponent
                      ? 'bg-zinc-900/70 border-white/5 text-zinc-600 cursor-not-allowed'
                      : isSelected
                        ? isBlue
                          ? 'bg-blue-500/20 border-blue-400 text-blue-100 cursor-pointer'
                          : 'bg-red-500/20 border-red-400 text-red-100 cursor-pointer'
                        : 'bg-[#151a26] border-white/10 text-zinc-300 hover:border-white/30 cursor-pointer'
                  }`}
                  title={lockedByOpponent ? `${skin.label} already taken by opponent` : skin.label}
                >
                  {lockedByOpponent ? `${skin.label} · Taken` : skin.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="relative min-h-screen bg-[#05070b] text-zinc-100 flex flex-col overflow-hidden px-4 py-4 md:px-7 md:py-5">
      {/* Layered Dark Metallic Atmosphere matching MainMenu */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 -top-36 w-[560px] h-[560px] rounded-full bg-blue-700/18 blur-[150px]" />
        <div className="absolute -right-48 -top-36 w-[560px] h-[560px] rounded-full bg-red-700/18 blur-[150px]" />
        <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[900px] h-[300px] rounded-full bg-zinc-400/[0.04] blur-[120px]" />
        <div className="animate-menu-sweep absolute inset-x-[-20%] top-[14%] h-64 bg-gradient-to-r from-transparent via-zinc-200/[0.05] to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, #e4e4e7 0px, #e4e4e7 1px, transparent 1px, transparent 42px)',
          }}
        />
        <div className="absolute top-4 left-4 w-9 h-9 border-t-2 border-l-2 border-blue-500/45" />
        <div className="absolute top-4 right-4 w-9 h-9 border-t-2 border-r-2 border-red-500/45" />
        <div className="absolute bottom-4 left-4 w-9 h-9 border-b-2 border-l-2 border-zinc-400/25" />
        <div className="absolute bottom-4 right-4 w-9 h-9 border-b-2 border-r-2 border-zinc-400/25" />
      </div>

      {/* Top Command Header */}
      <header className="relative z-10 max-w-[1460px] w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-zinc-400/15">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('ui_back');
              onBack();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111520] hover:bg-[#1a2030] border border-zinc-400/20 text-xs font-semibold text-zinc-200 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono-tabular font-bold uppercase tracking-[0.2em] text-red-400">
                {modeBadge}
              </span>
              <span className="text-zinc-600 text-[10px]">·</span>
              <span className="text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-zinc-400">
                {CHARACTER_LIST.length} / {MAX_PLAYABLE_CAPACITY} Roster Slots
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-white leading-none">
              {modeTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {headerExtraAction}
          {onFormatChange && (
            <div className="flex items-center gap-1 p-1 bg-[#111520] border border-white/10 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  audioService.playSfx('ui_move');
                  onFormatChange('1v1');
                }}
                className={`px-3 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                  format === '1v1' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                1v1
              </button>
              <button
                type="button"
                onClick={() => {
                  audioService.playSfx('ui_move');
                  onFormatChange('tag2v2');
                }}
                className={`px-3 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                  format === 'tag2v2' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Tag 2v2
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={hasConflict}
            onClick={() => {
              audioService.playSfx('ui_confirm');
              onStart();
            }}
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg font-display text-lg font-extrabold tracking-wider uppercase text-white border transition-all cursor-pointer active:scale-[0.98] disabled:bg-zinc-800 disabled:border-zinc-700 disabled:text-zinc-500 disabled:cursor-not-allowed whitespace-nowrap ${
              startAccent === 'blue'
                ? 'bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-500 border-blue-300/45 shadow-[0_0_24px_rgba(37,99,235,0.3)]'
                : 'bg-gradient-to-r from-red-700 via-red-600 to-red-700 hover:from-red-600 hover:to-red-500 border-red-300/45 shadow-[0_0_24px_rgba(220,38,38,0.3)]'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            {startLabel}
          </button>
        </div>
      </header>

      {/* Main 3-Column Arcade Stage: P1 Preview | 5x7 Grid | P2/Ruleset Preview */}
      <main className="relative z-10 max-w-[1460px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-[minmax(280px,1fr)_minmax(440px,1.38fr)_minmax(280px,1fr)] gap-4 py-4 items-start">
        {/* Left: Player 1 */}
        {renderPreviewPanel(1)}

        {/* Center: Scalable 5 × 7 Character Grid (35 slots: 32 playable + 3 reserved) */}
        <section className="flex flex-col gap-3 rounded-xl bg-[#0a0d14]/90 border border-zinc-400/20 p-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
          {/* Active Picker Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs">
              <Users className="w-3.5 h-3.5 text-zinc-400" />
              <span className="font-mono-tabular text-[11px] text-zinc-400 uppercase tracking-wider">
                Selecting:
              </span>
              <span
                className={`px-2 py-0.5 rounded font-mono-tabular text-[10px] font-bold uppercase tracking-wider border ${
                  activeTarget.side === 1
                    ? 'bg-blue-500/20 border-blue-400/60 text-blue-200'
                    : 'bg-red-500/20 border-red-400/60 text-red-200'
                }`}
              >
                {activeTarget.side === 1 ? side1Label : side2Label}
                {format === 'tag2v2' ? (activeTarget.slotIdx === 0 ? ' · Primary' : ' · Partner') : ''}
              </span>
            </div>

            <div className="flex items-center gap-1 text-[10px] font-mono-tabular text-zinc-400">
              <span>{subtitle}</span>
            </div>
          </div>

          {/* EXACT 5-ROW × 7-COLUMN GRID (35 POSITIONS) */}
          <div
            role="grid"
            aria-label="Character Roster Grid (5 by 7)"
            className="grid grid-cols-7 gap-1.5 sm:gap-2"
          >
            {Array.from({ length: TOTAL_GRID_SLOTS }).map((_, slotIndex) => {
              const char = CHARACTER_LIST[slotIndex];
              const isReserved = slotIndex >= MAX_PLAYABLE_CAPACITY;

              // Empty / Locked / Reserved expansion slot (NO fake characters!)
              if (!char) {
                return (
                  <div
                    key={`empty-slot-${slotIndex}`}
                    role="gridcell"
                    aria-disabled="true"
                    className={`relative aspect-[4/5] rounded-md border flex flex-col items-center justify-center select-none ${
                      isReserved
                        ? 'bg-[#090b10]/80 border-dashed border-zinc-700/60 text-zinc-700'
                        : 'bg-[#080a0f]/75 border-zinc-800/70 text-zinc-700'
                    }`}
                  >
                    {isReserved ? (
                      <>
                        <Shield className="w-3 h-3 opacity-35 mb-0.5" />
                        <span className="text-[8px] font-mono-tabular uppercase tracking-widest opacity-50">
                          RSV
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-2.5 h-2.5 opacity-25 mb-0.5" />
                        <span className="text-[8px] font-mono-tabular opacity-35">
                          {String(slotIndex + 1).padStart(2, '0')}
                        </span>
                      </>
                    )}
                  </div>
                );
              }

              // Real Playable Character Portrait Card
              const asset = SKIN_ASSETS[char.id][0];
              const p1SlotIdx = activeP1.findIndex((m) => m.characterId === char.id);
              const p2SlotIdx = activeP2.findIndex((m) => m.characterId === char.id);
              const isP1 = p1SlotIdx !== -1;
              const isP2 = p2SlotIdx !== -1;
              const isHovered = hoveredCharId === char.id;
              const isActiveCursor =
                (activeTarget.side === 1 && activeP1[activeTarget.slotIdx]?.characterId === char.id) ||
                (activeTarget.side === 2 && activeP2[activeTarget.slotIdx]?.characterId === char.id);
              const blockedByOwnTeammate = isDuplicateOnOwnTeam(
                activeTarget.side,
                activeTarget.slotIdx,
                char.id
              );

              const borderClass =
                isP1 && isP2
                  ? 'border-purple-400 ring-1 ring-white/50 shadow-[0_0_16px_rgba(168,85,247,0.45)]'
                  : isP1
                    ? 'border-blue-400 ring-1 ring-blue-300/50 shadow-[0_0_16px_rgba(59,130,246,0.4)]'
                    : isP2
                      ? 'border-red-400 ring-1 ring-red-300/50 shadow-[0_0_16px_rgba(239,68,68,0.4)]'
                      : isHovered
                        ? 'border-zinc-200/80 shadow-[0_0_14px_rgba(244,244,245,0.22)]'
                        : 'border-zinc-600/45 hover:border-zinc-300/70';

              return (
                <button
                  key={char.id}
                  type="button"
                  role="gridcell"
                  disabled={blockedByOwnTeammate}
                  onMouseEnter={() => {
                    if (!blockedByOwnTeammate) {
                      setHoveredCharId(char.id);
                      audioService.playSfx('ui_move');
                    }
                  }}
                  onMouseLeave={() => setHoveredCharId(null)}
                  onClick={() => selectCharacterForTarget(activeTarget, char.id, false)}
                  onDoubleClick={() => selectCharacterForTarget(activeTarget, char.id, true)}
                  className={`group relative aspect-[4/5] rounded-md overflow-hidden border bg-[#0e121a] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${borderClass} ${
                    blockedByOwnTeammate
                      ? 'opacity-45 cursor-not-allowed'
                      : 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.97]'
                  } ${isActiveCursor ? 'scale-[1.03] z-10' : ''}`}
                  title={`${char.name} — ${char.title}`}
                >
                  <img
                    src={asset.imagePath}
                    alt={char.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-105"
                  />
                  {/* Subtle dark bottom vignette so name is ALWAYS legible */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />

                  {/* Corner Player Selection Tags */}
                  <div className="absolute top-1 left-1 right-1 flex items-center justify-between gap-0.5 pointer-events-none">
                    {isP1 ? (
                      <span className="px-1 py-px rounded bg-blue-600 text-[8px] font-mono-tabular font-bold text-white leading-tight shadow">
                        {format === 'tag2v2' ? `P1.${p1SlotIdx + 1}` : 'P1'}
                      </span>
                    ) : <span />}
                    {isP2 ? (
                      <span className="px-1 py-px rounded bg-red-600 text-[8px] font-mono-tabular font-bold text-white leading-tight shadow">
                        {format === 'tag2v2' ? `P2.${p2SlotIdx + 1}` : 'P2'}
                      </span>
                    ) : null}
                  </div>

                  {/* Character Name Plate */}
                  <div className="absolute inset-x-0 bottom-0 px-1 py-1 text-center pointer-events-none">
                    <div className="font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-wide text-white leading-none truncate drop-shadow">
                      {char.name}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Conflict Warning / Lock-In Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-[10px] font-mono-tabular">
            <span className="text-zinc-400">
              {hasConflict ? (
                <span className="text-red-400 font-bold">
                  SKIN CONFLICT: Opposing sides cannot wear the same skin for the same character.
                </span>
              ) : (
                'Click to select · Double-click or Enter to lock in · Tab switches slot · Esc back'
              )}
            </span>
            <span className="text-zinc-500">
              {GRID_ROWS}×{GRID_COLS} Grid ({MAX_PLAYABLE_CAPACITY} Playable Slots)
            </span>
          </div>
        </section>

        {/* Right: Player 2 / CPU / Dummy OR Survival Locked Ruleset */}
        {singleSideMode ? side2CustomPanel : renderPreviewPanel(2)}
      </main>

      {/* Quiet Arcade Control Strip */}
      <footer className="relative z-10 max-w-[1460px] w-full mx-auto pt-2.5 border-t border-zinc-400/15 flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono-tabular text-zinc-500">
        <span>
          Arrows: Move Grid {isLocalMultiplayer && !singleSideMode ? '· WASD: Move P2 Independently ' : ''}
          · Enter: Confirm / Launch · Esc: Back
        </span>
        <span>Music: Character Selection.mp3</span>
      </footer>
    </div>
  );
}
