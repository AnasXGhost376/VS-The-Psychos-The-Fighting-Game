import { SfxId } from '../services/audioService';
import { CharacterId } from '../types/game';

/**
 * SELECTED ANIMATIONS REGISTRY
 *
 * PERMANENT FUTURE-ROSTER RULE:
 * Every future playable character added to VS The Psychos: The Fighting Game
 * MUST define a unique, strictly cosmetic Selected Animation entry in this
 * registry (`SELECT_ANIMATIONS[characterId]`) compatible with all of their skins.
 * Selected Animations must NEVER trigger transformations, spawn damaging
 * projectiles, or consume combat resources (Energy, Guard, or Transform Gauge).
 */

export interface SelectAnimationCue {
  t: number; // 0..1 normalized progress
  sfx: SfxId;
}

export interface SelectAnimationDefinition {
  id: string;
  characterId: CharacterId;
  title: string;
  subtitle: string;
  durationSec: number;
  idleLabel: string;
  accentHex: string;
  secondaryHex: string;
  backdropEffect:
    | 'temporal_distort'
    | 'light_flash'
    | 'fear_distortion'
    | 'red_determination'
    | 'stage_spotlight'
    | 'chaos_monochrome'
    | 'exe_glitch';
  cues: SelectAnimationCue[];
}

export const SELECT_ANIMATIONS: Record<CharacterId, SelectAnimationDefinition> = {
  loid: {
    id: 'loid_select_temporal',
    characterId: 'loid',
    title: 'Temporal Dominance',
    subtitle: 'Red flame, dark smoke & stopped-time distortion',
    durationSec: 3.5,
    idleLabel: 'Controlled Posture',
    accentHex: '#ef4444',
    secondaryHex: '#27272a',
    backdropEffect: 'temporal_distort',
    cues: [
      { t: 0.34, sfx: 'special' },
      { t: 0.56, sfx: 'counter_trigger' },
    ],
  },
  sotaku: {
    id: 'sotaku_select_flash',
    characterId: 'sotaku',
    title: 'Light Flash Entrance',
    subtitle: 'Ninja spin, sword showcase, fire-ice & playful wink',
    durationSec: 3.0,
    idleLabel: 'Agile Guard',
    accentHex: '#f472b6',
    secondaryHex: '#38bdf8',
    backdropEffect: 'light_flash',
    cues: [
      { t: 0.28, sfx: 'sword_slash' },
      { t: 0.58, sfx: 'projectile_light' },
    ],
  },
  betty: {
    id: 'betty_select_fear',
    characterId: 'betty',
    title: 'Fear Manifestation',
    subtitle: 'Disturbing smile, dark pink fear & Akumu reveal',
    durationSec: 3.6,
    idleLabel: 'Fear Distortion',
    accentHex: '#ec4899',
    secondaryHex: '#581c87',
    backdropEffect: 'fear_distortion',
    cues: [
      { t: 0.32, sfx: 'fear_magic' },
      { t: 0.64, sfx: 'scythe_slash' },
    ],
  },
  chara: {
    id: 'chara_select_resolve',
    characterId: 'chara',
    title: 'Red Resolve',
    subtitle: 'Determined gaze, crimson aura & precise slash',
    durationSec: 2.8,
    idleLabel: 'Determination Aura',
    accentHex: '#dc2626',
    secondaryHex: '#facc15',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.36, sfx: 'determination_burst' },
      { t: 0.64, sfx: 'knife_slash' },
    ],
  },
  papyrus: {
    id: 'papyrus_select_great',
    characterId: 'papyrus',
    title: 'The Great Entrance!',
    subtitle: 'Stage presentation, magical bones & heroic pose',
    durationSec: 3.0,
    idleLabel: 'Scarf Flutter',
    accentHex: '#38bdf8',
    secondaryHex: '#f97316',
    backdropEffect: 'stage_spotlight',
    cues: [
      { t: 0.26, sfx: 'bone_summon' },
      { t: 0.58, sfx: 'special' },
    ],
  },
  shadow: {
    id: 'shadow_select_chaos',
    characterId: 'shadow',
    title: 'Chaos Control',
    subtitle: 'Crossed arms, monochrome stop & crimson Chaos flash',
    durationSec: 3.0,
    idleLabel: 'Chaos Presence',
    accentHex: '#ef4444',
    secondaryHex: '#e4e4e7',
    backdropEffect: 'chaos_monochrome',
    cues: [
      { t: 0.36, sfx: 'chaos_snap' },
      { t: 0.52, sfx: 'chaos_control' },
    ],
  },
  exetior: {
    id: 'exetior_select_awakening',
    characterId: 'exetior',
    title: 'EXE Awakening',
    subtitle: 'Glitch static, glowing gaze & dark EXE distortion',
    durationSec: 3.5,
    idleLabel: 'Supernatural Aura',
    accentHex: '#a855f7',
    secondaryHex: '#dc2626',
    backdropEffect: 'exe_glitch',
    cues: [
      { t: 0.28, sfx: 'cosmic_rift' },
      { t: 0.58, sfx: 'cosmic_blast' },
    ],
  },
  edd: {
    id: 'edd_select_cola',
    characterId: 'edd',
    title: 'Cola Confidence',
    subtitle: 'Cola sip, airborne toss, crisp kickboxing strike & clean catch',
    durationSec: 3.4,
    idleLabel: 'Kickboxing Guard',
    accentHex: '#22c55e',
    secondaryHex: '#facc15',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.22, sfx: 'ui_confirm' },
      { t: 0.56, sfx: 'light_hit' },
      { t: 0.78, sfx: 'block' },
    ],
  },
  tom: {
    id: 'tom_select_boxing',
    characterId: 'tom',
    title: 'Cold Knockout',
    subtitle: 'Headphone adjust, glove tighten, jab-cross-hook & cold guard',
    durationSec: 3.4,
    idleLabel: 'Boxing Guard',
    accentHex: '#3b82f6',
    secondaryHex: '#9333ea',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.24, sfx: 'block' },
      { t: 0.48, sfx: 'light_hit' },
      { t: 0.62, sfx: 'heavy_hit' },
    ],
  },
  matt: {
    id: 'matt_select_mirror',
    characterId: 'matt',
    title: 'Mirror Champion',
    subtitle: 'Quick steps, mirror check, jab-cross-hook-backfist & agile guard',
    durationSec: 3.5,
    idleLabel: 'Boxing Guard',
    accentHex: '#a855f7',
    secondaryHex: '#22c55e',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.24, sfx: 'ui_confirm' },
      { t: 0.52, sfx: 'light_hit' },
      { t: 0.68, sfx: 'heavy_hit' },
    ],
  },
  tord: {
    id: 'tord_select_tactical',
    characterId: 'tord',
    title: 'Tactical Readiness',
    subtitle: 'Sleeve adjust, Combat Sambo warm-up & cold focused guard',
    durationSec: 3.5,
    idleLabel: 'Combat Sambo Stance',
    accentHex: '#dc2626',
    secondaryHex: '#27272a',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.24, sfx: 'block' },
      { t: 0.46, sfx: 'light_hit' },
      { t: 0.64, sfx: 'heavy_hit' },
    ],
  },
  pikaloli: {
    id: 'pikaloli_select_ready',
    characterId: 'pikaloli',
    title: "Pika's Ready!",
    subtitle: 'Digital flash, playful wave, pixel stars & warm-up guard',
    durationSec: 3.3,
    idleLabel: 'Playful Guard',
    accentHex: '#ec4899',
    secondaryHex: '#22d3ee',
    backdropEffect: 'light_flash',
    cues: [
      { t: 0.2, sfx: 'ui_confirm' },
      { t: 0.56, sfx: 'light_hit' },
      { t: 0.72, sfx: 'projectile_light' },
    ],
  },
  girlfriend: {
    id: 'girlfriend_select_ready',
    characterId: 'girlfriend',
    title: 'Infernal Confidence',
    subtitle: 'Speaker hop, spin, warm-up strikes & crimson sparks',
    durationSec: 3.6,
    idleLabel: 'Diva Guard',
    accentHex: '#dc2626',
    secondaryHex: '#09090b',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.22, sfx: 'ui_confirm' },
      { t: 0.48, sfx: 'light_hit' },
      { t: 0.68, sfx: 'projectile_fire' },
    ],
  },
  boyfriend: {
    id: 'boyfriend_select_ready',
    characterId: 'boyfriend',
    title: 'Rhythm Ready',
    subtitle: 'Beep! Boop!',
    durationSec: 3.4,
    idleLabel: 'Striker Stance',
    accentHex: '#38bdf8',
    secondaryHex: '#dc2626',
    backdropEffect: 'stage_spotlight',
    cues: [
      { t: 0.26, sfx: 'ui_confirm' },
      { t: 0.64, sfx: 'light_hit' },
    ],
  },
  robert: {
    id: 'robert_select_red_alert',
    characterId: 'robert',
    title: 'Red Alert',
    subtitle: 'Tactical Scan Engaged',
    durationSec: 3.5,
    idleLabel: 'Imposter Stance',
    accentHex: '#ef4444',
    secondaryHex: '#9333ea',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.22, sfx: 'ui_confirm' },
      { t: 0.46, sfx: 'light_hit' },
      { t: 0.72, sfx: 'ui_confirm' },
    ],
  },
  mitori: {
    id: 'mitori_select_green_mischief',
    characterId: 'mitori',
    title: 'Green Mischief',
    subtitle: "Come on! Don't keep me waiting!",
    durationSec: 3.4,
    idleLabel: 'Imposter Stance',
    accentHex: '#22c55e',
    secondaryHex: '#0d9488',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.22, sfx: 'ui_confirm' },
      { t: 0.48, sfx: 'light_hit' },
      { t: 0.72, sfx: 'ui_confirm' },
    ],
  },
  dillaw: {
    id: 'dillaw_select_ready_crew',
    characterId: 'dillaw',
    title: 'Ready Crew',
    subtitle: "Alright! Let's do this!",
    durationSec: 3.5,
    idleLabel: 'Tactical Guard',
    accentHex: '#facc15',
    secondaryHex: '#18181b',
    backdropEffect: 'stage_spotlight',
    cues: [
      { t: 0.18, sfx: 'ui_confirm' },
      { t: 0.44, sfx: 'light_hit' },
      { t: 0.72, sfx: 'ui_confirm' },
    ],
  },
  pinku: {
    id: 'pinku_select_sweet_imposter',
    characterId: 'pinku',
    title: 'The Sweet Imposter',
    subtitle: "Pick me! I promise I'll be nice!",
    durationSec: 3.4,
    idleLabel: 'Playful Guard',
    accentHex: '#f472b6',
    secondaryHex: '#dc2626',
    backdropEffect: 'stage_spotlight',
    cues: [
      { t: 0.2, sfx: 'ui_confirm' },
      { t: 0.5, sfx: 'light_hit' },
      { t: 0.76, sfx: 'ui_confirm' },
    ],
  },
  tabi: {
    id: 'tabi_select_broken_ex',
    characterId: 'tabi',
    title: 'The Broken Ex',
    subtitle: "Don't expect me to forgive you.",
    durationSec: 3.6,
    idleLabel: 'Bitter Guard',
    accentHex: '#5b7c99',
    secondaryHex: '#09090b',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.2, sfx: 'ui_confirm' },
      { t: 0.56, sfx: 'block' },
      { t: 0.8, sfx: 'ui_confirm' },
    ],
  },
  agoti: {
    id: 'agoti_select_trapped_artist',
    characterId: 'agoti',
    title: 'The Trapped Artist',
    subtitle: "Well, look who's trapped with me.",
    durationSec: 3.6,
    idleLabel: 'Screen Demon Stance',
    accentHex: '#c02b30',
    secondaryHex: '#09090b',
    backdropEffect: 'red_determination',
    cues: [
      { t: 0.2, sfx: 'ui_confirm' },
      { t: 0.56, sfx: 'projectile_fire' },
      { t: 0.82, sfx: 'ui_confirm' },
    ],
  },
  coverdp: {
    id: 'coverdp_select_investigator',
    characterId: 'coverdp',
    title: 'The Investigator',
    subtitle: "Alright. Let's see what you've got.",
    durationSec: 3.5,
    idleLabel: 'Adaptive Guard',
    accentHex: '#22c55e',
    secondaryHex: '#18181b',
    backdropEffect: 'light_flash',
    cues: [
      { t: 0.2, sfx: 'ui_confirm' },
      { t: 0.52, sfx: 'block' },
      { t: 0.78, sfx: 'ui_confirm' },
    ],
  },
};
