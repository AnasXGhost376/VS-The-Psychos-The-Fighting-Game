export type CharacterId =
  | 'loid'
  | 'sotaku'
  | 'betty'
  | 'chara'
  | 'papyrus'
  | 'shadow'
  | 'exetior'
  | 'edd'
  | 'tom'
  | 'matt'
  | 'tord'
  | 'pikaloli'
  | 'girlfriend'
  | 'boyfriend'
  | 'robert'
  | 'mitori'
  | 'dillaw'
  | 'pinku'
  | 'tabi'
  | 'agoti'
  | 'coverdp';

export type LoidSkinId = 'default' | 'phantom' | 'commander';
export type SotakuSkinId = 'default' | 'dawn' | 'shadow';
export type BettySkinId = 'default' | 'chara' | 'sans';
export type CharaSkinId = 'default' | 'frisk' | 'storyfell';
export type PapyrusSkinId = 'default' | 'sans' | 'underfell';
export type ShadowSkinId = 'default' | 'shadic';
export type ExetiorSkinId = 'default' | 'sonic';
export type EddSkinId =
  | 'default'
  | 'street_fighter'
  | 'dragon_warrior'
  | 'exe'
  | 'champion';
export type TomSkinId =
  | 'default'
  | 'street_fighter'
  | 'dragon_warrior'
  | 'exe'
  | 'champion';
export type MattSkinId =
  | 'default'
  | 'street_fighter'
  | 'dragon_warrior'
  | 'exe'
  | 'champion';
export type TordSkinId =
  | 'default'
  | 'street_fighter'
  | 'dragon_warrior'
  | 'exe'
  | 'champion';
export type PikaLoliSkinId = 'default' | 'casual' | 'school';
export type GirlfriendSkinId =
  | 'default'
  | 'dark_player'
  | 'ydc_girl'
  | 'jackson'
  | 'daria'
  | 'talia';
export type BoyfriendSkinId =
  | 'default'
  | 'timeskip'
  | 'ydc'
  | 'pokeboy'
  | 'neojayden'
  | 'yacine';
export type RobertSkinId = 'default' | 'tactical' | 'among_us';
export type MitoriSkinId = 'default' | 'tactical' | 'among_us';
export type DillawSkinId = 'default' | 'tactical' | 'among_us';
export type PinkuSkinId = 'default' | 'tactical' | 'among_us';
export type TabiSkinId = 'default' | 'human';
export type AgotiSkinId = 'default' | 'anasxagoti';
export type CoverDPSkinId = 'default' | 'kaylen';
export type SkinId =
  | LoidSkinId
  | SotakuSkinId
  | BettySkinId
  | CharaSkinId
  | PapyrusSkinId
  | ShadowSkinId
  | ExetiorSkinId
  | EddSkinId
  | TomSkinId
  | MattSkinId
  | TordSkinId
  | PikaLoliSkinId
  | GirlfriendSkinId
  | BoyfriendSkinId
  | RobertSkinId
  | MitoriSkinId
  | DillawSkinId
  | PinkuSkinId
  | TabiSkinId
  | AgotiSkinId
  | CoverDPSkinId;

export type MatchFormat = '1v1' | 'tag2v2';
export type OpponentType = 'cpu' | 'local';
export type GameMode = 'versus' | 'training' | 'survival' | 'watch';
export type StageId =
  | 'training'
  | 'blood_temple'
  | 'reflection_world'
  | 'abandoned_city'
  | 'the_void';
export type PlayerCount = 1 | 2;

export type ScreenId =
  | 'title_menu'
  | 'main_menu'
  | 'versus_setup'
  | 'quick_versus_setup'
  | 'survival_setup'
  | 'watch_setup'
  | 'training_setup'
  | 'versus_screen'
  | 'minigames_menu'
  | 'minigame_snake'
  | 'minigame_tetris'
  | 'fight'
  | 'how_to_play'
  | 'options'
  | 'exit';

export type CpuDifficulty = 'easy' | 'normal' | 'hard' | 'psycho';

export type ControlAction =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'light'
  | 'heavy'
  | 'special'
  | 'super'
  | 'block'
  | 'projectile'
  | 'charge'
  | 'tag'
  | 'transform';

export type PlayerControlMap = Record<ControlAction, string>;

export interface GamepadBindingMap {
  light: number;
  heavy: number;
  special: number;
  super: number;
  block: number;
  projectile: number;
  charge: number;
  tag: number;
  transform: number;
}

export type TimeoutPolicy = 'higher_hp_percentage' | 'draw_round' | 'higher_raw_hp';
export type DoubleKoPolicy = 'draw_no_point' | 'both_gain_point' | 'replay_round';
export type RoundsToWinOption = 1 | 2 | 3 | 4 | 5;
export type RoundTimerOption = 30 | 60 | 90 | 99 | 'infinite';

export interface UnresolvedRuleConfig {
  timeoutPolicy: TimeoutPolicy;
  doubleKoPolicy: DoubleKoPolicy;
  roundsToWin: RoundsToWinOption;
  roundTimerSeconds: RoundTimerOption;
}

export interface GameSettings {
  p1Controls: PlayerControlMap;
  p2Controls: PlayerControlMap;
  p1Gamepad: GamepadBindingMap;
  p2Gamepad: GamepadBindingMap;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  musicMuted: boolean;
  sfxMuted: boolean;
  cpuDifficulty: CpuDifficulty;
  fullscreen: boolean;
  resolutionScale: '100%' | '85%' | '75%';
  unresolvedRules: UnresolvedRuleConfig;
}

export interface FighterSelection {
  characterId: CharacterId;
  skinId: SkinId;
}

export interface MatchConfig {
  mode: GameMode;
  format: MatchFormat;
  opponentType: OpponentType;
  p1Team: FighterSelection[];
  p2Team: FighterSelection[];
  p1ControlledBy?: 'human' | 'cpu';
  p2ControlledBy?: 'human' | 'cpu';
  fixedDifficulty?: CpuDifficulty;
  fixedInfiniteTimer?: boolean;
  fixedRoundsToWin?: number;
  p1InitialHp?: number[];
  survivalBattleNumber?: number;
  stageId?: StageId;
  isTutorial?: boolean;
}

export type FighterAnimState =
  | 'idle'
  | 'walk_forward'
  | 'walk_backward'
  | 'crouch'
  | 'jump'
  | 'landing'
  | 'light_1'
  | 'light_2'
  | 'light_3'
  | 'light_finisher'
  | 'air_light'
  | 'heavy_1'
  | 'heavy_2'
  | 'heavy_finisher'
  | 'throw_startup'
  | 'throw_forward'
  | 'throw_back'
  | 'special_neutral'
  | 'special_forward'
  | 'special_back'
  | 'special_down'
  | 'special_up'
  | 'super_1'
  | 'super_2'
  | 'super_3'
  | 'projectile'
  | 'block'
  | 'charge'
  | 'hit'
  | 'knockdown'
  | 'recovery'
  | 'tag_entry'
  | 'tag_exit'
  | 'assist'
  | 'tag_guard'
  | 'tag_combo'
  | 'awakening'
  | 'divine_zero'
  | 'intro'
  | 'victory'
  | 'defeat';

export type DirectionInput = 'neutral' | 'forward' | 'back' | 'down' | 'up';

export interface MoveDefinition {
  id: string;
  name: string;
  animState: FighterAnimState;
  startupFrames: number;
  activeFrames: number;
  recoveryFrames: number;
  damage: number;
  chipDamage: number;
  hitstunFrames: number;
  blockstunFrames: number;
  knockbackX: number;
  knockbackY: number;
  launches?: boolean;
  knockdown?: boolean;
  hitbox: {
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
  };
  lungeX?: number;
  lungeY?: number;
  invulnerableStartup?: boolean;
  spawnsProjectile?: boolean;
  spawnsExeCrescentProjectile?: boolean;
  spawnsSuperProjectiles?: boolean;
  spawnsBoneBarrage?: boolean;
  spawnsBoneTrapFx?: boolean;
  spawnsBoneEruptionFx?: boolean;
  spawnsBonePrisonFx?: boolean;
  spawnsBoneApocalypseFx?: boolean;
  spawnsChaosSpearBarrage?: boolean;
  spawnsChaosBlastFx?: boolean;
  triggersChaosControl?: boolean;
  chaosTeleportApproach?: boolean;
  chaosCounterWindow?: boolean;
  spawnsCosmicWave?: boolean;
  spawnsCosmicRiftFx?: boolean;
  spawnsCosmicEruptionFx?: boolean;
  spawnsCosmicBlastFx?: boolean;
  cosmicTeleportBehind?: boolean;
  rhabdophobiaCounterWindow?: boolean;
  harpoonTether?: boolean;
  eddCounterWindow?: boolean;
  spawnsColaProjectile?: boolean;
  spawnsColaCannon?: boolean;
  spawnsDragonShockwave?: boolean;
  spawnsColaDragonBeam?: boolean;
  tomCounterWindow?: boolean;
  spawnsHeadphones?: boolean;
  spawnsDemonShockwave?: boolean;
  spawnsDemonBurst?: boolean;
  spawnsDemonApocalypseFx?: boolean;
  mattCounterWindow?: boolean;
  spawnsMirror?: boolean;
  spawnsMirrorShatter?: boolean;
  spawnsMirrorApocalypseFx?: boolean;
  tordCounterWindow?: boolean;
  usesPistol?: boolean;
  spawnsPistolShot?: boolean;
  spawnsTacticalImpact?: boolean;
  spawnsRedLeaderFx?: boolean;
  pikaloliCounterWindow?: boolean;
  usesKnife?: boolean;
  spawnsPixelTrap?: boolean;
  spawnsPixelBurst?: boolean;
  spawnsDigitalStar?: boolean;
  spawnsYandereFx?: boolean;
  girlfriendCounterWindow?: boolean;
  spawnsDemonFlame?: boolean;
  spawnsInfernalBurst?: boolean;
  spawnsInfernalAfterimage?: boolean;
  spawnsDemonicUltimateFx?: boolean;
  boyfriendCounterWindow?: boolean;
  spawnsSonicWave?: boolean;
  spawnsSonicBurst?: boolean;
  spawnsSonicAfterimage?: boolean;
  usesBoyfriendMic?: boolean;
  usesBoyfriendGuitar?: boolean;
  spawnsBoyfriendUltimateFx?: boolean;
  robertCounterWindow?: boolean;
  usesRobertPistol?: boolean;
  spawnsRobertBullet?: boolean;
  spawnsRedBlast?: boolean;
  spawnsRobertUltimateFx?: boolean;
  mitoriCounterWindow?: boolean;
  usesMitoriKnife?: boolean;
  spawnsGreenBlast?: boolean;
  spawnsMitoriUltimateFx?: boolean;
  dillawCounterWindow?: boolean;
  usesDillawTool?: boolean;
  spawnsYellowTool?: boolean;
  spawnsGoldenElectricFx?: boolean;
  spawnsDillawUltimateFx?: boolean;
  pinkuCounterWindow?: boolean;
  usesPinkuKnife?: boolean;
  spawnsPinkBlade?: boolean;
  spawnsYangireFx?: boolean;
  spawnsPinkuUltimateFx?: boolean;
  tabiCounterWindow?: boolean;
  usesTabiKnife?: boolean;
  spawnsTabiBlade?: boolean;
  spawnsGenocideFx?: boolean;
  spawnsTabiUltimateFx?: boolean;
  agotiCounterWindow?: boolean;
  spawnsVoidBlast?: boolean;
  spawnsVoidGlitchFx?: boolean;
  spawnsAgotiUltimateFx?: boolean;
  agotiTeleportBehind?: boolean;
  element:
    | 'physical'
    | 'crimson_fire'
    | 'black_magic'
    | 'fire'
    | 'ice'
    | 'light'
    | 'fear_magic'
    | 'bone_magic'
    | 'chaos_energy'
    | 'cosmic_energy'
    | 'cola_energy'
    | 'sonic_energy'
    | 'exe';
  energyCost: number;
  canComboIntoNext?: boolean;
  isFinisher?: boolean;
  isCounter?: boolean;
  multiHitCount?: number;
  eligibleFollowUp?: boolean;
  isExeVariant?: boolean;
  isUltimate?: boolean;
  temporalLockSeconds?: number;
  frostFreezeSeconds?: number;
  pullTargetToOffsetX?: number;
  cinematicTimeStopFrames?: number;
  unblockableAfterStartup?: boolean;
  dualElementSequence?: MoveDefinition['element'][];
}

export interface CharacterDefinition {
  id: CharacterId;
  name: string;
  title: string;
  fightingIdentity: string;
  role: string;
  maxHp: number;
  walkForwardSpeed: number;
  walkBackwardSpeed: number;
  jumpVelocity: number;
  gravity: number;
  width: number;
  height: number;
  lightChain: MoveDefinition[];
  airLightChain: MoveDefinition[];
  heavyChain: MoveDefinition[];
  forwardThrow: MoveDefinition;
  backThrow: MoveDefinition;
  projectileMove: MoveDefinition;
  specials: Record<DirectionInput, MoveDefinition>;
  exeSpecials: Record<DirectionInput, MoveDefinition>;
  supers: {
    1: MoveDefinition;
    2: MoveDefinition;
    3: MoveDefinition;
  };
  assistMove: MoveDefinition;
  tagComboMove: MoveDefinition;
  specialMechanicsLabel: string;
}

export interface FighterHudState {
  characterId: CharacterId;
  skinId: SkinId;
  name: string;
  mimickedCharacterId?: CharacterId | null;
  mimickedCharacterName?: string | null;
  hp: number;
  maxHp: number;
  energy: number; // 0..300 (each 100 = 1 level)
  guard: number; // 0..100
  maxGuard: number;
  guardBroken: boolean;
  transformGauge: number; // 0..100
  isTransformed: boolean;
  transformRemainingSec: number;
  exeShieldActive: boolean;
  exeShieldRemainingSec: number;
  lightningShieldActive: boolean;
  lightningShieldRemainingSec: number;
  nightmareShieldActive: boolean;
  nightmareShieldRemainingSec: number;
  genocideShieldActive?: boolean;
  genocideShieldRemainingSec?: number;
  greatShieldActive?: boolean;
  greatShieldRemainingSec?: number;
  chaosShieldActive?: boolean;
  chaosShieldRemainingSec?: number;
  chaosCounterActive?: boolean;
  rhabdophobiaActive?: boolean;
  crimsonCounterActive?: boolean;
  eddCounterActive?: boolean;
  tomCounterActive?: boolean;
  mattCounterActive?: boolean;
  tordCounterActive?: boolean;
  pikaloliCounterActive?: boolean;
  girlfriendCounterActive?: boolean;
  boyfriendCounterActive?: boolean;
  robertCounterActive?: boolean;
  mitoriCounterActive?: boolean;
  dillawCounterActive?: boolean;
  pinkuCounterActive?: boolean;
  tabiCounterActive?: boolean;
  agotiCounterActive?: boolean;
  singleThrowOnly?: boolean;
  divineZeroUsedThisTransform: boolean;
  superFollowUpAvailable: boolean;
  lightCounterActive: boolean;
  frozenStatus?: 'temporal' | 'frost' | 'chaos' | null;
  comboCount: number;
  animState: FighterAnimState;
  isReserve?: boolean;
  ko: boolean;
}

export type RoundPhase =
  | 'match_intro'
  | 'intro'
  | 'fighting'
  | 'round_over'
  | 'victory'
  | 'match_over';

export interface IntroDialogueLine {
  speaker: CharacterId;
  speakerName: string;
  accentColor: string;
  text: string;
}

export interface TrainingConfig {
  autoRefillHp: boolean;
  autoRefillEnergy: boolean;
  autoRefillTransform: boolean;
  dummyBehavior: 'stand' | 'crouch' | 'block_all' | 'cpu' | 'tutorial_attack' | 'tutorial_projectile';
  showHitboxes: boolean;
}

export interface TutorialActionStats {
  walkForwardFrames: number;
  walkBackFrames: number;
  crouchFrames: number;
  jumpCount: number;
  lightHits: number;
  heavyHits: number;
  airHits: number;
  throwsLanded: number;
  projectilesFired: number;
  chargeFrames: number;
  reachedEnergy100: boolean;
  specialsUsed: number;
  blocksLanded: number;
  shieldsActivated: number;
  supersUsed: number;
  ultimatesUsed: number;
  transformsUsed: number;
  exeUltimatesUsed: number;
  knockdownsInflicted: number;
  tagSwitchesUsed: number;
  assistsUsed: number;
  tagGuardsUsed: number;
  tagCombosUsed: number;
}

export interface MatchHudSnapshot {
  phase: RoundPhase;
  roundNumber: number;
  timerSeconds: number;
  infiniteTimer: boolean;
  p1RoundsWon: number;
  p2RoundsWon: number;
  roundsToWin: number;
  bannerText: string;
  subBannerText: string;
  winnerSide: 1 | 2 | 'draw' | null;
  p1Active: FighterHudState;
  p2Active: FighterHudState;
  p1Reserve: FighterHudState | null;
  p2Reserve: FighterHudState | null;
  p1TeamHp: number[];
  p1TeamMaxHp: number[];
  p1TeamKo: boolean[];
  p1ControlledBy: 'human' | 'cpu';
  p2ControlledBy: 'human' | 'cpu';
  p1InputHint: string;
  p2InputHint: string;
  introDialogue?: IntroDialogueLine | null;
  victoryLabel?: string | null;
  chaosControlActive?: boolean;
  chaosControlRemainingSec?: number;
  isPaused: boolean;
  tutorialStats?: TutorialActionStats;
}
