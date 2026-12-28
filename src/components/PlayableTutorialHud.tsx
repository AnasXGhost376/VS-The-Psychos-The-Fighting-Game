import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  List,
  Play,
  RotateCcw,
  SkipForward,
  Trophy,
  X,
} from 'lucide-react';
import { audioService } from '../services/audioService';
import { formatKeyCode, settingsService } from '../services/settingsService';
import {
  PlayerControlMap,
  TrainingConfig,
  TutorialActionStats,
} from '../types/game';

export interface TutorialTask {
  id: string;
  label: (k: (code: string) => string, p1: PlayerControlMap) => string;
  isDone: (stats: TutorialActionStats) => boolean;
  progressText?: (stats: TutorialActionStats) => string;
}

export interface PlayableLesson {
  id: string;
  category: string;
  title: string;
  tip: (k: (code: string) => string, p1: PlayerControlMap) => string;
  spacing: 'normal' | 'close' | 'far';
  trainingConfig: TrainingConfig;
  tasks: TutorialTask[];
}

export const PLAYABLE_LESSONS: PlayableLesson[] = [
  {
    id: 'movement',
    category: 'Basics',
    title: 'Movement & Crouch',
    tip: (k, p1) =>
      `Walk forward (${k(p1.right)}), step back (${k(p1.left)}), and crouch (${k(p1.down)}) to control spacing.`,
    spacing: 'normal',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: false,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'fwd',
        label: (k, p1) => `Walk forward (${k(p1.right)})`,
        isDone: (s) => s.walkForwardFrames >= 12,
      },
      {
        id: 'back',
        label: (k, p1) => `Walk backward (${k(p1.left)})`,
        isDone: (s) => s.walkBackFrames >= 12,
      },
      {
        id: 'crouch',
        label: (k, p1) => `Hold Crouch (${k(p1.down)})`,
        isDone: (s) => s.crouchFrames >= 12,
      },
    ],
  },
  {
    id: 'jump_air',
    category: 'Basics',
    title: 'Jumping & Air Attacks',
    tip: (k, p1) =>
      `Jump (${k(p1.up)}) toward the dummy and press Light (${k(p1.light)}) mid-air to land an Air Attack.`,
    spacing: 'close',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: false,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'jump',
        label: (k, p1) => `Jump (${k(p1.up)})`,
        isDone: (s) => s.jumpCount >= 1,
      },
      {
        id: 'air_hit',
        label: (k, p1) => `Land an Air Light hit (${k(p1.up)} + ${k(p1.light)})`,
        isDone: (s) => s.airHits >= 1,
      },
    ],
  },
  {
    id: 'strikes',
    category: 'Offense',
    title: 'Light & Heavy Combos',
    tip: (k, p1) =>
      `Tap Light (${k(p1.light)}) repeatedly for fast chains and Heavy (${k(p1.heavy)}) for stronger combo routes.`,
    spacing: 'close',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: false,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'light',
        label: (k, p1) => `Land 3 Light hits (${k(p1.light)})`,
        isDone: (s) => s.lightHits >= 3,
        progressText: (s) => `${Math.min(3, s.lightHits)}/3`,
      },
      {
        id: 'heavy',
        label: (k, p1) => `Land 2 Heavy hits (${k(p1.heavy)})`,
        isDone: (s) => s.heavyHits >= 2,
        progressText: (s) => `${Math.min(2, s.heavyHits)}/2`,
      },
    ],
  },
  {
    id: 'throw',
    category: 'Offense',
    title: 'Unblockable Throws',
    tip: (k, p1) =>
      `The dummy is blocking all strikes! Walk right up and press ${k(p1.light)} + ${k(p1.heavy)} together to break their guard.`,
    spacing: 'close',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: false,
      autoRefillTransform: false,
      dummyBehavior: 'block_all',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'throw',
        label: (k, p1) => `Land a Throw (${k(p1.light)} + ${k(p1.heavy)})`,
        isDone: (s) => s.throwsLanded >= 1,
      },
    ],
  },
  {
    id: 'projectile',
    category: 'Offense',
    title: 'Signature Projectile',
    tip: (k, p1) =>
      `Every fighter has a 0-Energy ranged Projectile (${k(p1.projectile)}). Opposing projectiles clash on contact.`,
    spacing: 'far',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: false,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'proj',
        label: (k, p1) => `Fire 2 Projectiles (${k(p1.projectile)})`,
        isDone: (s) => s.projectilesFired >= 2,
        progressText: (s) => `${Math.min(2, s.projectilesFired)}/2`,
      },
    ],
  },
  {
    id: 'charge',
    category: 'Energy',
    title: 'Charging Energy',
    tip: (k, p1) =>
      `Hold Charge (${k(p1.charge)}) on the ground to fill your Energy Meter up to Level 3 (300) and trickle Transform Gauge.`,
    spacing: 'far',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: false,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'energy100',
        label: (k, p1) => `Hold ${k(p1.charge)} to reach Energy LV 1 (100)`,
        isDone: (s) => s.reachedEnergy100,
      },
    ],
  },
  {
    id: 'specials',
    category: 'Energy',
    title: 'Directional Specials',
    tip: (k, p1) =>
      `Specials cost 1 Energy Level (100). Combine ${k(p1.special)} with Neutral, Forward, Back, Down, or Up! (Energy auto-refills here.)`,
    spacing: 'normal',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: true,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'specials',
        label: (k, p1) => `Perform 2 Specials (Dir + ${k(p1.special)})`,
        isDone: (s) => s.specialsUsed >= 2,
        progressText: (s) => `${Math.min(2, s.specialsUsed)}/2`,
      },
    ],
  },
  {
    id: 'block',
    category: 'Defense',
    title: 'Blocking Attacks',
    tip: (k, p1) =>
      `The dummy is attacking! Hold Block (${k(p1.block)}) to turn hits into tiny chip damage while watching your Guard Gauge.`,
    spacing: 'normal',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: false,
      autoRefillTransform: false,
      dummyBehavior: 'tutorial_attack',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'block',
        label: (k, p1) => `Block 2 incoming hits (${k(p1.block)})`,
        isDone: (s) => s.blocksLanded >= 2,
        progressText: (s) => `${Math.min(2, s.blocksLanded)}/2`,
      },
    ],
  },
  {
    id: 'shield',
    category: 'Defense',
    title: 'Character Shield (5s)',
    tip: (k, p1) =>
      `At 100% Guard Gauge, hold ${k(p1.down)} + ${k(p1.block)} to activate your 5-second Shield for full attack immunity!`,
    spacing: 'normal',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: false,
      autoRefillTransform: false,
      dummyBehavior: 'tutorial_attack',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'shield',
        label: (k, p1) => `Activate Shield (${k(p1.down)} + ${k(p1.block)})`,
        isDone: (s) => s.shieldsActivated >= 1,
      },
    ],
  },
  {
    id: 'supers',
    category: 'Power',
    title: 'Supers & Ultimate',
    tip: (k, p1) =>
      `Use Super 1/2 (Neutral or Fwd + ${k(p1.super)}, 2 Energy) and your Ultimate (Back + ${k(p1.super)}, 3 Energy).`,
    spacing: 'normal',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: true,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'super',
        label: (k, p1) => `Trigger a Super (${k(p1.super)} or Fwd+${k(p1.super)})`,
        isDone: (s) => s.supersUsed >= 1,
      },
      {
        id: 'ult',
        label: (k, p1) => `Trigger Ultimate (Back + ${k(p1.super)})`,
        isDone: (s) => s.ultimatesUsed >= 1,
      },
    ],
  },
  {
    id: 'awakening',
    category: 'Power',
    title: 'EXE Awakening & EXE Ultimate',
    tip: (k, p1) =>
      `At 100% Transform Gauge, press ${k(p1.transform)} for 10s Awakening (upgrades Specials to EXE). Press ${k(p1.transform)} AGAIN for your 0-Energy EXE Ultimate!`,
    spacing: 'normal',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: true,
      autoRefillTransform: true,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'transform',
        label: (k, p1) => `Activate Awakening (${k(p1.transform)})`,
        isDone: (s) => s.transformsUsed >= 1,
      },
      {
        id: 'exe_ult',
        label: (k, p1) => `Unleash EXE Ultimate (${k(p1.transform)} while Awakened)`,
        isDone: (s) => s.exeUltimatesUsed >= 1,
      },
    ],
  },
  {
    id: 'knockdown',
    category: 'Combat',
    title: 'Knockdown Protection',
    tip: (k, p1) =>
      `Knock the dummy down with a Throw (${k(p1.light)}+${k(p1.heavy)}), Super, or Heavy Finisher. Downed fighters cannot be hit until they stand back up!`,
    spacing: 'close',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: true,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'kd',
        label: () => 'Inflict a Knockdown on the dummy',
        isDone: (s) => s.knockdownsInflicted >= 1,
      },
    ],
  },
  {
    id: 'tag_basics',
    category: 'Tag 2v2',
    title: 'Tag Switch & Assist',
    tip: (k, p1) =>
      `In Tag 2v2, press ${k(p1.tag)} to Switch (0E) or hold Forward + ${k(p1.tag)} to call an Assist attack (1E).`,
    spacing: 'normal',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: true,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'switch',
        label: (k, p1) => `Tag Switch (Neutral + ${k(p1.tag)})`,
        isDone: (s) => s.tagSwitchesUsed >= 1,
      },
      {
        id: 'assist',
        label: (k, p1) => `Call Assist (Forward + ${k(p1.tag)})`,
        isDone: (s) => s.assistsUsed >= 1,
      },
    ],
  },
  {
    id: 'tag_advanced',
    category: 'Tag 2v2',
    title: 'Tag Guard & Tag Combo',
    tip: (k, p1) =>
      `Finish your mastery! Use Tag Guard (Back + ${k(p1.tag)}, 2E) to shield your fighter and Tag Combo (Down + ${k(p1.tag)}, 3E) for a team finisher.`,
    spacing: 'normal',
    trainingConfig: {
      autoRefillHp: true,
      autoRefillEnergy: true,
      autoRefillTransform: false,
      dummyBehavior: 'stand',
      showHitboxes: false,
    },
    tasks: [
      {
        id: 'tag_guard',
        label: (k, p1) => `Use Tag Guard (Back + ${k(p1.tag)})`,
        isDone: (s) => s.tagGuardsUsed >= 1,
      },
      {
        id: 'tag_combo',
        label: (k, p1) => `Use Tag Combo (Down + ${k(p1.tag)})`,
        isDone: (s) => s.tagCombosUsed >= 1,
      },
    ],
  },
];

interface PlayableTutorialHudProps {
  lessonIdx: number;
  completedIds: Set<string>;
  allDone: boolean;
  stats: TutorialActionStats | undefined;
  showHitboxes: boolean;
  onToggleHitboxes: () => void;
  onSelectLesson: (idx: number) => void;
  onRetryLesson: () => void;
  onRestartAll: () => void;
  onOpenReferenceGuide: () => void;
  onExitToCharSelect: () => void;
  onExitToMainMenu: () => void;
  onLessonCompleted: (lessonId: string) => void;
}

export function PlayableTutorialHud({
  lessonIdx,
  completedIds,
  allDone,
  stats,
  showHitboxes,
  onToggleHitboxes,
  onSelectLesson,
  onRetryLesson,
  onRestartAll,
  onOpenReferenceGuide,
  onExitToCharSelect,
  onExitToMainMenu,
  onLessonCompleted,
}: PlayableTutorialHudProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);
  const reportedIdRef = useRef<string | null>(null);

  const settings = settingsService.getSettings();
  const p1 = settings.p1Controls;
  const k = (code: string) => formatKeyCode(code);

  const lesson = PLAYABLE_LESSONS[lessonIdx] ?? PLAYABLE_LESSONS[0];
  const safeStats: TutorialActionStats = stats ?? {
    walkForwardFrames: 0,
    walkBackFrames: 0,
    crouchFrames: 0,
    jumpCount: 0,
    lightHits: 0,
    heavyHits: 0,
    airHits: 0,
    throwsLanded: 0,
    projectilesFired: 0,
    chargeFrames: 0,
    reachedEnergy100: false,
    specialsUsed: 0,
    blocksLanded: 0,
    shieldsActivated: 0,
    supersUsed: 0,
    ultimatesUsed: 0,
    transformsUsed: 0,
    exeUltimatesUsed: 0,
    knockdownsInflicted: 0,
    tagSwitchesUsed: 0,
    assistsUsed: 0,
    tagGuardsUsed: 0,
    tagCombosUsed: 0,
  };

  const lessonJustCompleted = useMemo(
    () => !allDone && lesson.tasks.every((t) => t.isDone(safeStats)),
    [allDone, lesson.tasks, safeStats]
  );

  // Reset per-lesson reporting lock when switching lessons
  useEffect(() => {
    reportedIdRef.current = null;
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, [lessonIdx]);

  // Trigger success sound + smooth auto-advance when all tasks in current lesson are done
  useEffect(() => {
    if (!lessonJustCompleted) return;
    if (reportedIdRef.current === lesson.id) return;
    reportedIdRef.current = lesson.id;
    audioService.playSfx('ui_confirm');
    onLessonCompleted(lesson.id);

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      if (lessonIdx < PLAYABLE_LESSONS.length - 1) {
        onSelectLesson(lessonIdx + 1);
      }
    }, 850);

    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
    };
  }, [lessonJustCompleted, lesson.id, lessonIdx, onLessonCompleted, onSelectLesson]);

  if (allDone) {
    return (
      <div className="pointer-events-auto absolute inset-0 bg-black/70 backdrop-blur-[2px] flex items-center justify-center z-30 px-6">
        <div className="max-w-lg w-full bg-[#0d111a]/95 border border-emerald-400/40 rounded-2xl p-7 text-center space-y-5 shadow-2xl">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/40 mx-auto">
            <Trophy className="w-7 h-7 text-emerald-300" />
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-mono-tabular uppercase tracking-widest text-emerald-300">
              All {PLAYABLE_LESSONS.length} Playable Lessons Complete
            </div>
            <h2 className="font-display text-4xl font-extrabold text-white">
              TUTORIAL CLEARED!
            </h2>
            <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
              You have practiced movement, combos, throws, projectiles, Energy, Specials, blocking, Shields, Supers, EXE Awakening, knockdowns, and Tag 2v2!
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                audioService.playSfx('ui_confirm');
                onExitToCharSelect();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-lg font-bold cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Play Training
            </button>
            <button
              type="button"
              onClick={() => {
                audioService.playSfx('ui_confirm');
                onOpenReferenceGuide();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#161c2b] hover:bg-[#1f283d] border border-blue-400/40 text-blue-200 font-display text-lg font-bold cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              All 21 Fighters Guide
            </button>
            <button
              type="button"
              onClick={() => {
                audioService.playSfx('ui_confirm');
                onRestartAll();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#161c2b] hover:bg-[#1f283d] border border-white/15 text-zinc-200 font-display text-lg font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Replay
            </button>
            <button
              type="button"
              onClick={onExitToMainMenu}
              className="px-4 py-2.5 rounded-lg bg-[#121620] hover:bg-[#1d2433] border border-white/15 text-zinc-300 font-display text-lg font-bold cursor-pointer"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Sleek Non-Obstructing Lesson Banner (Top Center below Timer/HP) */}
      <div className="pointer-events-none absolute inset-x-0 top-[118px] md:top-[122px] flex justify-center px-3 z-20">
        <div
          className={`pointer-events-auto max-w-2xl w-full rounded-xl border px-4 py-2.5 shadow-xl backdrop-blur-xs transition-colors ${
            lessonJustCompleted
              ? 'bg-emerald-950/90 border-emerald-400/70'
              : 'bg-[#0b0f18]/88 border-blue-400/35'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[10px] font-mono-tabular font-bold uppercase tracking-widest text-blue-300 whitespace-nowrap">
                Lesson {lessonIdx + 1}/{PLAYABLE_LESSONS.length} · {lesson.category}
              </span>
              <span className="font-display text-lg font-extrabold text-white truncate">
                {lesson.title}
              </span>
              {lessonJustCompleted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular font-bold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  CLEAR!
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                title="Previous Lesson"
                disabled={lessonIdx === 0}
                onClick={() => onSelectLesson(Math.max(0, lessonIdx - 1))}
                className="p-1 rounded bg-[#141a29] hover:bg-[#1e273c] border border-white/10 text-zinc-200 disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Reset Lesson"
                onClick={onRetryLesson}
                className="p-1 rounded bg-[#141a29] hover:bg-[#1e273c] border border-white/10 text-zinc-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Skip / Next Lesson"
                onClick={() => {
                  if (lessonIdx < PLAYABLE_LESSONS.length - 1) {
                    onSelectLesson(lessonIdx + 1);
                  } else {
                    onLessonCompleted(lesson.id);
                  }
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#141a29] hover:bg-[#1e273c] border border-white/10 text-[10px] font-mono-tabular text-zinc-200 cursor-pointer"
              >
                {lessonIdx < PLAYABLE_LESSONS.length - 1 ? (
                  <>
                    Skip <SkipForward className="w-3 h-3" />
                  </>
                ) : (
                  <>
                    Finish <ChevronRight className="w-3 h-3" />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#141a29] hover:bg-[#1e273c] border border-blue-400/35 text-[10px] font-mono-tabular text-blue-200 cursor-pointer"
              >
                <List className="w-3 h-3" />
                Lessons
              </button>
              <button
                type="button"
                title="All 21 Fighters Move List & Guide"
                onClick={onOpenReferenceGuide}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#141a29] hover:bg-[#1e273c] border border-amber-400/35 text-[10px] font-mono-tabular text-amber-200 cursor-pointer"
              >
                <BookOpen className="w-3 h-3" />
                Guide
              </button>
            </div>
          </div>

          <p className="text-xs text-zinc-300 mt-1.5 leading-snug">
            {lesson.tip(k, p1)}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
            {lesson.tasks.map((task) => {
              const done = task.isDone(safeStats);
              return (
                <div
                  key={task.id}
                  className={`inline-flex items-center gap-1.5 text-xs font-mono-tabular ${
                    done ? 'text-emerald-300 font-bold' : 'text-zinc-200'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  )}
                  <span>{task.label(k, p1)}</span>
                  {task.progressText && !done && (
                    <span className="text-amber-300">({task.progressText(safeStats)})</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Center Mini Progress Bar + Hitbox Toggle */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center z-20 px-4">
        <div className="pointer-events-auto flex items-center gap-3 bg-[#0b0f18]/85 border border-white/10 rounded-lg px-3 py-1.5 text-[10px] font-mono-tabular text-zinc-300">
          <span>
            {completedIds.size}/{PLAYABLE_LESSONS.length} CLEARED
          </span>
          <div className="w-28 h-1.5 bg-zinc-900 rounded overflow-hidden border border-white/10">
            <div
              className="h-full bg-emerald-400 transition-all duration-200"
              style={{ width: `${(completedIds.size / PLAYABLE_LESSONS.length) * 100}%` }}
            />
          </div>
          <label className="inline-flex items-center gap-1 cursor-pointer text-zinc-400 hover:text-zinc-200">
            <input
              type="checkbox"
              checked={showHitboxes}
              onChange={onToggleHitboxes}
              className="accent-blue-400"
            />
            Hitboxes
          </label>
        </div>
      </div>

      {/* Slide-out Lesson Selector Drawer */}
      {drawerOpen && (
        <div className="pointer-events-auto absolute right-3 top-36 bottom-16 w-72 bg-[#0d111a]/95 border border-white/15 rounded-xl p-3 flex flex-col z-30 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
            <span className="font-display text-lg font-bold text-white">
              Tutorial Lessons
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="p-1 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {PLAYABLE_LESSONS.map((l, idx) => {
              const isCurrent = idx === lessonIdx;
              const isCleared = completedIds.has(l.id);
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    onSelectLesson(idx);
                    setDrawerOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-blue-500/20 border-blue-400/60 text-white font-semibold'
                      : 'bg-[#141926] hover:bg-[#1c2438] border-white/5 text-zinc-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono-tabular text-zinc-400">
                      {idx + 1}. {l.category}
                    </div>
                    <div className="truncate">{l.title}</div>
                  </div>
                  {isCleared && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
