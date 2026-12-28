import { PROVISIONAL_BALANCE_CONFIG } from '../config/balanceConfig';
import { CHARACTERS } from '../data/characters';
import { audioService } from '../services/audioService';
import { settingsService } from '../services/settingsService';
import {
  CharacterDefinition,
  CharacterId,
  DirectionInput,
  FighterAnimState,
  FighterHudState,
  FighterSelection,
  IntroDialogueLine,
  MatchConfig,
  MatchHudSnapshot,
  MoveDefinition,
  RoundPhase,
  SkinId,
  TrainingConfig,
  TutorialActionStats,
} from '../types/game';
import {
  findSpecialIntro,
  pickRandomVictoryAnimation,
  SpecialIntroDef,
  STANDARD_INTROS,
  VictoryAnimationDef,
} from '../data/introVictory';
import { CpuController } from './CpuController';
import { createEmptyInputFrame, PlayerInputFrame } from './InputManager';

export const STAGE_BOUNDS = {
  minX: 90,
  maxX: 1430,
  groundY: 565,
  width: 1520,
};

export interface ProjectileEntity {
  id: number;
  ownerSide: 1 | 2;
  characterId: CharacterId;
  x: number;
  y: number;
  vx: number;
  radius: number;
  damage: number;
  chipDamage: number;
  hitstunFrames: number;
  blockstunFrames: number;
  knockbackX: number;
  element: MoveDefinition['element'];
  ttlSec: number;
  isAkumuOrb?: boolean;
  isDeterminationWave?: boolean;
  isExeCrescent?: boolean;
  isBone?: boolean;
  isBlueBone?: boolean;
  isGiantBone?: boolean;
  isChaosSpear?: boolean;
  isSuperChaosSpear?: boolean;
  isCosmicSphere?: boolean;
  isCosmicWave?: boolean;
  isExeCosmicWave?: boolean;
  isColaCan?: boolean;
  isColaCannon?: boolean;
  isHeadphones?: boolean;
  isMirror?: boolean;
  isPistolBullet?: boolean;
  isTacticalPulse?: boolean;
  isPixelTrap?: boolean;
  isDemonFlame?: boolean;
  isSonicWave?: boolean;
  sonicForm?: 'normal' | 'super' | 'psycho' | 'demon' | 'electric_neo';
  isRedBlast?: boolean;
  isGreenBlast?: boolean;
  isYellowTool?: boolean;
  isPinkBlade?: boolean;
  isTabiBlade?: boolean;
  isVoidBlast?: boolean;
  isMimicGreen?: boolean;
}

export interface CosmicRiftZone {
  id: number;
  ownerSide: 1 | 2;
  x: number;
  y: number;
  remainingFrames: number;
  totalFrames: number;
  radius: number;
  damage: number;
  chipDamage: number;
  isExe: boolean;
}

export interface CombatEffectEvent {
  type:
    | 'hit_spark'
    | 'block_spark'
    | 'slash_burst'
    | 'flame_pillar'
    | 'frost_crystal'
    | 'exe_frost_shockwave'
    | 'black_abyss_orb'
    | 'oblivion_pull'
    | 'temporal_lock_seal'
    | 'twin_element_ruin'
    | 'constellation_slash'
    | 'exe_detonation'
    | 'fear_burst'
    | 'rhabdophobia_wave'
    | 'harpoon_tether'
    | 'nightmare_blades'
    | 'akumu_nightmare'
    | 'determination_slash_wave'
    | 'determination_burst_fx'
    | 'erase_everything_slash'
    | 'bone_trap_fx'
    | 'bone_eruption_fx'
    | 'bone_prison_fx'
    | 'bone_apocalypse_fx'
    | 'great_papyrus_ultimate_fx'
    | 'chaos_blast_fx'
    | 'chaos_control_wave'
    | 'chaos_snap_fx'
    | 'chaos_comet_breaker_fx'
    | 'cosmic_blast_fx'
    | 'cosmic_rift_fx'
    | 'cosmic_eruption_fx'
    | 'cosmic_ultimate_fx'
    | 'dragon_shockwave_fx'
    | 'cola_dragon_beam'
    | 'demon_burst_fx'
    | 'demon_shockwave_fx'
    | 'demon_apocalypse_fx'
    | 'mirror_shatter_fx'
    | 'mirror_apocalypse_fx'
    | 'tactical_muzzle_fx'
    | 'red_leader_fx'
    | 'red_leader_ultimate_fx'
    | 'pixel_burst_fx'
    | 'digital_star_fx'
    | 'yandere_slash_fx'
    | 'yandere_ultimate_fx'
    | 'infernal_burst_fx'
    | 'infernal_afterimage_fx'
    | 'demonic_ultimate_fx'
    | 'sonic_burst_fx'
    | 'sonic_afterimage_fx'
    | 'boyfriend_ultimate_fx'
    | 'red_blast_fx'
    | 'robert_ultimate_fx'
    | 'green_blast_fx'
    | 'mitori_ultimate_fx'
    | 'golden_electric_fx'
    | 'dillaw_ultimate_fx'
    | 'yangire_fx'
    | 'pinku_ultimate_fx'
    | 'genocide_fx'
    | 'tabi_ultimate_fx'
    | 'void_glitch_fx'
    | 'agoti_ultimate_fx'
    | 'shadow_emerald_dispersal'
    | 'time_stop_flash'
    | 'light_flash'
    | 'super_flash'
    | 'awakening_burst'
    | 'divine_zero_burst'
    | 'loid_ultimate_burst'
    | 'tag_flash'
    | 'counter_flash';
  x: number;
  y: number;
  facing: 1 | -1;
  color: string;
  label?: string;
  targetX?: number;
  targetY?: number;
  isMimicGreen?: boolean;
}

export interface AssistPartnerActor {
  side: 1 | 2;
  characterId: CharacterId;
  identityId?: CharacterId;
  mimickedCharacterId?: CharacterId | null;
  skinId: SkinId;
  x: number;
  y: number;
  facing: 1 | -1;
  animState: FighterAnimState;
  mode: 'assist' | 'tag_guard' | 'tag_combo';
  elapsedFrames: number;
  totalFrames: number;
  move: MoveDefinition | null;
  hasHit: boolean;
  exeShieldActive: boolean;
  luminousBarrierActive: boolean;
  greatShieldActive?: boolean;
  chaosShieldActive?: boolean;
}

export interface FighterEntity {
  side: 1 | 2;
  slotIndex: 0 | 1;
  characterId: CharacterId;
  identityId: CharacterId;
  mimickedCharacterId: CharacterId | null;
  skinId: SkinId;
  def: CharacterDefinition;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  energy: number; // 0..300
  guard: number; // 0..100
  guardBroken: boolean;
  guardBreakFrames: number;
  transformGauge: number; // 0..100
  isTransformed: boolean;
  transformRemainingSec: number;
  divineZeroUsedThisTransform: boolean;
  revertTransformAfterUltimate: boolean;
  exeShieldRemainingSec: number;
  lightningShieldRemainingSec: number;
  nightmareShieldRemainingSec: number;
  genocideShieldRemainingSec: number;
  greatShieldRemainingSec: number;
  chaosShieldRemainingSec: number;
  luminousBarrierSec: number;
  lightCounterFrames: number;
  rhabdophobiaFrames: number;
  crimsonCounterFrames: number;
  chaosCounterFrames: number;
  eddCounterFrames: number;
  eddCounterIsExe: boolean;
  tomCounterFrames: number;
  tomCounterIsDemon: boolean;
  mattCounterFrames: number;
  mattCounterIsDemon: boolean;
  tordCounterFrames: number;
  tordCounterIsRedLeader: boolean;
  pikaloliCounterFrames: number;
  pikaloliCounterIsYandere: boolean;
  girlfriendCounterFrames: number;
  girlfriendCounterIsDemonic: boolean;
  boyfriendCounterFrames: number;
  boyfriendCounterIsExe: boolean;
  robertCounterFrames: number;
  robertCounterIsTrueForm: boolean;
  mitoriCounterFrames: number;
  mitoriCounterIsTrueForm: boolean;
  dillawCounterFrames: number;
  dillawCounterIsExe: boolean;
  pinkuCounterFrames: number;
  pinkuCounterIsExe: boolean;
  tabiCounterFrames: number;
  tabiCounterIsExe: boolean;
  agotiCounterFrames: number;
  agotiCounterIsExe: boolean;

  animState: FighterAnimState;
  stateFrame: number;
  stateTotalFrames: number;
  currentMove: MoveDefinition | null;
  moveHasHit: boolean;
  moveHitsDone: number;
  lightChainStep: number;
  heavyChainStep: number;
  airChainStep: number;
  queuedChain: 'light' | 'heavy' | null;
  blockedComboHits: number;
  comboCancelledOnBlock: boolean;

  hitstunFrames: number;
  blockstunFrames: number;
  knockdownFrames: number;
  invulnFrames: number;
  hitFlashFrames: number;
  temporalLockSec: number;
  frostFreezeSec: number;
  chaosFreezeSec: number;
  frozenPoseState: FighterAnimState | null;
  prevAnimState: FighterAnimState | null;
  animBlendFrames: number;
  blockedStartupMoveId: string | null;

  superFollowUpTimer: number;
  comboCountReceived: number;
  comboDealtCount: number;
  comboResetTimer: number;
  tagCooldownSec: number;
  introVariantId?: string;
  victoryVariantId?: string;
  ko: boolean;
}

export function calculateSurvivalNextHp(
  endingHp: number[],
  maxHpList: number[]
): number[] {
  return endingHp.map((hp, idx) => {
    const maxHp = maxHpList[idx] ?? PROVISIONAL_BALANCE_CONFIG.standardStats.maxHp;
    if (hp <= 0) return 0;
    const heal = Math.round(maxHp * 0.1);
    return Math.min(maxHp, Math.round(hp) + heal);
  });
}

function pickRandomMimicCharacterId(): CharacterId {
  const pool: CharacterId[] = (Object.keys(CHARACTERS) as CharacterId[]).filter(
    (id) => id !== 'coverdp'
  );
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? 'loid';
}

function createFighterEntity(
  side: 1 | 2,
  slotIndex: 0 | 1,
  sel: FighterSelection,
  x: number
): FighterEntity {
  const isCoverdp = sel.characterId === 'coverdp';
  const mimickedId = isCoverdp ? pickRandomMimicCharacterId() : null;
  const activeCharId: CharacterId = mimickedId ?? sel.characterId;
  const def = CHARACTERS[activeCharId];
  return {
    side,
    slotIndex,
    characterId: activeCharId,
    identityId: sel.characterId,
    mimickedCharacterId: mimickedId,
    skinId: sel.skinId,
    def,
    x,
    y: STAGE_BOUNDS.groundY,
    vx: 0,
    vy: 0,
    facing: side === 1 ? 1 : -1,
    hp: PROVISIONAL_BALANCE_CONFIG.standardStats.maxHp,
    maxHp: PROVISIONAL_BALANCE_CONFIG.standardStats.maxHp,
    energy: PROVISIONAL_BALANCE_CONFIG.standardStats.startingEnergy,
    guard: PROVISIONAL_BALANCE_CONFIG.standardStats.maxGuard,
    guardBroken: false,
    guardBreakFrames: 0,
    transformGauge: 0,
    isTransformed: false,
    transformRemainingSec: 0,
    divineZeroUsedThisTransform: false,
    revertTransformAfterUltimate: false,
    exeShieldRemainingSec: 0,
    lightningShieldRemainingSec: 0,
    nightmareShieldRemainingSec: 0,
    genocideShieldRemainingSec: 0,
    greatShieldRemainingSec: 0,
    chaosShieldRemainingSec: 0,
    luminousBarrierSec: 0,
    lightCounterFrames: 0,
    rhabdophobiaFrames: 0,
    crimsonCounterFrames: 0,
    chaosCounterFrames: 0,
    eddCounterFrames: 0,
    eddCounterIsExe: false,
    tomCounterFrames: 0,
    tomCounterIsDemon: false,
    mattCounterFrames: 0,
    mattCounterIsDemon: false,
    tordCounterFrames: 0,
    tordCounterIsRedLeader: false,
    pikaloliCounterFrames: 0,
    pikaloliCounterIsYandere: false,
    girlfriendCounterFrames: 0,
    girlfriendCounterIsDemonic: false,
    boyfriendCounterFrames: 0,
    boyfriendCounterIsExe: false,
    robertCounterFrames: 0,
    robertCounterIsTrueForm: false,
    mitoriCounterFrames: 0,
    mitoriCounterIsTrueForm: false,
    dillawCounterFrames: 0,
    dillawCounterIsExe: false,
    pinkuCounterFrames: 0,
    pinkuCounterIsExe: false,
    tabiCounterFrames: 0,
    tabiCounterIsExe: false,
    agotiCounterFrames: 0,
    agotiCounterIsExe: false,
    animState: 'idle',
    stateFrame: 0,
    stateTotalFrames: 30,
    currentMove: null,
    moveHasHit: false,
    moveHitsDone: 0,
    lightChainStep: 0,
    heavyChainStep: 0,
    airChainStep: 0,
    queuedChain: null,
    blockedComboHits: 0,
    comboCancelledOnBlock: false,
    hitstunFrames: 0,
    blockstunFrames: 0,
    knockdownFrames: 0,
    invulnFrames: 0,
    hitFlashFrames: 0,
    temporalLockSec: 0,
    frostFreezeSec: 0,
    chaosFreezeSec: 0,
    frozenPoseState: null,
    prevAnimState: null,
    animBlendFrames: 0,
    blockedStartupMoveId: null,
    superFollowUpTimer: 0,
    comboCountReceived: 0,
    comboDealtCount: 0,
    comboResetTimer: 0,
    tagCooldownSec: 0,
    ko: false,
  };
}

export class CombatEngine {
  readonly config: MatchConfig;
  trainingConfig: TrainingConfig = {
    autoRefillHp: true,
    autoRefillEnergy: false,
    autoRefillTransform: false,
    dummyBehavior: 'stand',
    showHitboxes: false,
  };

  p1Team: FighterEntity[] = [];
  p2Team: FighterEntity[] = [];
  p1ActiveIdx = 0;
  p2ActiveIdx = 0;

  projectiles: ProjectileEntity[] = [];
  cosmicRifts: CosmicRiftZone[] = [];
  assistActors: AssistPartnerActor[] = [];
  pendingEffects: CombatEffectEvent[] = [];

  phase: RoundPhase = 'intro';
  roundNumber = 1;
  timerSeconds = PROVISIONAL_BALANCE_CONFIG.roundDurationSeconds;
  p1RoundsWon = 0;
  p2RoundsWon = 0;
  winnerSide: 1 | 2 | 'draw' | null = null;
  bannerText = 'ROUND 1';
  subBannerText = 'READY...';
  phaseTimerSec = 1.6;
  hitstopFrames = 0;
  cinematicTimeStopFrames = 0;
  cinematicCasterSide: 1 | 2 | null = null;
  chaosControlRemainingSec = 0;
  chaosControlCasterSide: 1 | 2 | null = null;
  screenShakeFrames = 0;
  isPaused = false;

  private nextProjectileId = 1;
  private p1Cpu = new CpuController();
  private p2Cpu = new CpuController();
  private frameAccumulator = 0;
  private bufferedP1Input: PlayerInputFrame | null = null;
  private bufferedP2Input: PlayerInputFrame | null = null;

  private activeSpecialIntro: SpecialIntroDef | null = null;
  private introElapsedSec = 0;
  private introTotalSec = 0;
  private activeVictoryDef: VictoryAnimationDef | null = null;
  private victoryElapsedSec = 0;
  private firedCues = new Set<string>();
  private tutorialDummyCooldown = 0;
  private lastP1MoveRef: MoveDefinition | null = null;
  tutorialStats: TutorialActionStats = createEmptyTutorialStats();

  constructor(config: MatchConfig) {
    this.config = config;
    this.initMatch();
  }

  private mergeInputFrames(base: PlayerInputFrame, incoming: PlayerInputFrame): PlayerInputFrame {
    const out = createEmptyInputFrame();
    for (const k of Object.keys(incoming.held) as (keyof PlayerInputFrame['held'])[]) {
      out.held[k] = incoming.held[k];
      out.justPressed[k] = Boolean(base.justPressed[k] || incoming.justPressed[k]);
    }
    out.throwJustPressed = base.throwJustPressed || incoming.throwJustPressed;
    out.directionRelative = incoming.directionRelative;
    return out;
  }

  initMatch() {
    this.roundNumber = 1;
    this.p1RoundsWon = 0;
    this.p2RoundsWon = 0;
    this.winnerSide = null;
    this.activeSpecialIntro = null;
    this.introElapsedSec = 0;
    this.introTotalSec = 0;
    this.activeVictoryDef = null;
    this.victoryElapsedSec = 0;
    this.firedCues.clear();
    this.hitstopFrames = 0;
    this.cinematicTimeStopFrames = 0;
    this.cinematicCasterSide = null;
    this.clearChaosControl();
    this.screenShakeFrames = 0;
    this.tutorialDummyCooldown = 0.6;
    this.lastP1MoveRef = null;
    this.tutorialStats = createEmptyTutorialStats();
    this.initTeams(true);
    if (this.config.mode === 'training') {
      this.startRoundIntro();
    } else {
      this.startMatchIntro();
    }
  }

  private getEffectiveRoundsToWin(): number {
    return (
      this.config.fixedRoundsToWin ??
      settingsService.getSettings().unresolvedRules.roundsToWin
    );
  }

  private getConfiguredRoundTimerSeconds(): number {
    const opt = settingsService.getSettings().unresolvedRules.roundTimerSeconds;
    return opt === 'infinite' ? 99 : opt;
  }

  private isInfiniteTimer(): boolean {
    return (
      this.config.mode === 'training' ||
      Boolean(this.config.fixedInfiniteTimer) ||
      settingsService.getSettings().unresolvedRules.roundTimerSeconds === 'infinite'
    );
  }

  private isP1CpuControlled(): boolean {
    return this.config.p1ControlledBy === 'cpu';
  }

  private isP2CpuControlled(): boolean {
    return (
      this.config.mode !== 'training' &&
      (this.config.p2ControlledBy === 'cpu' || this.config.opponentType === 'cpu')
    );
  }

  private initTeams(resetMeters: boolean) {
    const prevP1 = this.p1Team;
    const prevP2 = this.p2Team;

    this.p1Team = this.config.p1Team.map((sel, idx) => {
      const f = createFighterEntity(1, idx as 0 | 1, sel, 560);
      if (resetMeters && this.config.p1InitialHp && this.config.p1InitialHp[idx] !== undefined) {
        f.hp = Math.max(0, Math.min(f.maxHp, Math.round(this.config.p1InitialHp[idx])));
        if (f.hp <= 0) {
          f.ko = true;
        }
      }
      if (!resetMeters && prevP1[idx]) {
        // Carry Energy Meter across rounds; Transformation Gauge resets between rounds per Section 10!
        f.energy = prevP1[idx].energy;
      }
      return f;
    });

    this.p2Team = this.config.p2Team.map((sel, idx) => {
      const f = createFighterEntity(2, idx as 0 | 1, sel, 960);
      if (!resetMeters && prevP2[idx]) {
        f.energy = prevP2[idx].energy;
      }
      return f;
    });

    const firstAliveP1 = this.p1Team.findIndex((f) => f.hp > 0);
    this.p1ActiveIdx = firstAliveP1 >= 0 ? firstAliveP1 : 0;
    this.p2ActiveIdx = 0;
    this.projectiles = [];
    this.cosmicRifts = [];
    this.assistActors = [];
    this.p1Cpu.reset();
    this.p2Cpu.reset();
  }

  private startMatchIntro() {
    const f1 = this.getActive(1);
    const f2 = this.getActive(2);
    this.timerSeconds = this.getConfiguredRoundTimerSeconds();
    this.firedCues.clear();
    this.introElapsedSec = 0;

    const special = findSpecialIntro(f1.identityId, f2.identityId, f1.skinId, f2.skinId);
    if (special) {
      this.activeSpecialIntro = special;
      this.introTotalSec = special.durationSec;
      const totalFrames = Math.max(1, Math.round(special.durationSec * 60));
      f1.introVariantId = special.id;
      f2.introVariantId = special.id;
      f1.stateTotalFrames = totalFrames;
      f2.stateTotalFrames = totalFrames;
    } else {
      this.activeSpecialIntro = null;
      const d1 = STANDARD_INTROS[f1.identityId];
      const d2 = STANDARD_INTROS[f2.identityId];
      this.introTotalSec = Math.max(d1.durationSec, d2.durationSec);
      f1.introVariantId = d1.id;
      f2.introVariantId = d2.id;
      f1.stateTotalFrames = Math.max(1, Math.round(d1.durationSec * 60));
      f2.stateTotalFrames = Math.max(1, Math.round(d2.durationSec * 60));
    }

    f1.animState = 'intro';
    f2.animState = 'intro';
    f1.stateFrame = 0;
    f2.stateFrame = 0;
    f1.victoryVariantId = undefined;
    f2.victoryVariantId = undefined;
    f1.facing = 1;
    f2.facing = -1;

    this.phase = 'match_intro';
    this.phaseTimerSec = this.introTotalSec;
    this.bannerText = '';
    this.subBannerText = '';
  }

  private clearChaosControl() {
    this.chaosControlRemainingSec = 0;
    this.chaosControlCasterSide = null;
    this.cosmicRifts = [];
    for (const f of [...this.p1Team, ...this.p2Team]) {
      f.chaosFreezeSec = 0;
      if (f.frozenPoseState && f.temporalLockSec <= 0 && f.frostFreezeSec <= 0) {
        f.frozenPoseState = null;
      }
    }
  }

  private startRoundIntro() {
    this.clearChaosControl();
    this.timerSeconds = this.getConfiguredRoundTimerSeconds();
    this.phase = this.config.mode === 'training' ? 'fighting' : 'intro';
    if (this.config.mode === 'training') {
      this.bannerText = '';
      this.subBannerText = '';
      this.phaseTimerSec = 0;
    } else if (this.config.mode === 'survival') {
      this.bannerText = this.config.survivalBattleNumber
        ? `BATTLE ${this.config.survivalBattleNumber}`
        : 'SURVIVAL';
      this.subBannerText = '1 ROUND · PSYCHO AI';
      this.phaseTimerSec = 1.5;
    } else {
      this.bannerText = `ROUND ${this.roundNumber}`;
      this.subBannerText =
        this.config.mode === 'watch' ? 'WATCH MODE · AI VS AI' : 'FIGHTERS READY';
      this.phaseTimerSec = 1.5;
    }
  }

  getActive(side: 1 | 2): FighterEntity {
    return side === 1
      ? this.p1Team[this.p1ActiveIdx]
      : this.p2Team[this.p2ActiveIdx];
  }

  getReserve(side: 1 | 2): FighterEntity | null {
    const team = side === 1 ? this.p1Team : this.p2Team;
    if (team.length < 2) return null;
    const idx = side === 1 ? (this.p1ActiveIdx === 0 ? 1 : 0) : this.p2ActiveIdx === 0 ? 1 : 0;
    return team[idx];
  }

  step(dtSec: number, p1RawInput: PlayerInputFrame, p2RawInput: PlayerInputFrame) {
    if (this.isPaused) return;

    if (this.cinematicTimeStopFrames > 0) {
      this.bufferedP1Input = this.bufferedP1Input
        ? this.mergeInputFrames(this.bufferedP1Input, p1RawInput)
        : p1RawInput;
      this.bufferedP2Input = this.bufferedP2Input
        ? this.mergeInputFrames(this.bufferedP2Input, p2RawInput)
        : p2RawInput;
      this.cinematicTimeStopFrames--;
      if (this.cinematicTimeStopFrames === 0) {
        this.cinematicCasterSide = null;
      }
      return;
    }

    if (this.hitstopFrames > 0) {
      this.bufferedP1Input = this.bufferedP1Input
        ? this.mergeInputFrames(this.bufferedP1Input, p1RawInput)
        : p1RawInput;
      this.bufferedP2Input = this.bufferedP2Input
        ? this.mergeInputFrames(this.bufferedP2Input, p2RawInput)
        : p2RawInput;
      this.hitstopFrames--;
      return;
    }

    const effP1 = this.bufferedP1Input
      ? this.mergeInputFrames(this.bufferedP1Input, p1RawInput)
      : p1RawInput;
    const effP2 = this.bufferedP2Input
      ? this.mergeInputFrames(this.bufferedP2Input, p2RawInput)
      : p2RawInput;
    this.bufferedP1Input = null;
    this.bufferedP2Input = null;

    if (this.screenShakeFrames > 0) {
      this.screenShakeFrames--;
    }

    // Run fixed 60Hz ticks
    this.frameAccumulator += Math.min(dtSec, 0.05);
    const fixedDt = 1 / 60;
    let firstTick = true;
    while (this.frameAccumulator >= fixedDt) {
      this.frameAccumulator -= fixedDt;
      this.stepFixedFrame(
        fixedDt,
        firstTick ? effP1 : { ...effP1, justPressed: createEmptyInputFrame().justPressed, throwJustPressed: false },
        firstTick ? effP2 : { ...effP2, justPressed: createEmptyInputFrame().justPressed, throwJustPressed: false }
      );
      firstTick = false;
    }
  }

  private stepFixedFrame(
    dt: number,
    p1RawInput: PlayerInputFrame,
    p2RawInput: PlayerInputFrame
  ) {
    if (this.phase === 'match_intro') {
      this.introElapsedSec += dt;
      this.phaseTimerSec -= dt;
      const f1 = this.getActive(1);
      const f2 = this.getActive(2);
      f1.stateFrame = Math.min(f1.stateTotalFrames, f1.stateFrame + 1);
      f2.stateFrame = Math.min(f2.stateTotalFrames, f2.stateFrame + 1);

      if (this.activeSpecialIntro) {
        const tNorm = Math.min(1, this.introElapsedSec / Math.max(0.01, this.introTotalSec));
        this.activeSpecialIntro.cues.forEach((cue, idx) => {
          const key = `sp_${this.activeSpecialIntro!.id}_${idx}`;
          if (tNorm >= cue.t && !this.firedCues.has(key)) {
            this.firedCues.add(key);
            audioService.playSfx(cue.sfx);
          }
        });
      } else {
        [f1, f2].forEach((f) => {
          const def = STANDARD_INTROS[f.identityId];
          const tNorm = f.stateTotalFrames > 0 ? f.stateFrame / f.stateTotalFrames : 1;
          def.cues.forEach((cue, idx) => {
            const key = `std_${f.side}_${def.id}_${idx}`;
            if (tNorm >= cue.t && !this.firedCues.has(key)) {
              this.firedCues.add(key);
              audioService.playSfx(cue.sfx);
            }
          });
        });
      }

      if (this.phaseTimerSec <= 0) {
        [f1, f2].forEach((f) => {
          f.animState = 'idle';
          f.stateFrame = 0;
          f.stateTotalFrames = 30;
          f.introVariantId = undefined;
          f.vx = 0;
          f.vy = 0;
        });
        f1.facing = 1;
        f2.facing = -1;
        this.activeSpecialIntro = null;
        this.startRoundIntro();
      }
      return;
    }

    if (this.phase === 'intro') {
      this.phaseTimerSec -= dt;
      if (this.phaseTimerSec <= 0.45) {
        this.bannerText = 'FIGHT!';
        this.subBannerText = '';
      }
      if (this.phaseTimerSec <= 0) {
        this.phase = 'fighting';
        this.bannerText = '';
        this.subBannerText = '';
      }
      return;
    }

    if (this.phase === 'round_over') {
      this.phaseTimerSec -= dt;
      this.updateFighterAnimationsOnly(dt);
      if (this.phaseTimerSec <= 0) {
        const roundsToWin = this.getEffectiveRoundsToWin();
        if (this.p1RoundsWon >= roundsToWin || this.p2RoundsWon >= roundsToWin) {
          if (this.p1RoundsWon > this.p2RoundsWon) {
            this.winnerSide = 1;
            this.startMatchVictory(1);
          } else if (this.p2RoundsWon > this.p1RoundsWon) {
            this.winnerSide = 2;
            this.startMatchVictory(2);
          } else {
            this.winnerSide = 'draw';
            this.phase = 'match_over';
            this.bannerText = 'DRAW MATCH!';
            this.subBannerText = `FINAL SCORE ${this.p1RoundsWon} - ${this.p2RoundsWon}`;
          }
        } else {
          this.roundNumber++;
          this.initTeams(false);
          this.startRoundIntro();
        }
      }
      return;
    }

    if (this.phase === 'victory') {
      this.victoryElapsedSec += dt;
      this.phaseTimerSec -= dt;
      const winSide = this.winnerSide === 2 ? 2 : 1;
      const winner = this.getActive(winSide);
      const loser = this.getActive(winSide === 1 ? 2 : 1);

      if (winner.y < STAGE_BOUNDS.groundY) {
        winner.vy += winner.def.gravity * dt;
        winner.y += winner.vy * dt;
        if (winner.y >= STAGE_BOUNDS.groundY) {
          winner.y = STAGE_BOUNDS.groundY;
          winner.vy = 0;
        }
      }
      winner.stateFrame = Math.min(winner.stateTotalFrames, winner.stateFrame + 1);
      loser.stateFrame++;

      if (this.activeVictoryDef) {
        const tNorm =
          winner.stateTotalFrames > 0 ? winner.stateFrame / winner.stateTotalFrames : 1;
        this.activeVictoryDef.cues.forEach((cue, idx) => {
          const key = `vic_${this.activeVictoryDef!.id}_${idx}`;
          if (tNorm >= cue.t && !this.firedCues.has(key)) {
            this.firedCues.add(key);
            audioService.playSfx(cue.sfx);
          }
        });
        // Loid Victory 3 ("No Challenge"): calmly walks a few steps away from opponent
        if (this.activeVictoryDef.id === 'loid_v3' && tNorm >= 0.34 && tNorm <= 0.9) {
          winner.x = Math.max(
            STAGE_BOUNDS.minX + 42,
            Math.min(STAGE_BOUNDS.maxX - 42, winner.x - winner.facing * 92 * dt)
          );
        }
      }

      if (this.phaseTimerSec <= 0) {
        this.phase = 'match_over';
        const winnerName =
          this.winnerSide === 1
            ? this.p1Team.map((f) => CHARACTERS[f.identityId].name).join(' & ')
            : this.p2Team.map((f) => CHARACTERS[f.identityId].name).join(' & ');
        this.bannerText = `${winnerName.toUpperCase()} WINS!`;
        this.subBannerText = `FINAL SCORE ${this.p1RoundsWon} - ${this.p2RoundsWon}`;
      }
      return;
    }

    if (this.phase === 'match_over') {
      this.updateFighterAnimationsOnly(dt);
      return;
    }

    // Active Fighting Phase
    if (this.chaosControlRemainingSec > 0) {
      this.chaosControlRemainingSec = Math.max(0, this.chaosControlRemainingSec - dt);
      if (this.chaosControlRemainingSec <= 0) {
        this.clearChaosControl();
      }
    }

    if (!this.isInfiniteTimer()) {
      this.timerSeconds = Math.max(0, this.timerSeconds - dt);
      if (this.timerSeconds <= 0) {
        this.resolveTimeout();
        return;
      }
    }
    if (this.config.mode === 'training') {
      this.applyTrainingAutoRefills();
    }

    const f1 = this.getActive(1);
    const f2 = this.getActive(2);

    // Determine effective P1 input (Watch Mode CPU or Player 1)
    let p1Input = p1RawInput;
    if (this.isP1CpuControlled()) {
      p1Input = this.p1Cpu.think(this.buildCpuContext(1, f1, f2));
    }

    // Determine effective P2 input
    let p2Input = p2RawInput;
    if (this.config.mode === 'training') {
      p2Input = this.buildTrainingDummyInput(f2, f1);
    } else if (this.isP2CpuControlled()) {
      p2Input = this.p2Cpu.think(this.buildCpuContext(2, f2, f1));
    }

    const tutActive = Boolean(this.config.isTutorial);
    const prevP1Grounded = f1.y >= STAGE_BOUNDS.groundY - 0.5;
    const prevP1Transformed = f1.isTransformed;
    const prevP1ExeUltUsed = f1.divineZeroUsedThisTransform;
    const prevP1Shield = this.hasAnyShield(f1);
    const prevP1ActiveIdx = this.p1ActiveIdx;
    const prevAssistCount = this.assistActors.length;

    const beforeF1 = this.pendingEffects.length;
    this.updateFighter(f1, f2, p1Input, dt);
    if (f1.identityId === 'coverdp') {
      this.tagPendingEffectsGreen(beforeF1, this.pendingEffects.length, true);
    }

    if (tutActive) {
      const currF1 = this.getActive(1);
      if (currF1.animState === 'walk_forward') this.tutorialStats.walkForwardFrames++;
      if (currF1.animState === 'walk_backward') this.tutorialStats.walkBackFrames++;
      if (currF1.animState === 'crouch') this.tutorialStats.crouchFrames++;
      if (currF1.animState === 'charge') this.tutorialStats.chargeFrames++;
      if (currF1.energy >= 100) this.tutorialStats.reachedEnergy100 = true;
      if (prevP1Grounded && currF1.vy < -100) this.tutorialStats.jumpCount++;
      if (!prevP1Shield && this.hasAnyShield(currF1)) this.tutorialStats.shieldsActivated++;
      if (!prevP1Transformed && currF1.isTransformed) this.tutorialStats.transformsUsed++;
      if (!prevP1ExeUltUsed && currF1.divineZeroUsedThisTransform) this.tutorialStats.exeUltimatesUsed++;
      if (this.p1ActiveIdx !== prevP1ActiveIdx) this.tutorialStats.tagSwitchesUsed++;
      if (this.assistActors.length > prevAssistCount) {
        for (let i = prevAssistCount; i < this.assistActors.length; i++) {
          const actor = this.assistActors[i];
          if (actor.side === 1) {
            if (actor.mode === 'assist') this.tutorialStats.assistsUsed++;
            else if (actor.mode === 'tag_guard') this.tutorialStats.tagGuardsUsed++;
            else if (actor.mode === 'tag_combo') this.tutorialStats.tagCombosUsed++;
          }
        }
      }
      if (currF1.currentMove && currF1.currentMove !== this.lastP1MoveRef) {
        const mv = currF1.currentMove;
        if (mv.animState === 'projectile') this.tutorialStats.projectilesFired++;
        else if (mv.animState.startsWith('special_')) this.tutorialStats.specialsUsed++;
        else if (mv.animState === 'super_1' || mv.animState === 'super_2') this.tutorialStats.supersUsed++;
        else if (mv.animState === 'super_3' || mv.isUltimate) this.tutorialStats.ultimatesUsed++;
      }
      this.lastP1MoveRef = currF1.currentMove;
    }

    const beforeF2 = this.pendingEffects.length;
    this.updateFighter(f2, f1, p2Input, dt);
    if (f2.identityId === 'coverdp') {
      this.tagPendingEffectsGreen(beforeF2, this.pendingEffects.length, true);
    }

    this.updateCosmicRifts(f1, f2);

    // Pushbox separation
    this.resolvePushboxes(f1, f2);

    // Update projectiles & hits
    this.updateProjectiles(dt, f1, f2);

    // Update Tag Assist / Tag Guard / Tag Combo actors
    this.updateAssistActors(dt, f1, f2);

    // Slow bench partner health recovery until switched back in
    if (this.config.format === 'tag2v2') {
      const reserveHealRate = PROVISIONAL_BALANCE_CONFIG.tagCosts.reserveHealPerSecond;
      for (const side of [1, 2] as const) {
        const reserve = this.getReserve(side);
        if (
          reserve &&
          reserve.hp > 0 &&
          !reserve.ko &&
          reserve.hp < reserve.maxHp &&
          !this.assistActors.some((a) => a.side === side)
        ) {
          reserve.hp = Math.min(reserve.maxHp, reserve.hp + reserveHealRate * dt);
        }
      }
    }

    // Check combat hitboxes
    const beforeHit1 = this.pendingEffects.length;
    this.checkMeleeHit(f1, f2);
    if (f1.identityId === 'coverdp') {
      this.tagPendingEffectsGreen(beforeHit1, this.pendingEffects.length, false);
    }

    const beforeHit2 = this.pendingEffects.length;
    this.checkMeleeHit(f2, f1);
    if (f2.identityId === 'coverdp') {
      this.tagPendingEffectsGreen(beforeHit2, this.pendingEffects.length, false);
    }

    // Tag CoverDP-spawned projectiles and assists with emerald-green mimicry visual flags
    this.applyCoverdpMimicTags(f1, f2);

    // Check KO / Tag Switch / Round End
    if (this.config.mode === 'training') {
      // Training mode: revive dummy/player at full HP if knocked down
      if (f2.hp <= 0) {
        f2.hp = f2.maxHp;
        f2.ko = false;
      }
      if (f1.hp <= 0) {
        f1.hp = f1.maxHp;
        f1.ko = false;
      }
    } else {
      this.checkRoundEndConditions();
    }
  }

  private tagPendingEffectsGreen(startIdx: number, endIdx: number, tintLabels: boolean) {
    for (let i = startIdx; i < endIdx && i < this.pendingEffects.length; i++) {
      const ev = this.pendingEffects[i];
      if (!ev || ev.isMimicGreen) continue;
      if (!tintLabels && ev.label) continue;
      ev.isMimicGreen = true;
      ev.color = '#22c55e';
    }
  }

  private applyCoverdpMimicTags(f1: FighterEntity, f2: FighterEntity) {
    const p1IsCoverdp = f1.identityId === 'coverdp';
    const p2IsCoverdp = f2.identityId === 'coverdp';
    if (!p1IsCoverdp && !p2IsCoverdp && !this.getReserve(1) && !this.getReserve(2)) return;

    for (const p of this.projectiles) {
      if (p.isMimicGreen) continue;
      if ((p.ownerSide === 1 && p1IsCoverdp) || (p.ownerSide === 2 && p2IsCoverdp)) {
        p.isMimicGreen = true;
      }
    }

    for (const a of this.assistActors) {
      if (a.identityId) continue;
      const reserve = this.getReserve(a.side);
      if (reserve && reserve.identityId === 'coverdp') {
        a.identityId = 'coverdp';
        a.mimickedCharacterId = reserve.mimickedCharacterId;
      } else {
        a.identityId = a.characterId;
        a.mimickedCharacterId = null;
      }
    }
  }

  private startMatchVictory(side: 1 | 2) {
    const winner = this.getActive(side);
    const loser = this.getActive(side === 1 ? 2 : 1);
    const chosen = pickRandomVictoryAnimation(winner.identityId);

    winner.isTransformed = false;
    winner.transformRemainingSec = 0;
    winner.transformGauge = 0;
    winner.divineZeroUsedThisTransform = false;
    winner.revertTransformAfterUltimate = false;
    winner.currentMove = null;
    winner.vx = 0;
    winner.vy = 0;
    winner.y = STAGE_BOUNDS.groundY;
    winner.facing = loser.x >= winner.x ? 1 : -1;
    winner.animState = 'victory';
    winner.victoryVariantId = chosen.id;
    winner.stateFrame = 0;
    winner.stateTotalFrames = Math.max(1, Math.round(chosen.durationSec * 60));

    loser.currentMove = null;
    loser.animState = 'defeat';

    this.activeVictoryDef = chosen;
    this.victoryElapsedSec = 0;
    this.firedCues.clear();
    this.phase = 'victory';
    this.phaseTimerSec = chosen.durationSec;
    this.bannerText = '';
    this.subBannerText = '';
  }

  private updateFighterAnimationsOnly(dt: number) {
    const f1 = this.getActive(1);
    const f2 = this.getActive(2);
    [f1, f2].forEach((f) => {
      if (f.y < STAGE_BOUNDS.groundY) {
        f.vy += f.def.gravity * dt;
        f.y += f.vy * dt;
        if (f.y >= STAGE_BOUNDS.groundY) {
          f.y = STAGE_BOUNDS.groundY;
          f.vy = 0;
        }
      }
      if (f.animState === 'victory' && f.victoryVariantId && f.stateTotalFrames > 0) {
        f.stateFrame = Math.min(f.stateTotalFrames, f.stateFrame + 1);
      } else {
        f.stateFrame++;
      }
    });
  }

  private applyTrainingAutoRefills() {
    const f1 = this.getActive(1);
    const f2 = this.getActive(2);
    if (this.trainingConfig.autoRefillHp) {
      if (f2.hitstunFrames <= 0 && f2.knockdownFrames <= 0) {
        f2.hp = Math.min(f2.maxHp, f2.hp + 6);
      }
      if (f1.hitstunFrames <= 0) {
        f1.hp = Math.min(f1.maxHp, f1.hp + 6);
      }
    }
    if (this.trainingConfig.autoRefillEnergy) {
      f1.energy = PROVISIONAL_BALANCE_CONFIG.maxEnergy;
      const r1 = this.getReserve(1);
      if (r1) r1.energy = PROVISIONAL_BALANCE_CONFIG.maxEnergy;
    }
    if (this.trainingConfig.autoRefillTransform && !f1.isTransformed) {
      f1.transformGauge = PROVISIONAL_BALANCE_CONFIG.transformation.maxGauge;
    }
  }

  private buildTrainingDummyInput(dummy: FighterEntity, player: FighterEntity): PlayerInputFrame {
    const frame = createEmptyInputFrame();
    switch (this.trainingConfig.dummyBehavior) {
      case 'crouch':
        frame.held.down = true;
        frame.directionRelative = 'down';
        return frame;
      case 'block_all':
        frame.held.block = true;
        return frame;
      case 'tutorial_attack': {
        this.tutorialDummyCooldown = Math.max(0, this.tutorialDummyCooldown - 1 / 60);
        const dist = Math.abs(player.x - dummy.x);
        if (dummy.hitstunFrames <= 0 && dummy.knockdownFrames <= 0 && !dummy.currentMove) {
          if (dist > 132) {
            if (player.x > dummy.x) {
              frame.held.right = true;
            } else {
              frame.held.left = true;
            }
            frame.directionRelative = 'forward';
          } else if (this.tutorialDummyCooldown <= 0) {
            frame.justPressed.light = true;
            this.tutorialDummyCooldown = 1.25;
          }
        }
        return frame;
      }
      case 'tutorial_projectile': {
        this.tutorialDummyCooldown = Math.max(0, this.tutorialDummyCooldown - 1 / 60);
        if (dummy.hitstunFrames <= 0 && dummy.knockdownFrames <= 0 && !dummy.currentMove) {
          if (this.tutorialDummyCooldown <= 0) {
            frame.justPressed.projectile = true;
            this.tutorialDummyCooldown = 1.7;
          }
        }
        return frame;
      }
      case 'cpu':
        return this.p2Cpu.think(this.buildCpuContext(2, dummy, player));
      case 'stand':
      default:
        return frame;
    }
  }

  private hasAnyShield(f: FighterEntity): boolean {
    return (
      f.exeShieldRemainingSec > 0 ||
      f.lightningShieldRemainingSec > 0 ||
      f.nightmareShieldRemainingSec > 0 ||
      f.genocideShieldRemainingSec > 0 ||
      f.greatShieldRemainingSec > 0 ||
      f.chaosShieldRemainingSec > 0
    );
  }

  resetTutorialLesson(spacing: 'normal' | 'close' | 'far' = 'normal') {
    this.tutorialStats = createEmptyTutorialStats();
    this.lastP1MoveRef = null;
    this.tutorialDummyCooldown = 0.55;
    this.projectiles = [];
    this.cosmicRifts = [];
    this.assistActors = [];
    const f1 = this.getActive(1);
    const f2 = this.getActive(2);
    const center = STAGE_BOUNDS.width / 2;
    const halfGap = spacing === 'close' ? 38 : spacing === 'far' ? 240 : 165;
    f1.x = center - halfGap;
    f2.x = center + halfGap;
    f1.y = STAGE_BOUNDS.groundY;
    f2.y = STAGE_BOUNDS.groundY;
    f1.vx = 0; f1.vy = 0; f2.vx = 0; f2.vy = 0;
    f1.facing = 1; f2.facing = -1;
    f1.hp = f1.maxHp; f2.hp = f2.maxHp;
    f1.guard = PROVISIONAL_BALANCE_CONFIG.guard.maxGuard; f2.guard = PROVISIONAL_BALANCE_CONFIG.guard.maxGuard;
    f1.guardBroken = false; f2.guardBroken = false;
    f1.tagCooldownSec = 0; f2.tagCooldownSec = 0;
    f1.blockedComboHits = 0; f2.blockedComboHits = 0;
    f1.comboCancelledOnBlock = false; f2.comboCancelledOnBlock = false;
    f1.hitstunFrames = 0; f2.hitstunFrames = 0;
    f1.blockstunFrames = 0; f2.blockstunFrames = 0;
    f1.knockdownFrames = 0; f2.knockdownFrames = 0;
    f1.currentMove = null; f2.currentMove = null;
    f1.temporalLockSec = 0; f2.temporalLockSec = 0;
    f1.frostFreezeSec = 0; f2.frostFreezeSec = 0;
    f1.chaosFreezeSec = 0; f2.chaosFreezeSec = 0;
    f1.frozenPoseState = null; f2.frozenPoseState = null;
    f1.animState = 'idle'; f2.animState = 'idle';
    this.clearChaosControl();
    if (!this.trainingConfig.autoRefillEnergy) {
      f1.energy = 0;
    } else {
      f1.energy = PROVISIONAL_BALANCE_CONFIG.maxEnergy;
    }
    if (!this.trainingConfig.autoRefillTransform) {
      f1.isTransformed = false;
      f1.transformGauge = 0;
      f1.transformRemainingSec = 0;
      f1.divineZeroUsedThisTransform = false;
    } else {
      f1.isTransformed = false;
      f1.transformGauge = PROVISIONAL_BALANCE_CONFIG.transformation.maxGauge;
      f1.transformRemainingSec = 0;
      f1.divineZeroUsedThisTransform = false;
    }
    f1.exeShieldRemainingSec = 0;
    f1.lightningShieldRemainingSec = 0;
    f1.nightmareShieldRemainingSec = 0;
    f1.genocideShieldRemainingSec = 0;
    f1.greatShieldRemainingSec = 0;
    f1.chaosShieldRemainingSec = 0;
  }

  private buildCpuContext(side: 1 | 2, self: FighterEntity, target: FighterEntity) {
    const settings = settingsService.getSettings();
    const reserve = this.getReserve(side);
    const incomingProj = this.projectiles.find(
      (p) => p.ownerSide !== side && Math.sign(p.vx) === Math.sign(self.x - p.x)
    );
    return {
      selfX: self.x,
      selfY: self.y,
      selfHp: self.hp,
      selfMaxHp: self.maxHp,
      selfEnergy: self.energy,
      selfGuard: self.guard,
      selfTransformGauge: self.transformGauge,
      selfIsTransformed: self.isTransformed,
      selfCharacterId: self.characterId,
      selfFacing: self.facing,
      selfInComboChain:
        self.currentMove !== null &&
        self.currentMove.canComboIntoNext === true &&
        self.stateFrame >= self.currentMove.startupFrames,
      selfIsAttacking: self.currentMove !== null,
      selfSuperFollowUpReady: self.superFollowUpTimer > 0,
      hasReservePartner: reserve !== null,
      reserveAlive: reserve ? reserve.hp > 0 : false,
      targetX: target.x,
      targetY: target.y,
      targetIsAttacking: target.currentMove !== null,
      incomingProjectileDist: incomingProj ? Math.abs(incomingProj.x - self.x) : null,
      difficulty: this.config.fixedDifficulty ?? settings.cpuDifficulty,
    };
  }

  private updateFighter(
    f: FighterEntity,
    opp: FighterEntity,
    input: PlayerInputFrame,
    dt: number
  ) {
    const cfg = PROVISIONAL_BALANCE_CONFIG;

    // Timers
    if (f.invulnFrames > 0) f.invulnFrames--;
    if (f.hitFlashFrames > 0) f.hitFlashFrames--;
    if (f.lightCounterFrames > 0) f.lightCounterFrames--;
    if (f.rhabdophobiaFrames > 0) f.rhabdophobiaFrames--;
    if (f.crimsonCounterFrames > 0) f.crimsonCounterFrames--;
    if (f.chaosCounterFrames > 0) f.chaosCounterFrames--;
    if (f.eddCounterFrames > 0) f.eddCounterFrames--;
    if (f.tomCounterFrames > 0) f.tomCounterFrames--;
    if (f.mattCounterFrames > 0) f.mattCounterFrames--;
    if (f.tordCounterFrames > 0) f.tordCounterFrames--;
    if (f.pikaloliCounterFrames > 0) f.pikaloliCounterFrames--;
    if (f.girlfriendCounterFrames > 0) f.girlfriendCounterFrames--;
    if (f.boyfriendCounterFrames > 0) f.boyfriendCounterFrames--;
    if (f.robertCounterFrames > 0) f.robertCounterFrames--;
    if (f.mitoriCounterFrames > 0) f.mitoriCounterFrames--;
    if (f.dillawCounterFrames > 0) f.dillawCounterFrames--;
    if (f.pinkuCounterFrames > 0) f.pinkuCounterFrames--;
    if (f.tabiCounterFrames > 0) f.tabiCounterFrames--;
    if (f.agotiCounterFrames > 0) f.agotiCounterFrames--;
    if (f.animBlendFrames > 0) {
      f.animBlendFrames--;
      if (f.animBlendFrames === 0) f.prevAnimState = null;
    }
    if (f.luminousBarrierSec > 0) f.luminousBarrierSec = Math.max(0, f.luminousBarrierSec - dt);
    if (f.superFollowUpTimer > 0) f.superFollowUpTimer = Math.max(0, f.superFollowUpTimer - dt);
    if (f.tagCooldownSec > 0) f.tagCooldownSec = Math.max(0, f.tagCooldownSec - dt);

    if (f.comboResetTimer > 0) {
      f.comboResetTimer -= dt;
      if (f.comboResetTimer <= 0) {
        f.comboDealtCount = 0;
      }
    }

    // Active Shield countdowns (Guard does NOT recharge while any Guard Shield is active!)
    if (
      f.exeShieldRemainingSec > 0 ||
      f.lightningShieldRemainingSec > 0 ||
      f.nightmareShieldRemainingSec > 0 ||
      f.genocideShieldRemainingSec > 0 ||
      f.greatShieldRemainingSec > 0 ||
      f.chaosShieldRemainingSec > 0
    ) {
      if (f.exeShieldRemainingSec > 0) {
        f.exeShieldRemainingSec = Math.max(0, f.exeShieldRemainingSec - dt);
      }
      if (f.lightningShieldRemainingSec > 0) {
        f.lightningShieldRemainingSec = Math.max(0, f.lightningShieldRemainingSec - dt);
      }
      if (f.nightmareShieldRemainingSec > 0) {
        f.nightmareShieldRemainingSec = Math.max(0, f.nightmareShieldRemainingSec - dt);
      }
      if (f.genocideShieldRemainingSec > 0) {
        f.genocideShieldRemainingSec = Math.max(0, f.genocideShieldRemainingSec - dt);
      }
      if (f.greatShieldRemainingSec > 0) {
        f.greatShieldRemainingSec = Math.max(0, f.greatShieldRemainingSec - dt);
      }
      if (f.chaosShieldRemainingSec > 0) {
        f.chaosShieldRemainingSec = Math.max(0, f.chaosShieldRemainingSec - dt);
      }
    } else if (f.animState !== 'block' && !f.guardBroken) {
      // Guard Gauge recharges automatically when not blocking and no Guard Shield is active
      f.guard = Math.min(cfg.guard.maxGuard, f.guard + cfg.guard.rechargePerSecond * dt);
    }

    // Track if defender held block during opponent's unblockableAfterStartup move startup
    if (opp.currentMove?.unblockableAfterStartup) {
      const oppStartup = opp.isTransformed
        ? Math.max(2, Math.round(opp.currentMove.startupFrames * cfg.transformation.exeStartupMultiplier))
        : opp.currentMove.startupFrames;
      if (opp.stateFrame <= oppStartup && input.held.block && !f.guardBroken) {
        f.blockedStartupMoveId = opp.currentMove.id;
      }
    } else if (f.blockedStartupMoveId) {
      f.blockedStartupMoveId = null;
    }

    // EXE Awakening continuous drain (10s duration; pauses while EXE Ultimate finishes so caster keeps full EXE strength)
    if (f.isTransformed && !f.revertTransformAfterUltimate) {
      f.transformRemainingSec = Math.max(0, f.transformRemainingSec - dt);
      f.transformGauge =
        (f.transformRemainingSec / cfg.transformation.approvedDurationSeconds) *
        cfg.transformation.maxGauge;
      if (f.transformRemainingSec <= 0) {
        if (f.currentMove?.isUltimate) {
          f.revertTransformAfterUltimate = true;
          f.transformGauge = 0;
        } else {
          f.isTransformed = false;
          f.transformGauge = 0;
          f.divineZeroUsedThisTransform = false;
          if (f.characterId === 'shadow') {
            this.emitShadowEmeraldDispersal(f);
          }
        }
      }
    }

    // Temporal Lock (Loid Up+Special time-stop freeze on confirmed hit) & Absolute Frost Freeze
    if (f.temporalLockSec > 0) {
      f.temporalLockSec = Math.max(0, f.temporalLockSec - dt);
      f.currentMove = null;
      f.vx = 0;
      f.vy = 0;
      f.animState = f.frozenPoseState || 'hit';
      if (f.temporalLockSec <= 0) {
        f.frozenPoseState = null;
        if (f.y >= STAGE_BOUNDS.groundY - 0.5 && f.hitstunFrames <= 0 && f.knockdownFrames <= 0) {
          f.animState = 'idle';
        }
      }
      return;
    }

    if (f.frostFreezeSec > 0) {
      f.frostFreezeSec = Math.max(0, f.frostFreezeSec - dt);
      f.currentMove = null;
      f.vx *= 0.72;
      if (f.y >= STAGE_BOUNDS.groundY - 0.5) {
        f.vy = 0;
      }
      f.animState = f.frozenPoseState || 'hit';
      if (f.frostFreezeSec <= 0) {
        f.frozenPoseState = null;
        if (f.y >= STAGE_BOUNDS.groundY - 0.5 && f.hitstunFrames <= 0 && f.knockdownFrames <= 0) {
          f.animState = 'idle';
        }
      }
      return;
    }

    // Shadow Chaos Control freeze: completely immobilizes opponent for exactly 5.0s while Shadow stays mobile
    if (
      f.chaosFreezeSec > 0 ||
      (this.chaosControlRemainingSec > 0 &&
        this.chaosControlCasterSide !== null &&
        this.chaosControlCasterSide !== f.side)
    ) {
      f.chaosFreezeSec =
        this.chaosControlRemainingSec > 0 && this.chaosControlCasterSide !== f.side
          ? this.chaosControlRemainingSec
          : Math.max(0, f.chaosFreezeSec - dt);
      f.currentMove = null;
      f.vx = 0;
      f.vy = 0;
      f.rhabdophobiaFrames = 0;
      f.crimsonCounterFrames = 0;
      f.chaosCounterFrames = 0;
      f.eddCounterFrames = 0;
      f.tomCounterFrames = 0;
      f.mattCounterFrames = 0;
      f.tordCounterFrames = 0;
      f.pikaloliCounterFrames = 0;
      f.girlfriendCounterFrames = 0;
      f.boyfriendCounterFrames = 0;
      f.robertCounterFrames = 0;
      f.mitoriCounterFrames = 0;
      f.dillawCounterFrames = 0;
      f.pinkuCounterFrames = 0;
      f.tabiCounterFrames = 0;
      f.agotiCounterFrames = 0;
      f.animState = f.frozenPoseState || 'idle';
      if (f.chaosFreezeSec <= 0) {
        f.frozenPoseState = null;
        if (f.y >= STAGE_BOUNDS.groundY - 0.5 && f.hitstunFrames <= 0 && f.knockdownFrames <= 0) {
          f.animState = 'idle';
        }
      }
      return;
    }

    // Knockdown / Hitstun / Blockstun / Guard Break handling
    if (f.guardBreakFrames > 0) {
      f.guardBreakFrames--;
      f.rhabdophobiaFrames = 0;
      f.crimsonCounterFrames = 0;
      f.chaosCounterFrames = 0;
      f.eddCounterFrames = 0;
      f.tomCounterFrames = 0;
      f.mattCounterFrames = 0;
      f.tordCounterFrames = 0;
      f.pikaloliCounterFrames = 0;
      f.girlfriendCounterFrames = 0;
      f.boyfriendCounterFrames = 0;
      f.robertCounterFrames = 0;
      f.mitoriCounterFrames = 0;
      f.dillawCounterFrames = 0;
      f.pinkuCounterFrames = 0;
      f.tabiCounterFrames = 0;
      f.agotiCounterFrames = 0;
      f.animState = 'hit';
      f.vx *= 0.85;
      this.applyPhysics(f, dt);
      if (f.guardBreakFrames === 0) {
        f.guardBroken = false;
        f.guard = cfg.guard.guardBreakResetAmount;
        f.animState = 'idle';
      }
      return;
    }

    if (f.knockdownFrames > 0) {
      f.knockdownFrames--;
      f.rhabdophobiaFrames = 0;
      f.crimsonCounterFrames = 0;
      f.chaosCounterFrames = 0;
      f.eddCounterFrames = 0;
      f.tomCounterFrames = 0;
      f.mattCounterFrames = 0;
      f.tordCounterFrames = 0;
      f.pikaloliCounterFrames = 0;
      f.girlfriendCounterFrames = 0;
      f.boyfriendCounterFrames = 0;
      f.robertCounterFrames = 0;
      f.mitoriCounterFrames = 0;
      f.dillawCounterFrames = 0;
      f.pinkuCounterFrames = 0;
      f.tabiCounterFrames = 0;
      f.agotiCounterFrames = 0;
      f.animState = f.knockdownFrames < 14 ? 'recovery' : 'knockdown';
      f.vx *= 0.88;
      this.applyPhysics(f, dt);
      if (f.knockdownFrames === 0) {
        f.comboCountReceived = 0;
        f.invulnFrames = 14;
        f.animState = 'idle';
      }
      return;
    }

    if (f.hitstunFrames > 0) {
      f.hitstunFrames--;
      f.rhabdophobiaFrames = 0;
      f.crimsonCounterFrames = 0;
      f.chaosCounterFrames = 0;
      f.eddCounterFrames = 0;
      f.tomCounterFrames = 0;
      f.mattCounterFrames = 0;
      f.tordCounterFrames = 0;
      f.pikaloliCounterFrames = 0;
      f.girlfriendCounterFrames = 0;
      f.boyfriendCounterFrames = 0;
      f.robertCounterFrames = 0;
      f.mitoriCounterFrames = 0;
      f.dillawCounterFrames = 0;
      f.pinkuCounterFrames = 0;
      f.tabiCounterFrames = 0;
      f.agotiCounterFrames = 0;
      f.animState = 'hit';
      f.currentMove = null;
      f.vx *= 0.88;
      this.applyPhysics(f, dt);
      if (f.hitstunFrames === 0 && f.y >= STAGE_BOUNDS.groundY) {
        f.comboCountReceived = 0;
        f.animState = 'idle';
      }
      return;
    }

    if (f.blockstunFrames > 0) {
      f.blockstunFrames--;
      f.animState = 'block';
      f.vx *= 0.82;
      this.applyPhysics(f, dt);
      if (f.blockstunFrames === 0) {
        f.animState = 'idle';
      }
      return;
    }

    const isGrounded = f.y >= STAGE_BOUNDS.groundY - 0.5;

    // Facing auto-update when idle/moving/crouching
    if (isGrounded && !f.currentMove && f.animState !== 'tag_entry') {
      if (opp.x > f.x + 8) f.facing = 1;
      else if (opp.x < f.x - 8) f.facing = -1;
    }

    // Active Move execution & Chain cancels
    if (f.currentMove) {
      f.stateFrame++;
      const move = f.currentMove;
      const startup = f.isTransformed
        ? Math.max(2, Math.round(move.startupFrames * cfg.transformation.exeStartupMultiplier))
        : move.startupFrames;
      const recovery = f.isTransformed
        ? Math.max(5, Math.round(move.recoveryFrames * cfg.transformation.exeRecoveryMultiplier))
        : move.recoveryFrames;
      const total = startup + move.activeFrames + recovery;
      f.stateTotalFrames = total;

      // Spawn projectile on first active frame (or staggered Bone Barrage / Chaos Spear Barrage / Akumu Fear / Determination waves)
      if (
        move.spawnsProjectile &&
        !move.spawnsBoneBarrage &&
        !move.spawnsChaosSpearBarrage &&
        f.stateFrame === startup
      ) {
        this.spawnProjectile(f, move);
      }
      if (move.spawnsBoneBarrage) {
        const isExe = Boolean(move.isExeVariant);
        const isSuper = move.id === 'papyrus_super_1';
        if (f.stateFrame === startup) {
          this.spawnBoneBarrageShot(f, move, f.y - 60, isExe, false);
        } else if (f.stateFrame === startup + (isExe ? 4 : 5)) {
          this.spawnBoneBarrageShot(f, move, f.y - 142, isExe, false);
        } else if (f.stateFrame === startup + (isExe || isSuper ? 8 : 10)) {
          this.spawnBoneBarrageShot(f, move, f.y - 102, isExe, false);
        } else if (isExe && f.stateFrame === startup + 12) {
          this.spawnBoneBarrageShot(f, move, f.y - 104, true, true);
        }
      }
      if (move.spawnsChaosSpearBarrage) {
        const isStorm = Boolean(move.isExeVariant);
        const isSuper = move.id === 'shadow_super_1' || move.id === 'shadow_tag_combo';
        if (f.stateFrame === startup) {
          this.spawnChaosSpearShot(f, move, f.y - 96, isStorm);
        } else if (f.stateFrame === startup + (isStorm ? 3 : 4)) {
          this.spawnChaosSpearShot(f, move, f.y - 122, isStorm);
        } else if (f.stateFrame === startup + (isStorm ? 6 : 8)) {
          this.spawnChaosSpearShot(f, move, f.y - 78, isStorm);
        } else if ((isStorm || isSuper) && f.stateFrame === startup + (isStorm ? 9 : 11)) {
          this.spawnChaosSpearShot(f, move, f.y - 108, isStorm);
        } else if (isStorm && f.stateFrame === startup + 12) {
          this.spawnChaosSpearShot(f, move, f.y - 88, true);
        }
      }
      if (move.chaosTeleportApproach && f.stateFrame === Math.max(1, startup - 1)) {
        const beforeX = f.x;
        const targetOffset = move.id === 'shadow_super_2' ? -opp.facing * 88 : opp.facing * 86;
        const desiredX = Math.max(
          STAGE_BOUNDS.minX,
          Math.min(STAGE_BOUNDS.maxX, opp.x + targetOffset)
        );
        this.pendingEffects.push({
          type: 'chaos_snap_fx',
          x: beforeX,
          y: f.y - 78,
          facing: f.facing,
          color: f.isTransformed ? '#facc15' : '#ef4444',
        });
        f.x = desiredX;
        f.facing = opp.x >= f.x ? 1 : -1;
        this.pendingEffects.push({
          type: 'chaos_snap_fx',
          x: f.x,
          y: f.y - 78,
          facing: f.facing,
          color: f.isTransformed ? '#facc15' : '#ef4444',
        });
        audioService.playSfx('chaos_snap');
      }
      if (move.triggersChaosControl && f.stateFrame === startup) {
        this.activateChaosControl(f, opp);
      }
      if (move.spawnsChaosBlastFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'chaos_blast_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 0),
          y: f.y - 82,
          facing: f.facing,
          color: f.isTransformed ? '#facc15' : '#ef4444',
        });
      }
      if (move.spawnsCosmicWave && f.stateFrame === startup) {
        this.spawnCosmicWaveShot(f, move, Boolean(move.isExeVariant));
      }
      if (move.cosmicTeleportBehind && f.stateFrame === Math.max(1, startup - 1)) {
        const beforeX = f.x;
        const desiredX = Math.max(
          STAGE_BOUNDS.minX,
          Math.min(STAGE_BOUNDS.maxX, opp.x - opp.facing * 86)
        );
        this.pendingEffects.push({
          type: 'cosmic_blast_fx',
          x: beforeX,
          y: f.y - 82,
          facing: f.facing,
          color: f.isTransformed ? '#c084fc' : '#7c3aed',
        });
        f.x = desiredX;
        f.facing = opp.x >= f.x ? 1 : -1;
        this.pendingEffects.push({
          type: 'cosmic_blast_fx',
          x: f.x,
          y: f.y - 82,
          facing: f.facing,
          color: f.isTransformed ? '#c084fc' : '#7c3aed',
        });
        audioService.playSfx('cosmic_rift');
      }
      if (move.agotiTeleportBehind && f.stateFrame === Math.max(1, startup - 1)) {
        const beforeX = f.x;
        const desiredX = Math.max(
          STAGE_BOUNDS.minX,
          Math.min(STAGE_BOUNDS.maxX, opp.x - opp.facing * 88)
        );
        const agotiAccent = f.skinId === 'anasxagoti' ? '#1ea055' : '#c02b30';
        this.pendingEffects.push({
          type: 'void_glitch_fx',
          x: beforeX,
          y: f.y - 84,
          facing: f.facing,
          color: agotiAccent,
        });
        f.x = desiredX;
        f.facing = opp.x >= f.x ? 1 : -1;
        this.pendingEffects.push({
          type: 'void_glitch_fx',
          x: f.x,
          y: f.y - 84,
          facing: f.facing,
          color: agotiAccent,
        });
        audioService.playSfx('projectile_fire');
      }
      if (move.spawnsCosmicRiftFx && f.stateFrame === startup) {
        const rCfg = PROVISIONAL_BALANCE_CONFIG.exetiorCosmicRift;
        const isExe = Boolean(move.isExeVariant);
        const targetX = Math.max(
          STAGE_BOUNDS.minX + 40,
          Math.min(STAGE_BOUNDS.maxX - 40, opp.x)
        );
        this.cosmicRifts.push({
          id: this.nextProjectileId++,
          ownerSide: f.side,
          x: targetX,
          y: STAGE_BOUNDS.groundY - 76,
          remainingFrames: rCfg.delayFrames,
          totalFrames: rCfg.delayFrames,
          radius: isExe ? rCfg.exeRadius : rCfg.radius,
          damage: isExe ? rCfg.exeCollapseDamage : rCfg.collapseDamage,
          chipDamage: isExe ? rCfg.exeChipDamage : rCfg.chipDamage,
          isExe,
        });
        this.pendingEffects.push({
          type: 'cosmic_rift_fx',
          x: targetX,
          y: STAGE_BOUNDS.groundY - 76,
          facing: f.facing,
          color: isExe ? '#e879f9' : '#7c3aed',
          label: isExe ? 'COSMIC COLLAPSE' : 'COSMIC RIFT',
        });
        audioService.playSfx('cosmic_rift');
      }
      if (move.spawnsCosmicEruptionFx && f.stateFrame === startup) {
        const rx = Math.max(
          STAGE_BOUNDS.minX + 36,
          Math.min(STAGE_BOUNDS.maxX - 36, f.x + f.facing * (move.hitbox.offsetX || 105))
        );
        this.pendingEffects.push({
          type: 'cosmic_eruption_fx',
          x: rx,
          y: STAGE_BOUNDS.groundY - 24,
          facing: f.facing,
          color: move.isExeVariant ? '#e879f9' : '#9333ea',
        });
        audioService.playSfx('cosmic_eruption');
      }
      if (move.spawnsCosmicBlastFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'cosmic_blast_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 0),
          y: f.y - 84,
          facing: f.facing,
          color: f.isTransformed ? '#c084fc' : '#7c3aed',
        });
      }
      if (move.spawnsDragonShockwave && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'dragon_shockwave_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 110),
          y: STAGE_BOUNDS.groundY - 22,
          facing: f.facing,
          color: f.skinId === 'exe' ? '#dc2626' : '#22c55e',
        });
        audioService.playSfx('heavy_hit');
      }
      if (move.spawnsColaDragonBeam && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'cola_dragon_beam',
          x: f.x + f.facing * 56,
          y: f.y - 96,
          facing: f.facing,
          color: f.skinId === 'exe' ? '#dc2626' : '#22c55e',
          label: 'COLA DRAGON BREAKER!',
        });
      }
      if (move.spawnsDemonShockwave && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'demon_shockwave_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 106),
          y: STAGE_BOUNDS.groundY - 22,
          facing: f.facing,
          color: '#a855f7',
        });
        audioService.playSfx('heavy_hit');
      }
      if (move.spawnsDemonBurst && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'demon_burst_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 76),
          y: f.y - 92,
          facing: f.facing,
          color: '#9333ea',
        });
      }
      if (move.spawnsDemonApocalypseFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'demon_apocalypse_fx',
          x: f.x + f.facing * 84,
          y: f.y - 96,
          facing: f.facing,
          color: '#a855f7',
          label: 'DEMON APOCALYPSE!',
        });
      }
      if (move.spawnsMirrorShatter && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'mirror_shatter_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 78),
          y: f.y - 90,
          facing: f.facing,
          color: '#c084fc',
        });
        audioService.playSfx('heavy_hit');
      }
      if (move.spawnsMirrorApocalypseFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'mirror_apocalypse_fx',
          x: f.x + f.facing * 86,
          y: f.y - 96,
          facing: f.facing,
          color: '#c084fc',
          label: 'MIRROR APOCALYPSE!',
        });
      }
      if (move.spawnsPistolShot) {
        // Trigger a single controlled muzzle flash (and non-tracking shot projectile on tactical specials)
        const shotFrame =
          move.isUltimate
            ? startup + Math.floor(move.activeFrames * 0.62)
            : move.id === 'tord_super_1' || move.id === 'tord_super_2'
              ? startup + Math.floor(move.activeFrames * 0.68)
              : startup;
        if (f.stateFrame === shotFrame) {
          this.pendingEffects.push({
            type: 'tactical_muzzle_fx',
            x: f.x + f.facing * 72,
            y: f.y - 96,
            facing: f.facing,
            color: '#facc15',
          });
          audioService.playSfx('heavy_hit');
          if (move.id === 'tord_sp_down') {
            this.projectiles.push({
              id: this.nextProjectileId++,
              ownerSide: f.side,
              characterId: 'tord',
              x: f.x + f.facing * 72,
              y: f.y - 96,
              vx: f.facing * 880,
              radius: 12,
              damage: move.damage,
              chipDamage: move.chipDamage,
              hitstunFrames: move.hitstunFrames,
              blockstunFrames: move.blockstunFrames,
              knockbackX: move.knockbackX,
              element: 'physical',
              ttlSec: 0.72,
              isPistolBullet: true,
            });
          }
        }
      }
      if (move.spawnsRedLeaderFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'red_leader_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 78),
          y: f.y - 92,
          facing: f.facing,
          color: '#dc2626',
        });
        audioService.playSfx('heavy_hit');
      }
      if (move.spawnsPixelBurst && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'pixel_burst_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 0),
          y: f.y - 84,
          facing: f.facing,
          color: move.isExeVariant ? '#e11d48' : '#ec4899',
        });
      }
      if (move.spawnsDigitalStar && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'digital_star_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 58),
          y: f.y - 98,
          facing: f.facing,
          color: '#22d3ee',
        });
      }
      if (move.spawnsYandereFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'yandere_slash_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 72),
          y: f.y - 88,
          facing: f.facing,
          color: '#e11d48',
        });
        audioService.playSfx('knife_slash');
      }
      if (move.spawnsInfernalBurst && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'infernal_burst_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 0),
          y: f.y - 88,
          facing: f.facing,
          color: move.isExeVariant ? '#991b1b' : '#dc2626',
        });
        audioService.playSfx('projectile_fire');
      }
      if (move.spawnsInfernalAfterimage && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'infernal_afterimage_fx',
          x: f.x,
          y: f.y - 88,
          facing: f.facing,
          color: '#dc2626',
        });
      }
      if (move.spawnsSonicBurst && f.stateFrame === startup) {
        const bfColor = f.characterId === 'boyfriend' ? this.getBoyfriendAccentColor(f) : '#38bdf8';
        this.pendingEffects.push({
          type: 'sonic_burst_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 0),
          y: f.y - 88,
          facing: f.facing,
          color: bfColor,
        });
        audioService.playSfx('projectile_fire');
      }
      if (move.spawnsSonicAfterimage && f.stateFrame === startup) {
        const bfColor = f.characterId === 'boyfriend' ? this.getBoyfriendAccentColor(f) : '#38bdf8';
        this.pendingEffects.push({
          type: 'sonic_afterimage_fx',
          x: f.x,
          y: f.y - 88,
          facing: f.facing,
          color: bfColor,
        });
      }
      if (move.spawnsBoyfriendUltimateFx && f.stateFrame === startup) {
        const bfColor = this.getBoyfriendAccentColor(f);
        this.pendingEffects.push({
          type: 'boyfriend_ultimate_fx',
          x: f.x + f.facing * 86,
          y: f.y - 92,
          facing: f.facing,
          color: bfColor,
        });
      }
      if (move.spawnsRedBlast && f.characterId === 'robert' && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'red_blast_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 64),
          y: f.y - 88,
          facing: f.facing,
          color: f.isTransformed ? '#ef4444' : '#dc2626',
        });
        if (f.isTransformed) {
          audioService.playSfx('projectile_fire');
        }
      }
      if (move.spawnsRobertUltimateFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'robert_ultimate_fx',
          x: f.x + f.facing * 88,
          y: f.y - 92,
          facing: f.facing,
          color: '#dc2626',
        });
      }
      if (move.spawnsGreenBlast && f.characterId === 'mitori' && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'green_blast_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 64),
          y: f.y - 88,
          facing: f.facing,
          color: f.isTransformed ? '#4ade80' : '#22c55e',
        });
        if (f.isTransformed) {
          audioService.playSfx('projectile_fire');
        }
      }
      if (move.spawnsMitoriUltimateFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'mitori_ultimate_fx',
          x: f.x + f.facing * 88,
          y: f.y - 92,
          facing: f.facing,
          color: '#22c55e',
        });
      }
      if (move.spawnsGoldenElectricFx && f.characterId === 'dillaw' && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'golden_electric_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 62),
          y: f.y - 88,
          facing: f.facing,
          color: '#facc15',
        });
        audioService.playSfx('projectile_fire');
      }
      if (move.spawnsDillawUltimateFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'dillaw_ultimate_fx',
          x: f.x + f.facing * 90,
          y: f.y - 92,
          facing: f.facing,
          color: '#facc15',
        });
      }
      if (move.spawnsYangireFx && f.characterId === 'pinku' && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'yangire_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 62),
          y: f.y - 88,
          facing: f.facing,
          color: '#dc2626',
        });
        audioService.playSfx('projectile_fire');
      }
      if (move.spawnsPinkuUltimateFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'pinku_ultimate_fx',
          x: f.x + f.facing * 90,
          y: f.y - 92,
          facing: f.facing,
          color: move.isExeVariant ? '#dc2626' : '#ec4899',
        });
      }
      if (move.spawnsGenocideFx && f.characterId === 'tabi' && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'genocide_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 62),
          y: f.y - 88,
          facing: f.facing,
          color: '#18181b',
        });
        audioService.playSfx('projectile_fire');
      }
      if (move.spawnsTabiUltimateFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'tabi_ultimate_fx',
          x: f.x + f.facing * 90,
          y: f.y - 92,
          facing: f.facing,
          color: move.isExeVariant ? '#18181b' : '#475569',
        });
      }
      if (move.spawnsVoidGlitchFx && f.characterId === 'agoti' && f.stateFrame === startup) {
        const agotiAccent = f.skinId === 'anasxagoti' ? '#1ea055' : '#c02b30';
        this.pendingEffects.push({
          type: 'void_glitch_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 62),
          y: f.y - 88,
          facing: f.facing,
          color: agotiAccent,
        });
        audioService.playSfx('projectile_fire');
      }
      if (move.spawnsAgotiUltimateFx && f.stateFrame === startup) {
        const agotiAccent = f.skinId === 'anasxagoti' ? '#1ea055' : '#c02b30';
        this.pendingEffects.push({
          type: 'agoti_ultimate_fx',
          x: f.x + f.facing * 90,
          y: f.y - 92,
          facing: f.facing,
          color: agotiAccent,
        });
      }
      if (move.spawnsBoneTrapFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'bone_trap_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 120),
          y: f.y - 14,
          facing: f.facing,
          color: move.isExeVariant ? '#38bdf8' : '#e2e8f0',
        });
      }
      if (move.spawnsBoneEruptionFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'bone_eruption_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 0),
          y: f.y - 10,
          facing: f.facing,
          color: move.isExeVariant ? '#38bdf8' : '#f8fafc',
        });
      }
      if (move.spawnsBonePrisonFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'bone_prison_fx',
          x: f.x + f.facing * (move.hitbox.offsetX || 126),
          y: f.y - 14,
          facing: f.facing,
          color: '#38bdf8',
        });
      }
      if (move.spawnsBoneApocalypseFx && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'bone_apocalypse_fx',
          x: f.x,
          y: f.y - 10,
          facing: f.facing,
          color: '#38bdf8',
        });
      }
      if (move.spawnsExeCrescentProjectile && f.stateFrame === startup) {
        this.spawnExeCrescentProjectile(f, move);
      }
      if (move.id === 'sotaku_exe_sp_b' && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'exe_frost_shockwave',
          x: f.x + f.facing * 60,
          y: f.y - 84,
          facing: f.facing,
          color: '#38bdf8',
        });
      }
      if (move.id === 'loid_exe_sp_b' && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'black_abyss_orb',
          x: f.x + f.facing * 66,
          y: f.y - 84,
          facing: f.facing,
          color: '#ef4444',
        });
      }
      if (move.id === 'chara_exe_sp_d' && f.stateFrame === startup) {
        this.pendingEffects.push({
          type: 'determination_burst_fx',
          x: f.x,
          y: f.y - 74,
          facing: f.facing,
          color: '#dc2626',
        });
      }
      if (
        move.spawnsSuperProjectiles &&
        (f.stateFrame === startup + 1 ||
          f.stateFrame === startup + 7 ||
          f.stateFrame === startup + 13)
      ) {
        this.spawnAkumuSuperProjectile(f, move, f.stateFrame === startup + 13);
      }

      // Apply forward/upward lunge on startup->active transition
      if (f.stateFrame === startup) {
        if (move.lungeX) {
          f.vx = move.lungeX * 3.2 * f.facing;
        }
        if (move.lungeY) {
          f.vy = move.lungeY;
        }
      } else {
        f.vx *= isGrounded ? 0.84 : 0.96;
      }

      // Buffer next finite chain hit during active/recovery (blocked after 3 blocked combo hits)
      if (move.canComboIntoNext && !f.comboCancelledOnBlock && f.stateFrame >= 3) {
        if (input.justPressed.light) f.queuedChain = 'light';
        else if (input.justPressed.heavy) f.queuedChain = 'heavy';
      }

      // Execute queued chain step as soon as active phase finishes
      if (
        f.queuedChain &&
        !f.comboCancelledOnBlock &&
        f.stateFrame > startup + move.activeFrames &&
        move.canComboIntoNext
      ) {
        const q = f.queuedChain;
        f.queuedChain = null;
        if (!isGrounded && q === 'light' && f.airChainStep < f.def.airLightChain.length) {
          this.startMove(f, f.def.airLightChain[f.airChainStep++], true);
          return;
        } else if (isGrounded && q === 'light' && f.lightChainStep < f.def.lightChain.length) {
          this.startMove(f, f.def.lightChain[f.lightChainStep++], true);
          return;
        } else if (isGrounded && q === 'heavy' && f.heavyChainStep < f.def.heavyChain.length) {
          this.startMove(f, f.def.heavyChain[f.heavyChainStep++], true);
          return;
        }
      }

      // Super-to-Special Follow-up (only when Super landed & fighter had >= 2 Energy beforehand)
      if (
        f.superFollowUpTimer > 0 &&
        input.justPressed.special &&
        f.energy > 0
      ) {
        const dir = input.directionRelative;
        const spec = f.isTransformed ? f.def.exeSpecials[dir] : f.def.specials[dir];
        f.energy = 0; // Consumes ALL remaining Energy per Section 8!
        f.superFollowUpTimer = 0;
        this.startMove(f, spec, true);
        this.pendingEffects.push({
          type: 'super_flash',
          x: f.x,
          y: f.y - 80,
          facing: f.facing,
          color: '#facc15',
          label: 'SUPER FOLLOW-UP!',
        });
        return;
      }

      this.applyPhysics(f, dt);
      if (f.stateFrame >= total) {
        f.currentMove = null;
        f.queuedChain = null;
        if (f.revertTransformAfterUltimate && move.isUltimate) {
          f.revertTransformAfterUltimate = false;
          f.isTransformed = false;
          f.transformGauge = 0;
          f.transformRemainingSec = 0;
          f.divineZeroUsedThisTransform = false;
          if (f.characterId === 'shadow') {
            this.emitShadowEmeraldDispersal(f);
          }
        }
        if (isGrounded) {
          f.lightChainStep = 0;
          f.heavyChainStep = 0;
          f.airChainStep = 0;
          f.blockedComboHits = 0;
          f.comboCancelledOnBlock = false;
          f.animState = 'idle';
        } else {
          f.comboCancelledOnBlock = false;
          f.animState = 'jump';
        }
      }
      return;
    }

    // ---- Neutral / Idle / Movement / Action Triggers ----

    // 1. EXE Awakening, Sotaku Divine Zero, Loid EXE Ultimate, Betty Akumu's Final Nightmare, or Chara Erase Everything
    // EXE Ultimate depends ONLY on remaining Transform Gauge and costs 0 Energy points!
    if (input.justPressed.transform && isGrounded) {
      if (
        f.isTransformed &&
        f.transformRemainingSec > 0 &&
        f.transformGauge > 0 &&
        !f.divineZeroUsedThisTransform
      ) {
        if (f.characterId === 'sotaku') {
          this.triggerSotakuDivineZero(f, opp);
          return;
        }
        if (f.characterId === 'loid') {
          this.triggerLoidExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'betty') {
          this.triggerBettyExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'chara') {
          this.triggerCharaExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'papyrus') {
          this.triggerPapyrusExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'shadow') {
          this.triggerShadowExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'exetior') {
          this.triggerExetiorExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'edd') {
          this.triggerEddExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'tom') {
          this.triggerTomExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'matt') {
          this.triggerMattExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'tord') {
          this.triggerTordExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'pikaloli') {
          this.triggerPikaLoliExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'girlfriend') {
          this.triggerGirlfriendExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'boyfriend') {
          this.triggerBoyfriendExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'robert') {
          this.triggerRobertExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'mitori') {
          this.triggerMitoriExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'dillaw') {
          this.triggerDillawExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'pinku') {
          this.triggerPinkuExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'tabi') {
          this.triggerTabiExeUltimate(f, opp);
          return;
        }
        if (f.characterId === 'agoti') {
          this.triggerAgotiExeUltimate(f, opp);
          return;
        }
      }
      if (!f.isTransformed && f.transformGauge >= cfg.transformation.maxGauge) {
        this.triggerExeAwakening(f);
        return;
      }
    }

    // 2. Tag 2v2 Actions (Tag button)
    if (
      this.config.format === 'tag2v2' &&
      input.justPressed.tag &&
      isGrounded &&
      f.tagCooldownSec <= 0
    ) {
      const handled = this.handleTagInput(f, opp, input.directionRelative);
      if (handled) return;
    }

    // 3. Character-Specific Shields (Down + Block when Guard Gauge is 100%)
    if (
      f.characterId === 'loid' &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.exeShieldRemainingSec <= 0
    ) {
      f.guard = 0;
      f.exeShieldRemainingSec = cfg.loidExeShield.durationSeconds;
      audioService.playSfx('exe_shield');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 78,
        facing: f.facing,
        color: '#ef4444',
        label: 'EXE SHIELD',
      });
    } else if (
      f.characterId === 'sotaku' &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.lightningShieldRemainingSec <= 0
    ) {
      f.guard = 0;
      f.lightningShieldRemainingSec = cfg.sotakuLightningShield.durationSeconds;
      audioService.playSfx('lightning_shield');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 78,
        facing: f.facing,
        color: '#38bdf8',
        label: 'LIGHTNING SHIELD',
      });
    } else if (
      f.characterId === 'betty' &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.nightmareShieldRemainingSec <= 0
    ) {
      f.guard = 0;
      f.nightmareShieldRemainingSec = cfg.bettyNightmareShield.durationSeconds;
      audioService.playSfx('fear_magic');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 78,
        facing: f.facing,
        color: '#ec4899',
        label: 'NIGHTMARE SHIELD',
      });
    } else if (
      f.characterId === 'chara' &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.genocideShieldRemainingSec <= 0
    ) {
      f.guard = 0;
      f.genocideShieldRemainingSec = cfg.charaGenocideShield.durationSeconds;
      audioService.playSfx('determination_burst');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 78,
        facing: f.facing,
        color: '#dc2626',
        label: 'GENOCIDE SHIELD',
      });
    } else if (
      f.characterId === 'papyrus' &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.greatShieldRemainingSec <= 0
    ) {
      f.guard = 0;
      f.greatShieldRemainingSec = cfg.papyrusGreatShield.durationSeconds;
      audioService.playSfx('bone_summon');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 78,
        facing: f.facing,
        color: '#38bdf8',
        label: 'GREAT SHIELD',
      });
    } else if (
      f.characterId === 'shadow' &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.chaosShieldRemainingSec <= 0
    ) {
      f.guard = 0;
      f.chaosShieldRemainingSec = cfg.shadowChaosShield.durationSeconds;
      audioService.playSfx('chaos_spear');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 78,
        facing: f.facing,
        color: '#ef4444',
        label: 'CHAOS SHIELD',
      });
    } else if (
      f.characterId === 'exetior' &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.exeShieldRemainingSec <= 0
    ) {
      // Uses Loid's exact established EXE Shield framework (5s, full guard consumed, can move/attack, no regen while active)
      f.guard = 0;
      f.exeShieldRemainingSec = cfg.loidExeShield.durationSeconds;
      audioService.playSfx('exe_shield');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 80,
        facing: f.facing,
        color: '#ef4444',
        label: 'EXE SHIELD',
      });
    } else if (
      f.characterId === 'edd' &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.exeShieldRemainingSec <= 0
    ) {
      // Reuses Loid's exact EXE Shield framework (5s, consumes full Guard Gauge, no regen while active)
      f.guard = 0;
      f.exeShieldRemainingSec = cfg.loidExeShield.durationSeconds;
      audioService.playSfx('exe_shield');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 78,
        facing: f.facing,
        color: f.skinId === 'exe' ? '#dc2626' : '#22c55e',
        label: 'EXE SHIELD',
      });
    } else if (
      (f.characterId === 'tom' ||
        f.characterId === 'matt' ||
        f.characterId === 'tord' ||
        f.characterId === 'pikaloli' ||
        f.characterId === 'girlfriend' ||
        f.characterId === 'boyfriend' ||
        f.characterId === 'robert' ||
        f.characterId === 'mitori' ||
        f.characterId === 'dillaw' ||
        f.characterId === 'pinku' ||
        f.characterId === 'tabi' ||
        f.characterId === 'agoti') &&
      isGrounded &&
      input.held.down &&
      input.held.block &&
      f.guard >= cfg.guard.maxGuard &&
      f.exeShieldRemainingSec <= 0
    ) {
      // Exact same universal EXE Shield system (5s, full guard consumed, allows attacking, no regen while active)
      // Visual-only variation per fighter (does NOT activate transformation).
      f.guard = 0;
      f.exeShieldRemainingSec = cfg.loidExeShield.durationSeconds;
      audioService.playSfx('exe_shield');
      this.pendingEffects.push({
        type: 'awakening_burst',
        x: f.x,
        y: f.y - 80,
        facing: f.facing,
        color:
          f.characterId === 'pikaloli'
            ? '#e11d48'
            : f.characterId === 'girlfriend' || f.characterId === 'robert'
              ? '#dc2626'
              : f.characterId === 'mitori'
                ? '#22c55e'
                : f.characterId === 'dillaw'
                  ? '#facc15'
                  : f.characterId === 'pinku'
                    ? '#db2777'
                    : f.characterId === 'tabi'
                      ? '#27272a'
                      : f.characterId === 'agoti'
                        ? f.skinId === 'anasxagoti'
                          ? '#1ea055'
                          : '#c02b30'
                        : f.characterId === 'boyfriend'
                          ? f.isTransformed
                            ? this.getBoyfriendAccentColor(f)
                            : '#38bdf8'
                          : '#ef4444',
        label:
          f.characterId === 'pikaloli'
            ? 'CRIMSON PIXEL SHIELD'
            : f.characterId === 'tabi'
              ? 'HOLLOW RAGE SHIELD'
              : f.characterId === 'agoti'
                ? 'BROKEN REALITY SHIELD'
                : 'EXE SHIELD',
      });
    }

    // 4. Block
    if (input.held.block && isGrounded && !f.guardBroken) {
      f.vx = 0;
      f.animState = 'block';
      this.applyPhysics(f, dt);
      return;
    }

    // 6. Super (Super 1 Neutral = 200E, Super 2 Forward = 200E, Ultimate Back = 300E)
    if (input.justPressed.super && isGrounded) {
      let level: 1 | 2 | 3 = 1;
      if (input.directionRelative === 'forward') level = 2;
      else if (input.directionRelative === 'back') level = 3;
      const baseSuper = f.def.supers[level];
      const cost = baseSuper.energyCost;
      if (f.energy >= cost) {
        const energyBefore = f.energy;
        f.energy -= cost;
        const superMove: MoveDefinition = {
          ...baseSuper,
          eligibleFollowUp: energyBefore >= cfg.superFollowUp.minimumEnergyBeforeSuper,
        };
        this.startMove(f, superMove, true);
        audioService.playSfx('super_flash');
        const accentColor =
          f.characterId === 'loid'
            ? '#ef4444'
            : f.characterId === 'betty'
              ? '#ec4899'
              : f.characterId === 'chara'
                ? '#dc2626'
                : f.characterId === 'papyrus'
                  ? '#38bdf8'
                  : f.characterId === 'shadow'
                    ? '#ef4444'
                    : f.characterId === 'edd'
                      ? f.skinId === 'exe'
                        ? '#dc2626'
                        : '#22c55e'
                      : f.characterId === 'tom'
                        ? '#3b82f6'
                        : f.characterId === 'matt'
                          ? '#a855f7'
                          : f.characterId === 'tord'
                            ? '#dc2626'
                            : f.characterId === 'pikaloli'
                              ? '#ec4899'
                              : f.characterId === 'girlfriend'
                                ? '#dc2626'
                                : f.characterId === 'boyfriend'
                                  ? this.getBoyfriendAccentColor(f)
                                  : f.characterId === 'robert'
                                    ? '#ef4444'
                                    : f.characterId === 'mitori'
                                      ? '#22c55e'
                                      : f.characterId === 'dillaw'
                                        ? '#facc15'
                                        : f.characterId === 'pinku'
                                          ? f.isTransformed
                                            ? '#dc2626'
                                            : '#f472b6'
                                          : f.characterId === 'tabi'
                                            ? f.isTransformed
                                              ? '#18181b'
                                              : '#64748b'
                                            : f.characterId === 'agoti'
                                              ? f.skinId === 'anasxagoti'
                                                ? '#1ea055'
                                                : '#c02b30'
                                              : '#facc15';
        if (superMove.cinematicTimeStopFrames && superMove.cinematicTimeStopFrames > 0) {
          this.cinematicTimeStopFrames = superMove.cinematicTimeStopFrames;
          this.cinematicCasterSide = f.side;
          this.pendingEffects.push({
            type: 'time_stop_flash',
            x: f.x,
            y: f.y - 86,
            facing: f.facing,
            color:
              f.characterId === 'betty'
                ? '#db2777'
                : f.characterId === 'loid' ||
                    f.characterId === 'chara' ||
                    f.characterId === 'shadow' ||
                    f.characterId === 'robert'
                  ? '#ef4444'
                  : f.characterId === 'mitori'
                    ? '#22c55e'
                    : f.characterId === 'dillaw'
                      ? '#facc15'
                      : f.characterId === 'pinku'
                        ? f.isTransformed
                          ? '#dc2626'
                          : '#f472b6'
                        : f.characterId === 'tabi'
                          ? f.isTransformed
                            ? '#18181b'
                            : '#64748b'
                          : f.characterId === 'agoti'
                            ? f.skinId === 'anasxagoti'
                              ? '#1ea055'
                              : '#c02b30'
                            : f.characterId === 'papyrus'
                      ? '#38bdf8'
                      : f.characterId === 'edd'
                        ? f.skinId === 'exe'
                          ? '#dc2626'
                          : '#22c55e'
                        : f.characterId === 'tom'
                          ? '#3b82f6'
                          : f.characterId === 'matt'
                            ? '#a855f7'
                            : f.characterId === 'tord'
                              ? '#dc2626'
                              : f.characterId === 'pikaloli'
                                ? '#ec4899'
                                : f.characterId === 'girlfriend'
                                  ? '#dc2626'
                                  : f.characterId === 'boyfriend'
                                    ? this.getBoyfriendAccentColor(f)
                                    : '#fef08a',
          });
        } else {
          this.hitstopFrames = 10;
        }
        this.pendingEffects.push({
          type: 'super_flash',
          x: f.x,
          y: f.y - 84,
          facing: f.facing,
          color: accentColor,
          label: `LV.${level} ${superMove.name.toUpperCase()}`,
        });
        return;
      }
    }

    // 7. Special (5 directions; costs 100E / 1 Energy Level; or Super Follow-up)
    if (input.justPressed.special && isGrounded) {
      const dir = input.directionRelative;
      const spec = f.isTransformed ? f.def.exeSpecials[dir] : f.def.specials[dir];
      const activateSpecState = () => {
        if (f.characterId === 'sotaku' && dir === 'down') {
          f.lightCounterFrames = cfg.sotakuLightCounter.counterWindowFrames;
        }
        if (f.characterId === 'chara' && spec.isCounter) {
          f.crimsonCounterFrames = cfg.charaCrimsonCounter.counterWindowFrames;
        }
        if (f.characterId === 'shadow' && spec.chaosCounterWindow) {
          f.chaosCounterFrames = cfg.shadowChaosCounter.counterWindowFrames;
        }
        if (f.characterId === 'edd' && spec.eddCounterWindow) {
          f.eddCounterFrames = cfg.eddCounter.counterWindowFrames;
          f.eddCounterIsExe = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'tom' && spec.tomCounterWindow) {
          f.tomCounterFrames = cfg.tomCounter.counterWindowFrames;
          f.tomCounterIsDemon = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'matt' && spec.mattCounterWindow) {
          f.mattCounterFrames = cfg.mattCounter.counterWindowFrames;
          f.mattCounterIsDemon = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'tord' && spec.tordCounterWindow) {
          f.tordCounterFrames = cfg.tordCounter.counterWindowFrames;
          f.tordCounterIsRedLeader = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'pikaloli' && spec.pikaloliCounterWindow) {
          f.pikaloliCounterFrames = cfg.pikaloliCounter.counterWindowFrames;
          f.pikaloliCounterIsYandere = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'girlfriend' && spec.girlfriendCounterWindow) {
          f.girlfriendCounterFrames = cfg.girlfriendCounter.counterWindowFrames;
          f.girlfriendCounterIsDemonic = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'boyfriend' && spec.boyfriendCounterWindow) {
          f.boyfriendCounterFrames = cfg.boyfriendCounter.counterWindowFrames;
          f.boyfriendCounterIsExe = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'robert' && spec.robertCounterWindow) {
          f.robertCounterFrames = cfg.robertCounter.counterWindowFrames;
          f.robertCounterIsTrueForm = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'mitori' && spec.mitoriCounterWindow) {
          f.mitoriCounterFrames = cfg.mitoriCounter.counterWindowFrames;
          f.mitoriCounterIsTrueForm = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'dillaw' && spec.dillawCounterWindow) {
          f.dillawCounterFrames = cfg.dillawCounter.counterWindowFrames;
          f.dillawCounterIsExe = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'pinku' && spec.pinkuCounterWindow) {
          f.pinkuCounterFrames = cfg.pinkuCounter.counterWindowFrames;
          f.pinkuCounterIsExe = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'tabi' && spec.tabiCounterWindow) {
          f.tabiCounterFrames = cfg.tabiCounter.counterWindowFrames;
          f.tabiCounterIsExe = Boolean(spec.isExeVariant);
        }
        if (f.characterId === 'agoti' && spec.agotiCounterWindow) {
          f.agotiCounterFrames = cfg.agotiCounter.counterWindowFrames;
          f.agotiCounterIsExe = Boolean(spec.isExeVariant);
        }
        if (spec.rhabdophobiaCounterWindow) {
          const st = f.isTransformed
            ? Math.max(2, Math.round(spec.startupFrames * cfg.transformation.exeStartupMultiplier))
            : spec.startupFrames;
          f.rhabdophobiaFrames = st + spec.activeFrames;
        }
      };

      if (f.superFollowUpTimer > 0 && f.energy > 0) {
        f.energy = 0;
        f.superFollowUpTimer = 0;
        activateSpecState();
        this.startMove(f, spec, true);
        return;
      } else if (f.energy >= spec.energyCost) {
        f.energy -= spec.energyCost;
        activateSpecState();
        this.startMove(f, spec, true);
        audioService.playSfx(
          spec.element === 'ice'
            ? 'ice_cast'
            : spec.element === 'light'
              ? 'projectile_light'
              : f.characterId === 'betty'
                ? 'fear_magic'
                : f.characterId === 'chara'
                  ? dir === 'down' || f.isTransformed
                    ? 'determination_burst'
                    : 'knife_slash'
                  : f.characterId === 'papyrus'
                    ? 'bone_summon'
                    : f.characterId === 'shadow'
                      ? dir === 'back' && !f.isTransformed
                        ? 'chaos_control'
                        : dir === 'down'
                          ? 'chaos_blast'
                          : dir === 'forward'
                            ? 'chaos_snap'
                            : 'chaos_spear'
                      : 'special'
        );
        return;
      }
    }

    // 8. Throw (Light + Heavy simultaneously; single forward throw only — no back throws)
    if (input.throwJustPressed && isGrounded) {
      this.startMove(f, f.def.forwardThrow);
      return;
    }

    // 9. Projectile
    if (input.justPressed.projectile && isGrounded) {
      this.startMove(f, f.def.projectileMove);
      audioService.playSfx(
        f.characterId === 'loid'
          ? 'projectile_fire'
          : f.characterId === 'betty'
            ? 'fear_magic'
            : f.characterId === 'chara'
              ? 'knife_slash'
              : f.characterId === 'papyrus'
                ? 'bone_summon'
                : f.characterId === 'shadow'
                  ? 'chaos_spear'
                  : 'projectile_light'
      );
      return;
    }

    // 10. Light Attack (Ground or Air finite chain)
    if (input.justPressed.light) {
      if (!isGrounded) {
        if (f.airChainStep < f.def.airLightChain.length) {
          if (f.airChainStep === 0) f.blockedComboHits = 0;
          this.startMove(f, f.def.airLightChain[f.airChainStep++]);
          return;
        }
      } else {
        f.lightChainStep = 0;
        f.blockedComboHits = 0;
        this.startMove(f, f.def.lightChain[f.lightChainStep++]);
        return;
      }
    }

    // 11. Heavy Attack (Ground finite chain)
    if (input.justPressed.heavy && isGrounded) {
      f.heavyChainStep = 0;
      f.blockedComboHits = 0;
      this.startMove(f, f.def.heavyChain[f.heavyChainStep++]);
      return;
    }

    // 12. Charge Energy (+ steady Transform Gauge trickle while charging Energy)
    if (input.held.charge && isGrounded) {
      f.vx = 0;
      f.animState = 'charge';
      f.energy = Math.min(
        cfg.maxEnergy,
        f.energy + cfg.energyGain.chargePerSecond * dt
      );
      if (!f.isTransformed) {
        f.transformGauge = Math.min(
          cfg.transformation.maxGauge,
          f.transformGauge + cfg.transformation.gainWhileChargingPerSecond * dt
        );
      }
      this.applyPhysics(f, dt);
      return;
    }

    // 13. Jump / Crouch / Walk
    if (isGrounded) {
      if (input.held.up) {
        f.vy = f.def.jumpVelocity;
        f.y -= 2;
        if (input.held.right) f.vx = f.def.walkForwardSpeed;
        else if (input.held.left) f.vx = -f.def.walkForwardSpeed;
        else f.vx = 0;
        f.animState = 'jump';
      } else if (input.held.down) {
        f.vx = 0;
        f.animState = 'crouch';
      } else if (input.held.right && !input.held.left) {
        const isForward = f.facing === 1;
        f.vx = isForward ? f.def.walkForwardSpeed : f.def.walkBackwardSpeed;
        f.animState = isForward ? 'walk_forward' : 'walk_backward';
      } else if (input.held.left && !input.held.right) {
        const isForward = f.facing === -1;
        f.vx = -(isForward ? f.def.walkForwardSpeed : f.def.walkBackwardSpeed);
        f.animState = isForward ? 'walk_forward' : 'walk_backward';
      } else {
        f.vx = 0;
        f.animState = 'idle';
      }
    } else {
      f.animState = 'jump';
    }

    this.applyPhysics(f, dt);
  }

  private startMove(f: FighterEntity, move: MoveDefinition, smoothBlend = false) {
    if (smoothBlend) {
      f.prevAnimState = f.animState;
      f.animBlendFrames = 5;
    } else {
      f.prevAnimState = null;
      f.animBlendFrames = 0;
    }
    // Clone so per-cast metadata doesn't mutate shared character definition
    f.currentMove = { ...move };
    f.comboCancelledOnBlock = false;
    f.animState = move.animState;
    f.stateFrame = 0;
    const mult = f.isTransformed
      ? PROVISIONAL_BALANCE_CONFIG.transformation.exeStartupMultiplier
      : 1;
    const rMult = f.isTransformed
      ? PROVISIONAL_BALANCE_CONFIG.transformation.exeRecoveryMultiplier
      : 1;
    f.stateTotalFrames =
      Math.max(2, Math.round(move.startupFrames * mult)) +
      move.activeFrames +
      Math.max(5, Math.round(move.recoveryFrames * rMult));
    f.moveHasHit = false;
    f.moveHitsDone = 0;
    f.queuedChain = null;
    if (move.invulnerableStartup) {
      f.invulnFrames = move.startupFrames + 4;
    }
    if (f.characterId === 'sotaku' && move.element !== 'fire' && move.element !== 'ice') {
      audioService.playSfx('sword_slash');
    } else if (
      f.characterId === 'betty' &&
      (move.id.includes('_h') || move.id.includes('l3') || move.id.includes('finisher') || move.id.includes('sp_'))
    ) {
      audioService.playSfx('scythe_slash');
    } else if (
      f.characterId === 'chara' &&
      (move.id.includes('_l2') ||
        move.id.includes('_l3') ||
        move.id.includes('finisher') ||
        move.id.includes('_h') ||
        move.id.includes('sp_') ||
        move.id.includes('super') ||
        move.id.includes('throw'))
    ) {
      audioService.playSfx('knife_slash');
    } else if (
      f.characterId === 'papyrus' &&
      (move.element === 'bone_magic' ||
        move.element === 'exe' ||
        move.id.includes('_l3') ||
        move.id.includes('finisher') ||
        move.id.includes('_h') ||
        move.id.includes('sp_') ||
        move.id.includes('super') ||
        move.id.includes('throw'))
    ) {
      audioService.playSfx('bone_summon');
    } else if (
      f.characterId === 'shadow' &&
      (move.element === 'chaos_energy' || move.element === 'exe' || move.id.includes('throw'))
    ) {
      audioService.playSfx(
        move.id.includes('down') || move.id.includes('h1') ? 'chaos_blast' : 'chaos_spear'
      );
    } else if (
      f.characterId === 'exetior' &&
      (move.element === 'cosmic_energy' || move.element === 'exe' || move.id.includes('throw'))
    ) {
      audioService.playSfx(
        move.id.includes('down') || move.id.includes('h_finisher')
          ? 'cosmic_eruption'
          : move.id.includes('sp_n')
            ? 'cosmic_wave'
            : 'cosmic_sphere'
      );
    }
  }

  private triggerExeAwakening(f: FighterEntity) {
    f.isTransformed = true;
    f.transformRemainingSec =
      PROVISIONAL_BALANCE_CONFIG.transformation.approvedDurationSeconds;
    f.divineZeroUsedThisTransform = false;
    f.invulnFrames = 26; // Activation protected from interruption
    f.animState = 'awakening';
    f.stateFrame = 0;
    f.stateTotalFrames = 24;
    f.currentMove = {
      id: `${f.characterId}_awakening`,
      name:
        f.characterId === 'betty'
          ? 'True Form Awakening'
          : f.characterId === 'chara'
            ? 'True Determination'
            : f.characterId === 'papyrus'
              ? 'Great Papyrus Unleashed'
              : f.characterId === 'shadow'
                ? 'Super Shadow'
                : f.characterId === 'exetior'
                  ? 'Super Exetior'
                  : f.characterId === 'edd'
                    ? 'Power Edd'
                    : f.characterId === 'tom'
                      ? 'Demon Tom'
                      : f.characterId === 'matt'
                        ? 'Mirror Demon'
                        : f.characterId === 'tord'
                          ? 'Red Leader'
                          : f.characterId === 'pikaloli'
                            ? 'Yandere Activated'
                            : f.characterId === 'girlfriend'
                              ? 'Demonic Awakening'
                              : f.characterId === 'boyfriend'
                                ? this.getBoyfriendFormName(f.skinId)
                                : f.characterId === 'robert' || f.characterId === 'mitori'
                                  ? 'True Form'
                                  : f.characterId === 'dillaw'
                                    ? 'Full Power'
                                    : f.characterId === 'pinku'
                                      ? 'Yangire Activated'
                                      : f.characterId === 'tabi'
                                        ? 'Ultimate Genocide'
                                        : f.characterId === 'agoti'
                                          ? 'Void Unleashed'
                                          : 'EXE Awakening',
      animState: 'awakening',
      startupFrames: 8,
      activeFrames: 6,
      recoveryFrames: 10,
      damage: 0,
      chipDamage: 0,
      hitstunFrames: 0,
      blockstunFrames: 0,
      knockbackX: 0,
      knockbackY: 0,
      hitbox: { offsetX: 0, offsetY: 0, width: 0, height: 0 },
      invulnerableStartup: true,
      element: 'exe',
      energyCost: 0,
    };
    audioService.playSfx(
      f.characterId === 'betty'
        ? 'fear_magic'
        : f.characterId === 'chara'
          ? 'determination_burst'
          : f.characterId === 'papyrus'
            ? 'bone_summon'
            : f.characterId === 'exetior'
              ? 'cosmic_blast'
              : 'awakening'
    );
    this.hitstopFrames = 10;
    this.pendingEffects.push({
      type: 'awakening_burst',
      x: f.x,
      y: f.y - 82,
      facing: f.facing,
      color:
        f.characterId === 'loid'
          ? '#ef4444'
          : f.characterId === 'betty'
            ? '#ec4899'
            : f.characterId === 'chara'
              ? '#dc2626'
              : f.characterId === 'papyrus'
                ? '#38bdf8'
                : f.characterId === 'exetior'
                  ? f.skinId === 'sonic'
                    ? '#94a3b8'
                    : '#a855f7'
                  : f.characterId === 'edd'
                    ? f.skinId === 'exe'
                      ? '#dc2626'
                      : '#22c55e'
                    : f.characterId === 'tom'
                      ? '#9333ea'
                      : f.characterId === 'matt'
                        ? '#a855f7'
                        : f.characterId === 'tord'
                          ? '#dc2626'
                          : f.characterId === 'pikaloli'
                            ? '#e11d48'
                            : f.characterId === 'girlfriend'
                              ? '#dc2626'
                              : f.characterId === 'boyfriend'
                                ? this.getBoyfriendAccentColor(f)
                                : f.characterId === 'robert'
                                  ? '#dc2626'
                                  : f.characterId === 'mitori'
                                    ? '#22c55e'
                                    : f.characterId === 'dillaw'
                                      ? '#facc15'
                                      : f.characterId === 'pinku'
                                        ? '#dc2626'
                                        : f.characterId === 'tabi'
                                          ? '#18181b'
                                          : f.characterId === 'agoti'
                                            ? f.skinId === 'anasxagoti'
                                              ? '#1ea055'
                                              : '#c02b30'
                                            : '#facc15',
      label:
        f.characterId === 'betty'
          ? 'TRUE FORM AWAKENING!'
          : f.characterId === 'chara'
            ? 'TRUE DETERMINATION!'
            : f.characterId === 'papyrus'
              ? 'GREAT PAPYRUS UNLEASHED!'
              : f.characterId === 'shadow'
                ? 'SUPER SHADOW!'
                : f.characterId === 'exetior'
                  ? 'SUPER EXETIOR!'
                  : f.characterId === 'edd'
                    ? 'POWER EDD!'
                    : f.characterId === 'tom'
                      ? 'DEMON TOM!'
                      : f.characterId === 'matt'
                        ? 'MIRROR DEMON!'
                        : f.characterId === 'tord'
                          ? 'RED LEADER!'
                          : f.characterId === 'pikaloli'
                            ? 'YANDERE ACTIVATED!'
                            : f.characterId === 'girlfriend'
                              ? 'DEMONIC AWAKENING!'
                              : f.characterId === 'boyfriend'
                                ? `${this.getBoyfriendFormName(f.skinId).toUpperCase()}!`
                                : f.characterId === 'robert' || f.characterId === 'mitori'
                                  ? 'TRUE FORM!'
                                  : f.characterId === 'dillaw'
                                    ? 'FULL POWER!'
                                    : f.characterId === 'pinku'
                                      ? 'YANGIRE ACTIVATED!'
                                      : f.characterId === 'tabi'
                                        ? 'ULTIMATE GENOCIDE!'
                                        : f.characterId === 'agoti'
                                          ? 'VOID UNLEASHED!'
                                          : 'EXE AWAKENING!',
    });
  }

  private triggerLoidExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Empties Transformation Gauge immediately, stays in EXE form until Ultimate finishes for max strength, then reverts to normal form!
    const uCfg = PROVISIONAL_BALANCE_CONFIG.loidExeUltimate;
    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;
    opp.blockedStartupMoveId = null;

    const loidUltMove: MoveDefinition = {
      id: 'loid_exe_ultimate',
      name: 'EXE Ultimate: Crimson Erasure',
      animState: 'divine_zero',
      startupFrames: uCfg.startupFrames,
      activeFrames: uCfg.activeFrames,
      recoveryFrames: uCfg.recoveryFrames,
      damage: uCfg.damage,
      chipDamage: uCfg.chipDamage,
      hitstunFrames: 46,
      blockstunFrames: 20,
      knockbackX: 410,
      knockbackY: -310,
      launches: true,
      knockdown: true,
      hitbox: { offsetX: 84, offsetY: -98, width: 196, height: 150 },
      lungeX: 130,
      invulnerableStartup: true,
      isUltimate: true,
      unblockableAfterStartup: true,
      cinematicTimeStopFrames: uCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 5,
      dualElementSequence: ['black_magic', 'crimson_fire', 'black_magic', 'crimson_fire', 'exe'],
    };
    this.startMove(f, loidUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = uCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 14;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 86,
      facing: f.facing,
      color: '#ef4444',
    });
    this.pendingEffects.push({
      type: 'loid_ultimate_burst',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 90,
      facing: f.facing,
      color: '#ef4444',
      label: 'EXE ULTIMATE: CRIMSON ERASURE!',
    });
  }

  private triggerSotakuDivineZero(f: FighterEntity, opp: FighterEntity) {
    // Empties Transformation Gauge immediately, stays in EXE form until Divine Zero finishes for max strength, then reverts to normal form!
    const dCfg = PROVISIONAL_BALANCE_CONFIG.sotakuDivineZero;
    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const divineMove: MoveDefinition = {
      id: 'sotaku_divine_zero',
      name: 'Divine Zero',
      animState: 'divine_zero',
      startupFrames: dCfg.startupFrames,
      activeFrames: dCfg.activeFrames,
      recoveryFrames: dCfg.recoveryFrames,
      damage: dCfg.damage,
      chipDamage: dCfg.chipDamage,
      hitstunFrames: 44,
      blockstunFrames: 22,
      knockbackX: 380,
      knockbackY: -280,
      launches: true,
      knockdown: true,
      hitbox: { offsetX: 74, offsetY: -96, width: 192, height: 148 },
      lungeX: 115,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: dCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 6,
      dualElementSequence: ['light', 'light', 'light', 'exe', 'light', 'exe'],
    };
    this.startMove(f, divineMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = dCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 14;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 86,
      facing: f.facing,
      color: '#fef08a',
    });
    this.pendingEffects.push({
      type: 'divine_zero_burst',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 90,
      facing: f.facing,
      color: '#fef08a',
      label: 'DIVINE ZERO!',
    });
  }

  private triggerBettyExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // True Form ONLY & depends only on remaining Transform Gauge (0 Energy cost); stays in True Form until Ultimate completes, then reverts!
    const bCfg = PROVISIONAL_BALANCE_CONFIG.bettyExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) return;

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const bettyUltMove: MoveDefinition = {
      id: 'betty_exe_ultimate',
      name: "Akumu's Final Nightmare",
      animState: 'divine_zero',
      startupFrames: bCfg.startupFrames,
      activeFrames: bCfg.activeFrames,
      recoveryFrames: bCfg.recoveryFrames,
      damage: bCfg.damage,
      chipDamage: bCfg.chipDamage,
      hitstunFrames: 52,
      blockstunFrames: 28,
      knockbackX: 440,
      knockbackY: -350,
      launches: true,
      knockdown: true,
      hitbox: { offsetX: 98, offsetY: -102, width: 214, height: 162 },
      lungeX: 165,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: bCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 6,
      dualElementSequence: ['fear_magic', 'fear_magic', 'black_magic', 'fear_magic', 'exe', 'exe'],
    };

    this.startMove(f, bettyUltMove, true);
    audioService.playSfx('fear_magic');
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = bCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 16;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 86,
      facing: f.facing,
      color: '#db2777',
    });
    this.pendingEffects.push({
      type: 'akumu_nightmare',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 92,
      facing: f.facing,
      color: '#ec4899',
      label: "AKUMU'S FINAL NIGHTMARE!",
    });
  }

  private triggerCharaExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // True Determination ONLY & depends only on remaining Transform Gauge (0 Energy cost); stays transformed until Erase Everything finishes, then reverts!
    const cCfg = PROVISIONAL_BALANCE_CONFIG.charaExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) return;

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const charaUltMove: MoveDefinition = {
      id: 'chara_exe_ultimate',
      name: 'Erase Everything',
      animState: 'divine_zero',
      startupFrames: cCfg.startupFrames,
      activeFrames: cCfg.activeFrames,
      recoveryFrames: cCfg.recoveryFrames,
      damage: cCfg.damage,
      chipDamage: cCfg.chipDamage,
      hitstunFrames: 52,
      blockstunFrames: 28,
      knockbackX: 460,
      knockbackY: -365,
      launches: true,
      knockdown: true,
      hitbox: { offsetX: 96, offsetY: -104, width: 212, height: 158 },
      lungeX: 190,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: cCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 6,
      dualElementSequence: ['crimson_fire', 'crimson_fire', 'crimson_fire', 'exe', 'exe', 'exe'],
    };

    this.startMove(f, charaUltMove, true);
    audioService.playSfx('determination_burst');
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = cCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 16;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 86,
      facing: f.facing,
      color: '#dc2626',
    });
    this.pendingEffects.push({
      type: 'erase_everything_slash',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 92,
      facing: f.facing,
      color: '#dc2626',
      label: 'EXE ULTIMATE: ERASE EVERYTHING!',
    });
  }

  private triggerPapyrusExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Great Papyrus Unleashed ONLY & depends only on remaining Transform Gauge (0 Energy cost); stays transformed until completion, then reverts!
    const pCfg = PROVISIONAL_BALANCE_CONFIG.papyrusExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) return;

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const papyrusUltMove: MoveDefinition = {
      id: 'papyrus_exe_ultimate',
      name: 'NYEH HEH HEH! THE UNSTOPPABLE PAPYRUS!',
      animState: 'divine_zero',
      startupFrames: pCfg.startupFrames,
      activeFrames: pCfg.activeFrames,
      recoveryFrames: pCfg.recoveryFrames,
      damage: pCfg.damage,
      chipDamage: pCfg.chipDamage,
      hitstunFrames: 52,
      blockstunFrames: 28,
      knockbackX: 465,
      knockbackY: -360,
      launches: true,
      knockdown: true,
      hitbox: { offsetX: 98, offsetY: -104, width: 220, height: 164 },
      lungeX: 185,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: pCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 6,
      dualElementSequence: ['bone_magic', 'bone_magic', 'exe', 'bone_magic', 'exe', 'exe'],
    };

    this.startMove(f, papyrusUltMove, true);
    audioService.playSfx('bone_summon');
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = pCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 16;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 86,
      facing: f.facing,
      color: '#38bdf8',
    });
    this.pendingEffects.push({
      type: 'great_papyrus_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 92,
      facing: f.facing,
      color: '#38bdf8',
      label: 'NYEH HEH HEH! THE UNSTOPPABLE PAPYRUS!',
    });
  }

  private activateChaosControl(caster: FighterEntity, opp: FighterEntity) {
    const duration = PROVISIONAL_BALANCE_CONFIG.shadowChaosControl.durationSeconds;
    this.chaosControlRemainingSec = duration;
    this.chaosControlCasterSide = caster.side;
    opp.chaosFreezeSec = duration;
    opp.frozenPoseState = opp.animState;
    opp.currentMove = null;
    opp.vx = 0;
    opp.vy = 0;
    audioService.playSfx('chaos_control');
    this.screenShakeFrames = 10;
    this.pendingEffects.push({
      type: 'chaos_control_wave',
      x: caster.x,
      y: caster.y - 84,
      facing: caster.facing,
      color: '#f8fafc',
      label: 'CHAOS CONTROL!',
    });
  }

  private triggerShadowExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Super Shadow: Chaos Comet Breaker — uses remaining Transform Gauge (0 Energy), stays in Super form until finished, then reverts!
    const sCfg = PROVISIONAL_BALANCE_CONFIG.shadowExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const shadowUltMove: MoveDefinition = {
      id: 'shadow_exe_ultimate',
      name: 'Super Shadow: Chaos Comet Breaker',
      animState: 'divine_zero',
      startupFrames: sCfg.startupFrames,
      activeFrames: sCfg.activeFrames,
      recoveryFrames: sCfg.recoveryFrames,
      damage: sCfg.damage,
      chipDamage: sCfg.chipDamage,
      hitstunFrames: 54,
      blockstunFrames: 28,
      knockbackX: 480,
      knockbackY: -380,
      launches: true,
      knockdown: true,
      chaosTeleportApproach: true,
      spawnsChaosBlastFx: true,
      hitbox: { offsetX: 88, offsetY: -102, width: 256, height: 176 },
      lungeX: 195,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: sCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 7,
      dualElementSequence: [
        'chaos_energy',
        'chaos_energy',
        'exe',
        'chaos_energy',
        'exe',
        'exe',
        'exe',
      ],
    };

    this.startMove(f, shadowUltMove, true);
    audioService.playSfx('chaos_blast');
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = sCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 18;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 86,
      facing: f.facing,
      color: '#facc15',
    });
    this.pendingEffects.push({
      type: 'chaos_comet_breaker_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#facc15',
      label: 'CHAOS COMET BREAKER!',
    });
  }

  private triggerExetiorExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Super Exetior: The Highest Annihilation — uses remaining Transform Gauge (0 Energy), stays in Super form until finished, then reverts!
    const eCfg = PROVISIONAL_BALANCE_CONFIG.exetiorExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const exetiorUltMove: MoveDefinition = {
      id: 'exetior_exe_ultimate',
      name: 'Super Exetior: The Highest Annihilation',
      animState: 'divine_zero',
      startupFrames: eCfg.startupFrames,
      activeFrames: eCfg.activeFrames,
      recoveryFrames: eCfg.recoveryFrames,
      damage: eCfg.damage,
      chipDamage: eCfg.chipDamage,
      hitstunFrames: 54,
      blockstunFrames: 28,
      knockbackX: 485,
      knockbackY: -390,
      launches: true,
      knockdown: true,
      cosmicTeleportBehind: true,
      spawnsCosmicBlastFx: true,
      hitbox: { offsetX: 88, offsetY: -108, width: 274, height: 184 },
      lungeX: 195,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: eCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 7,
      dualElementSequence: [
        'cosmic_energy',
        'cosmic_energy',
        'exe',
        'cosmic_energy',
        'exe',
        'exe',
        'exe',
      ],
    };

    this.startMove(f, exetiorUltMove, true);
    audioService.playSfx('cosmic_blast');
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = eCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 18;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#a855f7',
    });
    this.pendingEffects.push({
      type: 'cosmic_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 98,
      facing: f.facing,
      color: '#c084fc',
      label: 'THE HIGHEST ANNIHILATION!',
    });
  }

  private triggerEddExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Power Edd ONLY & uses remaining Transform Gauge (0 Energy); stays transformed until Ultimate finishes, then reverts!
    const eCfg = PROVISIONAL_BALANCE_CONFIG.eddExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const accent = f.skinId === 'exe' ? '#dc2626' : '#22c55e';
    const eddUltMove: MoveDefinition = {
      id: 'edd_exe_ultimate',
      name: 'Cola Dragon Breaker',
      animState: 'divine_zero',
      startupFrames: eCfg.startupFrames,
      activeFrames: eCfg.activeFrames,
      recoveryFrames: eCfg.recoveryFrames,
      damage: eCfg.damage,
      chipDamage: eCfg.chipDamage,
      hitstunFrames: 54,
      blockstunFrames: 28,
      knockbackX: 480,
      knockbackY: -365,
      launches: true,
      knockdown: true,
      spawnsColaDragonBeam: true,
      hitbox: { offsetX: 112, offsetY: -102, width: 310, height: 158 },
      lungeX: 140,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: eCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 7,
      dualElementSequence: [
        'cola_energy',
        'cola_energy',
        'exe',
        'cola_energy',
        'exe',
        'exe',
        'exe',
      ],
    };

    this.startMove(f, eddUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = eCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 18;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: accent,
    });
    this.pendingEffects.push({
      type: 'cola_dragon_beam',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: accent,
      label: 'COLA DRAGON BREAKER!',
    });
  }

  private triggerTomExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Demon Tom ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const tCfg = PROVISIONAL_BALANCE_CONFIG.tomExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const tomUltMove: MoveDefinition = {
      id: 'tom_exe_ultimate',
      name: 'Demon Apocalypse',
      animState: 'divine_zero',
      startupFrames: tCfg.startupFrames,
      activeFrames: tCfg.activeFrames,
      recoveryFrames: tCfg.recoveryFrames,
      damage: tCfg.damage,
      chipDamage: tCfg.chipDamage,
      hitstunFrames: 54,
      blockstunFrames: 28,
      knockbackX: 505,
      knockbackY: -380,
      launches: true,
      knockdown: true,
      spawnsDemonApocalypseFx: true,
      hitbox: { offsetX: 102, offsetY: -98, width: 256, height: 158 },
      lungeX: 235,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: tCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 7,
    };

    this.startMove(f, tomUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = tCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#a855f7',
    });
    this.pendingEffects.push({
      type: 'demon_apocalypse_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#9333ea',
      label: 'DEMON APOCALYPSE!',
    });
  }

  private triggerMattExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Mirror Demon ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const mCfg = PROVISIONAL_BALANCE_CONFIG.mattExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const mattUltMove: MoveDefinition = {
      id: 'matt_exe_ultimate',
      name: 'Mirror Apocalypse',
      animState: 'divine_zero',
      startupFrames: mCfg.startupFrames,
      activeFrames: mCfg.activeFrames,
      recoveryFrames: mCfg.recoveryFrames,
      damage: mCfg.damage,
      chipDamage: mCfg.chipDamage,
      hitstunFrames: 52,
      blockstunFrames: 27,
      knockbackX: 495,
      knockbackY: -365,
      launches: true,
      knockdown: true,
      spawnsMirrorApocalypseFx: true,
      hitbox: { offsetX: 100, offsetY: -98, width: 252, height: 156 },
      lungeX: 245,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: mCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 8,
    };

    this.startMove(f, mattUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = mCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#c084fc',
    });
    this.pendingEffects.push({
      type: 'mirror_apocalypse_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#c084fc',
      label: 'MIRROR APOCALYPSE!',
    });
  }

  private triggerTordExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Red Leader ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const tCfg = PROVISIONAL_BALANCE_CONFIG.tordExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const tordUltMove: MoveDefinition = {
      id: 'tord_exe_ultimate',
      name: 'Red Leader: Total Annihilation',
      animState: 'divine_zero',
      startupFrames: tCfg.startupFrames,
      activeFrames: tCfg.activeFrames,
      recoveryFrames: tCfg.recoveryFrames,
      damage: tCfg.damage,
      chipDamage: tCfg.chipDamage,
      hitstunFrames: 54,
      blockstunFrames: 28,
      knockbackX: 505,
      knockbackY: -365,
      launches: true,
      knockdown: true,
      spawnsRedLeaderFx: true,
      hitbox: { offsetX: 102, offsetY: -98, width: 256, height: 158 },
      lungeX: 250,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: tCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 9,
    };

    this.startMove(f, tordUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = tCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 22;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#dc2626',
    });
    this.pendingEffects.push({
      type: 'red_leader_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#dc2626',
      label: 'TOTAL ANNIHILATION!',
    });
  }

  private emitShadowEmeraldDispersal(f: FighterEntity) {
    // Strictly visual dispersal when Shadow exits Super Shadow (no gauge/duration change)
    this.pendingEffects.push({
      type: 'shadow_emerald_dispersal',
      x: f.x,
      y: f.y - 86,
      facing: f.facing,
      color: '#facc15',
    });
  }

  private triggerPikaLoliExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Yandere Activated ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const pCfg = PROVISIONAL_BALANCE_CONFIG.pikaloliExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const pikaloliUltMove: MoveDefinition = {
      id: 'pikaloli_exe_ultimate',
      name: 'Yandere Activated: Love Me Forever',
      animState: 'divine_zero',
      startupFrames: pCfg.startupFrames,
      activeFrames: pCfg.activeFrames,
      recoveryFrames: pCfg.recoveryFrames,
      damage: pCfg.damage,
      chipDamage: pCfg.chipDamage,
      hitstunFrames: 52,
      blockstunFrames: 26,
      knockbackX: 485,
      knockbackY: -345,
      launches: true,
      knockdown: true,
      usesKnife: true,
      spawnsYandereFx: true,
      hitbox: { offsetX: 98, offsetY: -96, width: 248, height: 154 },
      lungeX: 242,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: pCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 9,
    };

    this.startMove(f, pikaloliUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = pCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#e11d48',
    });
    this.pendingEffects.push({
      type: 'yandere_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#e11d48',
      label: 'LOVE ME FOREVER!',
    });
  }

  private triggerGirlfriendExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Demonic Awakening ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const gCfg = PROVISIONAL_BALANCE_CONFIG.girlfriendExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const gfUltMove: MoveDefinition = {
      id: 'girlfriend_exe_ultimate',
      name: "Demonic Girlfriend: Hell's Final Encore",
      animState: 'divine_zero',
      startupFrames: gCfg.startupFrames,
      activeFrames: gCfg.activeFrames,
      recoveryFrames: gCfg.recoveryFrames,
      damage: gCfg.damage,
      chipDamage: gCfg.chipDamage,
      hitstunFrames: 52,
      blockstunFrames: 26,
      knockbackX: 490,
      knockbackY: -350,
      launches: true,
      knockdown: true,
      spawnsInfernalBurst: true,
      spawnsInfernalAfterimage: true,
      spawnsDemonicUltimateFx: true,
      hitbox: { offsetX: 100, offsetY: -98, width: 254, height: 158 },
      lungeX: 244,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: gCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 9,
    };

    this.startMove(f, gfUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = gCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#dc2626',
    });
    this.pendingEffects.push({
      type: 'demonic_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 98,
      facing: f.facing,
      color: '#dc2626',
      label: "HELL'S FINAL ENCORE!",
    });
  }

  private getBoyfriendForm(skinId: SkinId): 'super' | 'psycho' | 'demon' | 'electric_neo' {
    if (skinId === 'timeskip') return 'psycho';
    if (skinId === 'ydc') return 'demon';
    if (skinId === 'pokeboy' || skinId === 'neojayden') return 'electric_neo';
    return 'super';
  }

  private getBoyfriendFormName(skinId: SkinId): string {
    const form = this.getBoyfriendForm(skinId);
    if (form === 'psycho') return 'Psycho Boyfriend';
    if (form === 'demon') return 'Demon Boyfriend';
    if (form === 'electric_neo') return 'Electric Neo';
    return 'Super Boyfriend';
  }

  private getBoyfriendFinisherLabel(skinId: SkinId): string {
    const form = this.getBoyfriendForm(skinId);
    if (form === 'psycho') return 'PSYCHO BREAK FINALE!';
    if (form === 'demon') return 'INFERNAL FINAL BEAT!';
    if (form === 'electric_neo') return 'ELECTRIC NEO OVERDRIVE!';
    return 'GOLDEN FINAL BEAT!';
  }

  private getBoyfriendAccentColor(f: FighterEntity): string {
    if (!f.isTransformed) return '#38bdf8';
    const form = this.getBoyfriendForm(f.skinId);
    if (form === 'psycho') return '#ef4444';
    if (form === 'demon') return '#dc2626';
    if (form === 'electric_neo') return '#22d3ee';
    return '#facc15';
  }

  private triggerBoyfriendExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Transformed ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const bCfg = PROVISIONAL_BALANCE_CONFIG.boyfriendExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    const accent = this.getBoyfriendAccentColor(f);
    const finisherLabel = this.getBoyfriendFinisherLabel(f.skinId);

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const bfUltMove: MoveDefinition = {
      id: 'boyfriend_exe_ultimate',
      name: `Final Form Beatdown: ${finisherLabel.replace('!', '')}`,
      animState: 'divine_zero',
      startupFrames: bCfg.startupFrames,
      activeFrames: bCfg.activeFrames,
      recoveryFrames: bCfg.recoveryFrames,
      damage: bCfg.damage,
      chipDamage: bCfg.chipDamage,
      hitstunFrames: 50,
      blockstunFrames: 25,
      knockbackX: 476,
      knockbackY: -338,
      launches: true,
      knockdown: true,
      spawnsSonicBurst: true,
      spawnsSonicAfterimage: true,
      spawnsBoyfriendUltimateFx: true,
      usesBoyfriendGuitar: true,
      hitbox: { offsetX: 100, offsetY: -98, width: 248, height: 152 },
      lungeX: 242,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: bCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 9,
    };

    this.startMove(f, bfUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = bCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 19;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: accent,
    });
    this.pendingEffects.push({
      type: 'boyfriend_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: accent,
      label: finisherLabel,
    });
  }

  private triggerRobertExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // True Form ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion! NO pistol, ALL Red Blast!
    const rCfg = PROVISIONAL_BALANCE_CONFIG.robertExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const robertUltMove: MoveDefinition = {
      id: 'robert_exe_ultimate',
      name: 'Robert: TRUE FORM ANNIHILATION',
      animState: 'divine_zero',
      startupFrames: rCfg.startupFrames,
      activeFrames: rCfg.activeFrames,
      recoveryFrames: rCfg.recoveryFrames,
      damage: rCfg.damage,
      chipDamage: rCfg.chipDamage,
      hitstunFrames: 50,
      blockstunFrames: 25,
      knockbackX: 482,
      knockbackY: -346,
      launches: true,
      knockdown: true,
      spawnsRedBlast: true,
      spawnsRobertUltimateFx: true,
      hitbox: { offsetX: 100, offsetY: -98, width: 254, height: 156 },
      lungeX: 246,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: rCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 9,
    };

    this.startMove(f, robertUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = rCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#dc2626',
    });
    this.pendingEffects.push({
      type: 'robert_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#dc2626',
      label: 'TRUE FORM RED BLAST!',
    });
  }

  private triggerMitoriExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // True Form ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion! NO knife, claws/wings/tail/Green Blast!
    const mCfg = PROVISIONAL_BALANCE_CONFIG.mitoriExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const mitoriUltMove: MoveDefinition = {
      id: 'mitori_exe_ultimate',
      name: 'Mitori: TRUE FORM ANNIHILATION',
      animState: 'divine_zero',
      startupFrames: mCfg.startupFrames,
      activeFrames: mCfg.activeFrames,
      recoveryFrames: mCfg.recoveryFrames,
      damage: mCfg.damage,
      chipDamage: mCfg.chipDamage,
      hitstunFrames: 50,
      blockstunFrames: 25,
      knockbackX: 482,
      knockbackY: -346,
      launches: true,
      knockdown: true,
      spawnsGreenBlast: true,
      spawnsMitoriUltimateFx: true,
      hitbox: { offsetX: 100, offsetY: -98, width: 254, height: 156 },
      lungeX: 248,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: mCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 9,
    };

    this.startMove(f, mitoriUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = mCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#22c55e',
    });
    this.pendingEffects.push({
      type: 'mitori_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#22c55e',
      label: 'TRUE FORM GREEN BLAST!',
    });
  }

  private triggerDillawExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Full Power ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const dCfg = PROVISIONAL_BALANCE_CONFIG.dillawExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const dillawUltMove: MoveDefinition = {
      id: 'dillaw_exe_ultimate',
      name: "Dillaw: Golden Crew's Final Judgment",
      animState: 'divine_zero',
      startupFrames: dCfg.startupFrames,
      activeFrames: dCfg.activeFrames,
      recoveryFrames: dCfg.recoveryFrames,
      damage: dCfg.damage,
      chipDamage: dCfg.chipDamage,
      hitstunFrames: 48,
      blockstunFrames: 24,
      knockbackX: 465,
      knockbackY: -330,
      launches: true,
      knockdown: true,
      spawnsGoldenElectricFx: true,
      spawnsDillawUltimateFx: true,
      hitbox: { offsetX: 102, offsetY: -98, width: 248, height: 150 },
      lungeX: 236,
      invulnerableStartup: true,
      isUltimate: true,
      cinematicTimeStopFrames: dCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 9,
    };

    this.startMove(f, dillawUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = dCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#facc15',
    });
    this.pendingEffects.push({
      type: 'dillaw_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#facc15',
      label: "GOLDEN CREW'S FINAL JUDGMENT!",
    });
  }

  private triggerPinkuExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Yangire Activated ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const pCfg = PROVISIONAL_BALANCE_CONFIG.pinkuExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const pinkuUltMove: MoveDefinition = {
      id: 'pinku_exe_ultimate',
      name: "Pinku: Yangire's Final Smile",
      animState: 'divine_zero',
      startupFrames: pCfg.startupFrames,
      activeFrames: pCfg.activeFrames,
      recoveryFrames: pCfg.recoveryFrames,
      damage: pCfg.damage,
      chipDamage: pCfg.chipDamage,
      hitstunFrames: 48,
      blockstunFrames: 24,
      knockbackX: 468,
      knockbackY: -332,
      launches: true,
      knockdown: true,
      usesPinkuKnife: true,
      spawnsYangireFx: true,
      spawnsPinkuUltimateFx: true,
      hitbox: { offsetX: 102, offsetY: -98, width: 248, height: 150 },
      lungeX: 238,
      invulnerableStartup: true,
      isUltimate: true,
      isExeVariant: true,
      cinematicTimeStopFrames: pCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 9,
    };

    this.startMove(f, pinkuUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = pCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#dc2626',
    });
    this.pendingEffects.push({
      type: 'pinku_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#dc2626',
      label: "YANGIRE'S FINAL SMILE!",
    });
  }

  private triggerTabiExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Ultimate Genocide ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const tCfg = PROVISIONAL_BALANCE_CONFIG.tabiExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const tabiUltMove: MoveDefinition = {
      id: 'tabi_exe_ultimate',
      name: 'Ultimate Genocide: No Mercy',
      animState: 'divine_zero',
      startupFrames: tCfg.startupFrames,
      activeFrames: tCfg.activeFrames,
      recoveryFrames: tCfg.recoveryFrames,
      damage: tCfg.damage,
      chipDamage: tCfg.chipDamage,
      hitstunFrames: 48,
      blockstunFrames: 24,
      knockbackX: 472,
      knockbackY: -336,
      launches: true,
      knockdown: true,
      usesTabiKnife: true,
      spawnsGenocideFx: true,
      spawnsTabiUltimateFx: true,
      hitbox: { offsetX: 102, offsetY: -98, width: 252, height: 152 },
      lungeX: 244,
      invulnerableStartup: true,
      isUltimate: true,
      isExeVariant: true,
      cinematicTimeStopFrames: tCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 10,
    };

    this.startMove(f, tabiUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = tCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: '#18181b',
    });
    this.pendingEffects.push({
      type: 'tabi_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: '#18181b',
      label: 'ULTIMATE GENOCIDE: NO MERCY!',
    });
  }

  private triggerAgotiExeUltimate(f: FighterEntity, opp: FighterEntity) {
    // Void Unleashed ONLY & 0 Energy cost; consumes remaining Transform Gauge and reverts after completion!
    const aCfg = PROVISIONAL_BALANCE_CONFIG.agotiExeUltimate;
    if (!f.isTransformed || f.transformGauge <= 0 || f.transformRemainingSec <= 0) {
      return;
    }

    const agotiAccent = f.skinId === 'anasxagoti' ? '#1ea055' : '#c02b30';
    f.transformGauge = 0;
    f.transformRemainingSec = 0;
    f.isTransformed = true;
    f.revertTransformAfterUltimate = true;
    f.divineZeroUsedThisTransform = true;

    const agotiUltMove: MoveDefinition = {
      id: 'agoti_exe_ultimate',
      name: 'Screen Demon — Total Void',
      animState: 'divine_zero',
      startupFrames: aCfg.startupFrames,
      activeFrames: aCfg.activeFrames,
      recoveryFrames: aCfg.recoveryFrames,
      damage: aCfg.damage,
      chipDamage: aCfg.chipDamage,
      hitstunFrames: 48,
      blockstunFrames: 24,
      knockbackX: 478,
      knockbackY: -342,
      launches: true,
      knockdown: true,
      agotiTeleportBehind: true,
      spawnsVoidGlitchFx: true,
      spawnsAgotiUltimateFx: true,
      hitbox: { offsetX: 104, offsetY: -98, width: 258, height: 156 },
      lungeX: 250,
      invulnerableStartup: true,
      isUltimate: true,
      isExeVariant: true,
      cinematicTimeStopFrames: aCfg.cinematicTimeStopFrames,
      element: 'exe',
      energyCost: 0,
      multiHitCount: 10,
    };

    this.startMove(f, agotiUltMove, true);
    audioService.playSfx('divine_zero');
    this.cinematicTimeStopFrames = aCfg.cinematicTimeStopFrames;
    this.cinematicCasterSide = f.side;
    this.screenShakeFrames = 20;
    this.pendingEffects.push({
      type: 'time_stop_flash',
      x: f.x,
      y: f.y - 88,
      facing: f.facing,
      color: agotiAccent,
    });
    this.pendingEffects.push({
      type: 'agoti_ultimate_fx',
      x: (f.x + opp.x) * 0.5,
      y: f.y - 96,
      facing: f.facing,
      color: agotiAccent,
      label: 'SCREEN DEMON — TOTAL VOID!',
    });
  }

  private handleTagInput(
    f: FighterEntity,
    opp: FighterEntity,
    dir: DirectionInput
  ): boolean {
    const reserve = this.getReserve(f.side);
    if (!reserve || reserve.hp <= 0) return false;
    const costs = PROVISIONAL_BALANCE_CONFIG.tagCosts;

    // Basic Tag (Free)
    if (dir === 'neutral' || dir === 'up') {
      this.performBasicTagSwitch(f.side);
      return true;
    }

    // Forward + Tag: Assist (1 Energy)
    if (dir === 'forward' && f.energy >= costs.assist) {
      f.energy -= costs.assist;
      f.tagCooldownSec = 2.0;
      const move = reserve.def.assistMove;
      this.assistActors.push({
        side: f.side,
        characterId: reserve.characterId,
        skinId: reserve.skinId,
        x: f.x - f.facing * 75,
        y: STAGE_BOUNDS.groundY,
        facing: f.facing,
        animState: 'assist',
        mode: 'assist',
        elapsedFrames: 0,
        totalFrames: move.startupFrames + move.activeFrames + move.recoveryFrames,
        move,
        hasHit: false,
        exeShieldActive: false,
        luminousBarrierActive: false,
      });
      audioService.playSfx(
        reserve.characterId === 'chara'
          ? 'knife_slash'
          : reserve.characterId === 'papyrus'
            ? 'bone_summon'
            : reserve.characterId === 'shadow'
              ? 'chaos_spear'
              : reserve.characterId === 'exetior'
                ? 'cosmic_wave'
                : 'tag_switch'
      );
      this.pendingEffects.push({
        type: 'tag_flash',
        x: f.x - f.facing * 60,
        y: f.y - 76,
        facing: f.facing,
        color:
          reserve.characterId === 'loid' ||
          reserve.characterId === 'chara' ||
          reserve.characterId === 'shadow'
            ? '#ef4444'
            : reserve.characterId === 'betty'
              ? '#ec4899'
              : reserve.characterId === 'papyrus'
                ? '#38bdf8'
                : reserve.characterId === 'exetior'
                  ? '#7c3aed'
                  : reserve.characterId === 'edd'
                    ? reserve.skinId === 'exe'
                      ? '#dc2626'
                      : '#22c55e'
                    : reserve.characterId === 'tom'
                      ? '#3b82f6'
                      : reserve.characterId === 'matt'
                        ? '#a855f7'
                        : reserve.characterId === 'tord'
                          ? '#dc2626'
                          : reserve.characterId === 'pikaloli'
                            ? '#ec4899'
                            : reserve.characterId === 'girlfriend'
                              ? '#dc2626'
                              : reserve.characterId === 'boyfriend'
                                ? '#38bdf8'
                                : reserve.characterId === 'robert'
                                  ? '#ef4444'
                                  : reserve.characterId === 'mitori'
                                    ? '#22c55e'
                                    : reserve.characterId === 'dillaw'
                                      ? '#facc15'
                                      : reserve.characterId === 'pinku'
                                        ? '#f472b6'
                                        : reserve.characterId === 'tabi'
                                          ? '#64748b'
                                          : reserve.characterId === 'agoti'
                                            ? reserve.skinId === 'anasxagoti'
                                              ? '#1ea055'
                                              : '#c02b30'
                                            : '#fb923c',
        label:
          reserve.characterId === 'shadow'
            ? 'CHAOS SPEAR ASSIST!'
            : reserve.characterId === 'exetior'
              ? 'COSMIC BLAST!'
              : reserve.characterId === 'edd'
                ? 'KICKBOXING ASSIST!'
                : reserve.characterId === 'tom'
                  ? 'HEAVY CROSS ASSIST!'
                  : reserve.characterId === 'matt'
                    ? 'FLASH ASSIST!'
                    : reserve.characterId === 'tord'
                      ? 'TACTICAL ASSIST!'
                      : reserve.characterId === 'pikaloli'
                        ? 'PIKA SUPPORT!'
                        : reserve.characterId === 'girlfriend'
                          ? 'DEMON SUPPORT!'
                          : reserve.characterId === 'boyfriend'
                            ? 'RHYTHM ASSIST!'
                            : reserve.characterId === 'robert'
                              ? 'IMPOSTOR ASSIST!'
                              : reserve.characterId === 'mitori'
                                ? 'GREEN ASSIST!'
                                : reserve.characterId === 'dillaw'
                                  ? 'CREW ASSIST!'
                                  : reserve.characterId === 'pinku'
                                    ? 'PINK ASSIST!'
                                    : reserve.characterId === 'tabi'
                                      ? 'TABI ASSIST!'
                                      : reserve.characterId === 'agoti'
                                        ? 'VOID ASSIST!'
                                        : 'TAG ASSIST!',
      });
      return true;
    }

    // Back + Tag: Tag Guard (2 Energy)
    if (dir === 'back' && f.energy >= costs.tagGuard) {
      f.energy -= costs.tagGuard;
      f.tagCooldownSec = 2.5;
      // Protects active partner using reserve character-specific behavior!
      if (reserve.characterId === 'loid') {
        // Loid Tag Guard: brief EXE Shield that ends immediately after protection action & departure (NOT 5 seconds!)
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: 'loid',
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: true,
          luminousBarrierActive: false,
        });
      } else if (reserve.characterId === 'betty') {
        // Betty Tag Guard: Akumu Fear Barrier protecting active ally until departure
        f.luminousBarrierSec = 1.1;
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: 'betty',
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: false,
          luminousBarrierActive: true,
        });
      } else if (reserve.characterId === 'chara') {
        // Chara Tag Guard: brief Genocide Barrier protecting active ally during protection sequence until departure
        f.luminousBarrierSec = 0.8;
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: 'chara',
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: true,
          luminousBarrierActive: false,
        });
      } else if (reserve.characterId === 'papyrus') {
        // Papyrus Tag Guard: brief Great Shield protecting teammate ONLY until departure (ends immediately on exit!)
        f.luminousBarrierSec = 0.8;
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: 'papyrus',
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: false,
          luminousBarrierActive: true,
          greatShieldActive: true,
        });
      } else if (reserve.characterId === 'shadow') {
        // Shadow Tag Guard: Chaos Barrier protecting teammate ONLY until departure (ends immediately on exit!)
        f.luminousBarrierSec = 0.8;
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: 'shadow',
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: false,
          luminousBarrierActive: true,
          chaosShieldActive: true,
        });
      } else if (reserve.characterId === 'exetior') {
        // Exetior Tag Guard: Cosmic Barrier using exact Loid EXE Shield Tag Guard framework (ends immediately on departure!)
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: 'exetior',
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: true,
          luminousBarrierActive: false,
        });
      } else if (reserve.characterId === 'edd') {
        // Edd Tag Guard: brief EXE Shield ending immediately on departure
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: 'edd',
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: true,
          luminousBarrierActive: false,
        });
      } else if (
        reserve.characterId === 'tom' ||
        reserve.characterId === 'matt' ||
        reserve.characterId === 'tord' ||
        reserve.characterId === 'pikaloli' ||
        reserve.characterId === 'girlfriend' ||
        reserve.characterId === 'boyfriend' ||
        reserve.characterId === 'robert' ||
        reserve.characterId === 'mitori' ||
        reserve.characterId === 'dillaw' ||
        reserve.characterId === 'pinku' ||
        reserve.characterId === 'tabi' ||
        reserve.characterId === 'agoti'
      ) {
        // Tom, Matt, Tord, PikaLoli, Girlfriend, Boyfriend, Robert, Mitori, Dillaw, Pinku & Tabi Tag Guard: brief universal EXE Shield ending immediately on departure
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: reserve.characterId,
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: true,
          luminousBarrierActive: false,
        });
      } else {
        // Sotaku Tag Guard: Luminous Barrier protecting partner
        f.luminousBarrierSec = 1.1;
        f.invulnFrames = 48;
        this.assistActors.push({
          side: f.side,
          characterId: 'sotaku',
          skinId: reserve.skinId,
          x: f.x + f.facing * 32,
          y: STAGE_BOUNDS.groundY,
          facing: f.facing,
          animState: 'tag_guard',
          mode: 'tag_guard',
          elapsedFrames: 0,
          totalFrames: 45,
          move: null,
          hasHit: false,
          exeShieldActive: false,
          luminousBarrierActive: true,
        });
      }
      audioService.playSfx(
        reserve.characterId === 'betty'
          ? 'fear_magic'
          : reserve.characterId === 'chara'
            ? 'determination_burst'
            : reserve.characterId === 'papyrus'
              ? 'bone_summon'
              : reserve.characterId === 'shadow'
                ? 'chaos_spear'
                : 'exe_shield'
      );
      this.pendingEffects.push({
        type: 'tag_flash',
        x: f.x,
        y: f.y - 80,
        facing: f.facing,
        color:
          reserve.characterId === 'loid' ||
          reserve.characterId === 'chara' ||
          reserve.characterId === 'shadow' ||
          reserve.characterId === 'exetior' ||
          reserve.characterId === 'tom' ||
          reserve.characterId === 'matt' ||
          reserve.characterId === 'tord' ||
          reserve.characterId === 'pikaloli' ||
          reserve.characterId === 'girlfriend' ||
          reserve.characterId === 'boyfriend' ||
          reserve.characterId === 'robert' ||
          reserve.characterId === 'mitori' ||
          reserve.characterId === 'dillaw' ||
          reserve.characterId === 'pinku' ||
          reserve.characterId === 'tabi' ||
          reserve.characterId === 'agoti'
            ? reserve.characterId === 'pikaloli'
              ? '#e11d48'
              : reserve.characterId === 'girlfriend' || reserve.characterId === 'robert'
                ? '#dc2626'
                : reserve.characterId === 'mitori'
                  ? '#22c55e'
                  : reserve.characterId === 'dillaw'
                    ? '#facc15'
                    : reserve.characterId === 'pinku'
                      ? '#db2777'
                      : reserve.characterId === 'tabi'
                        ? '#27272a'
                        : reserve.characterId === 'agoti'
                          ? reserve.skinId === 'anasxagoti'
                            ? '#1ea055'
                            : '#c02b30'
                          : reserve.characterId === 'boyfriend'
                            ? '#38bdf8'
                            : '#ef4444'
            : reserve.characterId === 'betty'
              ? '#ec4899'
              : reserve.characterId === 'papyrus'
                ? '#38bdf8'
                : reserve.characterId === 'edd'
                  ? reserve.skinId === 'exe'
                    ? '#dc2626'
                    : '#22c55e'
                  : '#facc15',
        label:
          reserve.characterId === 'papyrus'
            ? 'GREAT SHIELD TAG GUARD!'
            : reserve.characterId === 'shadow'
              ? 'CHAOS BARRIER!'
              : reserve.characterId === 'pikaloli'
                ? 'DIGITAL COVER!'
                : reserve.characterId === 'girlfriend'
                  ? 'INFERNAL PROTECTION!'
                  : reserve.characterId === 'boyfriend'
                    ? 'SONIC COVER!'
                    : reserve.characterId === 'robert'
                      ? 'RED COVER!'
                      : reserve.characterId === 'mitori'
                        ? 'GREEN COVER!'
                        : reserve.characterId === 'dillaw'
                          ? 'YELLOW COVER!'
                          : reserve.characterId === 'pinku'
                            ? 'PINK COVER!'
                            : reserve.characterId === 'tabi'
                              ? 'TABI COVER!'
                              : reserve.characterId === 'agoti'
                                ? 'SCREEN COVER!'
                                : reserve.characterId === 'exetior' ||
                          reserve.characterId === 'edd' ||
                          reserve.characterId === 'tom' ||
                          reserve.characterId === 'matt' ||
                          reserve.characterId === 'tord'
                        ? 'EXE SHIELD TAG GUARD!'
                        : 'TAG GUARD!',
      });
      return true;
    }

    // Down + Tag: Tag Combo (3 Energy)
    if (dir === 'down' && f.energy >= costs.tagCombo) {
      f.energy -= costs.tagCombo;
      f.tagCooldownSec = 3.0;
      // Both characters participate in combined attack; second leaves afterward; first remains active!
      this.startMove(f, f.def.tagComboMove);
      const partnerMove = reserve.def.tagComboMove;
      this.assistActors.push({
        side: f.side,
        characterId: reserve.characterId,
        skinId: reserve.skinId,
        x: Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, opp.x - f.facing * 86)),
        y: STAGE_BOUNDS.groundY,
        facing: f.facing,
        animState: 'tag_combo',
        mode: 'tag_combo',
        elapsedFrames: 0,
        totalFrames: partnerMove.startupFrames + partnerMove.activeFrames + partnerMove.recoveryFrames + 10,
        move: partnerMove,
        hasHit: false,
        exeShieldActive: false,
        luminousBarrierActive: false,
      });
      audioService.playSfx('super_flash');
      this.hitstopFrames = 9;
      this.pendingEffects.push({
        type: 'super_flash',
        x: f.x,
        y: f.y - 85,
        facing: f.facing,
        color: '#38bdf8',
        label: 'TAG COMBO!',
      });
      return true;
    }

    return false;
  }

  private performBasicTagSwitch(side: 1 | 2) {
    const current = this.getActive(side);
    const reserve = this.getReserve(side);
    if (!reserve || reserve.hp <= 0) return;

    reserve.x = current.x;
    reserve.y = STAGE_BOUNDS.groundY;
    reserve.vx = 0;
    reserve.vy = 0;
    reserve.facing = current.facing;
    reserve.animState = 'tag_entry';
    reserve.invulnFrames = 18;
    reserve.tagCooldownSec = 1.6;
    current.currentMove = null;
    if (current.revertTransformAfterUltimate) {
      current.revertTransformAfterUltimate = false;
      current.isTransformed = false;
      current.transformGauge = 0;
      current.transformRemainingSec = 0;
      current.divineZeroUsedThisTransform = false;
      if (current.characterId === 'shadow') {
        this.emitShadowEmeraldDispersal(current);
      }
    }
    current.vx = 0;

    if (side === 1) this.p1ActiveIdx = this.p1ActiveIdx === 0 ? 1 : 0;
    else this.p2ActiveIdx = this.p2ActiveIdx === 0 ? 1 : 0;

    audioService.playSfx(
      reserve.characterId === 'papyrus'
        ? 'bone_summon'
        : reserve.characterId === 'shadow'
          ? 'chaos_snap'
          : reserve.characterId === 'exetior'
            ? 'cosmic_rift'
            : 'tag_switch'
    );
    this.pendingEffects.push({
      type: 'tag_flash',
      x: reserve.x,
      y: reserve.y - 78,
      facing: reserve.facing,
      color:
        reserve.characterId === 'sotaku'
          ? '#fef08a'
          : reserve.characterId === 'betty'
            ? '#ec4899'
            : reserve.characterId === 'papyrus'
              ? '#38bdf8'
              : reserve.characterId === 'exetior'
                ? '#7c3aed'
                : reserve.characterId === 'edd'
                  ? reserve.skinId === 'exe'
                    ? '#dc2626'
                    : '#22c55e'
                  : reserve.characterId === 'tom'
                    ? '#3b82f6'
                    : reserve.characterId === 'matt'
                      ? '#a855f7'
                      : reserve.characterId === 'tord'
                        ? '#dc2626'
                        : reserve.characterId === 'pikaloli'
                          ? '#ec4899'
                          : reserve.characterId === 'girlfriend'
                            ? '#dc2626'
                            : reserve.characterId === 'boyfriend'
                              ? '#38bdf8'
                              : reserve.characterId === 'robert'
                                ? '#ef4444'
                                : reserve.characterId === 'mitori'
                                  ? '#22c55e'
                                  : reserve.characterId === 'dillaw'
                                    ? '#facc15'
                                    : reserve.characterId === 'pinku'
                                      ? '#f472b6'
                                      : reserve.characterId === 'tabi'
                                        ? '#64748b'
                                        : reserve.characterId === 'agoti'
                                          ? reserve.skinId === 'anasxagoti'
                                            ? '#1ea055'
                                            : '#c02b30'
                                          : '#ef4444',
      label:
        reserve.characterId === 'sotaku'
          ? 'LUMINOUS ENTRY'
          : reserve.characterId === 'betty'
            ? 'AKUMU ENTRY'
            : reserve.characterId === 'chara'
              ? 'DETERMINATION ENTRY'
              : reserve.characterId === 'papyrus'
                ? 'THE GREAT PAPYRUS ENTRY'
                : reserve.characterId === 'shadow'
                  ? 'CHAOS CONTROL ENTRY'
                  : reserve.characterId === 'exetior'
                    ? 'COSMIC ARRIVAL'
                    : reserve.characterId === 'edd'
                      ? 'EDD ENTRY'
                      : reserve.characterId === 'tom'
                        ? 'TOM ENTRY'
                        : reserve.characterId === 'matt'
                          ? 'MATT ENTRY'
                          : reserve.characterId === 'tord'
                            ? 'TORD ENTRY'
                            : reserve.characterId === 'pikaloli'
                              ? 'PIKA SWITCH'
                              : reserve.characterId === 'girlfriend'
                                ? 'INFERNAL SWITCH'
                                : reserve.characterId === 'boyfriend'
                                  ? 'BEAT SWITCH'
                                  : reserve.characterId === 'robert'
                                    ? 'RED SWITCH'
                                    : reserve.characterId === 'mitori'
                                      ? 'GREEN SWITCH'
                                      : reserve.characterId === 'dillaw'
                                        ? 'YELLOW SWITCH'
                                        : reserve.characterId === 'pinku'
                                          ? 'PINK SWITCH'
                                          : reserve.characterId === 'tabi'
                                            ? 'TABI SWITCH'
                                            : reserve.characterId === 'agoti'
                                              ? 'FRAME SWAP'
                                              : 'TAG SWITCH',
    });
  }

  private applyPhysics(f: FighterEntity, dt: number) {
    f.x += f.vx * dt;
    if (f.y < STAGE_BOUNDS.groundY || f.vy < 0) {
      f.vy += f.def.gravity * dt;
      f.y += f.vy * dt;
      if (f.y >= STAGE_BOUNDS.groundY) {
        f.y = STAGE_BOUNDS.groundY;
        f.vy = 0;
        if (!f.currentMove && f.hitstunFrames <= 0 && f.knockdownFrames <= 0) {
          f.animState = 'landing';
        }
        f.airChainStep = 0;
      }
    }
    f.x = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, f.x));
  }

  private resolvePushboxes(f1: FighterEntity, f2: FighterEntity) {
    if (Math.abs(f1.y - f2.y) > 95) return;
    const minDist = (f1.def.width + f2.def.width) * 0.45;
    const dx = f2.x - f1.x;
    const dist = Math.abs(dx);
    if (dist < minDist) {
      const overlap = (minDist - dist) * 0.5;
      const dir = dx >= 0 ? 1 : -1;
      f1.x = Math.max(STAGE_BOUNDS.minX, f1.x - dir * overlap);
      f2.x = Math.min(STAGE_BOUNDS.maxX, f2.x + dir * overlap);
    }
  }

  private spawnProjectile(f: FighterEntity, move: MoveDefinition) {
    const isPapyrus = f.characterId === 'papyrus';
    const isShadow = f.characterId === 'shadow';
    const isExetior = f.characterId === 'exetior';
    const isEdd = f.characterId === 'edd';
    const isTom = f.characterId === 'tom';
    const isMatt = f.characterId === 'matt';
    const isTord = f.characterId === 'tord';
    const isPikaLoli = f.characterId === 'pikaloli';
    const isGirlfriend = f.characterId === 'girlfriend';
    const isBoyfriend = f.characterId === 'boyfriend';
    const isRobert = f.characterId === 'robert';
    const isRobertRedBlast = isRobert && (f.isTransformed || Boolean(move.isExeVariant));
    const isRobertBullet = isRobert && !isRobertRedBlast;
    const isMitori = f.characterId === 'mitori';
    const isMitoriGreenBlast = isMitori;
    const isDillaw = f.characterId === 'dillaw';
    const isYellowTool = Boolean(move.spawnsYellowTool) || isDillaw;
    const isPinku = f.characterId === 'pinku';
    const isPinkBlade = Boolean(move.spawnsPinkBlade) || isPinku;
    const isTabi = f.characterId === 'tabi';
    const isTabiBlade = Boolean(move.spawnsTabiBlade) || isTabi;
    const isAgoti = f.characterId === 'agoti';
    const isVoidBlast = Boolean(move.spawnsVoidBlast) || isAgoti;
    const isColaCannon = Boolean(move.spawnsColaCannon);
    const isHeadphones = Boolean(move.spawnsHeadphones) || isTom;
    const isMirror = Boolean(move.spawnsMirror) || isMatt;
    const isTacticalPulse = Boolean(move.spawnsTacticalImpact) || isTord;
    const isPixelTrap = Boolean(move.spawnsPixelTrap) || isPikaLoli;
    const isDemonFlame = Boolean(move.spawnsDemonFlame) || isGirlfriend;
    const isSonicWave = Boolean(move.spawnsSonicWave) || isBoyfriend;
    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerSide: f.side,
      characterId: f.characterId,
      x: f.x + f.facing * 64,
      y:
        f.characterId === 'loid'
          ? f.y - 98
          : f.characterId === 'betty'
            ? f.y - 110
            : isPapyrus
              ? f.y - 102
              : isShadow
                ? f.y - 96
                : isExetior
                  ? f.y - 98
                  : isEdd
                    ? f.y - 94
                    : isTom || isMatt || isTord || isPikaLoli || isGirlfriend || isBoyfriend || isRobert || isMitori || isDillaw || isPinku || isTabi || isAgoti
                      ? f.y - 94
                      : f.y - 108,
      vx:
        f.facing *
        (f.characterId === 'loid'
          ? 560
          : f.characterId === 'betty'
            ? 590
            : f.characterId === 'chara'
              ? 635
              : isPapyrus
                ? 585
                : isShadow
                  ? 740
                  : isExetior
                    ? 660
                    : isEdd
                      ? isColaCannon
                        ? 800
                        : 595
                      : isTom
                        ? 635
                        : isMatt
                          ? 675
                          : isTord
                            ? 650
                            : isPikaLoli
                              ? 610
                              : isGirlfriend
                                ? 600
                                : isBoyfriend
                                  ? move.isExeVariant
                                    ? 720
                                    : 645
                                  : isRobert
                                    ? isRobertRedBlast
                                      ? 640
                                      : 760
                                    : isMitori
                                      ? f.isTransformed
                                        ? 660
                                        : 610
                                      : isDillaw
                                        ? move.isExeVariant
                                          ? 685
                                          : 625
                                        : isPinku
                                          ? move.isExeVariant
                                            ? 695
                                            : 635
                                          : isTabi
                                            ? move.isExeVariant
                                              ? 705
                                              : 645
                                            : isAgoti
                                              ? move.isExeVariant
                                                ? 740
                                                : 660
                                              : 620),
      radius:
        f.characterId === 'betty' || f.characterId === 'chara'
          ? 28
          : isShadow || isTom || isMatt || isTord || isPikaLoli || isRobertBullet || isPinkBlade || isTabiBlade
            ? 22
            : isExetior || isGirlfriend || isBoyfriend || isRobertRedBlast || isMitoriGreenBlast || isYellowTool || isVoidBlast
              ? isVoidBlast && move.isExeVariant
                ? 30
                : 24
              : isEdd
                ? isColaCannon
                  ? 34
                  : 22
                : 26,
      damage: move.damage,
      chipDamage: move.chipDamage,
      hitstunFrames: move.hitstunFrames,
      blockstunFrames: move.blockstunFrames,
      knockbackX: move.knockbackX,
      element: isRobertRedBlast ? 'crimson_fire' : (isMitoriGreenBlast || isDillaw || isPinku || isTabi || isAgoti) && f.isTransformed ? 'exe' : move.element,
      ttlSec:
        isPapyrus || isShadow
          ? 1.85
          : isTom || isMatt || isTord || isPikaLoli || isGirlfriend || isBoyfriend || isRobert || isMitori || isDillaw || isPinku || isTabi || isAgoti
            ? 1.9
            : isExetior
              ? 2.15
              : isEdd
                ? 2.1
                : 2.3,
      isDeterminationWave: f.characterId === 'chara',
      isBone: isPapyrus,
      isChaosSpear: isShadow,
      isSuperChaosSpear: isShadow && f.isTransformed,
      isCosmicSphere: isExetior,
      isColaCan: isEdd && !isColaCannon,
      isColaCannon,
      isHeadphones,
      isMirror,
      isPistolBullet: isRobertBullet,
      isRedBlast: isRobertRedBlast,
      isGreenBlast: isMitoriGreenBlast,
      isYellowTool,
      isPinkBlade,
      isTabiBlade,
      isVoidBlast,
      isTacticalPulse,
      isPixelTrap,
      isDemonFlame,
      isSonicWave,
      sonicForm: isBoyfriend
        ? f.isTransformed
          ? this.getBoyfriendForm(f.skinId)
          : 'normal'
        : undefined,
    });
  }

  private spawnCosmicWaveShot(
    f: FighterEntity,
    move: MoveDefinition,
    isExe: boolean
  ) {
    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerSide: f.side,
      characterId: 'exetior',
      x: f.x + f.facing * 72,
      y: f.y - 96,
      vx: f.facing * (isExe ? 840 : 690),
      radius: isExe ? 40 : 32,
      damage: isExe ? Math.round(move.damage * 0.52) : Math.round(move.damage * 0.72),
      chipDamage: isExe ? Math.round(move.chipDamage * 0.55) : Math.round(move.chipDamage * 0.7),
      hitstunFrames: isExe ? 26 : 22,
      blockstunFrames: isExe ? 18 : 14,
      knockbackX: isExe ? 260 : 210,
      element: isExe ? 'exe' : 'cosmic_energy',
      ttlSec: 1.8,
      isCosmicWave: true,
      isExeCosmicWave: isExe,
    });
    audioService.playSfx('cosmic_wave');
  }

  private updateCosmicRifts(f1: FighterEntity, f2: FighterEntity) {
    if (this.cosmicRifts.length === 0) return;
    const active: CosmicRiftZone[] = [];
    for (const rift of this.cosmicRifts) {
      rift.remainingFrames--;
      if (rift.remainingFrames > 0) {
        active.push(rift);
        continue;
      }
      // Collapse and explode!
      const owner = rift.ownerSide === 1 ? f1 : f2;
      const target = rift.ownerSide === 1 ? f2 : f1;
      const dist = Math.hypot(target.x - rift.x, target.y - 76 - rift.y);
      this.pendingEffects.push({
        type: 'cosmic_blast_fx',
        x: rift.x,
        y: rift.y,
        facing: owner.facing,
        color: rift.isExe ? '#e879f9' : '#7c3aed',
        label: rift.isExe ? 'COLLAPSE!' : undefined,
      });
      audioService.playSfx('cosmic_blast');
      if (
        target.knockdownFrames <= 0 &&
        dist <= rift.radius + target.def.width * 0.6
      ) {
        const atkDir: 1 | -1 = target.x >= rift.x ? 1 : -1;
        this.applyAttackImpact(
          owner,
          target,
          {
            id: rift.isExe ? 'exetior_exe_sp_b_collapse' : 'exetior_sp_b_collapse',
            name: rift.isExe ? 'Cosmic Collapse' : 'Cosmic Rift',
            animState: 'special_back',
            startupFrames: 1,
            activeFrames: 1,
            recoveryFrames: 1,
            damage: rift.damage,
            chipDamage: rift.chipDamage,
            hitstunFrames: rift.isExe ? 30 : 25,
            blockstunFrames: rift.isExe ? 18 : 15,
            knockbackX: rift.isExe ? 280 : 210,
            knockbackY: rift.isExe ? -220 : -140,
            launches: rift.isExe,
            hitbox: { offsetX: 0, offsetY: 0, width: 0, height: 0 },
            element: rift.isExe ? 'exe' : 'cosmic_energy',
            energyCost: 0,
            isExeVariant: rift.isExe,
          },
          rift.x,
          rift.y,
          atkDir
        );
      }
    }
    this.cosmicRifts = active;
  }

  private spawnChaosSpearShot(
    f: FighterEntity,
    move: MoveDefinition,
    y: number,
    isSuper: boolean
  ) {
    const count = move.multiHitCount || 3;
    const perDmg = Math.max(14, Math.round((move.damage * 0.48) / count));
    const perChip = Math.max(3, Math.round((move.chipDamage * 0.48) / count));
    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerSide: f.side,
      characterId: 'shadow',
      x: f.x + f.facing * 64,
      y,
      vx: f.facing * (isSuper ? 860 : 760),
      radius: isSuper ? 26 : 22,
      damage: isSuper ? perDmg + 4 : perDmg,
      chipDamage: perChip,
      hitstunFrames: isSuper ? 22 : 18,
      blockstunFrames: isSuper ? 14 : 12,
      knockbackX: isSuper ? 120 : 88,
      element: isSuper ? 'exe' : 'chaos_energy',
      ttlSec: 1.75,
      isChaosSpear: true,
      isSuperChaosSpear: isSuper,
    });
    audioService.playSfx('chaos_spear');
  }

  private spawnBoneBarrageShot(
    f: FighterEntity,
    move: MoveDefinition,
    y: number,
    isBlueBone: boolean,
    isGiantBone: boolean
  ) {
    const count = move.multiHitCount || 3;
    const perDmg = Math.max(12, Math.round((move.damage * 0.45) / count));
    const perChip = Math.max(3, Math.round((move.chipDamage * 0.45) / count));
    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerSide: f.side,
      characterId: 'papyrus',
      x: f.x + f.facing * 68,
      y,
      vx: f.facing * (isGiantBone ? 690 : isBlueBone ? 650 : 605),
      radius: isGiantBone ? 44 : 24,
      damage: isGiantBone ? perDmg + 14 : perDmg,
      chipDamage: perChip,
      hitstunFrames: isGiantBone ? 26 : 18,
      blockstunFrames: isGiantBone ? 16 : 12,
      knockbackX: isGiantBone ? 240 : 90,
      element: isBlueBone ? 'exe' : 'bone_magic',
      ttlSec: 1.65,
      isBone: true,
      isBlueBone,
      isGiantBone,
    });
    audioService.playSfx('bone_summon');
  }

  private spawnExeCrescentProjectile(f: FighterEntity, _move: MoveDefinition) {
    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerSide: f.side,
      characterId: 'sotaku',
      x: f.x + f.facing * 82,
      y: f.y - 96,
      vx: f.facing * 710,
      radius: 44,
      damage: 56,
      chipDamage: 12,
      hitstunFrames: 24,
      blockstunFrames: 16,
      knockbackX: 250,
      element: 'exe',
      ttlSec: 1.9,
      isExeCrescent: true,
    });
    audioService.playSfx('projectile_light');
  }

  private spawnAkumuSuperProjectile(
    f: FighterEntity,
    move: MoveDefinition,
    isFinalDetonation: boolean
  ) {
    const isChara = f.characterId === 'chara';
    const isPapyrus = f.characterId === 'papyrus';
    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerSide: f.side,
      characterId: isPapyrus ? 'papyrus' : isChara ? 'chara' : 'betty',
      x: f.x + f.facing * 72,
      y: f.y - (isFinalDetonation ? 108 : 98),
      vx: f.facing * (isFinalDetonation ? 730 : 675),
      radius: isFinalDetonation ? 38 : 28,
      damage: isFinalDetonation ? 46 : 29,
      chipDamage: isFinalDetonation ? 9 : 6,
      hitstunFrames: 24,
      blockstunFrames: 15,
      knockbackX: isFinalDetonation ? 255 : 120,
      element: isFinalDetonation
        ? 'exe'
        : isPapyrus
          ? 'bone_magic'
          : isChara
            ? 'crimson_fire'
            : 'fear_magic',
      ttlSec: 1.9,
      isAkumuOrb: !isChara && !isPapyrus,
      isDeterminationWave: isChara,
      isBone: isPapyrus,
      isBlueBone: isPapyrus && (isFinalDetonation || f.isTransformed),
      isGiantBone: isPapyrus && isFinalDetonation,
    });
    audioService.playSfx(
      isPapyrus ? 'bone_summon' : isChara ? 'determination_burst' : 'fear_magic'
    );
    this.pendingEffects.push({
      type: isPapyrus
        ? isFinalDetonation
          ? 'bone_eruption_fx'
          : 'bone_trap_fx'
        : isChara
          ? 'determination_burst_fx'
          : 'fear_burst',
      x: f.x + f.facing * 74,
      y: f.y - 104,
      facing: f.facing,
      color: isPapyrus
        ? isFinalDetonation
          ? '#38bdf8'
          : '#f8fafc'
        : isChara
          ? isFinalDetonation
            ? '#ef4444'
            : '#dc2626'
          : isFinalDetonation
            ? '#f472b6'
            : '#db2777',
    });
    void move;
  }

  private updateProjectiles(dt: number, f1: FighterEntity, f2: FighterEntity) {
    const remaining: ProjectileEntity[] = [];
    for (const p of this.projectiles) {
      p.x += p.vx * dt;
      p.ttlSec -= dt;
      if (p.ttlSec <= 0 || p.x < STAGE_BOUNDS.minX - 60 || p.x > STAGE_BOUNDS.maxX + 60) {
        continue;
      }
      const target = p.ownerSide === 1 ? f2 : f1;
      const owner = p.ownerSide === 1 ? f1 : f2;

      // Knocked-down / recovering fighters cannot be hit until they stand up again
      if (target.knockdownFrames > 0) {
        remaining.push(p);
        continue;
      }

      // Betty Rhabdophobia: intercepts eligible opposing projectiles & grants counter energy (no opponent debuffs!)
      if (target.rhabdophobiaFrames > 0) {
        const waveLeft = target.x + (target.facing === 1 ? -46 : -126);
        const waveRight = target.x + (target.facing === 1 ? 126 : 46);
        const waveTop = target.y - 165;
        const waveBottom = target.y;
        if (
          p.x + p.radius >= waveLeft &&
          p.x - p.radius <= waveRight &&
          p.y + p.radius >= waveTop &&
          p.y - p.radius <= waveBottom
        ) {
          const rCfg = PROVISIONAL_BALANCE_CONFIG.bettyRhabdophobia;
          const gain = target.isTransformed ? rCfg.exeCounterEnergyGain : rCfg.counterEnergyGain;
          target.energy = Math.min(PROVISIONAL_BALANCE_CONFIG.maxEnergy, target.energy + gain);
          audioService.playSfx('fear_magic');
          this.pendingEffects.push({
            type: 'rhabdophobia_wave',
            x: p.x,
            y: p.y,
            facing: target.facing,
            color: '#ec4899',
            label: 'RHABDOPHOBIA COUNTER!',
          });
          continue;
        }
      }

      const hurtLeft = target.x - target.def.width * 0.45;
      const hurtRight = target.x + target.def.width * 0.45;
      const hurtTop = target.y - target.def.height;
      const hurtBottom = target.y;

      if (
        p.x + p.radius >= hurtLeft &&
        p.x - p.radius <= hurtRight &&
        p.y + p.radius >= hurtTop &&
        p.y - p.radius <= hurtBottom
      ) {
        this.applyAttackImpact(owner, target, {
          id: p.isAkumuOrb
            ? 'betty_akumu_orb'
            : p.isDeterminationWave
              ? 'chara_determination_proj'
              : p.isBone
                ? p.isBlueBone
                  ? 'papyrus_exe_bone_proj'
                  : 'papyrus_bone_proj'
                : p.isChaosSpear
                  ? p.isSuperChaosSpear
                    ? 'shadow_super_chaos_spear'
                    : 'shadow_chaos_spear'
                  : p.isCosmicWave
                    ? p.isExeCosmicWave
                      ? 'exetior_exe_cosmic_wave'
                      : 'exetior_cosmic_wave'
                    : p.isCosmicSphere
                      ? 'exetior_cosmic_sphere'
                      : p.isExeCrescent
                        ? 'sotaku_exe_crescent_proj'
                        : p.isColaCannon
                          ? 'edd_cola_cannon_proj'
                          : p.isColaCan
                            ? 'edd_cola_burst_proj'
                            : p.isHeadphones
                              ? 'tom_headphones_proj'
                              : p.isMirror
                                ? 'matt_mirror_proj'
                                : p.isPistolBullet
                                  ? 'tord_pistol_shot'
                                  : p.isTacticalPulse
                                    ? 'tord_tactical_pulse'
                                    : 'proj',
          name: p.isAkumuOrb
            ? 'Akumu Fear Orb'
            : p.isDeterminationWave
              ? 'Determination Wave'
              : p.isBone
                ? p.isGiantBone
                  ? 'Giant EXE Bone'
                  : 'Bone Toss'
                : p.isChaosSpear
                  ? p.isSuperChaosSpear
                    ? 'Super Chaos Spear'
                    : 'Chaos Spear'
                  : p.isCosmicWave
                    ? p.isExeCosmicWave
                      ? 'Cosmic Obliteration'
                      : 'Cosmic Annihilation'
                    : p.isCosmicSphere
                      ? 'Cosmic Sphere'
                      : p.isExeCrescent
                        ? 'EXE Eclipse Crescent'
                        : p.isColaCannon
                          ? 'Cola Cannon'
                          : p.isColaCan
                            ? 'Cola Burst'
                            : p.isHeadphones
                              ? 'Hellish Headbutt'
                              : p.isMirror
                                ? "Matt's Mirror Toss"
                                : p.isPistolBullet
                                  ? 'Tactical Shot'
                                  : p.isTacticalPulse
                                    ? 'Tactical Pulse Strike'
                                    : 'Projectile',
          animState: 'projectile',
          startupFrames: 1,
          activeFrames: 1,
          recoveryFrames: 1,
          damage: p.damage,
          chipDamage: p.chipDamage,
          hitstunFrames: p.hitstunFrames,
          blockstunFrames: p.blockstunFrames,
          knockbackX: p.knockbackX,
          knockbackY: 0,
          hitbox: { offsetX: 0, offsetY: 0, width: 0, height: 0 },
          element: p.element,
          energyCost: 0,
        }, p.x, p.y, Math.sign(p.vx) as 1 | -1);
        continue;
      }

      // Projectile clash
      const opposing = this.projectiles.find(
        (other) =>
          other.ownerSide !== p.ownerSide &&
          Math.abs(other.x - p.x) < other.radius + p.radius &&
          Math.abs(other.y - p.y) < 60
      );
      if (opposing) {
        this.pendingEffects.push({
          type: 'hit_spark',
          x: p.x,
          y: p.y,
          facing: 1,
          color: '#fef08a',
        });
        opposing.ttlSec = 0;
        continue;
      }

      remaining.push(p);
    }
    this.projectiles = remaining;
  }

  private updateAssistActors(dt: number, f1: FighterEntity, f2: FighterEntity) {
    const alive: AssistPartnerActor[] = [];
    for (const actor of this.assistActors) {
      actor.elapsedFrames++;
      const target = actor.side === 1 ? f2 : f1;
      const owner = actor.side === 1 ? f1 : f2;

      if (actor.move && actor.move.spawnsBoneBarrage && actor.elapsedFrames === actor.move.startupFrames) {
        this.projectiles.push(
          {
            id: this.nextProjectileId++,
            ownerSide: actor.side,
            characterId: 'papyrus',
            x: actor.x + actor.facing * 64,
            y: actor.y - 68,
            vx: actor.facing * 610,
            radius: 22,
            damage: 24,
            chipDamage: 4,
            hitstunFrames: 18,
            blockstunFrames: 12,
            knockbackX: 85,
            element: 'bone_magic',
            ttlSec: 1.5,
            isBone: true,
          },
          {
            id: this.nextProjectileId++,
            ownerSide: actor.side,
            characterId: 'papyrus',
            x: actor.x + actor.facing * 88,
            y: actor.y - 118,
            vx: actor.facing * 645,
            radius: 24,
            damage: 26,
            chipDamage: 5,
            hitstunFrames: 20,
            blockstunFrames: 13,
            knockbackX: 95,
            element: 'bone_magic',
            ttlSec: 1.5,
            isBone: true,
          }
        );
        audioService.playSfx('bone_summon');
      }

      if (
        actor.move &&
        actor.move.spawnsChaosSpearBarrage &&
        actor.elapsedFrames === actor.move.startupFrames
      ) {
        // Shadow Assist launches 3 Chaos Spears
        this.projectiles.push(
          {
            id: this.nextProjectileId++,
            ownerSide: actor.side,
            characterId: 'shadow',
            x: actor.x + actor.facing * 60,
            y: actor.y - 76,
            vx: actor.facing * 740,
            radius: 22,
            damage: 24,
            chipDamage: 4,
            hitstunFrames: 18,
            blockstunFrames: 12,
            knockbackX: 85,
            element: 'chaos_energy',
            ttlSec: 1.6,
            isChaosSpear: true,
          },
          {
            id: this.nextProjectileId++,
            ownerSide: actor.side,
            characterId: 'shadow',
            x: actor.x + actor.facing * 82,
            y: actor.y - 102,
            vx: actor.facing * 775,
            radius: 22,
            damage: 24,
            chipDamage: 4,
            hitstunFrames: 18,
            blockstunFrames: 12,
            knockbackX: 85,
            element: 'chaos_energy',
            ttlSec: 1.6,
            isChaosSpear: true,
          },
          {
            id: this.nextProjectileId++,
            ownerSide: actor.side,
            characterId: 'shadow',
            x: actor.x + actor.facing * 104,
            y: actor.y - 126,
            vx: actor.facing * 805,
            radius: 22,
            damage: 26,
            chipDamage: 5,
            hitstunFrames: 20,
            blockstunFrames: 13,
            knockbackX: 95,
            element: 'chaos_energy',
            ttlSec: 1.6,
            isChaosSpear: true,
          }
        );
        audioService.playSfx('chaos_spear');
      }

      if (
        actor.move &&
        actor.move.spawnsCosmicWave &&
        actor.elapsedFrames === actor.move.startupFrames
      ) {
        // Exetior Assist ("Cosmic Blast") & Tag Combo wave
        this.projectiles.push({
          id: this.nextProjectileId++,
          ownerSide: actor.side,
          characterId: 'exetior',
          x: actor.x + actor.facing * 68,
          y: actor.y - 96,
          vx: actor.facing * 720,
          radius: 30,
          damage: 56,
          chipDamage: 10,
          hitstunFrames: 22,
          blockstunFrames: 14,
          knockbackX: 195,
          element: 'cosmic_energy',
          ttlSec: 1.75,
          isCosmicWave: true,
        });
        audioService.playSfx('cosmic_wave');
      }

      if (actor.move && !actor.hasHit) {
        const s = actor.move.startupFrames;
        const e = s + actor.move.activeFrames;
        if (actor.elapsedFrames >= s && actor.elapsedFrames <= e) {
          if (actor.move.lungeX && actor.elapsedFrames === s) {
            actor.x = Math.max(
              STAGE_BOUNDS.minX,
              Math.min(STAGE_BOUNDS.maxX, actor.x + actor.facing * actor.move.lungeX * 0.65)
            );
          }
          const hb = this.getMoveWorldHitbox(actor.x, actor.y, actor.facing, actor.move);
          if (target.knockdownFrames <= 0 && this.rectOverlapsFighter(hb, target)) {
            actor.hasHit = true;
            this.applyAttackImpact(owner, target, actor.move, hb.cx, hb.cy, actor.facing);
          }
        }
      }

      if (actor.elapsedFrames < actor.totalFrames) {
        alive.push(actor);
      } else if (actor.mode === 'tag_guard') {
        // Shield ends immediately upon departure!
        actor.exeShieldActive = false;
        actor.luminousBarrierActive = false;
        actor.greatShieldActive = false;
        actor.chaosShieldActive = false;
        if (
          actor.characterId === 'loid' ||
          actor.characterId === 'chara' ||
          actor.characterId === 'papyrus' ||
          actor.characterId === 'shadow' ||
          actor.characterId === 'exetior' ||
          actor.characterId === 'edd' ||
          actor.characterId === 'tom' ||
          actor.characterId === 'matt' ||
          actor.characterId === 'tord'
        ) {
          owner.invulnFrames = 0;
          owner.luminousBarrierSec = 0;
        }
      }
      void dt;
    }
    this.assistActors = alive;
  }

  private checkMeleeHit(attacker: FighterEntity, defender: FighterEntity) {
    const move = attacker.currentMove;
    if (!move || move.damage <= 0) return;

    const startup = attacker.isTransformed
      ? Math.max(
          2,
          Math.round(
            move.startupFrames *
              PROVISIONAL_BALANCE_CONFIG.transformation.exeStartupMultiplier
          )
        )
      : move.startupFrames;

    if (
      attacker.stateFrame < startup ||
      attacker.stateFrame > startup + move.activeFrames
    ) {
      return;
    }

    const totalHits = move.multiHitCount || 1;
    if (attacker.moveHitsDone >= totalHits) return;

    // Space multi-hits evenly across activeFrames
    const hitInterval = Math.max(1, Math.floor(move.activeFrames / totalHits));
    const activeElapsed = attacker.stateFrame - startup;
    if (activeElapsed < attacker.moveHitsDone * hitInterval) return;

    // Knocked-down / recovering fighters cannot be hit, pulled, or thrown until standing up again
    if (defender.knockdownFrames > 0) return;

    const hb = this.getMoveWorldHitbox(attacker.x, attacker.y, attacker.facing, move);
    if (!this.rectOverlapsFighter(hb, defender)) return;

    // Handle Throw specifically
    if (move.id.includes('throw')) {
      if (defender.y < STAGE_BOUNDS.groundY - 12 || defender.invulnFrames > 0) return;
      attacker.moveHitsDone = totalHits;
      attacker.moveHasHit = true;
      this.applyDirectHit(attacker, defender, move, hb.cx, hb.cy, attacker.facing, false);
      audioService.playSfx('throw');
      return;
    }

    attacker.moveHitsDone++;
    attacker.moveHasHit = true;

    // Check Super-to-Special follow-up activation on successful Super hit!
    if (move.eligibleFollowUp && attacker.energy > 0) {
      attacker.superFollowUpTimer =
        PROVISIONAL_BALANCE_CONFIG.superFollowUp.windowSeconds;
    }

    // Divide multi-hit damage across ticks cleanly & select step element
    const stepElement =
      move.dualElementSequence && move.dualElementSequence.length > 0
        ? move.dualElementSequence[
            (attacker.moveHitsDone - 1) % move.dualElementSequence.length
          ]
        : move.element;

    // EXE Oblivion & Soul Harpoon pull toward attacker (purely positional, zero debuffs!)
    if (
      move.pullTargetToOffsetX !== undefined &&
      attacker.moveHitsDone < totalHits &&
      defender.exeShieldRemainingSec <= 0 &&
      defender.lightningShieldRemainingSec <= 0 &&
      defender.nightmareShieldRemainingSec <= 0 &&
      defender.genocideShieldRemainingSec <= 0 &&
      defender.greatShieldRemainingSec <= 0 &&
      defender.luminousBarrierSec <= 0
    ) {
      const desiredX = Math.max(
        STAGE_BOUNDS.minX,
        Math.min(STAGE_BOUNDS.maxX, attacker.x + attacker.facing * move.pullTargetToOffsetX)
      );
      defender.x = defender.x + (desiredX - defender.x) * 0.58;
      this.pendingEffects.push({
        type: move.harpoonTether ? 'harpoon_tether' : 'oblivion_pull',
        x: attacker.x + attacker.facing * 56,
        y: attacker.y - 88,
        facing: attacker.facing,
        color: move.harpoonTether ? '#ec4899' : '#a855f7',
        targetX: defender.x,
        targetY: defender.y - 84,
      });
      if (move.harpoonTether && move.isExeVariant) {
        this.pendingEffects.push({
          type: 'fear_burst',
          x: defender.x,
          y: defender.y - 84,
          facing: attacker.facing,
          color: '#f472b6',
        });
      }
    }

    const isFinalMultiHit = attacker.moveHitsDone === totalHits;
    const perHitMove: MoveDefinition =
      totalHits > 1
        ? {
            ...move,
            element: stepElement,
            damage: Math.max(4, Math.round(move.damage / totalHits)),
            chipDamage: Math.max(1, Math.round(move.chipDamage / totalHits)),
            knockbackX: isFinalMultiHit ? move.knockbackX : 14,
            knockbackY: isFinalMultiHit ? move.knockbackY : 0,
            knockdown: isFinalMultiHit ? move.knockdown : false,
            launches: isFinalMultiHit ? move.launches : false,
            temporalLockSeconds: isFinalMultiHit ? move.temporalLockSeconds : undefined,
            frostFreezeSeconds: isFinalMultiHit ? move.frostFreezeSeconds : undefined,
          }
        : move;

    this.applyAttackImpact(
      attacker,
      defender,
      perHitMove,
      hb.cx,
      hb.cy,
      attacker.facing
    );
  }

  private applyAttackImpact(
    attacker: FighterEntity,
    defender: FighterEntity,
    move: MoveDefinition,
    fxX: number,
    fxY: number,
    attackDir: 1 | -1
  ) {
    // Knocked-down / recovering fighters are immune to hits until they stand up again
    if (defender.knockdownFrames > 0) return;

    const cfg = PROVISIONAL_BALANCE_CONFIG;

    // 1. Sotaku Light Counter / EXE Divine Flash check!
    if (defender.lightCounterFrames > 0) {
      defender.lightCounterFrames = 0;
      defender.invulnFrames = 24;
      defender.guard = Math.min(
        cfg.guard.maxGuard,
        defender.guard + cfg.sotakuLightCounter.counterHealGuard
      );
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = 11;

      const isExeDivine = defender.isTransformed;
      if (isExeDivine) {
        this.pendingEffects.push({
          type: 'light_flash',
          x: defender.x,
          y: defender.y - 84,
          facing: defender.facing,
          color: '#fef08a',
        });
        const behindX = attacker.x - attacker.facing * 72;
        let tpX = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, behindX));
        if (Math.abs(tpX - attacker.x) < 36) {
          tpX = Math.max(
            STAGE_BOUNDS.minX,
            Math.min(STAGE_BOUNDS.maxX, attacker.x + attacker.facing * 72)
          );
        }
        defender.x = tpX;
        defender.vx = 0;
        defender.facing = attacker.x >= defender.x ? 1 : -1;
      }

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: '#fef08a',
        label: isExeDivine ? 'EXE DIVINE FLASH!' : 'LIGHT COUNTER!',
      });
      // Retaliate immediately!
      const counterMove: MoveDefinition = {
        id: isExeDivine ? 'sotaku_exe_light_counter_strike' : 'sotaku_light_counter_strike',
        name: isExeDivine ? 'EXE Divine Flash' : 'Light Flash Counter',
        animState: 'special_down',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isExeDivine
          ? cfg.sotakuLightCounter.exeCounterTriggerDamage
          : cfg.sotakuLightCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 32,
        blockstunFrames: 0,
        knockbackX: isExeDivine ? 320 : 290,
        knockbackY: isExeDivine ? -250 : -220,
        launches: true,
        hitbox: { offsetX: 60, offsetY: -86, width: 132, height: 100 },
        element: isExeDivine ? 'exe' : 'light',
        energyCost: 0,
        isExeVariant: isExeDivine,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 80,
        defender.facing,
        false
      );
      if (defender.currentMove) {
        defender.moveHasHit = true;
        defender.moveHitsDone = defender.currentMove.multiHitCount || 1;
      }
      return;
    }

    // 1b. Chara Crimson Counter / EXE: Absolute Retribution check! (Direct melee non-unblockable attacks ONLY — excludes projectiles, throws, and unblockables!)
    const isDirectMeleeAttack =
      !move.id.includes('proj') &&
      !move.id.includes('orb') &&
      !move.id.includes('throw') &&
      !move.unblockableAfterStartup;
    if (defender.crimsonCounterFrames > 0 && isDirectMeleeAttack) {
      defender.crimsonCounterFrames = 0;
      defender.invulnFrames = 24;
      audioService.playSfx('counter_trigger');
      audioService.playSfx('knife_slash');
      this.hitstopFrames = 12;

      const isExeRetribution = defender.isTransformed;
      if (isExeRetribution) {
        this.pendingEffects.push({
          type: 'determination_slash_wave',
          x: defender.x,
          y: defender.y - 84,
          facing: defender.facing,
          color: '#dc2626',
        });
        const behindX = attacker.x - attacker.facing * 72;
        let tpX = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, behindX));
        if (Math.abs(tpX - attacker.x) < 36) {
          tpX = Math.max(
            STAGE_BOUNDS.minX,
            Math.min(STAGE_BOUNDS.maxX, attacker.x + attacker.facing * 72)
          );
        }
        defender.x = tpX;
        defender.vx = 0;
        defender.facing = attacker.x >= defender.x ? 1 : -1;
      }

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: '#dc2626',
        label: isExeRetribution ? 'EXE: ABSOLUTE RETRIBUTION!' : 'CRIMSON COUNTER!',
      });
      const counterDmg = isExeRetribution
        ? cfg.charaCrimsonCounter.exeCounterTriggerDamage
        : cfg.charaCrimsonCounter.counterTriggerDamage;
      const counterMove: MoveDefinition = {
        id: isExeRetribution ? 'chara_exe_counter_strike' : 'chara_crimson_counter_strike',
        name: isExeRetribution ? 'EXE: Absolute Retribution' : 'Crimson Counter Strike',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: counterDmg,
        chipDamage: 0,
        hitstunFrames: 34,
        blockstunFrames: 0,
        knockbackX: isExeRetribution ? 355 : 330,
        knockbackY: isExeRetribution ? -275 : -255,
        launches: true,
        knockdown: true,
        hitbox: { offsetX: 68, offsetY: -88, width: 132, height: 100 },
        element: isExeRetribution ? 'exe' : 'crimson_fire',
        energyCost: 0,
        isExeVariant: isExeRetribution,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1c. Shadow Super Shadow Chaos Counter check! (Direct melee non-unblockable attacks ONLY)
    if (defender.chaosCounterFrames > 0 && isDirectMeleeAttack) {
      defender.chaosCounterFrames = 0;
      defender.invulnFrames = 22;
      audioService.playSfx('counter_trigger');
      audioService.playSfx('chaos_snap');
      this.hitstopFrames = 12;

      const behindX = attacker.x - attacker.facing * 72;
      let tpX = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, behindX));
      if (Math.abs(tpX - attacker.x) < 36) {
        tpX = Math.max(
          STAGE_BOUNDS.minX,
          Math.min(STAGE_BOUNDS.maxX, attacker.x + attacker.facing * 72)
        );
      }
      defender.x = tpX;
      defender.vx = 0;
      defender.facing = attacker.x >= defender.x ? 1 : -1;

      this.pendingEffects.push({
        type: 'chaos_snap_fx',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: '#facc15',
      });
      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: '#facc15',
        label: 'CHAOS COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: 'shadow_chaos_counter_strike',
        name: 'Chaos Counter Strike',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: cfg.shadowChaosCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 34,
        blockstunFrames: 0,
        knockbackX: 350,
        knockbackY: -265,
        launches: true,
        knockdown: true,
        hitbox: { offsetX: 68, offsetY: -88, width: 132, height: 100 },
        element: 'exe',
        energyCost: 0,
        isExeVariant: true,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1d. Edd Counter Impact / EXE Ki Reversal (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.eddCounterFrames > 0 && isDirectMeleeAttack) {
      const isExeReversal = defender.eddCounterIsExe;
      defender.eddCounterFrames = 0;
      defender.eddCounterIsExe = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isExeReversal ? 11 : 9;

      if (isExeReversal) {
        const behindX = attacker.x - attacker.facing * 74;
        let tpX = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, behindX));
        if (Math.abs(tpX - attacker.x) < 36) {
          tpX = Math.max(
            STAGE_BOUNDS.minX,
            Math.min(STAGE_BOUNDS.maxX, attacker.x + attacker.facing * 74)
          );
        }
        defender.x = tpX;
        defender.vx = 0;
        defender.facing = attacker.x >= defender.x ? 1 : -1;
      }

      const accent = defender.skinId === 'exe' ? '#dc2626' : '#22c55e';
      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: isExeReversal ? accent : '#f8fafc',
        label: isExeReversal ? 'EXE KI REVERSAL!' : 'COUNTER IMPACT!',
      });
      const counterMove: MoveDefinition = {
        id: isExeReversal ? 'edd_exe_ki_reversal_strike' : 'edd_counter_impact_strike',
        name: isExeReversal ? 'EXE Ki Reversal' : 'Counter Impact',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isExeReversal
          ? cfg.eddCounter.exeCounterTriggerDamage
          : cfg.eddCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 32,
        blockstunFrames: 0,
        knockbackX: isExeReversal ? 345 : 315,
        knockbackY: isExeReversal ? -255 : -215,
        launches: true,
        knockdown: true,
        hitbox: { offsetX: 68, offsetY: -88, width: 132, height: 100 },
        element: isExeReversal ? 'exe' : 'physical',
        energyCost: 0,
        isExeVariant: isExeReversal,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1e. Tom Iron Guard Counter / Demon Reversal (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.tomCounterFrames > 0 && isDirectMeleeAttack) {
      const isDemonRev = defender.tomCounterIsDemon;
      defender.tomCounterFrames = 0;
      defender.tomCounterIsDemon = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isDemonRev ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: isDemonRev ? '#a855f7' : '#3b82f6',
        label: isDemonRev ? 'DEMON REVERSAL!' : 'IRON GUARD COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isDemonRev ? 'tom_demon_reversal_strike' : 'tom_iron_guard_counter_strike',
        name: isDemonRev ? 'Demon Reversal' : 'Iron Guard Counter',
        animState: isDemonRev ? 'special_up' : 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isDemonRev
          ? cfg.tomCounter.demonCounterTriggerDamage
          : cfg.tomCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 33,
        blockstunFrames: 0,
        knockbackX: isDemonRev ? 280 : 355,
        knockbackY: isDemonRev ? -405 : -130,
        launches: isDemonRev,
        knockdown: !isDemonRev,
        hitbox: { offsetX: 70, offsetY: -92, width: 132, height: 112 },
        element: isDemonRev ? 'exe' : 'physical',
        energyCost: 0,
        isExeVariant: isDemonRev,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1f. Matt Rapid Counter / Demon Reversal (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.mattCounterFrames > 0 && isDirectMeleeAttack) {
      const isDemonRev = defender.mattCounterIsDemon;
      defender.mattCounterFrames = 0;
      defender.mattCounterIsDemon = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isDemonRev ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: isDemonRev ? '#c084fc' : '#22c55e',
        label: isDemonRev ? 'DEMON REVERSAL!' : 'RAPID COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isDemonRev ? 'matt_demon_reversal_strike' : 'matt_rapid_counter_strike',
        name: isDemonRev ? 'Demon Reversal' : 'Rapid Counter',
        animState: isDemonRev ? 'special_up' : 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 11,
        damage: isDemonRev
          ? cfg.mattCounter.demonCounterTriggerDamage
          : cfg.mattCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 32,
        blockstunFrames: 0,
        knockbackX: isDemonRev ? 285 : 345,
        knockbackY: isDemonRev ? -400 : -135,
        launches: isDemonRev,
        knockdown: !isDemonRev,
        hitbox: { offsetX: 70, offsetY: -92, width: 132, height: 110 },
        element: isDemonRev ? 'exe' : 'physical',
        energyCost: 0,
        isExeVariant: isDemonRev,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1g. Tord Combat Reversal / Arsenal Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.tordCounterFrames > 0 && isDirectMeleeAttack) {
      const isRedLeaderRev = defender.tordCounterIsRedLeader;
      defender.tordCounterFrames = 0;
      defender.tordCounterIsRedLeader = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isRedLeaderRev ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: '#dc2626',
        label: isRedLeaderRev ? 'ARSENAL COUNTER!' : 'COMBAT REVERSAL!',
      });
      const counterMove: MoveDefinition = {
        id: isRedLeaderRev ? 'tord_arsenal_counter_strike' : 'tord_combat_reversal_strike',
        name: isRedLeaderRev ? 'Arsenal Counter' : 'Combat Reversal',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isRedLeaderRev
          ? cfg.tordCounter.redLeaderCounterTriggerDamage
          : cfg.tordCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 32,
        blockstunFrames: 0,
        knockbackX: isRedLeaderRev ? 290 : 320,
        knockbackY: isRedLeaderRev ? -230 : -120,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 68, offsetY: -90, width: 128, height: 106 },
        element: isRedLeaderRev ? 'exe' : 'physical',
        energyCost: 0,
        isExeVariant: isRedLeaderRev,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1h. PikaLoli Twinkle Counter / Crimson Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.pikaloliCounterFrames > 0 && isDirectMeleeAttack) {
      const isYandereRev = defender.pikaloliCounterIsYandere;
      defender.pikaloliCounterFrames = 0;
      defender.pikaloliCounterIsYandere = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isYandereRev ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: isYandereRev ? '#e11d48' : '#22d3ee',
        label: isYandereRev ? 'CRIMSON COUNTER!' : 'TWINKLE COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isYandereRev ? 'pikaloli_crimson_counter_strike' : 'pikaloli_twinkle_counter_strike',
        name: isYandereRev ? 'Crimson Counter' : 'Twinkle Counter',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isYandereRev
          ? cfg.pikaloliCounter.yandereCounterTriggerDamage
          : cfg.pikaloliCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isYandereRev ? 285 : 305,
        knockbackY: isYandereRev ? -220 : -118,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 64, offsetY: -86, width: 124, height: 102 },
        element: isYandereRev ? 'exe' : 'light',
        energyCost: 0,
        usesKnife: isYandereRev,
        isExeVariant: isYandereRev,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1i. Girlfriend Hell Counter / Hell Reversal (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.girlfriendCounterFrames > 0 && isDirectMeleeAttack) {
      const isDemonicRev = defender.girlfriendCounterIsDemonic;
      defender.girlfriendCounterFrames = 0;
      defender.girlfriendCounterIsDemonic = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isDemonicRev ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: isDemonicRev ? '#991b1b' : '#dc2626',
        label: isDemonicRev ? 'HELL REVERSAL!' : 'HELL COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isDemonicRev ? 'girlfriend_hell_reversal_strike' : 'girlfriend_hell_counter_strike',
        name: isDemonicRev ? 'Hell Reversal' : 'Hell Counter',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isDemonicRev
          ? cfg.girlfriendCounter.demonicCounterTriggerDamage
          : cfg.girlfriendCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isDemonicRev ? 290 : 308,
        knockbackY: isDemonicRev ? -224 : -120,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 66, offsetY: -88, width: 126, height: 104 },
        element: isDemonicRev ? 'exe' : 'crimson_fire',
        energyCost: 0,
        spawnsInfernalBurst: true,
        isExeVariant: isDemonicRev,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1j. Boyfriend Rhythm Counter / EXE Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.boyfriendCounterFrames > 0 && isDirectMeleeAttack) {
      const isExeCounter = defender.boyfriendCounterIsExe;
      defender.boyfriendCounterFrames = 0;
      defender.boyfriendCounterIsExe = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isExeCounter ? 11 : 9;
      const bfColor = this.getBoyfriendAccentColor(defender);

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: bfColor,
        label: isExeCounter ? 'EXE COUNTER!' : 'RHYTHM COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isExeCounter ? 'boyfriend_exe_counter_strike' : 'boyfriend_rhythm_counter_strike',
        name: isExeCounter ? 'EXE Counter' : 'Rhythm Counter',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isExeCounter
          ? cfg.boyfriendCounter.exeCounterTriggerDamage
          : cfg.boyfriendCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isExeCounter ? 302 : 284,
        knockbackY: isExeCounter ? -210 : -118,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 66, offsetY: -88, width: 124, height: 100 },
        element: isExeCounter ? 'exe' : 'sonic_energy',
        energyCost: 0,
        spawnsSonicBurst: true,
        isExeVariant: isExeCounter,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1k. Robert Tactical Counter / True Form Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.robertCounterFrames > 0 && isDirectMeleeAttack) {
      const isTrueFormCounter = defender.robertCounterIsTrueForm;
      defender.robertCounterFrames = 0;
      defender.robertCounterIsTrueForm = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isTrueFormCounter ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: '#ef4444',
        label: isTrueFormCounter ? 'TRUE FORM COUNTER!' : 'TACTICAL COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isTrueFormCounter ? 'robert_true_form_counter_strike' : 'robert_tactical_counter_strike',
        name: isTrueFormCounter ? 'True Form Counter' : 'Tactical Counter',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isTrueFormCounter
          ? cfg.robertCounter.exeCounterTriggerDamage
          : cfg.robertCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isTrueFormCounter ? 308 : 286,
        knockbackY: isTrueFormCounter ? -215 : -122,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 66, offsetY: -88, width: 124, height: 100 },
        element: isTrueFormCounter ? 'crimson_fire' : 'physical',
        energyCost: 0,
        usesRobertPistol: !isTrueFormCounter,
        spawnsRedBlast: isTrueFormCounter,
        isExeVariant: isTrueFormCounter,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1l. Mitori Psycho Counter / True Form Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.mitoriCounterFrames > 0 && isDirectMeleeAttack) {
      const isTrueFormCounter = defender.mitoriCounterIsTrueForm;
      defender.mitoriCounterFrames = 0;
      defender.mitoriCounterIsTrueForm = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isTrueFormCounter ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: '#22c55e',
        label: isTrueFormCounter ? 'TRUE FORM COUNTER!' : 'PSYCHO COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isTrueFormCounter ? 'mitori_true_form_counter_strike' : 'mitori_psycho_counter_strike',
        name: isTrueFormCounter ? 'True Form Counter' : 'Psycho Counter',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isTrueFormCounter
          ? cfg.mitoriCounter.exeCounterTriggerDamage
          : cfg.mitoriCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isTrueFormCounter ? 308 : 286,
        knockbackY: isTrueFormCounter ? -215 : -122,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 66, offsetY: -88, width: 124, height: 100 },
        element: isTrueFormCounter ? 'exe' : 'physical',
        energyCost: 0,
        usesMitoriKnife: !isTrueFormCounter,
        spawnsGreenBlast: isTrueFormCounter,
        isExeVariant: isTrueFormCounter,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1m. Dillaw Tactical Counter / Golden Tactical Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.dillawCounterFrames > 0 && isDirectMeleeAttack) {
      const isGoldenCounter = defender.dillawCounterIsExe;
      defender.dillawCounterFrames = 0;
      defender.dillawCounterIsExe = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isGoldenCounter ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: '#facc15',
        label: isGoldenCounter ? 'GOLDEN TACTICAL COUNTER!' : 'TACTICAL COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isGoldenCounter ? 'dillaw_golden_counter_strike' : 'dillaw_tactical_counter_strike',
        name: isGoldenCounter ? 'Golden Tactical Counter' : 'Tactical Counter',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isGoldenCounter
          ? cfg.dillawCounter.exeCounterTriggerDamage
          : cfg.dillawCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isGoldenCounter ? 302 : 280,
        knockbackY: isGoldenCounter ? -208 : -118,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 66, offsetY: -88, width: 122, height: 98 },
        element: isGoldenCounter ? 'exe' : 'physical',
        energyCost: 0,
        usesDillawTool: !isGoldenCounter,
        spawnsGoldenElectricFx: isGoldenCounter,
        isExeVariant: isGoldenCounter,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1n. Pinku Playful Counter / Yangire Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.pinkuCounterFrames > 0 && isDirectMeleeAttack) {
      const isYangireCounter = defender.pinkuCounterIsExe;
      defender.pinkuCounterFrames = 0;
      defender.pinkuCounterIsExe = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isYangireCounter ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: isYangireCounter ? '#dc2626' : '#f472b6',
        label: isYangireCounter ? 'YANGIRE COUNTER!' : 'PLAYFUL COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isYangireCounter ? 'pinku_yangire_counter_strike' : 'pinku_playful_counter_strike',
        name: isYangireCounter ? 'Yangire Counter' : 'Playful Counter',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isYangireCounter
          ? cfg.pinkuCounter.exeCounterTriggerDamage
          : cfg.pinkuCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isYangireCounter ? 306 : 278,
        knockbackY: isYangireCounter ? -212 : -122,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 66, offsetY: -88, width: 122, height: 98 },
        element: isYangireCounter ? 'exe' : 'physical',
        energyCost: 0,
        usesPinkuKnife: isYangireCounter,
        spawnsYangireFx: isYangireCounter,
        isExeVariant: isYangireCounter,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1o. Tabi Bitter Counter / Genocide Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.tabiCounterFrames > 0 && isDirectMeleeAttack) {
      const isGenocideCounter = defender.tabiCounterIsExe;
      defender.tabiCounterFrames = 0;
      defender.tabiCounterIsExe = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isGenocideCounter ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: isGenocideCounter ? '#18181b' : '#64748b',
        label: isGenocideCounter ? 'GENOCIDE COUNTER!' : 'BITTER COUNTER!',
      });
      const counterMove: MoveDefinition = {
        id: isGenocideCounter ? 'tabi_genocide_counter_strike' : 'tabi_bitter_counter_strike',
        name: isGenocideCounter ? 'Genocide Counter' : 'Bitter Counter',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isGenocideCounter
          ? cfg.tabiCounter.exeCounterTriggerDamage
          : cfg.tabiCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isGenocideCounter ? 314 : 284,
        knockbackY: isGenocideCounter ? -218 : -128,
        launches: false,
        knockdown: true,
        hitbox: { offsetX: 68, offsetY: -88, width: 124, height: 98 },
        element: isGenocideCounter ? 'exe' : 'physical',
        energyCost: 0,
        usesTabiKnife: isGenocideCounter,
        spawnsGenocideFx: isGenocideCounter,
        isExeVariant: isGenocideCounter,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 1p. Agoti Frame Skip / Demon Counter (Direct melee non-unblockable attacks ONLY; no throw/unblockable counter)
    if (defender.agotiCounterFrames > 0 && isDirectMeleeAttack) {
      const isDemonCounter = defender.agotiCounterIsExe;
      const agotiAccent = defender.skinId === 'anasxagoti' ? '#1ea055' : '#c02b30';
      defender.agotiCounterFrames = 0;
      defender.agotiCounterIsExe = false;
      defender.invulnFrames = 20;
      audioService.playSfx('counter_trigger');
      this.hitstopFrames = isDemonCounter ? 11 : 9;

      this.pendingEffects.push({
        type: 'counter_flash',
        x: defender.x,
        y: defender.y - 84,
        facing: defender.facing,
        color: agotiAccent,
        label: isDemonCounter ? 'DEMON COUNTER!' : 'FRAME SKIP!',
      });
      const counterMove: MoveDefinition = {
        id: isDemonCounter ? 'agoti_demon_counter_strike' : 'agoti_frame_skip_strike',
        name: isDemonCounter ? 'Demon Counter' : 'Frame Skip',
        animState: 'special_back',
        startupFrames: 2,
        activeFrames: 8,
        recoveryFrames: 12,
        damage: isDemonCounter
          ? cfg.agotiCounter.exeCounterTriggerDamage
          : cfg.agotiCounter.counterTriggerDamage,
        chipDamage: 0,
        hitstunFrames: 30,
        blockstunFrames: 0,
        knockbackX: isDemonCounter ? 320 : 288,
        knockbackY: isDemonCounter ? -224 : -134,
        launches: isDemonCounter,
        knockdown: true,
        hitbox: { offsetX: 68, offsetY: -88, width: 128, height: 98 },
        element: isDemonCounter ? 'exe' : 'black_magic',
        energyCost: 0,
        spawnsVoidGlitchFx: true,
        isExeVariant: isDemonCounter,
      };
      this.applyDirectHit(
        defender,
        attacker,
        counterMove,
        attacker.x,
        attacker.y - 82,
        defender.facing,
        false
      );
      return;
    }

    // 2. Shield / Tag Guard / Invulnerability check!
    if (
      defender.exeShieldRemainingSec > 0 ||
      defender.lightningShieldRemainingSec > 0 ||
      defender.nightmareShieldRemainingSec > 0 ||
      defender.genocideShieldRemainingSec > 0 ||
      defender.greatShieldRemainingSec > 0 ||
      defender.chaosShieldRemainingSec > 0 ||
      defender.luminousBarrierSec > 0 ||
      defender.invulnFrames > 0
    ) {
      const hasPapyrusTagGuard = this.assistActors.some(
        (a) => a.side === defender.side && a.mode === 'tag_guard' && a.characterId === 'papyrus'
      );
      const hasShadowTagGuard = this.assistActors.some(
        (a) => a.side === defender.side && a.mode === 'tag_guard' && a.characterId === 'shadow'
      );
      this.pendingEffects.push({
        type: 'block_spark',
        x: fxX,
        y: fxY,
        facing: attackDir,
        color:
          defender.lightningShieldRemainingSec > 0 || defender.greatShieldRemainingSec > 0 || hasPapyrusTagGuard
            ? '#38bdf8'
            : defender.nightmareShieldRemainingSec > 0
              ? '#ec4899'
              : defender.genocideShieldRemainingSec > 0 ||
                  defender.chaosShieldRemainingSec > 0 ||
                  hasShadowTagGuard ||
                  defender.characterId === 'chara' ||
                  defender.characterId === 'shadow'
                ? '#dc2626'
                : defender.characterId === 'loid' || defender.characterId === 'exetior'
                  ? '#ef4444'
                  : defender.characterId === 'betty'
                    ? '#ec4899'
                    : defender.characterId === 'papyrus'
                      ? '#38bdf8'
                      : '#fef08a',
        label:
          defender.exeShieldRemainingSec > 0
            ? 'EXE SHIELD IMMUNE'
            : defender.lightningShieldRemainingSec > 0
              ? 'LIGHTNING SHIELD IMMUNE'
              : defender.nightmareShieldRemainingSec > 0
                ? 'NIGHTMARE SHIELD IMMUNE'
                : defender.genocideShieldRemainingSec > 0
                  ? 'GENOCIDE SHIELD IMMUNE'
                  : defender.greatShieldRemainingSec > 0
                    ? 'GREAT SHIELD IMMUNE'
                    : defender.chaosShieldRemainingSec > 0
                      ? 'CHAOS SHIELD IMMUNE'
                      : defender.luminousBarrierSec > 0
                        ? hasPapyrusTagGuard
                          ? 'GREAT SHIELD'
                          : hasShadowTagGuard
                            ? 'CHAOS BARRIER'
                            : defender.characterId === 'chara'
                              ? 'GENOCIDE BARRIER'
                              : 'LUMINOUS BARRIER'
                        : undefined,
      });
      audioService.playSfx('block');
      return;
    }

    // 3. Block check (Loid EXE Ultimate is ONLY blockable if block was active during startup window!)
    const isHoldingBlock = defender.animState === 'block' && !defender.guardBroken;
    const unblockableBlockedStartup =
      !move.unblockableAfterStartup || defender.blockedStartupMoveId === move.id;
    const isBlocking = isHoldingBlock && unblockableBlockedStartup;
    if (isBlocking) {
      const baseGuardDeplete =
        move.energyCost >= 100 || move.isUltimate
          ? move.id.includes('super') || move.isUltimate
            ? cfg.guard.depleteSuper
            : cfg.guard.depleteSpecial
          : move.id.includes('_h')
            ? cfg.guard.depleteHeavy
            : cfg.guard.depleteLight;
      const guardDeplete =
        move.multiHitCount && move.multiHitCount > 1
          ? Math.max(4, Math.round(baseGuardDeplete / move.multiHitCount))
          : baseGuardDeplete;

      defender.guard = Math.max(0, defender.guard - guardDeplete);
      defender.hp = Math.max(1, defender.hp - move.chipDamage);
      defender.vx = attackDir * move.knockbackX * 0.45;
      defender.blockstunFrames = move.blockstunFrames;
      defender.energy = Math.min(cfg.maxEnergy, defender.energy + cfg.energyGain.onBlockTaken);
      if (!defender.isTransformed) {
        const hitDivisor = Math.max(1, move.multiHitCount ?? 1);
        const blockWeight =
          move.energyCost > 0
            ? cfg.transformation.specialHitMultiplier
            : move.id.includes('_h') || move.isFinisher
              ? cfg.transformation.heavyHitMultiplier
              : 1;
        defender.transformGauge = Math.min(
          cfg.transformation.maxGauge,
          defender.transformGauge + (cfg.transformation.gainOnBlock * blockWeight) / hitDivisor
        );
      }

      this.hitstopFrames = 4;
      if (this.config.isTutorial && defender.side === 1) {
        this.tutorialStats.blocksLanded++;
      }
      audioService.playSfx('block');
      this.pendingEffects.push({
        type: 'block_spark',
        x: fxX,
        y: fxY,
        facing: attackDir,
        color: '#93c5fd',
      });

      if (defender.guard <= 0 && !move.unblockableAfterStartup && !move.isUltimate) {
        defender.guardBroken = true;
        defender.guardBreakFrames = cfg.guard.guardBreakStunFrames;
        defender.blockstunFrames = 0;
        attacker.blockedComboHits = 0;
        audioService.playSfx('guard_break');
        this.hitstopFrames = 10;
        this.pendingEffects.push({
          type: 'hit_spark',
          x: defender.x,
          y: defender.y - 90,
          facing: attackDir,
          color: '#f87171',
          label: 'GUARD BREAK!',
        });
      } else {
        const isChainableComboMove =
          !move.isUltimate &&
          !move.animState.startsWith('super_') &&
          Boolean(
            move.canComboIntoNext ||
              attacker.lightChainStep > 0 ||
              attacker.heavyChainStep > 0 ||
              attacker.airChainStep > 0
          );
        if (isChainableComboMove) {
          attacker.blockedComboHits++;
          if (attacker.blockedComboHits >= 3) {
            attacker.comboCancelledOnBlock = true;
            attacker.blockedComboHits = 0;
            attacker.queuedChain = null;
            attacker.lightChainStep = 0;
            attacker.heavyChainStep = 0;
            attacker.airChainStep = 0;
            attacker.moveHitsDone = move.multiHitCount ?? 1;
            attacker.vx = -attackDir * 210;
            this.pendingEffects.push({
              type: 'block_spark',
              x: attacker.x,
              y: attacker.y - 94,
              facing: attackDir,
              color: '#fbbf24',
              label: 'COMBO CANCELLED!',
            });
          }
        }
      }
      return;
    }

    // 4. Clean Hit
    this.applyDirectHit(attacker, defender, move, fxX, fxY, attackDir, true);
  }

  private applyDirectHit(
    attacker: FighterEntity,
    defender: FighterEntity,
    move: MoveDefinition,
    fxX: number,
    fxY: number,
    attackDir: 1 | -1,
    grantEnergy: boolean
  ) {
    if (defender.knockdownFrames > 0) return;

    const cfg = PROVISIONAL_BALANCE_CONFIG;
    const dmgMult = attacker.isTransformed ? cfg.transformation.exeDamageMultiplier : 1;
    const damage = Math.round(move.damage * dmgMult);

    defender.hp = Math.max(0, defender.hp - damage);
    defender.hitFlashFrames = 6;
    defender.currentMove = null;
    if (defender.revertTransformAfterUltimate) {
      defender.revertTransformAfterUltimate = false;
      defender.isTransformed = false;
      defender.transformGauge = 0;
      defender.transformRemainingSec = 0;
      defender.divineZeroUsedThisTransform = false;
      if (defender.characterId === 'shadow') {
        this.emitShadowEmeraldDispersal(defender);
      }
    }
    defender.comboCountReceived++;
    attacker.comboDealtCount++;
    attacker.comboResetTimer = 1.6;
    attacker.blockedComboHits = 0;

    // Apply knockback & hitstun unless frozen in Temporal Lock / Absolute Frost
    if (move.temporalLockSeconds && move.temporalLockSeconds > 0 && defender.hp > 0) {
      defender.temporalLockSec = move.temporalLockSeconds;
      defender.frostFreezeSec = 0;
      defender.frozenPoseState = 'hit';
      defender.vx = 0;
      defender.vy = 0;
      defender.hitstunFrames = 10;
      this.pendingEffects.push({
        type: 'temporal_lock_seal',
        x: defender.x,
        y: defender.y - 84,
        facing: attackDir,
        color: '#c084fc',
        label: 'TEMPORAL LOCK!',
      });
    } else if (move.frostFreezeSeconds && move.frostFreezeSeconds > 0 && defender.hp > 0) {
      defender.frostFreezeSec = move.frostFreezeSeconds;
      defender.temporalLockSec = 0;
      defender.frozenPoseState = 'hit';
      defender.vx = attackDir * move.knockbackX * 0.45;
      defender.vy = 0;
      defender.hitstunFrames = 10;
      this.pendingEffects.push({
        type: 'frost_crystal',
        x: defender.x,
        y: defender.y - 84,
        facing: attackDir,
        color: '#38bdf8',
        label: 'FROZEN!',
      });
    } else {
      defender.vx = attackDir * move.knockbackX;
      if (move.knockbackY < 0) {
        defender.vy = move.knockbackY;
        defender.y = Math.min(defender.y, STAGE_BOUNDS.groundY - 4);
      }

      if (move.knockdown) {
        defender.knockdownFrames = 36;
        defender.hitstunFrames = 0;
        defender.temporalLockSec = 0;
        defender.frostFreezeSec = 0;
      } else {
        defender.hitstunFrames = move.hitstunFrames;
      }
    }

    if (this.config.isTutorial && attacker.side === 1) {
      if (move.animState === 'throw_forward' || move.animState === 'throw_back' || move.id.includes('throw')) {
        this.tutorialStats.throwsLanded++;
      } else if (move.animState === 'air_light') {
        this.tutorialStats.airHits++;
      } else if (move.animState.startsWith('heavy')) {
        this.tutorialStats.heavyHits++;
      } else if (move.animState.startsWith('light')) {
        this.tutorialStats.lightHits++;
      }
      if (move.knockdown) {
        this.tutorialStats.knockdownsInflicted++;
      }
    }

    if (defender.hp <= 0) {
      defender.temporalLockSec = 0;
      defender.frostFreezeSec = 0;
      defender.frozenPoseState = null;
    }

    // Energy & Transformation Gauge Gains
    if (grantEnergy) {
      const atkGain =
        move.energyCost > 0
          ? cfg.energyGain.onSpecialHitDealt
          : move.id.includes('_h')
            ? cfg.energyGain.onHeavyHitDealt
            : cfg.energyGain.onLightHitDealt;
      if (move.energyCost === 0 && !move.isUltimate) {
        attacker.energy = Math.min(cfg.maxEnergy, attacker.energy + atkGain);
      }
      defender.energy = Math.min(
        cfg.maxEnergy,
        defender.energy + Math.round(damage * cfg.energyGain.onDamageTakenFactor)
      );
    }

    const transformDivisor = Math.max(1, move.multiHitCount ?? 1);
    const attackWeight =
      move.energyCost > 0
        ? cfg.transformation.specialHitMultiplier
        : move.id.includes('_h') || move.isFinisher
          ? cfg.transformation.heavyHitMultiplier
          : 1;
    if (!attacker.isTransformed && !move.isUltimate && move.id !== 'sotaku_divine_zero') {
      attacker.transformGauge = Math.min(
        cfg.transformation.maxGauge,
        attacker.transformGauge + (cfg.transformation.gainOnHitDealt * attackWeight) / transformDivisor
      );
    }
    if (!defender.isTransformed) {
      const dmgWeight = Math.min(1.65, Math.max(1, damage / 48));
      defender.transformGauge = Math.min(
        cfg.transformation.maxGauge,
        defender.transformGauge + (cfg.transformation.gainOnDamageTaken * dmgWeight) / transformDivisor
      );
    }

    const isHeavy = damage >= 55 || move.isFinisher || move.isUltimate;
    this.hitstopFrames = isHeavy ? 7 : 4;
    if (isHeavy) this.screenShakeFrames = move.isUltimate ? 10 : 6;

    audioService.playSfx(isHeavy ? 'heavy_hit' : 'light_hit');

    const colorMap: Record<MoveDefinition['element'], string> = {
      physical: '#f8fafc',
      crimson_fire: '#ef4444',
      black_magic: '#a855f7',
      fire: '#f97316',
      ice: '#38bdf8',
      light: '#fef08a',
      fear_magic: '#ec4899',
      bone_magic: '#e2e8f0',
      chaos_energy: '#ef4444',
      cosmic_energy: '#a855f7',
      cola_energy: '#22c55e',
      sonic_energy: '#38bdf8',
      exe: '#facc15',
    };

    const effectType: CombatEffectEvent['type'] =
      move.id === 'sotaku_super_2' && move.element === 'exe'
        ? 'twin_element_ruin'
        : move.id === 'sotaku_exe_sp_b'
          ? 'exe_frost_shockwave'
          : move.id === 'betty_super_3' && move.element === 'exe'
          ? 'nightmare_blades'
          : move.id === 'betty_exe_ultimate' && move.element === 'exe'
            ? 'akumu_nightmare'
            : attacker.characterId === 'chara' && (move.id === 'chara_exe_ultimate' || move.id === 'chara_super_3')
              ? 'erase_everything_slash'
              : attacker.characterId === 'chara' && (move.id.includes('sp_d') || move.id === 'chara_super_2')
                ? 'determination_burst_fx'
                : attacker.characterId === 'papyrus' && (move.id === 'papyrus_exe_ultimate' || move.id === 'papyrus_super_3')
                  ? 'great_papyrus_ultimate_fx'
                  : attacker.characterId === 'papyrus' && move.id === 'papyrus_exe_sp_d'
                    ? 'bone_apocalypse_fx'
                    : attacker.characterId === 'papyrus' && move.id === 'papyrus_exe_sp_b'
                      ? 'bone_prison_fx'
                      : attacker.characterId === 'papyrus' && move.id === 'papyrus_sp_b'
                        ? 'bone_trap_fx'
                        : attacker.characterId === 'shadow' && move.id === 'shadow_exe_ultimate'
                          ? 'chaos_comet_breaker_fx'
                          : attacker.characterId === 'exetior' &&
                              (move.id === 'exetior_exe_ultimate' || move.id === 'exetior_super_3')
                            ? 'cosmic_ultimate_fx'
                            : attacker.characterId === 'edd' && move.id === 'edd_exe_ultimate'
                              ? 'cola_dragon_beam'
                              : attacker.characterId === 'edd' && move.id === 'edd_exe_sp_d'
                                ? 'dragon_shockwave_fx'
                                : attacker.characterId === 'tom' && move.id === 'tom_exe_ultimate'
                                  ? 'demon_apocalypse_fx'
                                  : attacker.characterId === 'tom' && move.id === 'tom_exe_sp_d'
                                    ? 'demon_shockwave_fx'
                                    : attacker.characterId === 'tom' && move.element === 'exe'
                                      ? 'demon_burst_fx'
                                      : attacker.characterId === 'matt' && move.id === 'matt_exe_ultimate'
                                        ? 'mirror_apocalypse_fx'
                                        : attacker.characterId === 'matt' && move.element === 'exe'
                                          ? 'mirror_shatter_fx'
                                          : attacker.characterId === 'tord' && move.id === 'tord_exe_ultimate'
                                            ? 'red_leader_ultimate_fx'
                                            : attacker.characterId === 'tord' && move.element === 'exe'
                                              ? 'red_leader_fx'
                                              : attacker.characterId === 'pikaloli' &&
                                                  move.id === 'pikaloli_exe_ultimate'
                                                ? 'yandere_ultimate_fx'
                                                : attacker.characterId === 'pikaloli' &&
                                                    move.element === 'exe'
                                                  ? 'yandere_slash_fx'
                                                  : attacker.characterId === 'pikaloli' &&
                                                      move.spawnsDigitalStar
                                                    ? 'digital_star_fx'
                                                    : attacker.characterId === 'pikaloli' &&
                                                        move.spawnsPixelBurst
                                                      ? 'pixel_burst_fx'
                                                      : attacker.characterId === 'girlfriend' &&
                                                          move.id === 'girlfriend_exe_ultimate'
                                                        ? 'demonic_ultimate_fx'
                                                        : attacker.characterId === 'girlfriend' &&
                                                            move.spawnsInfernalBurst
                                                          ? 'infernal_burst_fx'
                                                          : attacker.characterId === 'boyfriend' &&
                                                              move.id === 'boyfriend_exe_ultimate'
                                                            ? 'boyfriend_ultimate_fx'
                                                            : attacker.characterId === 'boyfriend' &&
                                                                move.spawnsSonicBurst
                                                              ? 'sonic_burst_fx'
                                                              : attacker.characterId === 'robert' &&
                                                                  move.id === 'robert_exe_ultimate'
                                                                ? 'robert_ultimate_fx'
                                                                : attacker.characterId === 'robert' &&
                                                                    move.spawnsRedBlast &&
                                                                    attacker.isTransformed
                                                                  ? 'red_blast_fx'
                                                                  : attacker.characterId === 'mitori' &&
                                                                      (move.id === 'mitori_exe_ultimate' ||
                                                                        move.id === 'mitori_super_3')
                                                                    ? 'mitori_ultimate_fx'
                                                                    : attacker.characterId === 'mitori' &&
                                                                        move.spawnsGreenBlast &&
                                                                        attacker.isTransformed
                                                                      ? 'green_blast_fx'
                                                                      : attacker.characterId === 'dillaw' &&
                                                                          (move.id === 'dillaw_exe_ultimate' ||
                                                                            move.id === 'dillaw_super_3')
                                                                        ? 'dillaw_ultimate_fx'
                                                                        : attacker.characterId === 'dillaw' &&
                                                                            move.spawnsGoldenElectricFx
                                                                          ? 'golden_electric_fx'
                                                                          : attacker.characterId === 'pinku' &&
                                                                              (move.id === 'pinku_exe_ultimate' ||
                                                                                move.id === 'pinku_super_3')
                                                                            ? 'pinku_ultimate_fx'
                                                                            : attacker.characterId === 'pinku' &&
                                                                                move.spawnsYangireFx
                                                                              ? 'yangire_fx'
                                                                              : attacker.characterId === 'tabi' &&
                                                                                  (move.id === 'tabi_exe_ultimate' ||
                                                                                    move.id === 'tabi_super_3')
                                                                                ? 'tabi_ultimate_fx'
                                                                                : attacker.characterId === 'tabi' &&
                                                                                    move.spawnsGenocideFx
                                                                                  ? 'genocide_fx'
                                                                                  : attacker.characterId === 'agoti' &&
                                                                                      (move.id === 'agoti_exe_ultimate' ||
                                                                                        move.id === 'agoti_super_3')
                                                                                    ? 'agoti_ultimate_fx'
                                                                                    : attacker.characterId === 'agoti' &&
                                                                                        move.spawnsVoidGlitchFx
                                                                                      ? 'void_glitch_fx'
                                                                                      : move.element === 'cosmic_energy'
                                  ? 'cosmic_blast_fx'
                                  : move.element === 'chaos_energy'
                                    ? 'chaos_blast_fx'
                                    : move.element === 'bone_magic'
                                      ? 'bone_eruption_fx'
                                      : move.element === 'fear_magic'
                                        ? move.rhabdophobiaCounterWindow
                                          ? 'rhabdophobia_wave'
                                          : 'fear_burst'
                                        : move.element === 'ice'
                                          ? 'frost_crystal'
                                          : move.element === 'black_magic'
                                            ? 'black_abyss_orb'
                                            : move.element === 'crimson_fire' || move.element === 'fire'
                                              ? attacker.characterId === 'chara'
                                                ? 'determination_slash_wave'
                                                : 'flame_pillar'
                                              : move.element === 'light'
                                                ? attacker.characterId === 'sotaku'
                                                  ? 'constellation_slash'
                                                  : 'light_flash'
                                                : move.element === 'exe'
                                                  ? attacker.characterId === 'sotaku'
                                                    ? 'constellation_slash'
                                                    : attacker.characterId === 'betty'
                                                      ? 'fear_burst'
                                                      : attacker.characterId === 'chara'
                                                        ? 'determination_slash_wave'
                                                        : attacker.characterId === 'papyrus'
                                                          ? 'bone_apocalypse_fx'
                                                          : attacker.characterId === 'shadow'
                                                            ? 'chaos_blast_fx'
                                                            : attacker.characterId === 'exetior'
                                                              ? 'cosmic_blast_fx'
                                                              : 'exe_detonation'
                                                  : 'hit_spark';

    this.pendingEffects.push({
      type: effectType,
      x: fxX,
      y: fxY,
      facing: attackDir,
      color:
        move.element === 'exe' && (attacker.characterId === 'loid' || attacker.characterId === 'chara')
          ? '#ef4444'
          : move.element === 'exe' && attacker.characterId === 'betty'
            ? '#ec4899'
            : move.element === 'exe' && attacker.characterId === 'papyrus'
              ? '#38bdf8'
              : move.element === 'exe' && attacker.characterId === 'shadow'
                ? '#facc15'
                : move.element === 'exe' && attacker.characterId === 'exetior'
                  ? '#c084fc'
                  : (move.element === 'exe' || move.element === 'cola_energy') &&
                      attacker.characterId === 'edd'
                    ? attacker.skinId === 'exe'
                      ? '#dc2626'
                      : '#22c55e'
                    : move.element === 'exe' && attacker.characterId === 'tom'
                      ? '#a855f7'
                      : move.element === 'exe' && attacker.characterId === 'matt'
                        ? '#c084fc'
                        : move.element === 'exe' && attacker.characterId === 'tord'
                          ? '#dc2626'
                          : move.element === 'exe' && attacker.characterId === 'pikaloli'
                            ? '#e11d48'
                            : move.element === 'light' && attacker.characterId === 'pikaloli'
                              ? '#ec4899'
                              : (move.element === 'exe' || move.element === 'crimson_fire') &&
                                  attacker.characterId === 'girlfriend'
                                ? '#dc2626'
                                : (move.element === 'exe' || move.element === 'sonic_energy') &&
                                    attacker.characterId === 'boyfriend'
                                  ? this.getBoyfriendAccentColor(attacker)
                                  : (move.element === 'exe' || move.element === 'crimson_fire') &&
                                      attacker.characterId === 'robert'
                                    ? '#dc2626'
                                    : attacker.characterId === 'mitori' &&
                                        (move.element === 'exe' || move.spawnsGreenBlast)
                                      ? '#22c55e'
                                      : attacker.characterId === 'dillaw' &&
                                          (move.element === 'exe' || move.spawnsGoldenElectricFx || move.spawnsDillawUltimateFx)
                                        ? '#facc15'
                                        : attacker.characterId === 'pinku' &&
                                            (move.element === 'exe' || move.spawnsYangireFx || move.spawnsPinkuUltimateFx)
                                          ? move.isExeVariant
                                            ? '#dc2626'
                                            : '#ec4899'
                                          : attacker.characterId === 'tabi' &&
                                              (move.element === 'exe' || move.spawnsGenocideFx || move.spawnsTabiUltimateFx)
                                            ? move.isExeVariant
                                              ? '#18181b'
                                              : '#64748b'
                                            : attacker.characterId === 'agoti' &&
                                                (move.element === 'exe' || move.element === 'black_magic' || move.spawnsVoidGlitchFx || move.spawnsAgotiUltimateFx)
                                              ? attacker.skinId === 'anasxagoti'
                                                ? '#1ea055'
                                                : '#c02b30'
                                              : colorMap[move.element],
    });
  }

  private getMoveWorldHitbox(
    x: number,
    y: number,
    facing: 1 | -1,
    move: MoveDefinition
  ) {
    const cx = x + move.hitbox.offsetX * facing;
    const cy = y + move.hitbox.offsetY;
    return {
      cx,
      cy,
      left: cx - move.hitbox.width * 0.5,
      right: cx + move.hitbox.width * 0.5,
      top: cy - move.hitbox.height * 0.5,
      bottom: cy + move.hitbox.height * 0.5,
    };
  }

  private rectOverlapsFighter(
    hb: { left: number; right: number; top: number; bottom: number },
    target: FighterEntity
  ): boolean {
    const tLeft = target.x - target.def.width * 0.45;
    const tRight = target.x + target.def.width * 0.45;
    const tTop = target.y - target.def.height;
    const tBottom = target.y;
    return (
      hb.right >= tLeft &&
      hb.left <= tRight &&
      hb.bottom >= tTop &&
      hb.top <= tBottom
    );
  }

  private checkRoundEndConditions() {
    const f1 = this.getActive(1);
    const f2 = this.getActive(2);

    // Handle Tag 2v2 auto-switch if active fighter hits 0 HP and reserve is alive
    if (f1.hp <= 0 && !f1.ko) {
      f1.ko = true;
      const r1 = this.getReserve(1);
      if (r1 && r1.hp > 0) {
        this.performBasicTagSwitch(1);
        return;
      }
    }
    if (f2.hp <= 0 && !f2.ko) {
      f2.ko = true;
      const r2 = this.getReserve(2);
      if (r2 && r2.hp > 0) {
        this.performBasicTagSwitch(2);
        return;
      }
    }

    const p1AllDead = this.p1Team.every((f) => f.hp <= 0);
    const p2AllDead = this.p2Team.every((f) => f.hp <= 0);

    if (!p1AllDead && !p2AllDead) return;

    this.clearChaosControl();
    audioService.playSfx('ko');
    this.phase = 'round_over';
    this.phaseTimerSec = 2.4;

    if (p1AllDead && p2AllDead) {
      if (this.config.mode === 'survival') {
        this.p2RoundsWon++;
        f2.animState = 'idle';
        f1.animState = 'defeat';
        this.bannerText = 'DOUBLE K.O.';
        this.subBannerText = 'SURVIVAL RUN ENDED';
        return;
      }
      // Unresolved Decision #1: Configurable Double KO rule
      const policy = settingsService.getSettings().unresolvedRules.doubleKoPolicy;
      if (policy === 'both_gain_point') {
        this.p1RoundsWon++;
        this.p2RoundsWon++;
        this.bannerText = 'DOUBLE K.O.';
        this.subBannerText = 'BOTH SIDES GAIN 1 ROUND';
      } else if (policy === 'replay_round') {
        this.bannerText = 'DOUBLE K.O.';
        this.subBannerText = 'ROUND WILL BE REPLAYED';
      } else {
        this.bannerText = 'DOUBLE K.O.';
        this.subBannerText = 'DRAW ROUND (NO POINT)';
      }
      f1.animState = 'defeat';
      f2.animState = 'defeat';
      return;
    }

    if (p2AllDead) {
      this.p1RoundsWon++;
      f1.animState = 'idle';
      f2.animState = 'defeat';
      this.bannerText = 'K.O.!';
      this.subBannerText = `${CHARACTERS[f1.identityId].name.toUpperCase()} WINS ROUND ${this.roundNumber}`;
    } else {
      this.p2RoundsWon++;
      f2.animState = 'idle';
      f1.animState = 'defeat';
      this.bannerText = 'K.O.!';
      this.subBannerText = `${CHARACTERS[f2.identityId].name.toUpperCase()} WINS ROUND ${this.roundNumber}`;
    }
  }

  private resolveTimeout() {
    this.clearChaosControl();
    // Unresolved Decision #1: Configurable Timeout rule
    const policy = settingsService.getSettings().unresolvedRules.timeoutPolicy;
    this.phase = 'round_over';
    this.phaseTimerSec = 2.4;

    const p1Hp = this.p1Team.reduce((acc, f) => acc + f.hp, 0);
    const p1Max = this.p1Team.reduce((acc, f) => acc + f.maxHp, 0);
    const p2Hp = this.p2Team.reduce((acc, f) => acc + f.hp, 0);
    const p2Max = this.p2Team.reduce((acc, f) => acc + f.maxHp, 0);

    if (policy === 'draw_round') {
      this.bannerText = 'TIME OVER';
      this.subBannerText = 'DRAW ROUND';
      return;
    }

    const p1Score = policy === 'higher_raw_hp' ? p1Hp : p1Hp / p1Max;
    const p2Score = policy === 'higher_raw_hp' ? p2Hp : p2Hp / p2Max;

    if (Math.abs(p1Score - p2Score) < 0.0001) {
      this.bannerText = 'TIME OVER';
      this.subBannerText = 'DRAW ROUND';
    } else if (p1Score > p2Score) {
      this.p1RoundsWon++;
      this.getActive(1).animState = 'idle';
      this.getActive(2).animState = 'defeat';
      this.bannerText = 'TIME OVER';
      this.subBannerText = `${CHARACTERS[this.getActive(1).identityId].name.toUpperCase()} WINS BY HEALTH`;
    } else {
      this.p2RoundsWon++;
      this.getActive(2).animState = 'idle';
      this.getActive(1).animState = 'defeat';
      this.bannerText = 'TIME OVER';
      this.subBannerText = `${CHARACTERS[this.getActive(2).identityId].name.toUpperCase()} WINS BY HEALTH`;
    }
  }

  private toHudFighter(f: FighterEntity, isReserve = false): FighterHudState {
    const isCoverdp = f.identityId === 'coverdp';
    return {
      characterId: f.identityId,
      skinId: f.skinId,
      name: CHARACTERS[f.identityId].name,
      mimickedCharacterId: isCoverdp ? f.mimickedCharacterId : null,
      mimickedCharacterName:
        isCoverdp && f.mimickedCharacterId ? CHARACTERS[f.mimickedCharacterId].name : null,
      hp: Math.ceil(f.hp),
      maxHp: f.maxHp,
      energy: Math.floor(f.energy),
      guard: Math.round(f.guard),
      maxGuard: PROVISIONAL_BALANCE_CONFIG.guard.maxGuard,
      guardBroken: f.guardBroken,
      transformGauge: Math.round(f.transformGauge),
      isTransformed: f.isTransformed,
      transformRemainingSec: Number(f.transformRemainingSec.toFixed(1)),
      exeShieldActive: f.exeShieldRemainingSec > 0,
      exeShieldRemainingSec: Number(f.exeShieldRemainingSec.toFixed(1)),
      lightningShieldActive: f.lightningShieldRemainingSec > 0,
      lightningShieldRemainingSec: Number(f.lightningShieldRemainingSec.toFixed(1)),
      nightmareShieldActive: f.nightmareShieldRemainingSec > 0,
      nightmareShieldRemainingSec: Number(f.nightmareShieldRemainingSec.toFixed(1)),
      genocideShieldActive: f.genocideShieldRemainingSec > 0,
      genocideShieldRemainingSec: Number(f.genocideShieldRemainingSec.toFixed(1)),
      greatShieldActive: f.greatShieldRemainingSec > 0,
      greatShieldRemainingSec: Number(f.greatShieldRemainingSec.toFixed(1)),
      chaosShieldActive: f.chaosShieldRemainingSec > 0,
      chaosShieldRemainingSec: Number(f.chaosShieldRemainingSec.toFixed(1)),
      chaosCounterActive: f.chaosCounterFrames > 0,
      eddCounterActive: f.eddCounterFrames > 0,
      tomCounterActive: f.tomCounterFrames > 0,
      mattCounterActive: f.mattCounterFrames > 0,
      tordCounterActive: f.tordCounterFrames > 0,
      pikaloliCounterActive: f.pikaloliCounterFrames > 0,
      girlfriendCounterActive: f.girlfriendCounterFrames > 0,
      boyfriendCounterActive: f.boyfriendCounterFrames > 0,
      robertCounterActive: f.robertCounterFrames > 0,
      mitoriCounterActive: f.mitoriCounterFrames > 0,
      dillawCounterActive: f.dillawCounterFrames > 0,
      pinkuCounterActive: f.pinkuCounterFrames > 0,
      tabiCounterActive: f.tabiCounterFrames > 0,
      agotiCounterActive: f.agotiCounterFrames > 0,
      rhabdophobiaActive: f.rhabdophobiaFrames > 0,
      crimsonCounterActive: f.crimsonCounterFrames > 0,
      singleThrowOnly:
        f.characterId === 'betty' ||
        f.characterId === 'chara' ||
        f.characterId === 'shadow' ||
        f.characterId === 'exetior' ||
        f.characterId === 'edd' ||
        f.characterId === 'tom' ||
        f.characterId === 'matt' ||
        f.characterId === 'tord' ||
        f.characterId === 'pikaloli' ||
        f.characterId === 'girlfriend' ||
        f.characterId === 'boyfriend' ||
        f.characterId === 'robert' ||
        f.characterId === 'mitori' ||
        f.characterId === 'dillaw' ||
        f.characterId === 'pinku' ||
        f.characterId === 'tabi' ||
        f.characterId === 'agoti',
      divineZeroUsedThisTransform: f.divineZeroUsedThisTransform,
      superFollowUpAvailable: f.superFollowUpTimer > 0 && f.energy > 0,
      lightCounterActive: f.lightCounterFrames > 0,
      frozenStatus:
        f.chaosFreezeSec > 0 ||
        (this.chaosControlRemainingSec > 0 && this.chaosControlCasterSide !== f.side)
          ? 'chaos'
          : f.temporalLockSec > 0
            ? 'temporal'
            : f.frostFreezeSec > 0
              ? 'frost'
              : null,
      comboCount: f.comboDealtCount,
      animState: f.animState,
      isReserve,
      ko: f.hp <= 0,
    };
  }

  getHudSnapshot(): MatchHudSnapshot {
    const f1 = this.getActive(1);
    const f2 = this.getActive(2);
    const r1 = this.getReserve(1);
    const r2 = this.getReserve(2);

    let introDialogue: IntroDialogueLine | null = null;
    if (this.phase === 'match_intro' && this.activeSpecialIntro) {
      const tNorm =
        this.introTotalSec > 0 ? this.introElapsedSec / this.introTotalSec : 0;
      const step = this.activeSpecialIntro.dialogue.find(
        (d) => tNorm >= d.startT && tNorm < d.endT
      );
      if (step) {
        introDialogue = {
          speaker: step.speaker,
          speakerName: step.speakerName,
          accentColor: step.accentColor,
          text: step.text,
        };
      }
    } else if (this.phase === 'match_intro' && !this.activeSpecialIntro) {
      const speakers = [f1, f2].filter((f) => Boolean(STANDARD_INTROS[f.identityId].quote));
      if (speakers.length > 0) {
        const chosen =
          speakers.length === 1
            ? speakers[0]
            : this.introElapsedSec < this.introTotalSec * 0.5
              ? speakers[0]
              : speakers[1];
        const std = STANDARD_INTROS[chosen.identityId];
        if (std.quote) {
          introDialogue = {
            speaker: chosen.identityId,
            speakerName: std.speakerName || CHARACTERS[chosen.identityId].name,
            accentColor: std.accentColor || '#ef4444',
            text: std.quote,
          };
        }
      }
    }

    const victoryLabel =
      this.phase === 'victory' && this.activeVictoryDef
        ? `${this.activeVictoryDef.title} — "${this.activeVictoryDef.quote}"`
        : null;

    return {
      phase: this.phase,
      roundNumber: this.roundNumber,
      timerSeconds: Math.ceil(this.timerSeconds),
      infiniteTimer: this.isInfiniteTimer(),
      p1RoundsWon: this.p1RoundsWon,
      p2RoundsWon: this.p2RoundsWon,
      roundsToWin: this.getEffectiveRoundsToWin(),
      bannerText: this.bannerText,
      subBannerText: this.subBannerText,
      winnerSide: this.winnerSide,
      p1Active: this.toHudFighter(f1, false),
      p2Active: this.toHudFighter(f2, false),
      p1Reserve: r1 ? this.toHudFighter(r1, true) : null,
      p2Reserve: r2 ? this.toHudFighter(r2, true) : null,
      p1TeamHp: this.p1Team.map((f) => Math.ceil(f.hp)),
      p1TeamMaxHp: this.p1Team.map((f) => f.maxHp),
      p1TeamKo: this.p1Team.map((f) => f.hp <= 0),
      p1ControlledBy: this.isP1CpuControlled() ? 'cpu' : 'human',
      p2ControlledBy: this.isP2CpuControlled() ? 'cpu' : 'human',
      p1InputHint: f1.currentMove?.name || '',
      p2InputHint: f2.currentMove?.name || '',
      introDialogue,
      victoryLabel,
      chaosControlActive: this.chaosControlRemainingSec > 0,
      chaosControlRemainingSec: Number(this.chaosControlRemainingSec.toFixed(1)),
      isPaused: this.isPaused,
      tutorialStats: this.config.isTutorial ? { ...this.tutorialStats } : undefined,
    };
  }
}

function createEmptyTutorialStats(): TutorialActionStats {
  return {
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
}
