import { useCallback, useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { FastForward, Pause, Play, RotateCcw, SlidersHorizontal, Trophy } from 'lucide-react';
import { getSkinAsset } from '../data/assets';
import { getStageDefinition } from '../data/stages';
import { calculateSurvivalNextHp } from '../engine/CombatEngine';
import { FightScene } from '../engine/FightScene';
import { audioService } from '../services/audioService';
import { formatKeyCode, settingsService } from '../services/settingsService';
import {
  advanceSurvivalMatchConfig,
  createSurvivalMatchConfig,
  getSurvivalRecords,
  updateSurvivalRecord,
} from '../services/survivalService';
import {
  FighterHudState,
  MatchConfig,
  MatchHudSnapshot,
  TrainingConfig,
} from '../types/game';
import { PLAYABLE_LESSONS, PlayableTutorialHud } from './PlayableTutorialHud';
import { TrainingTutorial } from './TrainingTutorial';

interface FightViewProps {
  matchConfig: MatchConfig;
  onUpdateMatchConfig?: (nextConfig: MatchConfig) => void;
  onExitToCharSelect: () => void;
  onExitToMainMenu: () => void;
}

export function FightView({
  matchConfig,
  onUpdateMatchConfig,
  onExitToCharSelect,
  onExitToMainMenu,
}: FightViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<FightScene | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const [hud, setHud] = useState<MatchHudSnapshot | null>(null);
  const isTutorial = Boolean(matchConfig.isTutorial);
  const [trainingPanelOpen, setTrainingPanelOpen] = useState(
    matchConfig.mode === 'training' && !isTutorial
  );
  const [trainingCfg, setTrainingCfg] = useState<TrainingConfig>({
    autoRefillHp: true,
    autoRefillEnergy: false,
    autoRefillTransform: false,
    dummyBehavior: 'stand',
    showHitboxes: false,
  });
  const [tutorialLessonIdx, setTutorialLessonIdx] = useState(0);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(() => new Set());
  const [tutorialAllDone, setTutorialAllDone] = useState(false);
  const [showReferenceGuide, setShowReferenceGuide] = useState(false);
  const showHitboxesRef = useRef(false);
  showHitboxesRef.current = trainingCfg.showHitboxes;
  const showReferenceGuideRef = useRef(false);
  showReferenceGuideRef.current = showReferenceGuide;

  const [survivalSummary, setSurvivalSummary] = useState<{
    best: number;
    isNewRecord: boolean;
  } | null>(null);
  const [survivalCountdown, setSurvivalCountdown] = useState<number>(3);
  const survivalProcessedRef = useRef(false);
  const hudRef = useRef<MatchHudSnapshot | null>(null);

  const settings = settingsService.getSettings();

  const activeStage = getStageDefinition(
    matchConfig.mode === 'survival' ? 'training' : matchConfig.stageId
  );

  useEffect(() => {
    audioService.playMusic(activeStage.musicTrackId);
  }, [activeStage.musicTrackId]);

  useEffect(() => {
    survivalProcessedRef.current = false;
    setSurvivalSummary(null);
    setSurvivalCountdown(3);
  }, [matchConfig]);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new FightScene(matchConfig, (snap) => {
      hudRef.current = snap;
      setHud(snap);
    });
    sceneRef.current = scene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 1280,
      height: 720,
      backgroundColor: '#090b10',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });
    gameRef.current = game;

    const onEsc = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && sceneRef.current && !showReferenceGuideRef.current) {
        sceneRef.current.togglePaused();
      }
    };
    window.addEventListener('keydown', onEsc);

    return () => {
      window.removeEventListener('keydown', onEsc);
      game.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
    // Re-create engine only when matchConfig changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchConfig]);

  const updateTraining = (patch: Partial<TrainingConfig>) => {
    setTrainingCfg((prev) => {
      const next = { ...prev, ...patch };
      sceneRef.current?.updateTrainingConfig(next);
      return next;
    });
  };

  const applyTutorialLesson = useCallback((idx: number) => {
    const lesson = PLAYABLE_LESSONS[idx] ?? PLAYABLE_LESSONS[0];
    const nextCfg: TrainingConfig = {
      ...lesson.trainingConfig,
      showHitboxes: showHitboxesRef.current,
    };
    setTutorialLessonIdx(idx);
    setTrainingCfg(nextCfg);
    sceneRef.current?.loadTutorialLesson(nextCfg, lesson.spacing);
  }, []);

  useEffect(() => {
    if (!isTutorial) return;
    setCompletedLessonIds(new Set());
    setTutorialAllDone(false);
    setShowReferenceGuide(false);
    // Wait one tick so Phaser scene.create() has built this.engine
    const timer = window.setTimeout(() => {
      applyTutorialLesson(0);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isTutorial, matchConfig, applyTutorialLesson]);

  const handleLessonCompleted = useCallback((lessonId: string) => {
    setCompletedLessonIds((prev) => {
      const next = new Set(prev);
      next.add(lessonId);
      if (next.size >= PLAYABLE_LESSONS.length) {
        setTutorialAllDone(true);
      }
      return next;
    });
  }, []);

  const handleRestartAllTutorial = useCallback(() => {
    setCompletedLessonIds(new Set());
    setTutorialAllDone(false);
    applyTutorialLesson(0);
  }, [applyTutorialLesson]);

  const handleNextSurvivalBattle = useCallback(() => {
    const snap = hudRef.current;
    if (!snap || !onUpdateMatchConfig) return;
    audioService.playSfx('ui_confirm');
    onUpdateMatchConfig(
      advanceSurvivalMatchConfig(matchConfig, snap.p1TeamHp, snap.p1TeamMaxHp)
    );
  }, [matchConfig, onUpdateMatchConfig]);

  const handleRetrySurvival = useCallback(() => {
    audioService.playSfx('ui_confirm');
    if (onUpdateMatchConfig) {
      onUpdateMatchConfig(
        createSurvivalMatchConfig(matchConfig.format, matchConfig.p1Team, 1)
      );
    } else {
      sceneRef.current?.restartMatch();
    }
  }, [matchConfig.format, matchConfig.p1Team, onUpdateMatchConfig]);

  // Survival Mode post-match record tracking & automatic next-battle countdown
  useEffect(() => {
    if (matchConfig.mode !== 'survival' || !hud || hud.phase !== 'match_over') {
      return;
    }

    if (!survivalProcessedRef.current) {
      survivalProcessedRef.current = true;
      const battleNum = matchConfig.survivalBattleNumber ?? 1;
      const victories = hud.winnerSide === 1 ? battleNum : Math.max(0, battleNum - 1);
      const res = updateSurvivalRecord(matchConfig.format, victories);
      setSurvivalSummary(res);
    }

    if (hud.winnerSide === 1 && !hud.isPaused) {
      setSurvivalCountdown(3);
      const interval = window.setInterval(() => {
        setSurvivalCountdown((prev) => {
          if (prev <= 1) {
            window.clearInterval(interval);
            handleNextSurvivalBattle();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(interval);
    }
  }, [
    hud?.phase,
    hud?.winnerSide,
    hud?.isPaused,
    matchConfig,
    handleNextSurvivalBattle,
  ]);

  const togglePause = () => {
    if (!sceneRef.current || !hud) return;
    sceneRef.current.setPaused(!hud.isPaused);
  };

  const renderFighterPanel = (
    fighter: FighterHudState,
    reserve: FighterHudState | null,
    side: 1 | 2,
    roundsWon: number,
    roundsToWin: number
  ) => {
    const asset = getSkinAsset(fighter.characterId, fighter.skinId);
    const hpPct = Math.max(0, Math.min(100, (fighter.hp / fighter.maxHp) * 100));
    const guardPct = Math.max(
      0,
      Math.min(100, (fighter.guard / fighter.maxGuard) * 100)
    );
    const isRight = side === 2;

    return (
      <div className={`flex-1 flex flex-col gap-1.5 ${isRight ? 'items-end' : 'items-start'}`}>
        {/* Top Row: Portrait + Name + HP Bar */}
        <div
          className={`w-full flex items-center gap-2.5 ${
            isRight ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          <div className="w-12 h-12 rounded-lg overflow-hidden border border-white/20 bg-[#0d111a] shrink-0">
            <img
              src={asset.imagePath}
              alt={fighter.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div
              className={`flex items-center justify-between gap-2 ${
                isRight ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display text-lg font-extrabold text-white truncate">
                    {fighter.name}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-zinc-400 whitespace-nowrap">
                    {asset.label}
                  </span>
                </div>
                {fighter.characterId === 'coverdp' && fighter.mimickedCharacterName && (
                  <span
                    className={`text-[10px] font-mono-tabular font-bold leading-none text-emerald-400 tracking-wide whitespace-nowrap ${
                      isRight ? 'text-right' : 'text-left'
                    }`}
                  >
                    Mimicking: {fighter.mimickedCharacterName}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {(matchConfig.mode === 'versus' || matchConfig.mode === 'watch') &&
                  Array.from({ length: roundsToWin }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-3 h-3 rounded-full border ${
                        idx < roundsWon
                          ? 'bg-amber-400 border-amber-200'
                          : 'bg-zinc-900 border-zinc-600'
                      }`}
                    />
                  ))}
                <span className="font-mono-tabular text-xs text-zinc-200 ml-1">
                  {fighter.hp}/{fighter.maxHp}
                </span>
              </div>
            </div>

            {/* Health Bar */}
            <div className="w-full h-4 bg-zinc-950/90 border border-white/15 rounded overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${
                  isRight ? 'ml-auto' : ''
                } ${
                  hpPct > 35
                    ? side === 1
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-400'
                      : 'bg-gradient-to-l from-red-600 to-orange-400'
                    : 'bg-red-500'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>

            {/* Guard Gauge & Transformation Gauge */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="flex justify-between text-[10px] font-mono-tabular text-zinc-300">
                  <span>
                    {fighter.exeShieldActive
                      ? `${fighter.characterId === 'pikaloli' ? 'CRIMSON PIXEL SHIELD' : 'EXE SHIELD'} ${fighter.exeShieldRemainingSec}s`
                      : fighter.lightningShieldActive
                        ? `LIGHTNING SHIELD ${fighter.lightningShieldRemainingSec}s`
                        : fighter.nightmareShieldActive
                          ? `NIGHTMARE SHIELD ${fighter.nightmareShieldRemainingSec}s`
                          : fighter.genocideShieldActive
                            ? `GENOCIDE SHIELD ${fighter.genocideShieldRemainingSec}s`
                            : fighter.greatShieldActive
                              ? `GREAT SHIELD ${fighter.greatShieldRemainingSec}s`
                              : fighter.chaosShieldActive
                                ? `CHAOS SHIELD ${fighter.chaosShieldRemainingSec}s`
                                : fighter.guardBroken
                                  ? 'GUARD BREAK!'
                                  : 'GUARD'}
                  </span>
                  <span>{fighter.guard}%</span>
                </div>
                <div className="h-1.5 bg-zinc-950 rounded overflow-hidden border border-white/10">
                  <div
                    className={`h-full ${
                      fighter.exeShieldActive
                        ? fighter.characterId === 'edd'
                          ? fighter.skinId === 'exe'
                            ? 'bg-red-500'
                            : 'bg-emerald-500'
                          : fighter.characterId === 'pikaloli'
                            ? 'bg-rose-500'
                            : fighter.characterId === 'girlfriend'
                              ? 'bg-red-600'
                              : fighter.characterId === 'boyfriend'
                                ? fighter.isTransformed
                                  ? fighter.skinId === 'timeskip'
                                    ? 'bg-red-500'
                                    : fighter.skinId === 'ydc'
                                      ? 'bg-red-600'
                                      : fighter.skinId === 'pokeboy' || fighter.skinId === 'neojayden'
                                        ? 'bg-cyan-400'
                                        : 'bg-amber-400'
                                  : 'bg-sky-400'
                                : fighter.characterId === 'robert'
                                  ? 'bg-red-600'
                                  : fighter.characterId === 'mitori'
                                    ? 'bg-emerald-500'
                                    : fighter.characterId === 'dillaw'
                                      ? 'bg-amber-400'
                                      : fighter.characterId === 'pinku'
                                        ? fighter.isTransformed
                                          ? 'bg-rose-600'
                                          : 'bg-pink-500'
                                        : fighter.characterId === 'tabi'
                                          ? fighter.isTransformed
                                            ? 'bg-zinc-900'
                                            : 'bg-slate-600'
                                          : fighter.characterId === 'agoti'
                                            ? fighter.skinId === 'anasxagoti'
                                              ? 'bg-emerald-500'
                                              : 'bg-red-600'
                                            : 'bg-red-500'
                        : fighter.lightningShieldActive
                          ? 'bg-cyan-300'
                          : fighter.nightmareShieldActive
                            ? 'bg-pink-500'
                            : fighter.genocideShieldActive
                              ? 'bg-red-600'
                              : fighter.greatShieldActive
                                ? 'bg-sky-300'
                                : fighter.chaosShieldActive
                                  ? 'bg-red-500'
                                  : fighter.guardBroken
                                    ? 'bg-zinc-600'
                                    : 'bg-sky-400'
                    }`}
                    style={{ width: `${guardPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="flex justify-between text-[10px] font-mono-tabular text-zinc-300">
                  <span>
                    {fighter.isTransformed
                      ? `EXE ${fighter.transformRemainingSec}s`
                      : fighter.transformGauge >= 100
                        ? 'EXE READY'
                        : 'TRANSFORM'}
                  </span>
                  <span>{fighter.transformGauge}%</span>
                </div>
                <div className="h-1.5 bg-zinc-950 rounded overflow-hidden border border-white/10">
                  <div
                    className={`h-full ${
                      fighter.isTransformed
                        ? 'bg-amber-400'
                        : fighter.transformGauge >= 100
                          ? 'bg-yellow-300'
                          : 'bg-purple-400'
                    }`}
                    style={{ width: `${fighter.transformGauge}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Callouts (EXE Ultimate / Divine Zero / Akumu's Final Nightmare, Rhabdophobia, Light Counter) */}
        <div className="flex flex-wrap gap-2 text-[11px] font-mono-tabular">
          {fighter.isTransformed && !fighter.divineZeroUsedThisTransform && (
              <span className="font-semibold text-amber-300">
                {fighter.characterId === 'sotaku'
                  ? 'DIVINE ZERO READY'
                  : fighter.characterId === 'betty'
                    ? "AKUMU'S FINAL NIGHTMARE READY"
                    : fighter.characterId === 'chara'
                      ? 'ERASE EVERYTHING READY'
                      : fighter.characterId === 'papyrus'
                        ? 'THE UNSTOPPABLE PAPYRUS READY'
                        : fighter.characterId === 'shadow'
                          ? 'CHAOS COMET BREAKER READY'
                          : fighter.characterId === 'exetior'
                            ? 'THE HIGHEST ANNIHILATION READY'
                            : fighter.characterId === 'edd'
                              ? 'COLA DRAGON BREAKER READY'
                              : fighter.characterId === 'tom'
                                ? 'DEMON APOCALYPSE READY'
                                : fighter.characterId === 'matt'
                                  ? 'MIRROR APOCALYPSE READY'
                                  : fighter.characterId === 'tord'
                                    ? 'TOTAL ANNIHILATION READY'
                                    : fighter.characterId === 'pikaloli'
                                      ? 'LOVE ME FOREVER READY'
                                      : fighter.characterId === 'girlfriend'
                                        ? "HELL'S FINAL ENCORE READY"
                                        : fighter.characterId === 'boyfriend'
                                          ? fighter.skinId === 'timeskip'
                                            ? 'PSYCHO BREAK FINALE READY'
                                            : fighter.skinId === 'ydc'
                                              ? 'INFERNAL FINAL BEAT READY'
                                              : fighter.skinId === 'pokeboy' || fighter.skinId === 'neojayden'
                                                ? 'ELECTRIC NEO OVERDRIVE READY'
                                                : 'GOLDEN FINAL BEAT READY'
                                          : fighter.characterId === 'robert' || fighter.characterId === 'mitori'
                                            ? 'TRUE FORM ANNIHILATION READY'
                                            : fighter.characterId === 'dillaw'
                                              ? 'GOLDEN FINAL JUDGMENT READY'
                                              : fighter.characterId === 'pinku'
                                                ? "YANGIRE'S FINAL SMILE READY"
                                                : fighter.characterId === 'tabi'
                                                  ? 'NO MERCY READY'
                                                  : fighter.characterId === 'agoti'
                                                    ? 'TOTAL VOID READY'
                                                    : 'EXE ULTIMATE READY'}{' '}
                ({formatKeyCode(side === 1 ? settings.p1Controls.transform : settings.p2Controls.transform)})
              </span>
            )}
          {fighter.superFollowUpAvailable && (
            <span className="text-yellow-300 font-bold">
              SPECIAL FOLLOW-UP READY!
            </span>
          )}
          {fighter.rhabdophobiaActive && (
            <span className="text-pink-400 font-bold">RHABDOPHOBIA COUNTER</span>
          )}
          {fighter.crimsonCounterActive && (
            <span className="text-red-400 font-bold">CRIMSON COUNTER STANCE</span>
          )}
          {fighter.chaosCounterActive && (
            <span className="text-amber-300 font-bold">CHAOS COUNTER STANCE</span>
          )}
          {fighter.eddCounterActive && (
            <span className="text-emerald-400 font-bold">COUNTER IMPACT STANCE</span>
          )}
          {fighter.tomCounterActive && (
            <span className={fighter.isTransformed ? 'text-purple-400 font-bold' : 'text-blue-400 font-bold'}>
              {fighter.isTransformed ? 'DEMON REVERSAL STANCE' : 'IRON GUARD COUNTER'}
            </span>
          )}
          {fighter.mattCounterActive && (
            <span className={fighter.isTransformed ? 'text-fuchsia-300 font-bold' : 'text-emerald-300 font-bold'}>
              {fighter.isTransformed ? 'DEMON REVERSAL STANCE' : 'RAPID COUNTER STANCE'}
            </span>
          )}
          {fighter.tordCounterActive && (
            <span className="text-red-400 font-bold">
              {fighter.isTransformed ? 'ARSENAL COUNTER STANCE' : 'COMBAT REVERSAL STANCE'}
            </span>
          )}
          {fighter.pikaloliCounterActive && (
            <span className={fighter.isTransformed ? 'text-rose-400 font-bold' : 'text-pink-400 font-bold'}>
              {fighter.isTransformed ? 'CRIMSON COUNTER STANCE' : 'TWINKLE COUNTER STANCE'}
            </span>
          )}
          {fighter.girlfriendCounterActive && (
            <span className={fighter.isTransformed ? 'text-red-500 font-bold' : 'text-rose-400 font-bold'}>
              {fighter.isTransformed ? 'HELL REVERSAL STANCE' : 'HELL COUNTER STANCE'}
            </span>
          )}
          {fighter.boyfriendCounterActive && (
            <span className={fighter.isTransformed ? 'text-amber-300 font-bold' : 'text-sky-400 font-bold'}>
              {fighter.isTransformed ? 'EXE COUNTER STANCE' : 'RHYTHM COUNTER STANCE'}
            </span>
          )}
          {fighter.robertCounterActive && (
            <span className={fighter.isTransformed ? 'text-red-500 font-bold' : 'text-red-400 font-bold'}>
              {fighter.isTransformed ? 'TRUE FORM COUNTER STANCE' : 'TACTICAL COUNTER STANCE'}
            </span>
          )}
          {fighter.mitoriCounterActive && (
            <span className={fighter.isTransformed ? 'text-emerald-400 font-bold' : 'text-green-400 font-bold'}>
              {fighter.isTransformed ? 'TRUE FORM COUNTER STANCE' : 'PSYCHO COUNTER STANCE'}
            </span>
          )}
          {fighter.dillawCounterActive && (
            <span className={fighter.isTransformed ? 'text-yellow-300 font-bold' : 'text-amber-400 font-bold'}>
              {fighter.isTransformed ? 'GOLDEN TACTICAL COUNTER STANCE' : 'TACTICAL COUNTER STANCE'}
            </span>
          )}
          {fighter.pinkuCounterActive && (
            <span className={fighter.isTransformed ? 'text-rose-400 font-bold' : 'text-pink-400 font-bold'}>
              {fighter.isTransformed ? 'YANGIRE COUNTER STANCE' : 'PLAYFUL COUNTER STANCE'}
            </span>
          )}
          {fighter.tabiCounterActive && (
            <span className={fighter.isTransformed ? 'text-zinc-300 font-bold' : 'text-slate-300 font-bold'}>
              {fighter.isTransformed ? 'GENOCIDE COUNTER STANCE' : 'BITTER COUNTER STANCE'}
            </span>
          )}
          {fighter.agotiCounterActive && (
            <span
              className={
                fighter.skinId === 'anasxagoti'
                  ? 'text-emerald-400 font-bold'
                  : 'text-red-500 font-bold'
              }
            >
              {fighter.isTransformed ? 'DEMON COUNTER STANCE' : 'FRAME SKIP STANCE'}
            </span>
          )}
          {fighter.lightCounterActive && (
            <span className="text-cyan-300 font-bold">LIGHT COUNTER STANCE</span>
          )}
          {fighter.frozenStatus === 'temporal' && (
            <span className="text-purple-300 font-bold">TEMPORAL LOCKED</span>
          )}
          {fighter.frozenStatus === 'frost' && (
            <span className="text-sky-300 font-bold">FROST FROZEN</span>
          )}
          {fighter.frozenStatus === 'chaos' && (
            <span className="text-zinc-100 font-bold">CHAOS CONTROL FROZEN</span>
          )}
          {fighter.comboCount >= 2 && (
            <span className="font-display text-lg font-extrabold text-amber-300">
              {fighter.comboCount} HITS
            </span>
          )}
        </div>

        {/* Tag 2v2 Reserve Partner Strip */}
        {reserve && (
          <div className="flex items-center gap-2 bg-[#0d111a]/85 border border-white/10 rounded px-2.5 py-1 text-[11px]">
            <span className="text-zinc-400 font-semibold">PARTNER</span>
            <span className="font-display text-sm font-bold text-zinc-100">
              {reserve.name}
            </span>
            <span className="font-mono-tabular text-zinc-300">
              {reserve.ko ? 'K.O.' : `HP ${reserve.hp}/${reserve.maxHp}`}
            </span>
            <span className="font-mono-tabular text-amber-300">
              E:{Math.floor(reserve.energy / 100)}
            </span>
            <span className="font-mono-tabular text-purple-300">
              T:{reserve.transformGauge}%
            </span>
          </div>
        )}
      </div>
    );
  };

  const renderEnergyMeter = (fighter: FighterHudState, side: 1 | 2) => {
    const level = Math.floor(fighter.energy / 100);
    const sideLabel =
      side === 1
        ? hud?.p1ControlledBy === 'cpu'
          ? 'CPU 1'
          : 'P1'
        : hud?.p2ControlledBy === 'cpu'
          ? hud?.p1ControlledBy === 'cpu'
            ? 'CPU 2'
            : 'CPU'
          : 'P2';
    return (
      <div className={`flex flex-col gap-1 w-64 ${side === 2 ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center justify-between w-full text-[11px] font-mono-tabular text-zinc-200">
          <span>{sideLabel} ENERGY</span>
          <span className="text-amber-300 font-bold">LV {level} / 3 ({fighter.energy})</span>
        </div>
        <div className="w-full grid grid-cols-3 gap-1 h-3">
          {[0, 1, 2].map((seg) => {
            const segVal = Math.max(0, Math.min(100, fighter.energy - seg * 100));
            return (
              <div
                key={seg}
                className="bg-zinc-950/90 border border-white/15 rounded-sm overflow-hidden"
              >
                <div
                  className={`h-full ${
                    segVal >= 100 ? 'bg-amber-400' : 'bg-amber-600'
                  }`}
                  style={{ width: `${segVal}%` }}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const p1k = settings.p1Controls;

  return (
    <div className="relative w-screen h-screen bg-[#090b10] overflow-hidden select-none flex items-center justify-center">
      {/* Phaser Canvas Mount */}
      <div
        ref={containerRef}
        style={{ width: settings.resolutionScale, height: settings.resolutionScale }}
        className="flex items-center justify-center"
      />

      {/* Top HUD Overlay */}
      {hud && (
        <div className="pointer-events-none absolute inset-x-0 top-0 p-3 md:px-6 flex items-start justify-between gap-4 z-20">
          {renderFighterPanel(
            hud.p1Active,
            hud.p1Reserve,
            1,
            hud.p1RoundsWon,
            hud.roundsToWin
          )}

          {/* Center Timer & Pause */}
          <div className="flex flex-col items-center shrink-0 pt-1 gap-1">
            <div className="text-[11px] font-mono-tabular text-zinc-300 tracking-wider">
              {isTutorial
                ? `TUTORIAL · ${activeStage.name.toUpperCase()}`
                : matchConfig.mode === 'training'
                  ? activeStage.name.toUpperCase()
                  : matchConfig.mode === 'survival'
                    ? `SURVIVAL · BATTLE ${matchConfig.survivalBattleNumber ?? 1}`
                    : matchConfig.mode === 'watch'
                      ? `WATCH · ${activeStage.name.toUpperCase()} · R${hud.roundNumber}`
                      : `${activeStage.name.toUpperCase()} · ROUND ${hud.roundNumber}`}
            </div>
            <div className="font-display font-extrabold text-4xl leading-none text-white bg-[#0d111a]/90 border border-white/15 px-4 py-1.5 rounded-lg font-mono-tabular">
              {hud.infiniteTimer ? '∞' : hud.timerSeconds}
            </div>
            {(matchConfig.mode === 'survival' || matchConfig.mode === 'watch') && (
              <div className="text-[10px] font-mono-tabular text-zinc-400 tracking-wider">
                {matchConfig.mode === 'watch'
                  ? 'PSYCHO AI · INPUT DISABLED'
                  : `PSYCHO AI · STREAK ${(matchConfig.survivalBattleNumber ?? 1) - 1}`}
              </div>
            )}
            <div className="pointer-events-auto flex items-center gap-1.5 pt-1">
              <button
                onClick={togglePause}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#121620]/90 hover:bg-[#1e2536] border border-white/15 text-[11px] text-zinc-200 cursor-pointer"
              >
                <Pause className="w-3 h-3" />
                Menu (Esc)
              </button>
              {matchConfig.mode === 'training' && !isTutorial && (
                <button
                  onClick={() => setTrainingPanelOpen((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#121620]/90 hover:bg-[#1e2536] border border-white/15 text-[11px] text-amber-300 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  Practice
                </button>
              )}
            </div>
          </div>

          {renderFighterPanel(
            hud.p2Active,
            hud.p2Reserve,
            2,
            hud.p2RoundsWon,
            hud.roundsToWin
          )}
        </div>
      )}

      {/* Bottom Energy Meters */}
      {hud && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 px-4 md:px-8 flex items-end justify-between z-20">
          {renderEnergyMeter(hud.p1Active, 1)}
          {renderEnergyMeter(hud.p2Active, 2)}
        </div>
      )}

      {/* Special Intro Dialogue */}
      {hud && hud.phase === 'match_intro' && hud.introDialogue && !hud.isPaused && (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 flex justify-center px-6 z-30">
          <div className="max-w-xl w-full bg-[#0d111a]/90 border border-white/15 rounded-lg px-5 py-3 shadow-xl">
            <div
              className="font-display text-sm tracking-wider font-extrabold uppercase"
              style={{ color: hud.introDialogue.accentColor }}
            >
              {hud.introDialogue.speakerName}
            </div>
            <div className="text-base md:text-lg font-medium text-zinc-100 leading-snug mt-0.5">
              &ldquo;{hud.introDialogue.text}&rdquo;
            </div>
          </div>
        </div>
      )}

      {/* Victory Presentation Quote */}
      {hud && hud.phase === 'victory' && hud.victoryLabel && !hud.isPaused && (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 flex justify-center px-6 z-30">
          <div className="bg-[#0d111a]/90 border border-white/15 rounded-lg px-5 py-2.5 text-center shadow-xl">
            <div className="text-sm md:text-base font-medium text-amber-200 tracking-wide">
              {hud.victoryLabel}
            </div>
          </div>
        </div>
      )}

      {/* Center Round / KO Banner */}
      {hud && hud.bannerText && !hud.isPaused && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-30">
          <div className="bg-black/75 border-y border-white/20 px-12 py-5 text-center backdrop-blur-xs">
            <div className="font-display text-5xl md:text-6xl font-extrabold tracking-wide text-white">
              {hud.bannerText}
            </div>
            {hud.subBannerText && (
              <div className="text-sm font-semibold text-amber-300 tracking-wider pt-1">
                {hud.subBannerText}
              </div>
            )}
          </div>

          {hud.phase === 'match_over' && matchConfig.mode === 'survival' && hud.winnerSide === 1 && (
            <div className="pointer-events-auto mt-6 max-w-lg w-full bg-[#0d111a]/95 border border-white/15 rounded-xl p-6 text-center space-y-4 shadow-2xl">
              <div className="space-y-1">
                <div className="text-xs font-mono-tabular tracking-widest text-blue-400 uppercase">
                  Victory · +10% Max HP Restored
                </div>
                <div className="font-display text-3xl font-extrabold text-white">
                  BATTLE {matchConfig.survivalBattleNumber ?? 1} CLEARED
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {matchConfig.p1Team.map((sel, idx) => {
                  const prevHp = hud.p1TeamHp[idx] ?? 0;
                  const maxHp = hud.p1TeamMaxHp[idx] ?? 1000;
                  const nextHp = calculateSurvivalNextHp([prevHp], [maxHp])[0];
                  const delta = nextHp - prevHp;
                  return (
                    <div
                      key={`${sel.characterId}-${idx}`}
                      className="bg-[#141926] border border-white/10 rounded-lg px-3.5 py-2.5 text-xs font-mono-tabular"
                    >
                      <div className="font-display text-base font-bold text-white uppercase">
                        {idx === 0 ? hud.p1Active.name : hud.p1Reserve?.name ?? sel.characterId}
                      </div>
                      {prevHp <= 0 ? (
                        <div className="text-red-400">K.O. · Remains Eliminated (0 HP)</div>
                      ) : (
                        <div className="text-zinc-300">
                          HP {prevHp} &rarr; <span className="text-emerald-400 font-bold">{nextHp}</span>{' '}
                          <span className="text-zinc-400">(+{delta})</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  onClick={handleNextSurvivalBattle}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-xl font-bold cursor-pointer"
                >
                  <FastForward className="w-4 h-4" />
                  Next Battle ({survivalCountdown}s)
                </button>
                <button
                  onClick={onExitToMainMenu}
                  className="px-5 py-2.5 rounded-lg bg-[#121620] hover:bg-[#1e2536] border border-white/20 text-zinc-300 font-display text-xl font-bold cursor-pointer"
                >
                  Main Menu
                </button>
              </div>
            </div>
          )}

          {hud.phase === 'match_over' && matchConfig.mode === 'survival' && hud.winnerSide !== 1 && (
            <div className="pointer-events-auto mt-6 max-w-lg w-full bg-[#0c0f17]/95 border border-red-500/35 rounded-xl p-6 text-center space-y-5 shadow-2xl">
              <div className="space-y-1">
                <div className="text-xs font-mono-tabular tracking-widest text-red-400 uppercase">
                  Survival Mode · {matchConfig.format === '1v1' ? '1 on 1' : 'Tag 2 on 2'}
                </div>
                <div className="font-display text-4xl font-extrabold text-white">
                  SURVIVAL GAME OVER
                </div>
                {survivalSummary?.isNewRecord && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono-tabular text-amber-300 font-bold pt-1">
                    <Trophy className="w-3.5 h-3.5" />
                    NEW PERSONAL RECORD
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-[#141926] border border-white/10 rounded-lg p-3">
                  <div className="text-[11px] text-zinc-400">Total Victories</div>
                  <div className="font-mono-tabular text-2xl font-bold text-white mt-0.5">
                    {Math.max(0, (matchConfig.survivalBattleNumber ?? 1) - 1)}
                  </div>
                </div>
                <div className="bg-[#141926] border border-white/10 rounded-lg p-3">
                  <div className="text-[11px] text-zinc-400">Final Battle</div>
                  <div className="font-mono-tabular text-2xl font-bold text-red-400 mt-0.5">
                    #{matchConfig.survivalBattleNumber ?? 1}
                  </div>
                </div>
                <div className="bg-[#141926] border border-white/10 rounded-lg p-3">
                  <div className="text-[11px] text-zinc-400">Best Record</div>
                  <div className="font-mono-tabular text-2xl font-bold text-amber-300 mt-0.5">
                    {survivalSummary?.best ?? getSurvivalRecords()[matchConfig.format]}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleRetrySurvival}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-xl font-bold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry
                </button>
                <button
                  onClick={onExitToCharSelect}
                  className="px-5 py-2.5 rounded-lg bg-[#121620] hover:bg-[#1e2536] border border-white/20 text-white font-display text-xl font-bold cursor-pointer"
                >
                  Change Fighters
                </button>
                <button
                  onClick={onExitToMainMenu}
                  className="px-5 py-2.5 rounded-lg bg-[#121620] hover:bg-[#1e2536] border border-white/20 text-zinc-300 font-display text-xl font-bold cursor-pointer"
                >
                  Main Menu
                </button>
              </div>
            </div>
          )}

          {hud.phase === 'match_over' && matchConfig.mode !== 'survival' && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 mt-6">
              <button
                onClick={() => sceneRef.current?.restartMatch()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-xl font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {matchConfig.mode === 'watch' ? 'Watch Again' : 'Rematch'}
              </button>
              <button
                onClick={onExitToCharSelect}
                className="px-5 py-2.5 rounded-lg bg-[#121620] hover:bg-[#1e2536] border border-white/20 text-white font-display text-xl font-bold cursor-pointer"
              >
                Character Select
              </button>
              <button
                onClick={onExitToMainMenu}
                className="px-5 py-2.5 rounded-lg bg-[#121620] hover:bg-[#1e2536] border border-white/20 text-zinc-300 font-display text-xl font-bold cursor-pointer"
              >
                Main Menu
              </button>
            </div>
          )}
        </div>
      )}

      {/* Playable Tutorial Interactive Lesson HUD */}
      {isTutorial && hud && !hud.isPaused && !showReferenceGuide && (
        <PlayableTutorialHud
          lessonIdx={tutorialLessonIdx}
          completedIds={completedLessonIds}
          allDone={tutorialAllDone}
          stats={hud.tutorialStats}
          showHitboxes={trainingCfg.showHitboxes}
          onToggleHitboxes={() => updateTraining({ showHitboxes: !trainingCfg.showHitboxes })}
          onSelectLesson={applyTutorialLesson}
          onRetryLesson={() => applyTutorialLesson(tutorialLessonIdx)}
          onRestartAll={handleRestartAllTutorial}
          onOpenReferenceGuide={() => {
            sceneRef.current?.setPaused(true);
            setShowReferenceGuide(true);
          }}
          onExitToCharSelect={onExitToCharSelect}
          onExitToMainMenu={onExitToMainMenu}
          onLessonCompleted={handleLessonCompleted}
        />
      )}

      {/* Optional Reference Move List & Guide Overlay from inside Playable Tutorial */}
      {isTutorial && showReferenceGuide && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#07090d]">
          <TrainingTutorial
            p1Selection={matchConfig.p1Team[0]}
            onClose={() => {
              setShowReferenceGuide(false);
              sceneRef.current?.setPaused(false);
            }}
            onGoToStageSelect={() => {
              setShowReferenceGuide(false);
              onExitToCharSelect();
            }}
          />
        </div>
      )}

      {/* Training Mode Practice Drawer */}
      {matchConfig.mode === 'training' && !isTutorial && trainingPanelOpen && (
        <div className="absolute right-3 top-36 w-64 bg-[#10141e]/95 border border-white/15 rounded-xl p-3.5 space-y-3 z-30 text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-display text-base font-bold text-white">
              Training Controls
            </span>
            <button
              onClick={() => setTrainingPanelOpen(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              Hide
            </button>
          </div>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-zinc-300">Auto-Refill HP</span>
            <input
              type="checkbox"
              checked={trainingCfg.autoRefillHp}
              onChange={(e) => updateTraining({ autoRefillHp: e.target.checked })}
              className="accent-red-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-zinc-300">Full Energy (3 Lv)</span>
            <input
              type="checkbox"
              checked={trainingCfg.autoRefillEnergy}
              onChange={(e) => updateTraining({ autoRefillEnergy: e.target.checked })}
              className="accent-red-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-zinc-300">Full Transform Gauge</span>
            <input
              type="checkbox"
              checked={trainingCfg.autoRefillTransform}
              onChange={(e) => updateTraining({ autoRefillTransform: e.target.checked })}
              className="accent-red-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-zinc-300">Show Hitboxes</span>
            <input
              type="checkbox"
              checked={trainingCfg.showHitboxes}
              onChange={(e) => updateTraining({ showHitboxes: e.target.checked })}
              className="accent-red-500"
            />
          </label>

          <div className="space-y-1">
            <span className="text-zinc-400">Dummy Behavior</span>
            <select
              value={trainingCfg.dummyBehavior}
              onChange={(e) =>
                updateTraining({
                  dummyBehavior: e.target.value as TrainingConfig['dummyBehavior'],
                })
              }
              className="w-full bg-[#1a202e] border border-white/10 rounded px-2 py-1.5 text-zinc-200"
            >
              <option value="stand">Stand Idle</option>
              <option value="crouch">Crouch</option>
              <option value="block_all">Guard All</option>
              <option value="cpu">CPU Sparring</option>
            </select>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1 text-[11px] text-zinc-400 font-mono-tabular">
            <div className="text-zinc-200 font-sans font-semibold">Configured P1 Keys</div>
            <div>Move: {formatKeyCode(p1k.left)}/{formatKeyCode(p1k.right)}/{formatKeyCode(p1k.up)}/{formatKeyCode(p1k.down)}</div>
            <div>Light / Heavy: {formatKeyCode(p1k.light)} / {formatKeyCode(p1k.heavy)}</div>
            <div>Throw: {formatKeyCode(p1k.light)} + {formatKeyCode(p1k.heavy)}</div>
            <div>Projectile / Charge: {formatKeyCode(p1k.projectile)} / {formatKeyCode(p1k.charge)}</div>
            <div>Special / Super: {formatKeyCode(p1k.special)} / {formatKeyCode(p1k.super)}</div>
            <div>Block: {formatKeyCode(p1k.block)} · EXE: {formatKeyCode(p1k.transform)}</div>
            {matchConfig.format === 'tag2v2' && (
              <div>Tag: {formatKeyCode(p1k.tag)} (N / Fwd / Back / Down)</div>
            )}
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {hud?.isPaused && !showReferenceGuide && (
        <div className="absolute inset-0 bg-black/75 flex items-center justify-center z-40 px-6">
          <div className="max-w-sm w-full bg-[#121620] border border-white/15 rounded-xl p-6 space-y-4 text-center">
            <h2 className="font-display text-3xl font-extrabold text-white">
              PAUSED
            </h2>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={togglePause}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-lg font-bold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Resume Match
              </button>
              <button
                onClick={() => {
                  if (matchConfig.mode === 'survival') {
                    handleRetrySurvival();
                  } else if (isTutorial) {
                    sceneRef.current?.setPaused(false);
                    applyTutorialLesson(tutorialLessonIdx);
                  } else {
                    sceneRef.current?.restartMatch();
                  }
                }}
                className="px-5 py-2.5 rounded-lg bg-[#1a202e] hover:bg-[#232b3d] border border-white/10 text-zinc-100 font-display text-lg font-bold cursor-pointer"
              >
                {matchConfig.mode === 'survival'
                  ? 'Restart Survival Run'
                  : isTutorial
                    ? 'Reset Current Lesson'
                    : 'Restart Match'}
              </button>
              <button
                onClick={onExitToCharSelect}
                className="px-5 py-2.5 rounded-lg bg-[#1a202e] hover:bg-[#232b3d] border border-white/10 text-zinc-100 font-display text-lg font-bold cursor-pointer"
              >
                Character Selection
              </button>
              <button
                onClick={onExitToMainMenu}
                className="px-5 py-2.5 rounded-lg bg-[#1a202e] hover:bg-[#232b3d] border border-white/10 text-zinc-300 font-display text-lg font-bold cursor-pointer"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
