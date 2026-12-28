import { CpuDifficulty, UnresolvedRuleConfig } from '../types/game';

/**
 * PROVISIONAL / CONFIGURABLE DESIGN CONSTANTS (Phase 1 Prototype)
 * Per Section 21 (Unresolved Design Decisions), these values are kept
 * centralized and configurable rather than hardcoded as final specs.
 */
export const PROVISIONAL_BALANCE_CONFIG = {
  // Unified Character Gauge Points (Every character shares identical Health, Energy, Guard, and Transformation points)
  standardStats: {
    maxHp: 1000,
    startingEnergy: 0,
    maxEnergy: 300, // 3 full levels (100 per level)
    energyPerLevel: 100,
    maxGuard: 100,
    maxTransformGauge: 100,
  },

  // Match Rules (Approved Defaults)
  roundsToWin: 2, // First to 2 rounds (configurable in Options)
  roundDurationSeconds: 90,
  startingEnergy: 0,
  maxEnergy: 300, // 3 full levels (100 per level)
  energyPerLevel: 100,

  // Unresolved Decision #4: Provisional Energy Gain Amounts
  energyGain: {
    onLightHitDealt: 12,
    onHeavyHitDealt: 20,
    onSpecialHitDealt: 14,
    onThrowHitDealt: 18,
    onDamageTakenFactor: 0.35, // * damage taken
    onBlockTaken: 6,
    chargePerSecond: 58,
  },

  // Guard Gauge Rules (Provisional depletion & recharge rates)
  guard: {
    maxGuard: 100,
    depleteLight: 10,
    depleteHeavy: 18,
    depleteSpecial: 22,
    depleteSuper: 30,
    rechargePerSecond: 16,
    guardBreakStunFrames: 42,
    guardBreakResetAmount: 55,
  },

  // Loid EXE Shield (Approved: 5s normal use, full Guard Gauge required, consumes 100%, immune to attacks)
  loidExeShield: {
    durationSeconds: 5,
    tagGuardBriefSeconds: 0.9, // Ends immediately after protection action & departure
  },

  // Sotaku Lightning Shield (Down + Block at 100% Guard Gauge, consumes 100%, immune to attacks)
  sotakuLightningShield: {
    durationSeconds: 5,
  },

  // Betty Noire Nightmare Shield (Down + Block at 100% Guard Gauge, consumes 100%, immune to attacks)
  bettyNightmareShield: {
    durationSeconds: 5,
  },

  // Chara Genocide Shield (Down + Block at 100% Guard Gauge, consumes 100%, immune to attacks)
  charaGenocideShield: {
    durationSeconds: 5,
  },

  // Papyrus Great Shield (Down + Block at 100% Guard Gauge, consumes 100%, immune to attacks)
  papyrusGreatShield: {
    durationSeconds: 5,
  },

  // Shadow Chaos Shield (Down + Block at 100% Guard Gauge, consumes 100%, immune to attacks)
  shadowChaosShield: {
    durationSeconds: 5,
  },

  // Unresolved Decision #5: Transformation Gauge Rules (balanced for reliable mid-round access without overcharging)
  transformation: {
    maxGauge: 100,
    approvedDurationSeconds: 10, // Approved universal 10s duration
    gainOnHitDealt: 9.0,
    gainOnDamageTaken: 9.5,
    gainOnBlock: 4.5,
    gainWhileChargingPerSecond: 7.0,
    heavyHitMultiplier: 1.35,
    specialHitMultiplier: 1.5,
    exeStartupMultiplier: 0.72, // Faster startup during EXE Awakening
    exeRecoveryMultiplier: 0.72, // Lower recovery during EXE Awakening
    exeDamageMultiplier: 1.15,
  },

  // Unresolved Decision #2: Provisional Sotaku Light Counter Timing (60fps reference)
  sotakuLightCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 78,
    exeCounterTriggerDamage: 118,
    counterHealGuard: 15,
  },

  // Super-to-Special Follow-up Window
  superFollowUp: {
    minimumEnergyBeforeSuper: 200, // Must have >= 2 Energy levels before initiating Super
    windowSeconds: 1.35, // Window after successful Super to trigger Special follow-up consuming all remaining Energy
  },

  // Tag 2v2 Costs (Approved Table)
  tagCosts: {
    basicSwitch: 0,
    assist: 100, // 1 Energy
    tagGuard: 200, // 2 Energy
    tagCombo: 300, // 3 Energy
    reserveHealPerSecond: 14, // Slow bench partner HP recovery until switched back in
  },

  // Loid Temporal Lock (Up + Special): 5s time-stop on confirmed hit, interruptible before execution
  loidTemporalLock: {
    durationSeconds: 5.0,
    interruptibleBeforeActive: true,
    allowComboHitsDuringLock: true,
  },

  // Shadow Chaos Control (Back + Special): 5.0s opponent freeze + B&W arena while fighters stay colored
  shadowChaosControl: {
    durationSeconds: 5.0,
  },

  // Shadow Super Shadow Chaos Counter (Back + EXE Special) precise counter stance
  shadowChaosCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 152,
  },

  // Sotaku Absolute Frost (Back + Special): Ice freeze on confirmed hit
  sotakuAbsoluteFrost: {
    durationSeconds: 2.35,
    exeDurationSeconds: 2.85,
    breakOnSubsequentHit: false,
  },

  // Loid EXE Ultimate (during EXE Awakening, once per Awakening, consumes remaining Transform Gauge)
  // Blockable during startup for reduced non-lethal chip damage; unblockable after startup
  loidExeUltimate: {
    damage: 230,
    chipDamage: 42,
    startupFrames: 11,
    activeFrames: 18,
    recoveryFrames: 24,
    earlyStartupBlockWindowFrames: 4, // Initial shockwave/approach window blockable for non-lethal chip
    cinematicTimeStopFrames: 15,
  },

  // Sotaku Divine Zero (during EXE Awakening, once per Awakening, consumes remaining Transform Gauge)
  // Blockable for reduced non-lethal chip damage; ends Awakening
  sotakuDivineZero: {
    damage: 215,
    chipDamage: 38,
    startupFrames: 9,
    activeFrames: 16,
    recoveryFrames: 22,
    cinematicTimeStopFrames: 15,
  },

  // Betty Noire Rhabdophobia (Back + Special): intercepts enemy projectiles & converts to counter-energy
  bettyRhabdophobia: {
    counterEnergyGain: 65,
    exeCounterEnergyGain: 95,
  },

  // Betty Noire Akumu's Final Nightmare (EXE Ultimate during True Form, consumes remaining Transform Gauge, 0 Energy)
  bettyExeUltimate: {
    energyCost: 0,
    damage: 365,
    chipDamage: 68,
    startupFrames: 12,
    activeFrames: 26,
    recoveryFrames: 26,
    cinematicTimeStopFrames: 16,
  },

  // Chara Crimson Counter (Back + Special) precise counter window & retaliation damage
  charaCrimsonCounter: {
    counterWindowFrames: 18,
    exeCounterWindowFrames: 18,
    counterTriggerDamage: 128,
    exeCounterTriggerDamage: 156,
  },

  // Chara Erase Everything (EXE Ultimate during True Determination, consumes remaining Transform Gauge, 0 Energy)
  charaExeUltimate: {
    energyCost: 0,
    damage: 360,
    chipDamage: 66,
    startupFrames: 11,
    activeFrames: 26,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Papyrus EXE Ultimate ("NYEH HEH HEH! THE UNSTOPPABLE PAPYRUS!", consumes remaining Transform Gauge, 0 Energy)
  papyrusExeUltimate: {
    energyCost: 0,
    damage: 365,
    chipDamage: 68,
    startupFrames: 11,
    activeFrames: 26,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Shadow EXE Ultimate ("Super Shadow: Chaos Comet Breaker", uses remaining Transform Gauge, 0 Energy)
  shadowExeUltimate: {
    energyCost: 0,
    damage: 380,
    chipDamage: 70,
    startupFrames: 11,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Exetior Cosmic Rift / Cosmic Collapse delayed area-control timing
  exetiorCosmicRift: {
    delayFrames: 24,
    collapseDamage: 118,
    exeCollapseDamage: 154,
    chipDamage: 22,
    exeChipDamage: 30,
    radius: 82,
    exeRadius: 108,
  },

  // Exetior EXE Ultimate ("Super Exetior: The Highest Annihilation", uses remaining Transform Gauge, 0 Energy)
  exetiorExeUltimate: {
    energyCost: 0,
    damage: 388,
    chipDamage: 72,
    startupFrames: 12,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Edd Counter Impact / EXE Ki Reversal counter window & retaliation damage
  eddCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 118,
    exeCounterTriggerDamage: 152,
  },

  // Edd EXE Ultimate ("Cola Dragon Breaker", Power Edd only, uses remaining Transform Gauge, 0 Energy)
  eddExeUltimate: {
    energyCost: 0,
    damage: 378,
    chipDamage: 70,
    startupFrames: 12,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Tom Iron Guard Counter / Demon Reversal window & retaliation damage
  tomCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 122,
    demonCounterTriggerDamage: 158,
  },

  // Tom EXE Ultimate ("Demon Apocalypse", Demon Tom only, uses remaining Transform Gauge, 0 Energy)
  tomExeUltimate: {
    energyCost: 0,
    damage: 392,
    chipDamage: 72,
    startupFrames: 12,
    activeFrames: 30,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Matt Rapid Counter / Demon Reversal window & retaliation damage
  mattCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 118,
    demonCounterTriggerDamage: 154,
  },

  // Matt EXE Ultimate ("Mirror Apocalypse", Mirror Demon only, uses remaining Transform Gauge, 0 Energy)
  mattExeUltimate: {
    energyCost: 0,
    damage: 384,
    chipDamage: 70,
    startupFrames: 11,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Tord Combat Reversal / Arsenal Counter window & retaliation damage
  tordCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 124,
    redLeaderCounterTriggerDamage: 158,
  },

  // Tord EXE Ultimate ("Red Leader: Total Annihilation", Red Leader only, uses remaining Transform Gauge, 0 Energy)
  tordExeUltimate: {
    energyCost: 0,
    damage: 390,
    chipDamage: 72,
    startupFrames: 12,
    activeFrames: 30,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // PikaLoli Twinkle Counter / Crimson Counter window & retaliation damage
  pikaloliCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 118,
    yandereCounterTriggerDamage: 152,
  },

  // PikaLoli EXE Ultimate ("Yandere Activated: Love Me Forever", Yandere Activated only, uses remaining Transform Gauge, 0 Energy)
  pikaloliExeUltimate: {
    energyCost: 0,
    damage: 382,
    chipDamage: 70,
    startupFrames: 11,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Girlfriend Hell Counter / Hell Reversal window & retaliation damage
  girlfriendCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 120,
    demonicCounterTriggerDamage: 156,
  },

  // Girlfriend EXE Ultimate ("Demonic Girlfriend: Hell's Final Encore", Demonic Awakening only, uses remaining Transform Gauge, 0 Energy)
  girlfriendExeUltimate: {
    energyCost: 0,
    damage: 388,
    chipDamage: 72,
    startupFrames: 11,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Boyfriend Rhythm Counter / EXE Counter window & retaliation damage
  boyfriendCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 120,
    exeCounterTriggerDamage: 156,
  },

  // Boyfriend EXE Ultimate ("Final Form Beatdown", Transformation only, uses remaining Transform Gauge, 0 Energy)
  boyfriendExeUltimate: {
    energyCost: 0,
    damage: 390,
    chipDamage: 72,
    startupFrames: 11,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Robert Tactical Counter / True Form Counter window & retaliation damage
  robertCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 122,
    exeCounterTriggerDamage: 158,
  },

  // Robert EXE Ultimate ("TRUE FORM ANNIHILATION", True Form only, uses remaining Transform Gauge, 0 Energy)
  robertExeUltimate: {
    energyCost: 0,
    damage: 392,
    chipDamage: 74,
    startupFrames: 11,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Mitori Psycho Counter / True Form Counter window & retaliation damage
  mitoriCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 122,
    exeCounterTriggerDamage: 158,
  },

  // Mitori EXE Ultimate ("TRUE FORM ANNIHILATION", True Form only, uses remaining Transform Gauge, 0 Energy)
  mitoriExeUltimate: {
    energyCost: 0,
    damage: 392,
    chipDamage: 74,
    startupFrames: 11,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Dillaw Tactical Counter / Golden Tactical Counter window & retaliation damage
  dillawCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 120,
    exeCounterTriggerDamage: 156,
  },

  // Dillaw EXE Ultimate ("Golden Crew's Final Judgment", Full Power only, uses remaining Transform Gauge, 0 Energy)
  dillawExeUltimate: {
    energyCost: 0,
    damage: 390,
    chipDamage: 72,
    startupFrames: 11,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Pinku Playful Counter / Yangire Counter window & retaliation damage
  pinkuCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 122,
    exeCounterTriggerDamage: 162,
  },

  // Pinku EXE Ultimate ("Yangire's Final Smile", Yangire Activated only, uses remaining Transform Gauge, 0 Energy)
  pinkuExeUltimate: {
    energyCost: 0,
    damage: 396,
    chipDamage: 74,
    startupFrames: 10,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Tabi Bitter Counter / Genocide Counter window & retaliation damage
  tabiCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 126,
    exeCounterTriggerDamage: 168,
  },

  // Tabi EXE Ultimate ("Ultimate Genocide: No Mercy", Ultimate Genocide only, uses remaining Transform Gauge, 0 Energy)
  tabiExeUltimate: {
    energyCost: 0,
    damage: 404,
    chipDamage: 76,
    startupFrames: 10,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Agoti Frame Skip / Demon Counter window & retaliation damage
  agotiCounter: {
    counterWindowFrames: 18,
    counterTriggerDamage: 126,
    exeCounterTriggerDamage: 168,
  },

  // Agoti EXE Ultimate ("Screen Demon — Total Void", Void Unleashed only, uses remaining Transform Gauge, 0 Energy)
  agotiExeUltimate: {
    energyCost: 0,
    damage: 406,
    chipDamage: 78,
    startupFrames: 10,
    activeFrames: 28,
    recoveryFrames: 24,
    cinematicTimeStopFrames: 16,
  },

  // Cinematic Super / Ultimate Camera & Presentation Tuning
  cinematicPresentation: {
    superZoomScale: 1.11,
    lv3ZoomScale: 1.15,
    ultimateZoomScale: 1.18,
    superDimAlpha: 0.38,
    ultimateDimAlpha: 0.54,
  },
};

export const DEFAULT_UNRESOLVED_RULES: UnresolvedRuleConfig = {
  timeoutPolicy: 'higher_hp_percentage',
  doubleKoPolicy: 'draw_no_point',
  roundsToWin: 2,
  roundTimerSeconds: 90,
};

export interface CpuProfile {
  reactionFrames: number;
  aggression: number; // 0..1
  blockChance: number; // 0..1
  comboContinueChance: number; // 0..1
  specialChance: number; // 0..1
  superChance: number; // 0..1
  tagChance: number; // 0..1
  chargeChance: number; // 0..1
}

export const CPU_DIFFICULTY_PROFILES: Record<CpuDifficulty, CpuProfile> = {
  easy: {
    reactionFrames: 26,
    aggression: 0.35,
    blockChance: 0.25,
    comboContinueChance: 0.3,
    specialChance: 0.18,
    superChance: 0.12,
    tagChance: 0.12,
    chargeChance: 0.15,
  },
  normal: {
    reactionFrames: 15,
    aggression: 0.58,
    blockChance: 0.48,
    comboContinueChance: 0.62,
    specialChance: 0.38,
    superChance: 0.28,
    tagChance: 0.28,
    chargeChance: 0.22,
  },
  hard: {
    reactionFrames: 8,
    aggression: 0.76,
    blockChance: 0.7,
    comboContinueChance: 0.82,
    specialChance: 0.55,
    superChance: 0.45,
    tagChance: 0.42,
    chargeChance: 0.28,
  },
  psycho: {
    reactionFrames: 4,
    aggression: 0.9,
    blockChance: 0.85,
    comboContinueChance: 0.94,
    specialChance: 0.72,
    superChance: 0.65,
    tagChance: 0.55,
    chargeChance: 0.34,
  },
};
