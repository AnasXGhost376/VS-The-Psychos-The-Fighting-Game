import { getSkinAsset } from '../data/assets';
import { CharacterId, FighterAnimState, SkinId } from '../types/game';

interface PoseConfig {
  airLiftY: number;
  hipOffsetX: number;
  grounded: boolean;
  floorRestY?: number;
  torsoLean: number; // radians (+ leans forward toward +X, - leans back toward -X)
  headTilt: number;
  fShoulderAngle: number; // + reaches forward/up toward +X, 0 hangs down, - reaches back
  fElbowAngle: number; // >= 0 bends forearm forward/up naturally
  bShoulderAngle: number;
  bElbowAngle: number;
  fHipAngle: number; // + steps/kicks forward toward +X, - trails backward
  fKneeAngle: number; // <= 0 bends shin backward anatomically
  bHipAngle: number;
  bKneeAngle: number;
  swordDrawn?: boolean;
  swordAngle?: number; // 0 points forward +X, -1.57 points straight UP
  swordGlow?: string;
  scytheDrawn?: boolean;
  scytheAngle?: number;
  scytheScale?: number;
  scytheGlow?: string;
  knifeDrawn?: boolean;
  knifeAngle?: number;
  knifeScale?: number;
  knifeGlow?: string;
  boneDrawn?: boolean;
  boneAngle?: number;
  boneScale?: number;
  boneGlow?: string;
  sinisterExpression?: boolean;
  expression?:
    | 'neutral'
    | 'cold_confident'
    | 'playful_smile'
    | 'laugh'
    | 'smirk'
    | 'sinister'
    | 'unsettling_smile'
    | 'cold_genocide'
    | 'nyeh_laugh'
    | 'heroic_proud'
    | 'determined';
  handsInPockets?: 'both' | 'back' | 'none';
  turnAway?: boolean;
  glanceBack?: boolean;
  morphClaws?: boolean;
  akumuAssist?: boolean;
  akumuScale?: number;
  alpha?: number;
  slashArc?: {
    radius: number;
    startAngle: number;
    endAngle: number;
    color: string;
    glow: string;
    thickness: number;
  };
  secondaryArc?: {
    radius: number;
    startAngle: number;
    endAngle: number;
    color: string;
    glow: string;
    thickness: number;
  };
  flameHands?: string;
  choreoVfx?:
    | 'claw'
    | 'exe_black_flame'
    | 'inferno'
    | 'exe_infernal_pursuit'
    | 'abyss'
    | 'exe_abyssal_eruption'
    | 'exe_shift'
    | 'temporal_seal'
    | 'exe_temporal_rupture'
    | 'oblivion_pull'
    | 'final_judgment'
    | 'loid_ultimate'
    | 'exe_crescent'
    | 'exe_fire_dash'
    | 'exe_frost'
    | 'exe_light_mandala'
    | 'exe_temporal_afterimage'
    | 'twin_ruin_fire'
    | 'twin_ruin_ice'
    | 'twin_ruin_burst'
    | 'eternal_radiance'
    | 'divine_zero'
    | 'fear_claw'
    | 'phantom_exec'
    | 'rhabdophobia_ring'
    | 'exe_spectral_crescent'
    | 'exe_fear_devourer'
    | 'soul_harpoon'
    | 'fear_unleashed'
    | 'nightmare_requiem'
    | 'akumu_ultimate'
    | 'determination_slash'
    | 'blood_rush'
    | 'crimson_counter'
    | 'determination_burst'
    | 'exe_crimson_wave'
    | 'erase_everything'
    | 'loid_energy_flicker'
    | 'loid_temporal_hand'
    | 'sotaku_light_aura'
    | 'betty_dark_magic'
    | 'chara_determination'
    | 'chara_genocide_aura'
    | 'bone_barrage'
    | 'bone_trap'
    | 'bone_eruption'
    | 'bone_launcher'
    | 'bonestorm_exe'
    | 'royal_bone_prison_exe'
    | 'bone_apocalypse_exe'
    | 'papyrus_ultimate'
    | 'papyrus_exe_aura'
    | 'papyrus_summon_aura'
    | 'chaos_aura'
    | 'chaos_control'
    | 'chaos_blast'
    | 'chaos_comet_breaker'
    | 'cosmic_aura'
    | 'cosmic_blast'
    | 'cosmic_rift'
    | 'cosmic_eruption'
    | 'cosmic_ultimate'
    | 'select_loid_flame'
    | 'select_sotaku_fire_ice'
    | 'select_sotaku_flash'
    | 'select_betty_fear'
    | 'select_chara_resolve'
    | 'select_papyrus_bones'
    | 'select_shadow_chaos'
    | 'select_exetior_glitch'
    | 'edd_energy_aura'
    | 'edd_cola_prop'
    | 'select_edd_kickbox'
    | 'tom_demon_aura'
    | 'select_tom_boxing'
    | 'select_edd_cola_toss'
    | 'select_matt_mirror'
    | 'matt_mirror_aura'
    | 'matt_demon_aura'
    | 'tord_red_leader_aura'
    | 'tord_sambo_arc'
    | 'pikaloli_pixel_stars'
    | 'pikaloli_select_flash'
    | 'pikaloli_yandere_aura'
    | 'girlfriend_speakers'
    | 'girlfriend_infernal_sparks'
    | 'girlfriend_demonic_aura'
    | 'boyfriend_sonic_sparks'
    | 'boyfriend_super_aura'
    | 'boyfriend_psycho_aura'
    | 'boyfriend_demon_aura'
    | 'boyfriend_electric_aura'
    | 'robert_red_blast_sparks'
    | 'robert_true_form_aura'
    | 'mitori_green_blast_sparks'
    | 'mitori_true_form_aura'
    | 'dillaw_electric_sparks'
    | 'dillaw_full_power_aura'
    | 'pinku_sparks'
    | 'pinku_yangire_aura'
    | 'tabi_dark_sparks'
    | 'tabi_genocide_aura'
    | 'agoti_glitch_sparks'
    | 'agoti_void_aura';
  forceExeEyes?: boolean;
  wink?: boolean;
  disturbingSmile?: boolean;
  selectSpinFactor?: number;
}

// Standing martial-arts guard: front foot stepped forward, rear foot braced back, fists guarding chest/chin
const DEFAULT_POSE: PoseConfig = {
  airLiftY: 0,
  hipOffsetX: 0,
  grounded: true,
  torsoLean: 0.12,
  headTilt: -0.04,
  fShoulderAngle: 0.34,
  fElbowAngle: 1.76,
  bShoulderAngle: -0.22,
  bElbowAngle: 1.9,
  fHipAngle: 0.44,
  fKneeAngle: -0.42,
  bHipAngle: -0.4,
  bKneeAngle: -0.14,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function getMoveChoreographyPose(
  charId: CharacterId,
  moveId: string | undefined,
  animState: FighterAnimState,
  t: number,
  isExe: boolean
): PoseConfig | null {
  if (!moveId && animState !== 'divine_zero') return null;

  // ---- LOID SPECIALS & SUPERS ----
  if (charId === 'loid') {
    // 1. Yagami Flame Claw / EXE Black Flame (Neutral + Special)
    if (moveId === 'loid_sp_n' || moveId === 'loid_exe_sp_n') {
      if (t < 0.26) {
        const k = t / 0.26;
        return {
          ...DEFAULT_POSE,
          hipOffsetX: lerp(0, -10, k),
          torsoLean: lerp(0.12, -0.18, k),
          fShoulderAngle: lerp(0.34, -0.58, k),
          fElbowAngle: 1.85,
          bShoulderAngle: -0.68,
          bElbowAngle: 1.9,
          fHipAngle: 0.72,
          fKneeAngle: -0.82,
          bHipAngle: -0.56,
          bKneeAngle: -0.22,
          flameHands: isExe ? '#ef4444' : '#ef4444',
          choreoVfx: isExe ? 'exe_black_flame' : undefined,
        };
      }
      if (t < 0.7) {
        const k = (t - 0.26) / 0.44;
        return {
          ...DEFAULT_POSE,
          hipOffsetX: lerp(14, 30, k),
          torsoLean: 0.42,
          fShoulderAngle: lerp(1.75, 1.28, k),
          fElbowAngle: 0.14,
          bShoulderAngle: lerp(0.95, 1.56, k),
          bElbowAngle: 0.22,
          fHipAngle: 0.94,
          fKneeAngle: -0.96,
          bHipAngle: -0.66,
          bKneeAngle: -0.14,
          flameHands: isExe ? '#ef4444' : '#ef4444',
          choreoVfx: isExe ? 'exe_black_flame' : 'claw',
          slashArc: {
            radius: isExe ? 128 : 104,
            startAngle: -1.35,
            endAngle: 0.95,
            color: isExe ? '#18181b' : '#ef4444',
            glow: isExe ? '#ef4444' : '#7f1d1d',
            thickness: isExe ? 16 : 11,
          },
          secondaryArc: isExe
            ? {
                radius: 112,
                startAngle: -1.05,
                endAngle: 1.15,
                color: '#ef4444',
                glow: '#09090b',
                thickness: 10,
              }
            : undefined,
        };
      }
      const k = (t - 0.7) / 0.3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(24, 0, k),
        torsoLean: lerp(0.34, 0.14, k),
        fShoulderAngle: lerp(1.25, 0.34, k),
        fElbowAngle: lerp(0.4, 1.78, k),
        flameHands: '#991b1b',
      };
    }

    // 2. Crimson Inferno / EXE Infernal Pursuit (Forward + Special)
    if (moveId === 'loid_sp_f' || moveId === 'loid_exe_sp_f') {
      if (t < 0.24) {
        const k = t / 0.24;
        return {
          ...DEFAULT_POSE,
          hipOffsetX: -8,
          torsoLean: lerp(0.14, 0.46, k),
          fShoulderAngle: -0.45,
          fElbowAngle: 1.9,
          bShoulderAngle: -0.92,
          bElbowAngle: 1.75,
          fHipAngle: 1.02,
          fKneeAngle: -1.16,
          bHipAngle: -0.74,
          bKneeAngle: -0.2,
          flameHands: '#ef4444',
          choreoVfx: isExe ? 'exe_infernal_pursuit' : undefined,
        };
      }
      if (t < 0.72) {
        const followStrike = isExe && t > 0.5;
        return {
          ...DEFAULT_POSE,
          hipOffsetX: followStrike ? 38 : 34,
          torsoLean: followStrike ? 0.22 : 0.48,
          fShoulderAngle: followStrike ? 2.15 : 1.52,
          fElbowAngle: 0.08,
          bShoulderAngle: followStrike ? -0.68 : 1.38,
          bElbowAngle: 0.12,
          fHipAngle: 1.04,
          fKneeAngle: -1.08,
          bHipAngle: -0.76,
          bKneeAngle: -0.14,
          flameHands: isExe ? '#ef4444' : '#ef4444',
          choreoVfx: isExe ? 'exe_infernal_pursuit' : 'inferno',
          slashArc: {
            radius: isExe ? 132 : 108,
            startAngle: followStrike ? -2.0 : -1.0,
            endAngle: followStrike ? 0.6 : 0.85,
            color: '#ef4444',
            glow: isExe ? '#09090b' : '#991b1b',
            thickness: isExe ? 16 : 12,
          },
          secondaryArc: isExe
            ? {
                radius: 112,
                startAngle: -1.2,
                endAngle: 1.1,
                color: '#18181b',
                glow: '#dc2626',
                thickness: 9,
              }
            : undefined,
        };
      }
      const k = (t - 0.72) / 0.28;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(28, 0, k),
        torsoLean: lerp(0.28, 0.14, k),
        fShoulderAngle: lerp(1.1, 0.34, k),
        fElbowAngle: lerp(0.6, 1.78, k),
      };
    }

    // 3. Black Abyss / EXE Abyssal Eruption (Back + Special)
    if (moveId === 'loid_sp_b' || moveId === 'loid_exe_sp_b') {
      if (t < 0.28) {
        return {
          ...DEFAULT_POSE,
          hipOffsetX: -22,
          torsoLean: -0.3,
          fShoulderAngle: 0.92,
          fElbowAngle: 1.45,
          bShoulderAngle: -0.58,
          bElbowAngle: 1.25,
          fHipAngle: 0.36,
          fKneeAngle: -0.58,
          bHipAngle: -0.68,
          bKneeAngle: -0.28,
          alpha: 0.72,
          flameHands: isExe ? '#ef4444' : '#a855f7',
          choreoVfx: isExe ? 'exe_abyssal_eruption' : undefined,
        };
      }
      if (t < 0.7) {
        return {
          ...DEFAULT_POSE,
          hipOffsetX: isExe ? 10 : -10,
          torsoLean: isExe ? 0.18 : -0.14,
          fShoulderAngle: 1.52,
          fElbowAngle: 0.08,
          bShoulderAngle: isExe ? 1.2 : -0.52,
          bElbowAngle: isExe ? 0.28 : 1.15,
          fHipAngle: 0.44,
          fKneeAngle: -0.46,
          bHipAngle: -0.64,
          bKneeAngle: -0.2,
          flameHands: isExe ? '#ef4444' : '#7e22ce',
          choreoVfx: isExe ? 'exe_abyssal_eruption' : 'abyss',
          slashArc: {
            radius: isExe ? 130 : 98,
            startAngle: -1.4,
            endAngle: 1.2,
            color: isExe ? '#ef4444' : '#a855f7',
            glow: isExe ? '#09090b' : '#581c87',
            thickness: isExe ? 15 : 10,
          },
          secondaryArc: isExe
            ? {
                radius: 108,
                startAngle: 1.1,
                endAngle: -1.5,
                color: '#18181b',
                glow: '#dc2626',
                thickness: 10,
              }
            : undefined,
        };
      }
      const k = (t - 0.7) / 0.3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-10, 0, k),
        torsoLean: lerp(-0.12, 0.14, k),
      };
    }

    // 4. EXE Shift / EXE Infernal Ascension (Down + Special)
    if (moveId === 'loid_sp_d' || moveId === 'loid_exe_sp_d') {
      if (t < 0.22) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.36,
          fShoulderAngle: 0.48,
          fElbowAngle: 1.65,
          bShoulderAngle: -0.42,
          bElbowAngle: 1.75,
          fHipAngle: 1.16,
          fKneeAngle: -1.32,
          bHipAngle: 0.24,
          bKneeAngle: -1.24,
          alpha: 0.65,
          flameHands: isExe ? '#ef4444' : '#a855f7',
        };
      }
      if (t < 0.74) {
        const ascendT = clamp01((t - 0.22) / 0.52);
        return {
          ...DEFAULT_POSE,
          grounded: !isExe,
          airLiftY: isExe ? lerp(-6, -34, ascendT) : 0,
          hipOffsetX: isExe ? 26 : 20,
          torsoLean: -0.1,
          fShoulderAngle: 2.52,
          fElbowAngle: 0.16,
          bShoulderAngle: 2.08,
          bElbowAngle: 0.38,
          fHipAngle: 0.94,
          fKneeAngle: -1.04,
          bHipAngle: -0.58,
          bKneeAngle: -0.2,
          flameHands: isExe ? '#ef4444' : '#a855f7',
          choreoVfx: 'exe_shift',
          slashArc: {
            radius: isExe ? 136 : 110,
            startAngle: -2.25,
            endAngle: 0.48,
            color: isExe ? '#ef4444' : '#c084fc',
            glow: isExe ? '#09090b' : '#7f1d1d',
            thickness: isExe ? 16 : 12,
          },
          secondaryArc: isExe
            ? {
                radius: 114,
                startAngle: 0.35,
                endAngle: -2.15,
                color: '#18181b',
                glow: '#dc2626',
                thickness: 10,
              }
            : undefined,
        };
      }
      const k = (t - 0.74) / 0.26;
      return { ...DEFAULT_POSE, torsoLean: lerp(-0.04, 0.14, k) };
    }

    // 5. Temporal Lock / EXE Temporal Rupture (Up + Special — interruptible seal)
    if (moveId === 'loid_sp_u' || moveId === 'loid_exe_sp_u') {
      if (t < 0.32) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.1,
          fShoulderAngle: 1.85,
          fElbowAngle: 0.38,
          bShoulderAngle: -0.48,
          bElbowAngle: 1.5,
          fHipAngle: 0.64,
          fKneeAngle: -0.72,
          bHipAngle: -0.52,
          bKneeAngle: -0.26,
          flameHands: isExe ? '#ef4444' : '#c084fc',
          choreoVfx: isExe ? 'exe_temporal_rupture' : 'temporal_seal',
        };
      }
      if (t < 0.72) {
        return {
          ...DEFAULT_POSE,
          grounded: false,
          airLiftY: -18,
          hipOffsetX: 16,
          torsoLean: 0.18,
          fShoulderAngle: 1.56,
          fElbowAngle: 0.06,
          bShoulderAngle: -0.62,
          bElbowAngle: 1.24,
          fHipAngle: 1.12,
          fKneeAngle: -1.3,
          bHipAngle: -0.3,
          bKneeAngle: -0.48,
          flameHands: isExe ? '#ef4444' : '#c084fc',
          choreoVfx: isExe ? 'exe_temporal_rupture' : 'temporal_seal',
          slashArc: {
            radius: isExe ? 126 : 112,
            startAngle: -1.4,
            endAngle: 1.1,
            color: isExe ? '#ef4444' : '#c084fc',
            glow: isExe ? '#7f1d1d' : '#ef4444',
            thickness: isExe ? 14 : 11,
          },
          secondaryArc: isExe
            ? {
                radius: 106,
                startAngle: 1.2,
                endAngle: -1.6,
                color: '#18181b',
                glow: '#dc2626',
                thickness: 8,
              }
            : undefined,
        };
      }
      return { ...DEFAULT_POSE, torsoLean: 0.22 };
    }

    // Loid Lv1: Crimson Destruction
    if (moveId === 'loid_super_1') {
      if (t < 0.2) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.38,
          fShoulderAngle: -0.4,
          bShoulderAngle: -0.6,
          fHipAngle: 0.96,
          fKneeAngle: -1.12,
          flameHands: '#ef4444',
        };
      }
      if (t < 0.76) {
        const upperPhase = t > 0.46;
        return {
          ...DEFAULT_POSE,
          grounded: !upperPhase,
          airLiftY: upperPhase ? -16 : 0,
          hipOffsetX: 28,
          torsoLean: upperPhase ? -0.1 : 0.42,
          fShoulderAngle: upperPhase ? 2.52 : 1.56,
          fElbowAngle: 0.12,
          bShoulderAngle: upperPhase ? -0.78 : 1.28,
          fHipAngle: upperPhase ? 1.18 : 0.92,
          fKneeAngle: upperPhase ? -1.36 : -0.94,
          flameHands: '#ef4444',
          choreoVfx: 'inferno',
          slashArc: {
            radius: 126,
            startAngle: upperPhase ? 0.5 : -1.5,
            endAngle: upperPhase ? -2.0 : 1.2,
            color: '#ef4444',
            glow: '#facc15',
            thickness: 15,
          },
        };
      }
      return { ...DEFAULT_POSE, torsoLean: 0.22 };
    }

    // Loid Lv2: EXE Oblivion (black energy slash -> pull -> dark detonation)
    if (moveId === 'loid_super_2') {
      if (t < 0.22) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.2,
          fShoulderAngle: 0.9,
          fElbowAngle: 1.5,
          bShoulderAngle: 0.75,
          bElbowAngle: 1.6,
          flameHands: '#a855f7',
        };
      }
      if (t < 0.46) {
        // Wide black energy slash
        return {
          ...DEFAULT_POSE,
          hipOffsetX: 22,
          torsoLean: 0.34,
          fShoulderAngle: 1.68,
          fElbowAngle: 0.08,
          flameHands: '#a855f7',
          choreoVfx: 'abyss',
          slashArc: {
            radius: 132,
            startAngle: -1.65,
            endAngle: 1.15,
            color: '#a855f7',
            glow: '#09090b',
            thickness: 15,
          },
        };
      }
      if (t < 0.7) {
        // Pull phase: clenches inward dragging opponent in!
        return {
          ...DEFAULT_POSE,
          hipOffsetX: 6,
          torsoLean: -0.18,
          fShoulderAngle: 0.85,
          fElbowAngle: 1.88,
          bShoulderAngle: 0.65,
          bElbowAngle: 1.9,
          flameHands: '#c084fc',
          choreoVfx: 'oblivion_pull',
        };
      }
      // Dark detonation!
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 26,
        torsoLean: 0.38,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.06,
        bShoulderAngle: 1.38,
        bElbowAngle: 0.08,
        flameHands: '#ef4444',
        choreoVfx: 'oblivion_pull',
        slashArc: {
          radius: 136,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.85,
          color: '#a855f7',
          glow: '#ef4444',
          thickness: 17,
        },
      };
    }

    // Loid Lv3: Yagami EXE: Final Judgment (time stop -> rapid crimson fire & black magic -> explosion)
    if (moveId === 'loid_super_3') {
      if (t < 0.18) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.22,
          fShoulderAngle: 2.1,
          bShoulderAngle: -0.8,
          flameHands: '#ef4444',
          choreoVfx: 'temporal_seal',
        };
      }
      if (t < 0.74) {
        const beat = Math.floor((t - 0.18) * 12) % 2 === 0;
        return {
          ...DEFAULT_POSE,
          hipOffsetX: 28,
          torsoLean: 0.38,
          fShoulderAngle: beat ? 1.72 : 1.18,
          fElbowAngle: 0.1,
          bShoulderAngle: beat ? 0.92 : 1.66,
          bElbowAngle: 0.14,
          fHipAngle: 0.88,
          fKneeAngle: -0.9,
          flameHands: beat ? '#ef4444' : '#a855f7',
          choreoVfx: 'final_judgment',
          slashArc: {
            radius: 132,
            startAngle: beat ? -1.7 : 1.2,
            endAngle: beat ? 1.2 : -1.7,
            color: beat ? '#ef4444' : '#a855f7',
            glow: beat ? '#7f1d1d' : '#581c87',
            thickness: 16,
          },
        };
      }
      // Massive final crimson-black explosion
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -14,
        hipOffsetX: 20,
        torsoLean: -0.14,
        fShoulderAngle: 2.48,
        bShoulderAngle: -1.18,
        flameHands: '#ef4444',
        choreoVfx: 'final_judgment',
        slashArc: {
          radius: 142,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.9,
          color: '#ffffff',
          glow: '#ef4444',
          thickness: 18,
        },
      };
    }

    // Loid Separate EXE Ultimate: Crimson Erasure
    if (moveId === 'loid_exe_ultimate') {
      if (t < 0.24) {
        return {
          ...DEFAULT_POSE,
          grounded: false,
          airLiftY: -12,
          torsoLean: -0.18,
          fShoulderAngle: 2.28,
          bShoulderAngle: -1.05,
          flameHands: '#ef4444',
          choreoVfx: 'loid_ultimate',
        };
      }
      if (t < 0.74) {
        const beat = Math.floor((t - 0.24) * 10) % 2 === 0;
        return {
          ...DEFAULT_POSE,
          hipOffsetX: 30,
          torsoLean: 0.42,
          fShoulderAngle: beat ? 1.62 : 1.32,
          fElbowAngle: 0.08,
          bShoulderAngle: beat ? 1.24 : 1.64,
          fHipAngle: 0.94,
          fKneeAngle: -0.92,
          flameHands: beat ? '#ef4444' : '#a855f7',
          choreoVfx: 'loid_ultimate',
          slashArc: {
            radius: 138,
            startAngle: -1.9,
            endAngle: 1.5,
            color: '#ef4444',
            glow: '#a855f7',
            thickness: 17,
          },
        };
      }
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: -0.06,
        fShoulderAngle: 1.52,
        bShoulderAngle: 1.48,
        flameHands: '#ffffff',
        choreoVfx: 'loid_ultimate',
        slashArc: {
          radius: 144,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.92,
          color: '#ffffff',
          glow: '#ef4444',
          thickness: 20,
        },
      };
    }
  }

  // ---- SOTAKU SPECIALS, EXE VARIANTS & SUPERS (STRICTLY SINGLE NINJA SWORD!) ----
  if (charId === 'sotaku') {
    // 1. Radiant Crescent / EXE Radiant Crescent
    if (moveId === 'sotaku_sp_n' || moveId === 'sotaku_exe_sp_n') {
      if (t < 0.24) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.34,
          fShoulderAngle: 0.35,
          fElbowAngle: 1.6,
          bShoulderAngle: -0.45,
          fHipAngle: 0.88,
          fKneeAngle: -0.96,
          swordDrawn: false, // Hand gripping hilt before iai draw!
          flameHands: '#facc15',
        };
      }
      if (t < 0.72) {
        const k = clamp01((t - 0.24) / 0.48);
        return {
          ...DEFAULT_POSE,
          grounded: !isExe,
          airLiftY: isExe ? -14 : 0,
          hipOffsetX: isExe ? 28 : 22,
          torsoLean: 0.36,
          fShoulderAngle: lerp(0.55, 1.72, k),
          fElbowAngle: 0.08,
          bShoulderAngle: -0.78,
          bElbowAngle: 1.0,
          fHipAngle: 0.88,
          fKneeAngle: -0.88,
          swordDrawn: true,
          swordAngle: lerp(0.75, -0.72, k),
          swordGlow: isExe ? '#ffffff' : '#fef08a',
          flameHands: isExe ? '#fde047' : undefined,
          choreoVfx: isExe ? 'exe_crescent' : undefined,
          slashArc: {
            radius: isExe ? 128 : 106,
            startAngle: -1.45,
            endAngle: 1.05,
            color: isExe ? '#ffffff' : '#fef08a',
            glow: '#facc15',
            thickness: isExe ? 15 : 11,
          },
          secondaryArc: isExe
            ? {
                radius: 108,
                startAngle: 0.9,
                endAngle: -1.5,
                color: '#facc15',
                glow: '#f59e0b',
                thickness: 8,
              }
            : undefined,
        };
      }
      const k = (t - 0.72) / 0.28;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(18, 0, k),
        torsoLean: lerp(0.24, 0.1, k),
        swordDrawn: true,
        swordAngle: lerp(-0.5, 0.2, k),
      };
    }

    // 2. Crimson Flash / EXE Crimson Flash (Fire Dash Slash)
    if (moveId === 'sotaku_sp_f' || moveId === 'sotaku_exe_sp_f') {
      if (t < 0.22) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.44,
          fShoulderAngle: -0.52,
          fElbowAngle: 0.55,
          fHipAngle: 1.04,
          fKneeAngle: -1.18,
          swordDrawn: true,
          swordAngle: 2.35, // Sword held trailing behind for ninja dash!
          swordGlow: '#f97316',
          flameHands: '#f97316',
        };
      }
      if (t < 0.72) {
        return {
          ...DEFAULT_POSE,
          hipOffsetX: isExe ? 34 : 28,
          torsoLean: 0.46,
          fShoulderAngle: 1.54,
          fElbowAngle: 0.08,
          bShoulderAngle: -0.92,
          bElbowAngle: 0.88,
          fHipAngle: 1.02,
          fKneeAngle: -1.04,
          bHipAngle: -0.78,
          bKneeAngle: -0.14,
          swordDrawn: true,
          swordAngle: 0.14,
          swordGlow: isExe ? '#fde047' : '#f97316',
          flameHands: isExe ? '#ef4444' : '#fb923c',
          choreoVfx: isExe ? 'exe_fire_dash' : 'inferno',
          slashArc: {
            radius: isExe ? 132 : 110,
            startAngle: -1.1,
            endAngle: 0.9,
            color: isExe ? '#fef08a' : '#fb923c',
            glow: '#dc2626',
            thickness: isExe ? 15 : 12,
          },
        };
      }
      const k = (t - 0.72) / 0.28;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(24, 0, k),
        torsoLean: lerp(0.26, 0.1, k),
        swordDrawn: true,
        swordAngle: 0.3,
      };
    }

    // 3. Absolute Frost / EXE Absolute Frost (Ice Slash & Freeze)
    if (moveId === 'sotaku_sp_b' || moveId === 'sotaku_exe_sp_b') {
      if (t < 0.25) {
        return {
          ...DEFAULT_POSE,
          hipOffsetX: -16,
          torsoLean: -0.22,
          fShoulderAngle: 1.92,
          fElbowAngle: 0.45,
          fHipAngle: 0.38,
          fKneeAngle: -0.52,
          swordDrawn: true,
          swordAngle: -1.35,
          swordGlow: '#38bdf8',
          flameHands: '#38bdf8',
        };
      }
      if (t < 0.72) {
        return {
          ...DEFAULT_POSE,
          hipOffsetX: -8,
          torsoLean: -0.1,
          fShoulderAngle: 1.44,
          fElbowAngle: 0.14,
          bShoulderAngle: -0.56,
          bElbowAngle: 1.15,
          fHipAngle: 0.42,
          fKneeAngle: -0.48,
          bHipAngle: -0.64,
          bKneeAngle: -0.22,
          swordDrawn: true,
          swordAngle: -0.28,
          swordGlow: isExe ? '#ffffff' : '#38bdf8',
          flameHands: isExe ? '#e0f2fe' : '#38bdf8',
          choreoVfx: isExe ? 'exe_frost' : undefined,
          slashArc: {
            radius: isExe ? 128 : 106,
            startAngle: -1.45,
            endAngle: 1.15,
            color: isExe ? '#e0f2fe' : '#7dd3fc',
            glow: '#0284c7',
            thickness: isExe ? 15 : 11,
          },
        };
      }
      return { ...DEFAULT_POSE, swordDrawn: true, swordAngle: -0.45 };
    }

    // 4. Light Flash / EXE Divine Flash (Counter Stance + Prism Flare Sweep)
    if (
      moveId === 'sotaku_sp_d' ||
      moveId === 'sotaku_exe_sp_d' ||
      moveId === 'sotaku_light_counter_strike' ||
      moveId === 'sotaku_exe_light_counter_strike'
    ) {
      if (
        t < 0.34 &&
        moveId !== 'sotaku_light_counter_strike' &&
        moveId !== 'sotaku_exe_light_counter_strike'
      ) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.08,
          fShoulderAngle: 0.96,
          fElbowAngle: 1.48,
          bShoulderAngle: 0.62,
          bElbowAngle: 1.64,
          swordDrawn: true,
          swordAngle: -1.48,
          swordGlow: isExe ? '#ffffff' : '#fef08a',
          flameHands: '#fef08a',
          choreoVfx: isExe ? 'exe_light_mandala' : undefined,
        };
      }
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16,
        torsoLean: 0.24,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.12,
        swordDrawn: true,
        swordAngle: 0.1,
        swordGlow: '#ffffff',
        flameHands: isExe ? '#38bdf8' : '#fef08a',
        choreoVfx: isExe ? 'exe_light_mandala' : undefined,
        slashArc: {
          radius: isExe ? 136 : 114,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.6,
          color: isExe ? '#ffffff' : '#fef9c3',
          glow: isExe ? '#38bdf8' : '#facc15',
          thickness: isExe ? 16 : 11,
        },
        secondaryArc: isExe
          ? {
              radius: 112,
              startAngle: 0.85,
              endAngle: -1.75,
              color: '#facc15',
              glow: '#ffffff',
              thickness: 9,
            }
          : undefined,
      };
    }

    // 5. Temporal Step / EXE Time Fracture (Blink + Multi-position Ninja Sword Strikes)
    if (moveId === 'sotaku_sp_u' || moveId === 'sotaku_exe_sp_u') {
      if (t < 0.2) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.38,
          fHipAngle: 1.05,
          fKneeAngle: -1.25,
          alpha: 0.48,
          swordDrawn: true,
          swordAngle: 0.4,
          flameHands: '#a855f7',
          choreoVfx: isExe ? 'exe_temporal_afterimage' : undefined,
        };
      }
      if (t < 0.74) {
        if (isExe) {
          const strikeBeat = Math.floor(((t - 0.2) / 0.54) * 3);
          const swingDir = strikeBeat % 2 === 0 ? 1 : -1;
          return {
            ...DEFAULT_POSE,
            grounded: false,
            airLiftY: -18 - strikeBeat * 10,
            hipOffsetX: strikeBeat === 0 ? -6 : strikeBeat === 1 ? 28 : 16,
            torsoLean: strikeBeat === 2 ? -0.16 : 0.32 * swingDir,
            fShoulderAngle: strikeBeat === 2 ? 2.68 : 1.56,
            fElbowAngle: 0.1,
            bShoulderAngle: -0.72,
            bElbowAngle: 1.12,
            fHipAngle: 1.18,
            fKneeAngle: -1.36,
            swordDrawn: true,
            swordAngle: strikeBeat === 2 ? -1.52 : swingDir * 0.65,
            swordGlow: '#fef08a',
            flameHands: '#facc15',
            choreoVfx: 'exe_temporal_afterimage',
            slashArc: {
              radius: 134,
              startAngle: swingDir > 0 ? 0.55 : -1.85,
              endAngle: swingDir > 0 ? -2.05 : 0.85,
              color: '#ffffff',
              glow: '#a855f7',
              thickness: 15,
            },
            secondaryArc: {
              radius: 112,
              startAngle: -1.4,
              endAngle: 1.1,
              color: '#facc15',
              glow: '#fef08a',
              thickness: 8,
            },
          };
        }
        return {
          ...DEFAULT_POSE,
          grounded: false,
          airLiftY: -22,
          torsoLean: -0.14,
          fShoulderAngle: 2.66,
          fElbowAngle: 0.14,
          bShoulderAngle: -0.65,
          bElbowAngle: 1.12,
          fHipAngle: 1.24,
          fKneeAngle: -1.44,
          swordDrawn: true,
          swordAngle: -1.52,
          swordGlow: '#e0f2fe',
          flameHands: '#a855f7',
          choreoVfx: 'temporal_seal',
          slashArc: {
            radius: 110,
            startAngle: 0.45,
            endAngle: -2.15,
            color: '#e0f2fe',
            glow: '#38bdf8',
            thickness: 12,
          },
        };
      }
      return { ...DEFAULT_POSE, swordDrawn: true, swordAngle: -0.5 };
    }

    // Sotaku Lv1: Radiant Judgment
    if (moveId === 'sotaku_super_1') {
      if (t < 0.2) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.28,
          swordDrawn: true,
          swordAngle: -1.45,
          swordGlow: '#fef08a',
          flameHands: '#facc15',
        };
      }
      const beat = Math.floor((t - 0.2) * 8) % 2 === 0;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: 0.34,
        fShoulderAngle: beat ? 1.72 : 1.18,
        fElbowAngle: 0.12,
        bShoulderAngle: -0.68,
        swordDrawn: true,
        swordAngle: beat ? -0.65 : 0.42,
        swordGlow: '#ffffff',
        flameHands: '#fde047',
        choreoVfx: 'eternal_radiance',
        slashArc: {
          radius: 126,
          startAngle: beat ? -1.6 : 1.1,
          endAngle: beat ? 1.1 : -1.6,
          color: '#fef9c3',
          glow: '#facc15',
          thickness: 15,
        },
      };
    }

    // Sotaku Lv2: Twin Elemental Ruin (Clear Fire -> Ice -> Combined Fire & Ice Explosion!)
    if (moveId === 'sotaku_super_2') {
      if (t < 0.18) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.36,
          fHipAngle: 0.96,
          fKneeAngle: -1.12,
          swordDrawn: true,
          swordAngle: 2.2,
          flameHands: '#f97316',
        };
      }
      if (t < 0.44) {
        // Phase A: Blazing Fire
        return {
          ...DEFAULT_POSE,
          hipOffsetX: 26,
          torsoLean: 0.42,
          fShoulderAngle: 1.54,
          fElbowAngle: 0.08,
          swordDrawn: true,
          swordAngle: -0.15 + Math.sin(t * 28) * 0.4,
          swordGlow: '#f97316',
          flameHands: '#ef4444',
          choreoVfx: 'twin_ruin_fire',
          slashArc: {
            radius: 124,
            startAngle: -1.5,
            endAngle: 1.1,
            color: '#fb923c',
            glow: '#dc2626',
            thickness: 14,
          },
        };
      }
      if (t < 0.68) {
        // Phase B: Freezing Ice
        return {
          ...DEFAULT_POSE,
          hipOffsetX: 22,
          torsoLean: -0.1,
          fShoulderAngle: 1.88,
          fElbowAngle: 0.14,
          swordDrawn: true,
          swordAngle: -0.75 + Math.cos(t * 28) * 0.4,
          swordGlow: '#38bdf8',
          flameHands: '#7dd3fc',
          choreoVfx: 'twin_ruin_ice',
          slashArc: {
            radius: 126,
            startAngle: 1.2,
            endAngle: -1.5,
            color: '#e0f2fe',
            glow: '#0284c7',
            thickness: 14,
          },
        };
      }
      // Phase C: Combined Fire & Ice Explosion!
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -14,
        hipOffsetX: 28,
        torsoLean: 0.28,
        fShoulderAngle: 2.15,
        fElbowAngle: 0.1,
        swordDrawn: true,
        swordAngle: 0.35,
        swordGlow: '#ffffff',
        flameHands: '#fef08a',
        choreoVfx: 'twin_ruin_burst',
        slashArc: {
          radius: 138,
          startAngle: -1.9,
          endAngle: 1.2,
          color: '#fb923c',
          glow: '#dc2626',
          thickness: 16,
        },
        secondaryArc: {
          radius: 122,
          startAngle: 1.3,
          endAngle: -1.8,
          color: '#7dd3fc',
          glow: '#0284c7',
          thickness: 13,
        },
      };
    }

    // Sotaku Lv3: EXE: Eternal Radiance
    if (moveId === 'sotaku_super_3') {
      if (t < 0.18) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.14,
          fShoulderAngle: 2.18,
          swordDrawn: true,
          swordAngle: -1.55,
          swordGlow: '#ffffff',
          flameHands: '#fde047',
          choreoVfx: 'eternal_radiance',
        };
      }
      if (t < 0.76) {
        const step = Math.floor((t - 0.18) * 14);
        const sweep = (step % 3) - 1;
        return {
          ...DEFAULT_POSE,
          grounded: false,
          airLiftY: step % 2 === 0 ? -12 : -4,
          hipOffsetX: 26,
          torsoLean: 0.34,
          fShoulderAngle: 1.48 + sweep * 0.42,
          fElbowAngle: 0.1,
          bShoulderAngle: -0.75,
          swordDrawn: true,
          swordAngle: sweep * 0.78,
          swordGlow: '#ffffff',
          flameHands: '#fef08a',
          choreoVfx: 'eternal_radiance',
          slashArc: {
            radius: 136,
            startAngle: sweep >= 0 ? -1.8 : 1.4,
            endAngle: sweep >= 0 ? 1.4 : -1.8,
            color: '#ffffff',
            glow: '#facc15',
            thickness: 16,
          },
        };
      }
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28,
        torsoLean: 0.4,
        fShoulderAngle: 1.56,
        swordDrawn: true,
        swordAngle: 0.12,
        swordGlow: '#ffffff',
        flameHands: '#fde047',
        choreoVfx: 'eternal_radiance',
        slashArc: {
          radius: 142,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.85,
          color: '#fef08a',
          glow: '#ffffff',
          thickness: 18,
        },
      };
    }

    // Sotaku EXE Ultimate: Divine Zero (Time stop -> rapid single-sword sequence -> focused light explosion)
    if (moveId === 'sotaku_divine_zero' || animState === 'divine_zero') {
      if (t < 0.18) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.3,
          fShoulderAngle: 0.48,
          fElbowAngle: 1.6,
          swordDrawn: true,
          swordAngle: -1.5,
          swordGlow: '#ffffff',
          flameHands: '#fef08a',
          choreoVfx: 'divine_zero',
        };
      }
      if (t < 0.72) {
        const step = Math.floor((t - 0.18) * 16);
        return {
          ...DEFAULT_POSE,
          grounded: false,
          airLiftY: step % 2 === 0 ? -16 : -6,
          hipOffsetX: step % 2 === 0 ? 30 : 18,
          torsoLean: step % 2 === 0 ? 0.42 : -0.14,
          fShoulderAngle: 1.52 + Math.sin(t * Math.PI * 10) * 0.55,
          fElbowAngle: 0.08,
          bShoulderAngle: -0.82,
          swordDrawn: true,
          swordAngle: Math.cos(t * Math.PI * 10) * 1.05,
          swordGlow: '#ffffff',
          flameHands: '#ffffff',
          alpha: step % 2 === 0 ? 0.96 : 0.76,
          choreoVfx: 'divine_zero',
          slashArc: {
            radius: 138,
            startAngle: -1.9,
            endAngle: 1.6,
            color: '#ffffff',
            glow: '#fde047',
            thickness: 17,
          },
        };
      }
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: 0.18,
        fShoulderAngle: 2.38,
        fElbowAngle: 0.12,
        swordDrawn: true,
        swordAngle: -1.48,
        swordGlow: '#ffffff',
        flameHands: '#fef08a',
        choreoVfx: 'divine_zero',
        slashArc: {
          radius: 146,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.92,
          color: '#ffffff',
          glow: '#facc15',
          thickness: 20,
        },
      };
    }
  }

  // ---- BETTY NOIRE NORMALS, SPECIALS, SUPERS & AKUMU'S FINAL NIGHTMARE ----
  if (charId === 'betty') {
    // Grounded Light 1: Sadistic Snap & Kick (Hand-to-hand, 2 hits)
    if (moveId === 'betty_l1') {
      const k = Math.sin(clamp01(t * 1.3) * Math.PI * 0.78);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 12 * k,
        torsoLean: t > 0.45 ? -0.06 : 0.24,
        fShoulderAngle: t > 0.45 ? 0.56 : lerp(0.52, 1.48, k),
        fElbowAngle: t > 0.45 ? 1.45 : 0.1,
        fHipAngle: t > 0.45 ? lerp(0.45, 1.45, k) : 0.62,
        fKneeAngle: t > 0.45 ? -0.14 : -0.62,
        flameHands: '#ec4899',
      };
    }

    // Grounded Light 2: Morphing Claw Rip (2 hits)
    if (moveId === 'betty_l2') {
      const k = clamp01(t * 1.3);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18 * k,
        torsoLean: 0.32,
        fShoulderAngle: lerp(0.75, 1.72, k),
        fElbowAngle: 0.14,
        bShoulderAngle: lerp(0.35, 1.42, k),
        bElbowAngle: 0.22,
        fHipAngle: 0.76,
        fKneeAngle: -0.78,
        morphClaws: true,
        flameHands: '#ec4899',
        choreoVfx: 'fear_claw',
        slashArc: {
          radius: 92,
          startAngle: -1.15,
          endAngle: 0.85,
          color: '#f472b6',
          glow: '#be185d',
          thickness: 9,
        },
      };
    }

    // Grounded Light 3: Claw-to-Scythe Cleave (3 hits)
    if (moveId === 'betty_l3') {
      const scytheReady = t >= 0.26;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 22,
        torsoLean: 0.36,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.58,
        fHipAngle: 0.84,
        fKneeAngle: -0.84,
        morphClaws: true,
        scytheDrawn: scytheReady,
        scytheAngle: lerp(1.05, -0.55, clamp01(t)),
        scytheScale: 1.05,
        scytheGlow: '#ec4899',
        flameHands: '#ec4899',
        slashArc: scytheReady
          ? {
              radius: 108,
              startAngle: -1.35,
              endAngle: 0.95,
              color: '#f472b6',
              glow: '#9d174d',
              thickness: 11,
            }
          : undefined,
      };
    }

    // Light Finisher & Air Finisher: Dark Pink Magic Scythe Finisher (3 hits)
    if (moveId === 'betty_l_finisher' || moveId === 'betty_air_l2') {
      const isAir = moveId === 'betty_air_l2';
      return {
        ...DEFAULT_POSE,
        grounded: !isAir,
        airLiftY: isAir ? -16 : -6,
        hipOffsetX: 26,
        torsoLean: 0.38,
        fShoulderAngle: 1.78,
        fElbowAngle: 0.12,
        bShoulderAngle: -0.78,
        fHipAngle: isAir ? 1.06 : 0.9,
        fKneeAngle: isAir ? -1.3 : -0.9,
        scytheDrawn: true,
        scytheAngle: lerp(-1.2, 0.55, clamp01(t)),
        scytheScale: 1.2,
        scytheGlow: '#f472b6',
        flameHands: '#ec4899',
        slashArc: {
          radius: 118,
          startAngle: -1.65,
          endAngle: 1.15,
          color: '#f472b6',
          glow: '#db2777',
          thickness: 13,
        },
      };
    }

    // Air Light 1: Aerial Claw & Kick (2 hits)
    if (moveId === 'betty_air_l1') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -14,
        hipOffsetX: 16,
        torsoLean: 0.28,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.16,
        fHipAngle: 1.24,
        fKneeAngle: -0.22,
        morphClaws: true,
        flameHands: '#ec4899',
        choreoVfx: 'fear_claw',
      };
    }

    // Heavy Chain: Scythe Strikes (H1, H2, H Finisher)
    if (moveId === 'betty_h1' || moveId === 'betty_h2' || moveId === 'betty_h_finisher') {
      const isFin = moveId === 'betty_h_finisher';
      const isH2 = moveId === 'betty_h2';
      return {
        ...DEFAULT_POSE,
        grounded: !isFin,
        airLiftY: isFin ? -10 : 0,
        hipOffsetX: isFin ? 28 : 22,
        torsoLean: isFin ? -0.05 : 0.36,
        fShoulderAngle: isFin ? 2.26 : isH2 ? 1.85 : 1.48,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.72,
        fHipAngle: isFin ? 1.04 : 0.88,
        fKneeAngle: isFin ? -1.24 : -0.88,
        scytheDrawn: true,
        scytheAngle: isFin ? -1.1 : isH2 ? lerp(-1.3, 0.3, t) : lerp(0.85, -0.45, t),
        scytheScale: isFin ? 1.28 : 1.12,
        scytheGlow: '#ec4899',
        flameHands: '#db2777',
        slashArc: {
          radius: isFin ? 122 : 108,
          startAngle: isFin ? 1.0 : -1.4,
          endAngle: isFin ? -1.8 : 0.95,
          color: '#f472b6',
          glow: '#831843',
          thickness: isFin ? 14 : 11,
        },
      };
    }

    // Single Throw: Sadistic Scythe Throw (claw grab -> scythe -> strike -> launch)
    if (moveId === 'betty_throw') {
      const grabPhase = t < 0.32;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: grabPhase ? 18 : 26,
        torsoLean: grabPhase ? 0.3 : 0.4,
        fShoulderAngle: grabPhase ? 1.46 : 1.84,
        fElbowAngle: 0.14,
        bShoulderAngle: grabPhase ? 1.32 : -0.82,
        fHipAngle: 0.86,
        fKneeAngle: -0.88,
        morphClaws: true,
        scytheDrawn: !grabPhase,
        scytheAngle: -0.35,
        scytheScale: 1.18,
        scytheGlow: '#ec4899',
        flameHands: '#ec4899',
        slashArc: !grabPhase
          ? {
              radius: 114,
              startAngle: -1.35,
              endAngle: 1.05,
              color: '#f472b6',
              glow: '#9d174d',
              thickness: 12,
            }
          : undefined,
      };
    }

    // Projectile: Fear Energy Projectile
    if (moveId === 'betty_projectile') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16,
        torsoLean: 0.24,
        fShoulderAngle: 1.44,
        fElbowAngle: 0.08,
        bShoulderAngle: 1.26,
        bElbowAngle: 0.14,
        morphClaws: true,
        akumuAssist: true,
        flameHands: '#ec4899',
      };
    }

    // Special 1 (Neutral): Reaper's Crescent / Akumu's Crescent
    if (moveId === 'betty_sp_n' || moveId === 'betty_exe_sp_n') {
      if (t < 0.24) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.14,
          fShoulderAngle: -0.5,
          bShoulderAngle: -0.68,
          scytheDrawn: true,
          scytheAngle: -1.65,
          scytheScale: isExe ? 1.42 : 1.2,
          scytheGlow: '#ec4899',
          morphClaws: true,
          choreoVfx: isExe ? 'exe_spectral_crescent' : undefined,
        };
      }
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28,
        torsoLean: 0.4,
        fShoulderAngle: lerp(1.9, 1.32, clamp01(t)),
        fElbowAngle: 0.12,
        fHipAngle: 0.92,
        fKneeAngle: -0.92,
        scytheDrawn: true,
        scytheAngle: lerp(-1.1, 0.72, clamp01(t)),
        scytheScale: isExe ? 1.46 : 1.22,
        scytheGlow: isExe ? '#f472b6' : '#ec4899',
        morphClaws: true,
        akumuAssist: isExe,
        flameHands: '#ec4899',
        choreoVfx: isExe ? 'exe_spectral_crescent' : undefined,
        slashArc: {
          radius: isExe ? 148 : 118,
          startAngle: -1.55,
          endAngle: 1.1,
          color: '#f472b6',
          glow: '#831843',
          thickness: isExe ? 18 : 13,
        },
        secondaryArc: isExe
          ? {
              radius: 126,
              startAngle: -1.35,
              endAngle: 1.25,
              color: '#09090b',
              glow: '#ec4899',
              thickness: 11,
            }
          : undefined,
      };
    }

    // Special 2 (Forward): Phantom Execution / Akumu's Execution (dash + claw -> scythe strike)
    if (moveId === 'betty_sp_f' || moveId === 'betty_exe_sp_f') {
      const clawPhase = isExe && t < 0.44;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 34,
        torsoLean: 0.48,
        fShoulderAngle: clawPhase ? 1.78 : 1.62,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.94,
        fHipAngle: 1.04,
        fKneeAngle: -1.06,
        scytheDrawn: !clawPhase || isExe,
        scytheAngle: clawPhase ? 2.1 : lerp(0.95, -0.45, clamp01(t)),
        scytheScale: isExe ? 1.44 : 1.24,
        scytheGlow: '#ec4899',
        morphClaws: true,
        akumuAssist: isExe,
        flameHands: '#db2777',
        choreoVfx: clawPhase ? 'fear_claw' : 'phantom_exec',
        slashArc: {
          radius: isExe ? 142 : 122,
          startAngle: -1.25,
          endAngle: 0.95,
          color: '#f472b6',
          glow: '#be185d',
          thickness: isExe ? 17 : 13,
        },
        secondaryArc: isExe
          ? {
              radius: 118,
              startAngle: 0.95,
              endAngle: -1.35,
              color: '#18181b',
              glow: '#f43f5e',
              thickness: 9,
            }
          : undefined,
      };
    }

    // Special 3 (Back): Rhabdophobia / Fear Devourer (spectral blades wave + Akumu)
    if (moveId === 'betty_sp_b' || moveId === 'betty_exe_sp_b') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -12,
        torsoLean: -0.14,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.12,
        bShoulderAngle: 0.85,
        bElbowAngle: 1.35,
        morphClaws: true,
        akumuAssist: true,
        flameHands: '#ec4899',
        choreoVfx: isExe ? 'exe_fear_devourer' : 'rhabdophobia_ring',
        slashArc: {
          radius: isExe ? 132 : 106,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.65,
          color: '#ec4899',
          glow: '#09090b',
          thickness: isExe ? 14 : 12,
        },
      };
    }

    // Special 4 (Down): Soul Harpoon / Akumu's Harpoon
    if (moveId === 'betty_sp_d' || moveId === 'betty_exe_sp_d') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t > 0.5 ? 6 : 22,
        torsoLean: t > 0.5 ? -0.06 : 0.34,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.06,
        bShoulderAngle: 1.18,
        bElbowAngle: 0.24,
        morphClaws: true,
        scytheDrawn: true,
        scytheAngle: 0.06,
        scytheScale: isExe ? 1.38 : 1.18,
        scytheGlow: '#f472b6',
        akumuAssist: isExe,
        flameHands: '#ec4899',
        choreoVfx: 'soul_harpoon',
      };
    }

    // Special 5 (Up): Nightmare Shift / True Nightmare Shift (temporary monstrous claw + scythe strike)
    if (moveId === 'betty_sp_u' || moveId === 'betty_exe_sp_u') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -24,
        hipOffsetX: 16,
        torsoLean: -0.14,
        fShoulderAngle: 2.66,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.68,
        fHipAngle: 1.24,
        fKneeAngle: -1.42,
        morphClaws: true,
        scytheDrawn: isExe,
        scytheAngle: isExe ? -1.15 : undefined,
        scytheScale: isExe ? 1.38 : undefined,
        scytheGlow: isExe ? '#f472b6' : undefined,
        akumuAssist: isExe,
        flameHands: '#ec4899',
        choreoVfx: 'fear_claw',
        slashArc: {
          radius: isExe ? 136 : 114,
          startAngle: 0.45,
          endAngle: -2.15,
          color: '#f472b6',
          glow: '#be185d',
          thickness: isExe ? 16 : 12,
        },
        secondaryArc: isExe
          ? {
              radius: 112,
              startAngle: -2.05,
              endAngle: 0.35,
              color: '#09090b',
              glow: '#ec4899',
              thickness: 9,
            }
          : undefined,
      };
    }

    // Super 1 (1 Energy): Reaper's Massacre (size-morphing consecutive scythe slashes + explosion)
    if (moveId === 'betty_super_1') {
      const beat = Math.floor(t * 10);
      const scaleShift = 1.2 + (beat % 3) * 0.22;
      return {
        ...DEFAULT_POSE,
        grounded: beat % 2 === 0,
        airLiftY: beat % 2 === 0 ? 0 : -14,
        hipOffsetX: 28,
        torsoLean: 0.36,
        fShoulderAngle: 1.56 + Math.sin(t * Math.PI * 6) * 0.46,
        fElbowAngle: 0.12,
        scytheDrawn: true,
        scytheAngle: Math.cos(t * Math.PI * 6) * 0.9,
        scytheScale: scaleShift,
        scytheGlow: '#f472b6',
        morphClaws: true,
        flameHands: '#ec4899',
        slashArc: {
          radius: 118 + (beat % 3) * 14,
          startAngle: beat % 2 === 0 ? -1.8 : 1.4,
          endAngle: beat % 2 === 0 ? 1.4 : -1.8,
          color: '#f472b6',
          glow: '#9d174d',
          thickness: 16,
        },
      };
    }

    // Super 2 (1 Energy): Fear Unleashed (magic wave + Akumu sequential orbs + pink explosion)
    if (moveId === 'betty_super_2') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 20,
        torsoLean: 0.26,
        fShoulderAngle: 1.5,
        fElbowAngle: 0.08,
        bShoulderAngle: 1.32,
        bElbowAngle: 0.16,
        morphClaws: true,
        akumuAssist: true,
        flameHands: '#f472b6',
        choreoVfx: 'fear_unleashed',
        slashArc: {
          radius: 126,
          startAngle: -1.4,
          endAngle: 1.1,
          color: '#ec4899',
          glow: '#09090b',
          thickness: 14,
        },
      };
    }

    // Super 3 / Normal Ultimate (3 Energy): The Nightmare's Requiem
    if (moveId === 'betty_super_3') {
      const blastPhase = t > 0.72;
      return {
        ...DEFAULT_POSE,
        grounded: !blastPhase,
        airLiftY: blastPhase ? -16 : -4,
        hipOffsetX: 30,
        torsoLean: blastPhase ? -0.1 : 0.42,
        fShoulderAngle: 1.62 + Math.sin(t * Math.PI * 8) * 0.42,
        fElbowAngle: 0.1,
        scytheDrawn: true,
        scytheAngle: blastPhase ? -0.35 : Math.cos(t * Math.PI * 8) * 0.95,
        scytheScale: blastPhase ? 1.65 : 1.45,
        scytheGlow: '#f472b6',
        morphClaws: true,
        akumuAssist: true,
        flameHands: '#ec4899',
        choreoVfx: 'nightmare_requiem',
        slashArc: {
          radius: blastPhase ? 148 : 132,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.9,
          color: '#f472b6',
          glow: '#831843',
          thickness: 18,
        },
        secondaryArc: {
          radius: 120,
          startAngle: 1.2,
          endAngle: -1.9,
          color: '#18181b',
          glow: '#ec4899',
          thickness: 11,
        },
      };
    }

    // True Form EXE Ultimate (3 Energy): Akumu's Final Nightmare
    if (moveId === 'betty_exe_ultimate' || animState === 'divine_zero') {
      const step = Math.floor(t * 14);
      const finale = t > 0.72;
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: finale ? -20 : step % 2 === 0 ? -12 : -4,
        hipOffsetX: 32,
        torsoLean: finale ? 0.24 : 0.44,
        fShoulderAngle: finale ? 1.9 : 1.56 + Math.sin(t * Math.PI * 10) * 0.48,
        fElbowAngle: 0.08,
        bShoulderAngle: finale ? -0.95 : 1.28,
        scytheDrawn: true,
        scytheAngle: finale ? 0.15 : Math.cos(t * Math.PI * 10) * 1.05,
        scytheScale: finale ? 1.85 : 1.58,
        scytheGlow: '#ffffff',
        morphClaws: true,
        akumuAssist: true,
        flameHands: '#f472b6',
        choreoVfx: 'akumu_ultimate',
        slashArc: {
          radius: finale ? 156 : 138,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.94,
          color: '#f472b6',
          glow: '#db2777',
          thickness: 20,
        },
        secondaryArc: {
          radius: 132,
          startAngle: -1.6,
          endAngle: 1.4,
          color: '#09090b',
          glow: '#ec4899',
          thickness: 12,
        },
      };
    }
  }

  // ---- CHARA DREEMURR NORMALS, SPECIALS, SUPERS & ERASE EVERYTHING ----
  if (charId === 'chara') {
    // Grounded Light 1: Ruthless Jab & Kick (Hand-to-hand, 2 hits)
    if (moveId === 'chara_l1') {
      const k = Math.sin(clamp01(t * 1.35) * Math.PI * 0.8);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 12 * k,
        torsoLean: t > 0.45 ? -0.05 : 0.25,
        fShoulderAngle: t > 0.45 ? 0.48 : lerp(0.54, 1.46, k),
        fElbowAngle: t > 0.45 ? 1.48 : 0.08,
        bShoulderAngle: -0.36,
        fHipAngle: t > 0.45 ? lerp(0.45, 1.48, k) : 0.64,
        fKneeAngle: t > 0.45 ? -0.14 : -0.64,
        knifeDrawn: true,
        knifeAngle: t > 0.45 ? 0.35 : -0.65,
        knifeScale: 1.05,
        knifeGlow: '#ef4444',
      };
    }

    // Grounded Light 2: Twin Knife Snaps (2 hits)
    if (moveId === 'chara_l2') {
      const k = clamp01(t * 1.3);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18 * k,
        torsoLean: 0.32,
        fShoulderAngle: lerp(0.65, 1.66, k),
        fElbowAngle: 0.1,
        bShoulderAngle: -0.42,
        fHipAngle: 0.76,
        fKneeAngle: -0.78,
        knifeDrawn: true,
        knifeAngle: lerp(-0.95, 0.48, k),
        knifeScale: 1.05,
        knifeGlow: '#ef4444',
        slashArc: {
          radius: 86,
          startAngle: -1.1,
          endAngle: 0.85,
          color: '#fecaca',
          glow: '#dc2626',
          thickness: 8,
        },
      };
    }

    // Grounded Light 3: Crimson Flurry Cuts (3 hits)
    if (moveId === 'chara_l3') {
      const osc = Math.sin(t * Math.PI * 4);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 22,
        torsoLean: 0.35,
        fShoulderAngle: 1.54 + osc * 0.28,
        fElbowAngle: 0.12,
        bShoulderAngle: -0.55,
        fHipAngle: 0.84,
        fKneeAngle: -0.86,
        knifeDrawn: true,
        knifeAngle: osc * 0.65,
        knifeScale: 1.12,
        knifeGlow: '#dc2626',
        flameHands: '#ef4444',
        choreoVfx: 'determination_slash',
        slashArc: {
          radius: 98,
          startAngle: -1.3,
          endAngle: 0.95,
          color: '#f87171',
          glow: '#991b1b',
          thickness: 10,
        },
      };
    }

    // Light Finisher & Air Finisher: Determination Finisher (3 hits)
    if (moveId === 'chara_l_finisher' || moveId === 'chara_air_l2') {
      const isAir = moveId === 'chara_air_l2';
      return {
        ...DEFAULT_POSE,
        grounded: !isAir,
        airLiftY: isAir ? -16 : -6,
        hipOffsetX: 26,
        torsoLean: 0.4,
        fShoulderAngle: 1.72,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.76,
        fHipAngle: isAir ? 1.06 : 0.9,
        fKneeAngle: isAir ? -1.3 : -0.9,
        knifeDrawn: true,
        knifeAngle: isAir ? lerp(-1.1, 0.85, clamp01(t)) : lerp(-1.05, 0.28, clamp01(t)),
        knifeScale: 1.24,
        knifeGlow: '#dc2626',
        flameHands: '#dc2626',
        sinisterExpression: true,
        choreoVfx: 'determination_slash',
        slashArc: {
          radius: 112,
          startAngle: -1.45,
          endAngle: 1.05,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: 13,
        },
      };
    }

    // Air Light 1: Aerial Knife Twin (2 hits)
    if (moveId === 'chara_air_l1') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -14,
        hipOffsetX: 16,
        torsoLean: 0.26,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.14,
        fHipAngle: 1.2,
        fKneeAngle: -0.25,
        knifeDrawn: true,
        knifeAngle: lerp(-0.85, 0.55, clamp01(t)),
        knifeScale: 1.08,
        knifeGlow: '#ef4444',
        slashArc: {
          radius: 86,
          startAngle: -1.2,
          endAngle: 0.95,
          color: '#fecaca',
          glow: '#dc2626',
          thickness: 9,
        },
      };
    }

    // Heavy Chain (H1, H2, H Finisher)
    if (moveId === 'chara_h1' || moveId === 'chara_h2' || moveId === 'chara_h_finisher') {
      const isFin = moveId === 'chara_h_finisher';
      const isH2 = moveId === 'chara_h2';
      return {
        ...DEFAULT_POSE,
        grounded: !isFin,
        airLiftY: isFin ? -10 : 0,
        hipOffsetX: isFin ? 28 : 22,
        torsoLean: isFin ? -0.05 : 0.36,
        fShoulderAngle: isFin ? 2.24 : isH2 ? 1.82 : 1.48,
        fElbowAngle: 0.1,
        bShoulderAngle: -0.7,
        fHipAngle: isFin ? 1.02 : 0.88,
        fKneeAngle: isFin ? -1.22 : -0.88,
        knifeDrawn: true,
        knifeAngle: isFin ? -1.05 : isH2 ? lerp(-1.2, 0.35, t) : lerp(0.7, -0.35, t),
        knifeScale: isFin ? 1.32 : 1.18,
        knifeGlow: '#dc2626',
        flameHands: '#dc2626',
        sinisterExpression: isFin,
        choreoVfx: 'determination_slash',
        slashArc: {
          radius: isFin ? 118 : 104,
          startAngle: isFin ? 1.0 : -1.35,
          endAngle: isFin ? -1.75 : 0.95,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: isFin ? 14 : 11,
        },
      };
    }

    // Single Throw: Fatal Cut (Grab -> Disturbing Smile -> Stab -> Launch Slash)
    if (moveId === 'chara_throw') {
      const grabPhase = t < 0.34;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: grabPhase ? 18 : 28,
        torsoLean: grabPhase ? 0.28 : 0.42,
        fShoulderAngle: grabPhase ? 1.46 : 1.82,
        fElbowAngle: 0.12,
        bShoulderAngle: grabPhase ? 1.32 : -0.82,
        fHipAngle: 0.88,
        fKneeAngle: -0.88,
        knifeDrawn: true,
        knifeAngle: grabPhase ? -0.85 : t < 0.68 ? 0.05 : -0.45,
        knifeScale: 1.24,
        knifeGlow: '#dc2626',
        flameHands: '#dc2626',
        sinisterExpression: true,
        choreoVfx: !grabPhase ? 'determination_slash' : undefined,
        slashArc: !grabPhase
          ? {
              radius: 112,
              startAngle: -1.35,
              endAngle: 1.05,
              color: '#ef4444',
              glow: '#7f1d1d',
              thickness: 12,
            }
          : undefined,
      };
    }

    // Projectile: Determination Slash Wave
    if (moveId === 'chara_projectile') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18,
        torsoLean: 0.28,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.52,
        knifeDrawn: true,
        knifeAngle: lerp(-0.9, 0.22, clamp01(t)),
        knifeScale: 1.18,
        knifeGlow: '#dc2626',
        flameHands: '#ef4444',
        choreoVfx: 'determination_slash',
        slashArc: {
          radius: 96,
          startAngle: -1.15,
          endAngle: 0.9,
          color: '#ef4444',
          glow: '#991b1b',
          thickness: 10,
        },
      };
    }

    // Special 1 (Neutral): Red Slash / EXE: Crimson Erasure
    if (moveId === 'chara_sp_n' || moveId === 'chara_exe_sp_n') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28,
        torsoLean: 0.38,
        fShoulderAngle: lerp(1.9, 1.32, clamp01(t)),
        fElbowAngle: 0.08,
        bShoulderAngle: -0.78,
        fHipAngle: 0.92,
        fKneeAngle: -0.92,
        knifeDrawn: true,
        knifeAngle: lerp(-1.1, 0.52, clamp01(t)),
        knifeScale: isExe ? 1.44 : 1.24,
        knifeGlow: '#dc2626',
        flameHands: '#dc2626',
        sinisterExpression: isExe,
        choreoVfx: isExe ? 'erase_everything' : 'determination_slash',
        slashArc: {
          radius: isExe ? 142 : 114,
          startAngle: -1.5,
          endAngle: 1.05,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: isExe ? 17 : 12,
        },
        secondaryArc: isExe
          ? {
              radius: 120,
              startAngle: -1.2,
              endAngle: 1.15,
              color: '#18181b',
              glow: '#dc2626',
              thickness: 10,
            }
          : undefined,
      };
    }

    // Special 2 (Forward): Blood Rush / EXE: Bloodstorm
    if (moveId === 'chara_sp_f' || moveId === 'chara_exe_sp_f') {
      const finisher = isExe && t > 0.68;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: finisher ? 38 : 34,
        torsoLean: finisher ? 0.34 : 0.5,
        fShoulderAngle: finisher ? 1.85 : 1.56 + Math.sin(t * Math.PI * 6) * 0.38,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.94,
        fHipAngle: 1.04,
        fKneeAngle: -1.04,
        knifeDrawn: true,
        knifeAngle: finisher ? -0.45 : Math.cos(t * Math.PI * 6) * 0.68,
        knifeScale: isExe ? 1.44 : 1.22,
        knifeGlow: '#dc2626',
        flameHands: '#dc2626',
        sinisterExpression: true,
        choreoVfx: 'blood_rush',
        slashArc: {
          radius: finisher ? 142 : isExe ? 134 : 118,
          startAngle: finisher ? -1.75 : -1.25,
          endAngle: finisher ? 1.25 : 0.95,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: finisher ? 18 : isExe ? 15 : 13,
        },
        secondaryArc: isExe
          ? {
              radius: 116,
              startAngle: 1.05,
              endAngle: -1.45,
              color: '#09090b',
              glow: '#dc2626',
              thickness: 9,
            }
          : undefined,
      };
    }

    // Special 3 (Back): Crimson Counter / EXE: Absolute Retribution
    if (
      moveId === 'chara_sp_b' ||
      moveId === 'chara_exe_sp_b' ||
      moveId === 'chara_crimson_counter_strike' ||
      moveId === 'chara_exe_counter_strike'
    ) {
      const isCounterStrike =
        moveId === 'chara_crimson_counter_strike' || moveId === 'chara_exe_counter_strike';
      if (isCounterStrike) {
        return {
          ...DEFAULT_POSE,
          hipOffsetX: 28,
          torsoLean: 0.38,
          fShoulderAngle: 1.54,
          fElbowAngle: 0.08,
          bShoulderAngle: -0.78,
          knifeDrawn: true,
          knifeAngle: 0.18,
          knifeScale: isExe ? 1.46 : 1.28,
          knifeGlow: '#ef4444',
          flameHands: '#dc2626',
          sinisterExpression: true,
          choreoVfx: isExe ? 'erase_everything' : 'determination_slash',
          slashArc: {
            radius: isExe ? 140 : 120,
            startAngle: -1.65,
            endAngle: 1.2,
            color: '#ef4444',
            glow: '#09090b',
            thickness: isExe ? 17 : 13,
          },
        };
      }
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -10,
        torsoLean: -0.1,
        fShoulderAngle: 0.98,
        fElbowAngle: 1.55,
        bShoulderAngle: -0.42,
        bElbowAngle: 1.42,
        knifeDrawn: true,
        knifeAngle: -1.28,
        knifeScale: isExe ? 1.36 : 1.15,
        knifeGlow: '#dc2626',
        flameHands: '#dc2626',
        sinisterExpression: true,
        choreoVfx: 'crimson_counter',
      };
    }

    // Special 4 (Down): Determination Burst / EXE: Genocide Pulse
    if (moveId === 'chara_sp_d' || moveId === 'chara_exe_sp_d') {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.34,
        fShoulderAngle: lerp(2.2, 0.72, clamp01(t * 1.4)),
        fElbowAngle: 0.22,
        bShoulderAngle: -0.68,
        fHipAngle: 0.92,
        fKneeAngle: -1.04,
        knifeDrawn: true,
        knifeAngle: 1.15,
        knifeScale: isExe ? 1.42 : 1.2,
        knifeGlow: '#dc2626',
        flameHands: '#dc2626',
        choreoVfx: 'determination_burst',
        slashArc: {
          radius: isExe ? 138 : 108,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.45,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: isExe ? 15 : 12,
        },
        secondaryArc: isExe
          ? {
              radius: 118,
              startAngle: 0,
              endAngle: Math.PI * 1.85,
              color: '#09090b',
              glow: '#dc2626',
              thickness: 10,
            }
          : undefined,
      };
    }

    // Special 5 (Up): Fallen Strike / EXE: Fallen Judgment
    if (moveId === 'chara_sp_u' || moveId === 'chara_exe_sp_u') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -24,
        hipOffsetX: 16,
        torsoLean: -0.14,
        fShoulderAngle: 2.66,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.68,
        fHipAngle: 1.24,
        fKneeAngle: -1.42,
        knifeDrawn: true,
        knifeAngle: -1.45,
        knifeScale: isExe ? 1.42 : 1.22,
        knifeGlow: '#dc2626',
        flameHands: '#dc2626',
        choreoVfx: isExe ? 'exe_crimson_wave' : 'determination_slash',
        slashArc: {
          radius: isExe ? 138 : 114,
          startAngle: 0.45,
          endAngle: -2.15,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: isExe ? 16 : 12,
        },
        secondaryArc: isExe
          ? {
              radius: 116,
              startAngle: -2.05,
              endAngle: 0.35,
              color: '#09090b',
              glow: '#dc2626',
              thickness: 9,
            }
          : undefined,
      };
    }

    // Super 1 (1 Energy): Genocide Rush
    if (moveId === 'chara_super_1') {
      const beat = Math.floor(t * 10);
      return {
        ...DEFAULT_POSE,
        grounded: beat % 2 === 0,
        airLiftY: beat % 2 === 0 ? 0 : -10,
        hipOffsetX: 28,
        torsoLean: 0.38,
        fShoulderAngle: 1.56 + Math.sin(t * Math.PI * 7) * 0.45,
        fElbowAngle: 0.1,
        knifeDrawn: true,
        knifeAngle: Math.cos(t * Math.PI * 7) * 0.85,
        knifeScale: 1.3,
        knifeGlow: '#ef4444',
        flameHands: '#dc2626',
        sinisterExpression: true,
        choreoVfx: 'blood_rush',
        slashArc: {
          radius: 122 + (beat % 2) * 12,
          startAngle: beat % 2 === 0 ? -1.75 : 1.4,
          endAngle: beat % 2 === 0 ? 1.4 : -1.75,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: 15,
        },
      };
    }

    // Super 2 (1 Energy): Absolute Determination
    if (moveId === 'chara_super_2') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 22,
        torsoLean: 0.3,
        fShoulderAngle: 1.54 + Math.sin(t * Math.PI * 5) * 0.32,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.64,
        knifeDrawn: true,
        knifeAngle: Math.sin(t * Math.PI * 5) * 0.5,
        knifeScale: 1.34,
        knifeGlow: '#ef4444',
        flameHands: '#dc2626',
        sinisterExpression: true,
        choreoVfx: 'determination_burst',
        slashArc: {
          radius: 126,
          startAngle: -1.4,
          endAngle: 1.15,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: 14,
        },
      };
    }

    // Normal Ultimate (3 Energy): The Demon That Comes When Called
    if (moveId === 'chara_super_3') {
      const blastPhase = t > 0.72;
      return {
        ...DEFAULT_POSE,
        grounded: !blastPhase,
        airLiftY: blastPhase ? -16 : -4,
        hipOffsetX: 30,
        torsoLean: blastPhase ? 0.14 : 0.44,
        fShoulderAngle: 1.62 + Math.sin(t * Math.PI * 8) * 0.42,
        fElbowAngle: 0.08,
        knifeDrawn: true,
        knifeAngle: blastPhase ? -0.18 : Math.cos(t * Math.PI * 8) * 0.9,
        knifeScale: blastPhase ? 1.52 : 1.38,
        knifeGlow: '#ffffff',
        flameHands: '#dc2626',
        sinisterExpression: true,
        choreoVfx: 'erase_everything',
        slashArc: {
          radius: blastPhase ? 148 : 132,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.9,
          color: '#ef4444',
          glow: '#7f1d1d',
          thickness: 18,
        },
        secondaryArc: {
          radius: 122,
          startAngle: 1.2,
          endAngle: -1.9,
          color: '#09090b',
          glow: '#dc2626',
          thickness: 11,
        },
      };
    }

    // True Determination EXE Ultimate (0 Energy, Remaining Transform Gauge): Erase Everything
    if (moveId === 'chara_exe_ultimate' || animState === 'divine_zero') {
      const finale = t > 0.72;
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: finale ? -20 : -8,
        hipOffsetX: 34,
        torsoLean: finale ? 0.22 : 0.46,
        fShoulderAngle: finale ? 1.88 : 1.58 + Math.sin(t * Math.PI * 10) * 0.46,
        fElbowAngle: 0.08,
        bShoulderAngle: finale ? -0.95 : 1.24,
        knifeDrawn: true,
        knifeAngle: finale ? 0.1 : Math.cos(t * Math.PI * 10) * 1.0,
        knifeScale: finale ? 1.75 : 1.52,
        knifeGlow: '#ffffff',
        flameHands: '#ef4444',
        sinisterExpression: true,
        choreoVfx: 'erase_everything',
        slashArc: {
          radius: finale ? 158 : 138,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.94,
          color: '#ef4444',
          glow: '#991b1b',
          thickness: 20,
        },
        secondaryArc: {
          radius: 134,
          startAngle: -1.6,
          endAngle: 1.4,
          color: '#09090b',
          glow: '#dc2626',
          thickness: 13,
        },
      };
    }
  }

  // ---- THE GREAT PAPYRUS: 10-HIT LIGHT & HEAVY COMBOS, BONE SPECIALS, SUPERS & UNSTOPPABLE PAPYRUS ----
  if (charId === 'papyrus') {
    // Grounded Light 1: Bone Jab & Strike (2 hits)
    if (moveId === 'papyrus_l1') {
      const k = Math.sin(clamp01(t * 1.35) * Math.PI * 0.8);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 12 * k,
        torsoLean: t > 0.45 ? 0.18 : 0.28,
        fShoulderAngle: lerp(0.54, 1.48, k),
        fElbowAngle: 0.12,
        bShoulderAngle: -0.34,
        fHipAngle: 0.66,
        fKneeAngle: -0.64,
        boneDrawn: true,
        boneAngle: lerp(-0.55, 0.25, k),
        boneScale: 0.95,
        expression: 'heroic_proud',
      };
    }

    // Grounded Light 2: Spinning Bone Slash (2 hits)
    if (moveId === 'papyrus_l2') {
      const k = clamp01(t * 1.25);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18 * k,
        torsoLean: 0.3,
        fShoulderAngle: lerp(0.7, 1.72, k),
        fElbowAngle: 0.12,
        bShoulderAngle: -0.46,
        fHipAngle: 0.78,
        fKneeAngle: -0.78,
        boneDrawn: true,
        boneAngle: t * Math.PI * 3.5,
        boneScale: 1.12,
        boneGlow: '#fb923c',
        slashArc: {
          radius: 92,
          startAngle: -1.15,
          endAngle: 0.95,
          color: '#f8fafc',
          glow: '#fb923c',
          thickness: 9,
        },
      };
    }

    // Grounded Light 3: Twin Bone Barrage (3 hits)
    if (moveId === 'papyrus_l3') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 22,
        torsoLean: 0.28,
        fShoulderAngle: 1.54 + Math.sin(t * Math.PI * 4) * 0.28,
        fElbowAngle: 0.1,
        bShoulderAngle: 1.18 - Math.sin(t * Math.PI * 4) * 0.24,
        bElbowAngle: 0.26,
        fHipAngle: 0.84,
        fKneeAngle: -0.86,
        boneDrawn: true,
        boneAngle: Math.cos(t * Math.PI * 4) * 0.55,
        boneScale: 1.16,
        boneGlow: '#fef08a',
        choreoVfx: 'bone_barrage',
        slashArc: {
          radius: 102,
          startAngle: -1.35,
          endAngle: 1.0,
          color: '#ffffff',
          glow: '#38bdf8',
          thickness: 10,
        },
      };
    }

    // Light Finisher & Air Finisher: Great Bone Slam / Royal Bone Drop (3 hits)
    if (moveId === 'papyrus_l_finisher' || moveId === 'papyrus_air_l2') {
      const isAir = moveId === 'papyrus_air_l2';
      return {
        ...DEFAULT_POSE,
        grounded: !isAir,
        airLiftY: isAir ? -16 : -6,
        hipOffsetX: 26,
        torsoLean: 0.4,
        fShoulderAngle: 1.76,
        fElbowAngle: 0.1,
        bShoulderAngle: -0.78,
        fHipAngle: isAir ? 1.06 : 0.92,
        fKneeAngle: isAir ? -1.28 : -0.92,
        boneDrawn: true,
        boneAngle: isAir ? 0.72 : lerp(-1.25, 0.35, clamp01(t)),
        boneScale: 1.48,
        boneGlow: '#fef08a',
        expression: 'nyeh_laugh',
        choreoVfx: isAir ? 'bone_barrage' : 'bone_eruption',
        slashArc: {
          radius: 118,
          startAngle: -1.55,
          endAngle: 1.15,
          color: '#ffffff',
          glow: '#fb923c',
          thickness: 13,
        },
      };
    }

    // Air Light 1: Aerial Bone Swing (2 hits)
    if (moveId === 'papyrus_air_l1') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -14,
        hipOffsetX: 16,
        torsoLean: 0.24,
        fShoulderAngle: 1.5,
        fElbowAngle: 0.14,
        fHipAngle: 1.18,
        fKneeAngle: -0.26,
        boneDrawn: true,
        boneAngle: lerp(-0.95, 0.65, clamp01(t)),
        boneScale: 1.1,
        boneGlow: '#fef08a',
        slashArc: {
          radius: 88,
          startAngle: -1.2,
          endAngle: 0.95,
          color: '#ffffff',
          glow: '#38bdf8',
          thickness: 9,
        },
      };
    }

    // 10-Hit Heavy Combo — "Bone Devastation" (H1, H2, H Finisher)
    if (moveId === 'papyrus_h1' || moveId === 'papyrus_h2' || moveId === 'papyrus_h_finisher') {
      const isFin = moveId === 'papyrus_h_finisher';
      const isH2 = moveId === 'papyrus_h2';
      return {
        ...DEFAULT_POSE,
        grounded: !isFin,
        airLiftY: isFin ? -12 : 0,
        hipOffsetX: isFin ? 28 : 22,
        torsoLean: isFin ? 0.18 : 0.36,
        fShoulderAngle: isFin ? 2.18 : isH2 ? 1.86 : 1.52,
        fElbowAngle: 0.1,
        bShoulderAngle: -0.74,
        fHipAngle: isFin ? 1.02 : 0.88,
        fKneeAngle: isFin ? -1.22 : -0.88,
        boneDrawn: true,
        boneAngle: isFin ? lerp(-1.45, 0.22, t) : isH2 ? lerp(-1.1, 0.45, t) : lerp(0.75, -0.45, t),
        boneScale: isFin ? 1.68 : isH2 ? 1.34 : 1.2,
        boneGlow: isFin ? '#38bdf8' : '#fb923c',
        expression: isFin ? 'nyeh_laugh' : 'heroic_proud',
        choreoVfx: isFin ? 'bone_eruption' : 'bone_barrage',
        slashArc: {
          radius: isFin ? 132 : 112,
          startAngle: isFin ? -1.75 : -1.35,
          endAngle: isFin ? 1.25 : 0.95,
          color: '#ffffff',
          glow: isFin ? '#38bdf8' : '#fb923c',
          thickness: isFin ? 15 : 12,
        },
      };
    }

    // Throws: Bone Cage Heave / Royal Spin Toss
    if (moveId === 'papyrus_fthrow' || moveId === 'papyrus_bthrow') {
      const isBack = moveId === 'papyrus_bthrow';
      return {
        ...DEFAULT_POSE,
        hipOffsetX: isBack ? -8 : 22,
        torsoLean: isBack ? -0.28 : 0.38,
        fShoulderAngle: isBack ? 2.42 : 1.72,
        fElbowAngle: 0.14,
        bShoulderAngle: isBack ? 2.1 : 1.34,
        fHipAngle: 0.86,
        fKneeAngle: -0.86,
        boneDrawn: true,
        boneAngle: isBack ? -1.2 : 0.25,
        boneScale: 1.25,
        boneGlow: '#fb923c',
        expression: 'nyeh_laugh',
        choreoVfx: 'bone_trap',
      };
    }

    // Projectile: Bone Toss
    if (moveId === 'papyrus_projectile') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16,
        torsoLean: 0.26,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.52,
        boneDrawn: t < 0.55,
        boneAngle: lerp(-0.85, 0.25, clamp01(t * 1.6)),
        boneScale: 1.08,
        expression: 'heroic_proud',
      };
    }

    // Special 1 (Neutral): Bone Barrage / EXE: BONESTORM
    if (moveId === 'papyrus_sp_n' || moveId === 'papyrus_exe_sp_n') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 20,
        torsoLean: 0.22,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.1,
        bShoulderAngle: 1.24,
        bElbowAngle: 0.2,
        fHipAngle: 0.84,
        fKneeAngle: -0.86,
        boneDrawn: true,
        boneAngle: Math.sin(t * Math.PI * 5) * 0.45,
        boneScale: isExe ? 1.56 : 1.22,
        boneGlow: isExe ? '#38bdf8' : '#fef08a',
        flameHands: isExe ? '#38bdf8' : '#fb923c',
        expression: isExe ? 'nyeh_laugh' : 'heroic_proud',
        choreoVfx: isExe ? 'bonestorm_exe' : 'bone_barrage',
        slashArc: {
          radius: isExe ? 138 : 110,
          startAngle: -1.45,
          endAngle: 1.05,
          color: '#ffffff',
          glow: isExe ? '#38bdf8' : '#fb923c',
          thickness: isExe ? 16 : 12,
        },
        secondaryArc: isExe
          ? {
              radius: 118,
              startAngle: 1.1,
              endAngle: -1.5,
              color: '#38bdf8',
              glow: '#ffffff',
              thickness: 10,
            }
          : undefined,
      };
    }

    // Special 2 (Forward): Great Bone Charge / EXE: GREAT PAPYRUS RUSH!
    if (moveId === 'papyrus_sp_f' || moveId === 'papyrus_exe_sp_f') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: isExe ? 36 : 30,
        torsoLean: 0.46,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.92,
        fHipAngle: 1.02,
        fKneeAngle: -1.04,
        boneDrawn: true,
        boneAngle: 0.06,
        boneScale: isExe ? 1.75 : 1.38,
        boneGlow: isExe ? '#38bdf8' : '#fef08a',
        flameHands: isExe ? '#38bdf8' : '#fb923c',
        expression: 'nyeh_laugh',
        choreoVfx: isExe ? 'bonestorm_exe' : 'bone_barrage',
        slashArc: {
          radius: isExe ? 142 : 118,
          startAngle: -1.15,
          endAngle: 0.95,
          color: '#ffffff',
          glow: isExe ? '#38bdf8' : '#fb923c',
          thickness: isExe ? 17 : 13,
        },
      };
    }

    // Special 3 (Back): Bone Trap / EXE: ROYAL BONE PRISON
    if (moveId === 'papyrus_sp_b' || moveId === 'papyrus_exe_sp_b') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -12,
        torsoLean: -0.14,
        fShoulderAngle: 1.88,
        fElbowAngle: 0.14,
        bShoulderAngle: 0.85,
        bElbowAngle: 1.25,
        boneDrawn: true,
        boneAngle: -1.35,
        boneScale: isExe ? 1.55 : 1.24,
        boneGlow: isExe ? '#38bdf8' : '#fef08a',
        flameHands: isExe ? '#38bdf8' : '#fb923c',
        expression: 'heroic_proud',
        choreoVfx: isExe ? 'royal_bone_prison_exe' : 'bone_trap',
      };
    }

    // Special 4 (Down): Bone Eruption / EXE: BONE APOCALYPSE
    if (moveId === 'papyrus_sp_d' || moveId === 'papyrus_exe_sp_d') {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.34,
        fShoulderAngle: lerp(2.2, 0.72, clamp01(t * 1.4)),
        fElbowAngle: 0.22,
        bShoulderAngle: -0.68,
        fHipAngle: 0.92,
        fKneeAngle: -1.04,
        boneDrawn: true,
        boneAngle: 1.15,
        boneScale: isExe ? 1.62 : 1.32,
        boneGlow: isExe ? '#38bdf8' : '#fef08a',
        flameHands: isExe ? '#38bdf8' : '#fb923c',
        expression: 'nyeh_laugh',
        choreoVfx: isExe ? 'bone_apocalypse_exe' : 'bone_eruption',
        slashArc: {
          radius: isExe ? 142 : 112,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.45,
          color: '#ffffff',
          glow: isExe ? '#38bdf8' : '#fb923c',
          thickness: isExe ? 15 : 12,
        },
      };
    }

    // Special 5 (Up): Bone Launcher / EXE: ROYAL ASCENSION
    if (moveId === 'papyrus_sp_u' || moveId === 'papyrus_exe_sp_u') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -26,
        hipOffsetX: 16,
        torsoLean: -0.14,
        fShoulderAngle: 2.66,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.68,
        fHipAngle: 1.24,
        fKneeAngle: -1.42,
        boneDrawn: true,
        boneAngle: -1.5,
        boneScale: isExe ? 1.65 : 1.35,
        boneGlow: isExe ? '#38bdf8' : '#fef08a',
        flameHands: isExe ? '#38bdf8' : '#fb923c',
        expression: 'nyeh_laugh',
        choreoVfx: 'bone_launcher',
        slashArc: {
          radius: isExe ? 140 : 116,
          startAngle: 0.45,
          endAngle: -2.15,
          color: '#ffffff',
          glow: isExe ? '#38bdf8' : '#fb923c',
          thickness: isExe ? 16 : 12,
        },
      };
    }

    // Super 1 (1 Energy): BONETROUSLE!
    if (moveId === 'papyrus_super_1') {
      const beat = Math.floor(t * 10);
      return {
        ...DEFAULT_POSE,
        grounded: beat % 2 === 0,
        airLiftY: beat % 2 === 0 ? 0 : -12,
        hipOffsetX: 26,
        torsoLean: 0.34,
        fShoulderAngle: 1.56 + Math.sin(t * Math.PI * 6) * 0.45,
        fElbowAngle: 0.12,
        boneDrawn: true,
        boneAngle: Math.cos(t * Math.PI * 6) * 0.95,
        boneScale: 1.48,
        boneGlow: '#fef08a',
        flameHands: '#fb923c',
        expression: 'nyeh_laugh',
        choreoVfx: 'bone_barrage',
        slashArc: {
          radius: 126 + (beat % 2) * 14,
          startAngle: beat % 2 === 0 ? -1.75 : 1.4,
          endAngle: beat % 2 === 0 ? 1.4 : -1.75,
          color: '#ffffff',
          glow: '#fb923c',
          thickness: 15,
        },
      };
    }

    // Super 2 (1 Energy): ROYAL GUARD TRAINING!
    if (moveId === 'papyrus_super_2') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 26,
        torsoLean: 0.36,
        fShoulderAngle: 1.62 + Math.sin(t * Math.PI * 5) * 0.34,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.68,
        boneDrawn: true,
        boneAngle: t > 0.68 ? 0.18 : lerp(-1.1, 0.55, (t * 3) % 1),
        boneScale: t > 0.68 ? 1.72 : 1.38,
        boneGlow: '#38bdf8',
        flameHands: '#38bdf8',
        expression: 'heroic_proud',
        choreoVfx: 'bone_eruption',
        slashArc: {
          radius: 130,
          startAngle: -1.45,
          endAngle: 1.15,
          color: '#ffffff',
          glow: '#38bdf8',
          thickness: 15,
        },
      };
    }

    // Normal Ultimate (3 Energy): The Great Papyrus's Special Attack!
    if (moveId === 'papyrus_super_3') {
      const blastPhase = t > 0.72;
      return {
        ...DEFAULT_POSE,
        grounded: !blastPhase,
        airLiftY: blastPhase ? -18 : -4,
        hipOffsetX: 28,
        torsoLean: blastPhase ? 0.08 : 0.36,
        fShoulderAngle: blastPhase ? 1.85 : 1.62 + Math.sin(t * Math.PI * 8) * 0.4,
        fElbowAngle: 0.1,
        bShoulderAngle: blastPhase ? -0.95 : 1.24,
        boneDrawn: true,
        boneAngle: blastPhase ? -0.2 : Math.cos(t * Math.PI * 8) * 0.95,
        boneScale: blastPhase ? 1.85 : 1.54,
        boneGlow: '#ffffff',
        flameHands: '#38bdf8',
        expression: 'nyeh_laugh',
        choreoVfx: 'papyrus_ultimate',
        slashArc: {
          radius: blastPhase ? 152 : 134,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.9,
          color: '#ffffff',
          glow: '#38bdf8',
          thickness: 18,
        },
        secondaryArc: {
          radius: 124,
          startAngle: 1.2,
          endAngle: -1.9,
          color: '#fb923c',
          glow: '#fef08a',
          thickness: 11,
        },
      };
    }

    // EXE Ultimate (0 Energy, Remaining Transform Gauge): NYEH HEH HEH! THE UNSTOPPABLE PAPYRUS!
    if (moveId === 'papyrus_exe_ultimate' || animState === 'divine_zero') {
      const finale = t > 0.72;
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: finale ? -22 : -10,
        hipOffsetX: 34,
        torsoLean: finale ? 0.18 : 0.42,
        fShoulderAngle: finale ? 1.92 : 1.6 + Math.sin(t * Math.PI * 10) * 0.46,
        fElbowAngle: 0.08,
        bShoulderAngle: finale ? -1.02 : 1.26,
        boneDrawn: true,
        boneAngle: finale ? -0.08 : Math.cos(t * Math.PI * 10) * 1.0,
        boneScale: finale ? 1.95 : 1.66,
        boneGlow: '#ffffff',
        flameHands: '#38bdf8',
        expression: 'nyeh_laugh',
        choreoVfx: 'papyrus_ultimate',
        slashArc: {
          radius: finale ? 162 : 140,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.94,
          color: '#ffffff',
          glow: '#38bdf8',
          thickness: 20,
        },
        secondaryArc: {
          radius: 134,
          startAngle: -1.6,
          endAngle: 1.4,
          color: '#38bdf8',
          glow: '#ffffff',
          thickness: 13,
        },
      };
    }
  }

  // ==================== SHADOW THE HEDGEHOG ====================
  if (charId === 'shadow') {
    const isSuper = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isSuper ? '#facc15' : '#ef4444';
    const sec = isSuper ? '#fef9c3' : '#991b1b';
    const snap = Math.sin(clamp01(t * 1.25) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'shadow_l1') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(4, 16, snap),
        torsoLean: lerp(0.14, 0.3, snap),
        fShoulderAngle: lerp(0.58, 1.48, snap),
        fElbowAngle: lerp(1.25, 0.08, snap),
        bShoulderAngle: -0.34,
        bElbowAngle: 1.72,
        fHipAngle: lerp(0.46, 0.68, snap),
        fKneeAngle: lerp(-0.44, -0.58, snap),
        bHipAngle: -0.44,
        bKneeAngle: -0.14,
        flameHands: pri,
        expression: 'determined',
      };
    }
    if (moveId === 'shadow_l2') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 * whip,
        torsoLean: -0.16,
        fHipAngle: lerp(0.55, 1.62, snap),
        fKneeAngle: lerp(-0.55, -0.12, snap),
        bHipAngle: -0.38,
        bKneeAngle: -0.16,
        fShoulderAngle: 0.32,
        fElbowAngle: 1.64,
        bShoulderAngle: -0.52,
        bElbowAngle: 1.28,
        flameHands: pri,
        expression: 'determined',
        slashArc: {
          radius: 90,
          startAngle: -1.0,
          endAngle: 0.65,
          color: pri,
          glow: sec,
          thickness: 10,
        },
      };
    }
    if (moveId === 'shadow_l3') {
      const spin = t * Math.PI * 6;
      return {
        ...DEFAULT_POSE,
        airLiftY: -18 * whip,
        grounded: false,
        hipOffsetX: 20 * whip,
        torsoLean: 0.36 + Math.sin(spin) * 0.14,
        fShoulderAngle: 1.38 + Math.cos(spin) * 0.65,
        fElbowAngle: 0.22,
        bShoulderAngle: 0.95 - Math.cos(spin) * 0.65,
        bElbowAngle: 0.36,
        fHipAngle: 1.05,
        fKneeAngle: -1.18,
        bHipAngle: -0.42,
        bKneeAngle: -0.78,
        flameHands: pri,
        choreoVfx: 'chaos_aura',
        expression: 'determined',
        slashArc: {
          radius: 98,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.78,
          color: pri,
          glow: '#ffffff',
          thickness: 12,
        },
      };
    }
    if (moveId === 'shadow_l_finisher' || moveId === 'shadow_air_l2') {
      return {
        ...DEFAULT_POSE,
        grounded: moveId !== 'shadow_air_l2',
        airLiftY: moveId === 'shadow_air_l2' ? -30 : -18 * whip,
        hipOffsetX: 26 * snap,
        torsoLean: 0.42,
        fShoulderAngle: lerp(0.75, 1.56, snap),
        fElbowAngle: 0.08,
        bShoulderAngle: -0.68,
        bElbowAngle: 0.96,
        fHipAngle: 0.86,
        fKneeAngle: -0.72,
        bHipAngle: -0.58,
        bKneeAngle: -0.22,
        flameHands: pri,
        choreoVfx: 'chaos_blast',
        expression: 'determined',
        slashArc: {
          radius: 112,
          startAngle: -1.45,
          endAngle: 1.15,
          color: pri,
          glow: '#ffffff',
          thickness: 14,
        },
      };
    }
    if (moveId === 'shadow_air_l1') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -44,
        torsoLean: 0.36,
        fShoulderAngle: lerp(0.65, 1.48, snap),
        fElbowAngle: 0.16,
        bShoulderAngle: -0.45,
        bElbowAngle: 1.35,
        fHipAngle: 1.28,
        fKneeAngle: -0.92,
        bHipAngle: -0.35,
        bKneeAngle: -0.82,
        flameHands: pri,
        choreoVfx: 'chaos_aura',
        expression: 'determined',
      };
    }
    if (moveId === 'shadow_h1') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24 * snap,
        torsoLean: lerp(0.16, 0.38, snap),
        fShoulderAngle: lerp(0.45, 1.52, snap),
        fElbowAngle: 0.06,
        bShoulderAngle: -0.78,
        bElbowAngle: 0.88,
        fHipAngle: 0.78,
        fKneeAngle: -0.74,
        bHipAngle: -0.56,
        bKneeAngle: -0.14,
        flameHands: '#ef4444',
        choreoVfx: 'chaos_blast',
        expression: 'determined',
        slashArc: {
          radius: 114,
          startAngle: -0.82,
          endAngle: 0.8,
          color: '#ef4444',
          glow: '#facc15',
          thickness: 15,
        },
      };
    }
    if (moveId === 'shadow_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 10 : 22,
        torsoLean: t < 0.45 ? -0.16 : 0.36,
        fShoulderAngle: t < 0.45 ? 1.85 : 1.44,
        fElbowAngle: t < 0.45 ? 0.38 : 0.08,
        bShoulderAngle: t < 0.45 ? 1.6 : 1.18,
        bElbowAngle: 0.24,
        flameHands: pri,
        choreoVfx: t >= 0.45 ? 'chaos_blast' : 'chaos_aura',
        expression: 'determined',
      };
    }
    if (moveId === 'shadow_projectile' || moveId === 'shadow_sp_n' || moveId === 'shadow_exe_sp_n') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 * snap,
        torsoLean: 0.18,
        fShoulderAngle: 1.54,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.52,
        bElbowAngle: 1.18,
        fHipAngle: 0.68,
        fKneeAngle: -0.62,
        bHipAngle: -0.48,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: 'chaos_aura',
        expression: 'determined',
      };
    }
    if (moveId === 'shadow_sp_f' || moveId === 'shadow_exe_sp_f') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28 * whip,
        torsoLean: 0.42,
        fShoulderAngle: 1.5,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.82,
        bElbowAngle: 0.72,
        fHipAngle: 0.88,
        fKneeAngle: -0.78,
        bHipAngle: -0.62,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: 'chaos_blast',
        expression: 'determined',
        slashArc: {
          radius: 120,
          startAngle: -1.1,
          endAngle: 0.9,
          color: pri,
          glow: '#ffffff',
          thickness: 14,
        },
      };
    }
    if (moveId === 'shadow_sp_b' || moveId === 'shadow_exe_sp_b') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -6,
        torsoLean: -0.08,
        headTilt: -0.05,
        fShoulderAngle: 1.72,
        fElbowAngle: 0.42,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.24,
        fHipAngle: 0.36,
        fKneeAngle: -0.3,
        bHipAngle: -0.34,
        bKneeAngle: -0.16,
        flameHands: moveId === 'shadow_exe_sp_b' ? '#facc15' : '#22c55e',
        choreoVfx: 'chaos_control',
        expression: 'determined',
      };
    }
    if (moveId === 'shadow_sp_d' || moveId === 'shadow_exe_sp_d') {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.08,
        fShoulderAngle: 2.18,
        fElbowAngle: 0.34,
        bShoulderAngle: -1.85,
        bElbowAngle: 0.35,
        fHipAngle: 0.64,
        fKneeAngle: -0.64,
        bHipAngle: -0.58,
        bKneeAngle: -0.22,
        flameHands: pri,
        choreoVfx: 'chaos_blast',
        expression: 'determined',
      };
    }
    if (moveId === 'shadow_sp_u' || moveId === 'shadow_exe_sp_u') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -48 * whip,
        torsoLean: -0.14,
        fShoulderAngle: 2.52,
        fElbowAngle: 0.12,
        bShoulderAngle: -0.62,
        bElbowAngle: 1.08,
        fHipAngle: 1.18,
        fKneeAngle: -1.28,
        bHipAngle: -0.32,
        bKneeAngle: -0.46,
        flameHands: pri,
        choreoVfx: 'chaos_aura',
        expression: 'determined',
        slashArc: {
          radius: 114,
          startAngle: 0.4,
          endAngle: -2.1,
          color: pri,
          glow: '#ffffff',
          thickness: 14,
        },
      };
    }
    if (moveId === 'shadow_super_1' || moveId === 'shadow_super_2') {
      const flurry = Math.sin(t * Math.PI * 8);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: 0.34,
        fShoulderAngle: 1.48 + flurry * 0.42,
        fElbowAngle: 0.14,
        bShoulderAngle: 1.14 - flurry * 0.38,
        bElbowAngle: 0.24,
        fHipAngle: 0.82,
        fKneeAngle: -0.78,
        bHipAngle: -0.56,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: 'chaos_blast',
        expression: 'determined',
        slashArc: {
          radius: 134,
          startAngle: -1.7,
          endAngle: 1.5,
          color: pri,
          glow: '#ffffff',
          thickness: 16,
        },
      };
    }
    if (moveId === 'shadow_super_3') {
      const calm = t > 0.84;
      return {
        ...DEFAULT_POSE,
        turnAway: calm,
        torsoLean: calm ? 0 : -0.12,
        fShoulderAngle: calm ? 0.38 : 2.28,
        fElbowAngle: calm ? 1.5 : 0.24,
        bShoulderAngle: calm ? -0.35 : -1.95,
        bElbowAngle: calm ? 1.45 : 0.28,
        flameHands: calm ? undefined : '#ef4444',
        choreoVfx: calm ? undefined : 'chaos_blast',
        expression: 'cold_confident',
      };
    }
    if (moveId === 'shadow_exe_ultimate' || animState === 'divine_zero') {
      const finale = t > 0.72;
      return {
        ...DEFAULT_POSE,
        grounded: finale,
        airLiftY: finale ? 0 : -56 * Math.sin(t * Math.PI),
        hipOffsetX: finale ? 26 : 14,
        torsoLean: finale ? 0.38 : 0.24,
        fShoulderAngle: finale ? 1.58 : 2.22,
        fElbowAngle: finale ? 0.08 : 0.24,
        bShoulderAngle: finale ? -0.68 : 1.75,
        bElbowAngle: finale ? 0.92 : 0.36,
        flameHands: '#facc15',
        choreoVfx: 'chaos_comet_breaker',
        expression: 'determined',
        slashArc: {
          radius: finale ? 170 : 140,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.94,
          color: '#facc15',
          glow: '#ef4444',
          thickness: 20,
        },
      };
    }
  }

  // ==================== EXETIOR: THE HIGHEST ====================
  if (charId === 'exetior') {
    const isSuper = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isSuper ? '#c084fc' : '#9333ea';
    const sec = isSuper ? '#fde047' : '#3b0764';
    const snap = Math.sin(clamp01(t * 1.25) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'exetior_l1') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(4, 16, snap),
        torsoLean: 0.24,
        fShoulderAngle: lerp(0.54, 1.48, snap),
        fElbowAngle: lerp(1.18, 0.08, snap),
        bShoulderAngle: -0.32,
        bElbowAngle: 1.66,
        fHipAngle: 0.62,
        fKneeAngle: -0.56,
        bHipAngle: -0.44,
        bKneeAngle: -0.14,
        flameHands: pri,
        expression: 'determined',
      };
    }
    if (moveId === 'exetior_l2') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 * whip,
        torsoLean: -0.14,
        fHipAngle: lerp(0.55, 1.6, snap),
        fKneeAngle: lerp(-0.52, -0.12, snap),
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.54,
        bShoulderAngle: -0.52,
        bElbowAngle: 1.22,
        flameHands: pri,
        expression: 'determined',
        slashArc: { radius: 92, startAngle: -1.0, endAngle: 0.65, color: pri, glow: sec, thickness: 10 },
      };
    }
    if (moveId === 'exetior_l3') {
      const flurry = Math.cos(t * Math.PI * 6);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 20,
        torsoLean: 0.34,
        fShoulderAngle: 1.42 + flurry * 0.56,
        fElbowAngle: 0.16,
        bShoulderAngle: 1.05 - flurry * 0.54,
        bElbowAngle: 0.28,
        fHipAngle: 0.72,
        fKneeAngle: -0.68,
        bHipAngle: -0.5,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: 'cosmic_aura',
        expression: 'determined',
        slashArc: { radius: 102, startAngle: -Math.PI * 0.9, endAngle: Math.PI * 0.85, color: pri, glow: sec, thickness: 12 },
      };
    }
    if (moveId === 'exetior_l_finisher' || moveId === 'exetior_air_l2') {
      return {
        ...DEFAULT_POSE,
        grounded: moveId !== 'exetior_air_l2',
        airLiftY: moveId === 'exetior_air_l2' ? -30 : -16 * whip,
        hipOffsetX: 26 * snap,
        torsoLean: 0.4,
        fShoulderAngle: lerp(0.7, 1.58, snap),
        fElbowAngle: 0.08,
        bShoulderAngle: -0.7,
        bElbowAngle: 0.92,
        fHipAngle: 0.84,
        fKneeAngle: -0.7,
        bHipAngle: -0.56,
        bKneeAngle: -0.2,
        flameHands: pri,
        choreoVfx: 'cosmic_blast',
        expression: 'determined',
        slashArc: { radius: 116, startAngle: -1.4, endAngle: 1.15, color: pri, glow: sec, thickness: 14 },
      };
    }
    if (moveId === 'exetior_air_l1') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -44,
        torsoLean: 0.34,
        fShoulderAngle: lerp(0.65, 1.46, snap),
        fElbowAngle: 0.14,
        bShoulderAngle: -0.45,
        bElbowAngle: 1.28,
        fHipAngle: 1.22,
        fKneeAngle: -0.95,
        bHipAngle: -0.32,
        bKneeAngle: -0.76,
        flameHands: pri,
        choreoVfx: 'cosmic_aura',
        expression: 'determined',
      };
    }
    if (moveId === 'exetior_h1' || moveId === 'exetior_h2') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24 * snap,
        torsoLean: moveId === 'exetior_h1' ? 0.32 : 0.42,
        fShoulderAngle: lerp(0.55, 1.54, snap),
        fElbowAngle: 0.06,
        bShoulderAngle: -0.76,
        bElbowAngle: 0.88,
        fHipAngle: 0.78,
        fKneeAngle: -0.72,
        bHipAngle: -0.54,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: 'cosmic_aura',
        expression: 'determined',
        slashArc: { radius: 118, startAngle: -0.85, endAngle: 0.82, color: pri, glow: sec, thickness: 15 },
      };
    }
    if (moveId === 'exetior_h3' || moveId === 'exetior_h_finisher') {
      return {
        ...DEFAULT_POSE,
        grounded: moveId !== 'exetior_h_finisher',
        airLiftY: moveId === 'exetior_h_finisher' ? -20 * whip : 0,
        hipOffsetX: 28 * snap,
        torsoLean: 0.4,
        fShoulderAngle: 1.62,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.58,
        bElbowAngle: 0.78,
        fHipAngle: 0.88,
        fKneeAngle: -0.76,
        bHipAngle: -0.56,
        bKneeAngle: -0.18,
        flameHands: pri,
        choreoVfx: 'cosmic_blast',
        expression: 'sinister',
        slashArc: { radius: 130, startAngle: -1.25, endAngle: 1.05, color: pri, glow: '#ffffff', thickness: 16 },
      };
    }
    if (moveId === 'exetior_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 10 : 24,
        torsoLean: t < 0.45 ? -0.16 : 0.36,
        fShoulderAngle: t < 0.45 ? 1.85 : 1.48,
        fElbowAngle: t < 0.45 ? 0.35 : 0.08,
        bShoulderAngle: t < 0.45 ? 1.62 : 1.24,
        bElbowAngle: 0.22,
        flameHands: pri,
        choreoVfx: t >= 0.45 ? 'cosmic_blast' : 'cosmic_aura',
        expression: 'sinister',
      };
    }
    if (
      moveId === 'exetior_projectile' ||
      moveId === 'exetior_sp_n' ||
      moveId === 'exetior_exe_sp_n' ||
      moveId === 'exetior_assist'
    ) {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 * snap,
        torsoLean: 0.16,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.46,
        bElbowAngle: 1.18,
        fHipAngle: 0.66,
        fKneeAngle: -0.62,
        bHipAngle: -0.46,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: moveId === 'exetior_projectile' ? 'cosmic_aura' : 'cosmic_blast',
        expression: 'determined',
      };
    }
    if (moveId === 'exetior_sp_f' || moveId === 'exetior_exe_sp_f') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28 * whip,
        torsoLean: 0.42,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.04,
        bShoulderAngle: -0.82,
        bElbowAngle: 0.72,
        fHipAngle: 0.88,
        fKneeAngle: -0.78,
        bHipAngle: -0.62,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: 'cosmic_blast',
        expression: 'determined',
        slashArc: { radius: 126, startAngle: -1.1, endAngle: 0.9, color: pri, glow: sec, thickness: 15 },
      };
    }
    if (moveId === 'exetior_sp_b' || moveId === 'exetior_exe_sp_b') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.1,
        headTilt: -0.04,
        fShoulderAngle: 1.76,
        fElbowAngle: 0.36,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.32,
        fHipAngle: 0.38,
        fKneeAngle: -0.32,
        bHipAngle: -0.36,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: 'cosmic_rift',
        expression: 'determined',
      };
    }
    if (moveId === 'exetior_sp_d' || moveId === 'exetior_exe_sp_d') {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.08,
        fShoulderAngle: 2.18,
        fElbowAngle: 0.3,
        bShoulderAngle: -1.9,
        bElbowAngle: 0.32,
        fHipAngle: 0.64,
        fKneeAngle: -0.64,
        bHipAngle: -0.58,
        bKneeAngle: -0.22,
        flameHands: pri,
        choreoVfx: 'cosmic_eruption',
        expression: 'sinister',
      };
    }
    if (moveId === 'exetior_sp_u' || moveId === 'exetior_exe_sp_u') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -50 * whip,
        torsoLean: -0.16,
        fShoulderAngle: 2.58,
        fElbowAngle: 0.1,
        bShoulderAngle: -0.62,
        bElbowAngle: 1.06,
        fHipAngle: 1.16,
        fKneeAngle: -1.24,
        bHipAngle: -0.32,
        bKneeAngle: -0.46,
        flameHands: pri,
        choreoVfx: 'cosmic_aura',
        expression: 'determined',
        slashArc: { radius: 120, startAngle: 0.4, endAngle: -2.15, color: pri, glow: sec, thickness: 15 },
      };
    }
    if (moveId === 'exetior_super_1' || moveId === 'exetior_super_2' || moveId === 'exetior_tag_combo') {
      const flurry = Math.sin(t * Math.PI * 8);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: 0.34,
        fShoulderAngle: 1.52 + flurry * 0.42,
        fElbowAngle: 0.12,
        bShoulderAngle: 1.18 - flurry * 0.36,
        bElbowAngle: 0.22,
        fHipAngle: 0.84,
        fKneeAngle: -0.8,
        bHipAngle: -0.56,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: 'cosmic_blast',
        expression: 'sinister',
        slashArc: { radius: 140, startAngle: -1.7, endAngle: 1.5, color: pri, glow: sec, thickness: 17 },
      };
    }
    if (moveId === 'exetior_super_3') {
      const calm = t > 0.85;
      return {
        ...DEFAULT_POSE,
        torsoLean: calm ? -0.03 : -0.12,
        fShoulderAngle: calm ? 0.42 : 2.3,
        fElbowAngle: calm ? 1.56 : 0.22,
        bShoulderAngle: calm ? -0.38 : -1.96,
        bElbowAngle: calm ? 1.52 : 0.26,
        flameHands: calm ? undefined : pri,
        choreoVfx: calm ? undefined : 'cosmic_ultimate',
        expression: 'sinister',
      };
    }
    if (moveId === 'exetior_exe_ultimate' || animState === 'divine_zero') {
      const finale = t > 0.72;
      return {
        ...DEFAULT_POSE,
        grounded: finale,
        airLiftY: finale ? 0 : -58 * Math.sin(t * Math.PI),
        hipOffsetX: finale ? 26 : 12,
        torsoLean: finale ? 0.34 : -0.1,
        fShoulderAngle: finale ? 1.58 : 2.28,
        fElbowAngle: finale ? 0.08 : 0.22,
        bShoulderAngle: finale ? -0.62 : -1.95,
        bElbowAngle: finale ? 0.88 : 0.26,
        flameHands: '#c084fc',
        choreoVfx: 'cosmic_ultimate',
        expression: 'sinister',
        slashArc: {
          radius: finale ? 176 : 144,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.96,
          color: '#c084fc',
          glow: '#fde047',
          thickness: 22,
        },
      };
    }
  }

  // ==================== EDD — KICKBOXING & COLA KI ====================
  if (charId === 'edd') {
    const isPower = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isPower ? '#22c55e' : '#4ade80';
    const sec = isPower ? '#facc15' : '#15803d';
    const snap = Math.sin(clamp01(t * 1.3) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'edd_l1') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(4, 14, snap),
        torsoLean: 0.24,
        fShoulderAngle: lerp(0.48, 1.44, snap),
        fElbowAngle: lerp(1.72, 0.08, snap),
        bShoulderAngle: -0.22,
        bElbowAngle: 1.9,
        fHipAngle: 0.56,
        fKneeAngle: -0.52,
        bHipAngle: -0.44,
        bKneeAngle: -0.16,
        expression: 'determined',
      };
    }
    if (moveId === 'edd_l2') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(6, 18, snap),
        torsoLean: 0.3,
        fShoulderAngle: 0.44,
        fElbowAngle: 1.8,
        bShoulderAngle: lerp(-0.18, 1.48, snap),
        bElbowAngle: lerp(1.88, 0.1, snap),
        fHipAngle: 0.64,
        fKneeAngle: -0.6,
        bHipAngle: -0.48,
        bKneeAngle: -0.16,
        expression: 'determined',
        slashArc: { radius: 80, startAngle: -0.8, endAngle: 0.5, color: pri, glow: sec, thickness: 7 },
      };
    }
    if (moveId === 'edd_l3') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18 * whip,
        torsoLean: -0.12,
        fHipAngle: lerp(0.6, 1.62, snap),
        fKneeAngle: lerp(-0.56, -0.12, snap),
        bHipAngle: -0.34,
        bKneeAngle: -0.18,
        fShoulderAngle: 0.46,
        fElbowAngle: 1.8,
        bShoulderAngle: -0.26,
        bElbowAngle: 1.82,
        expression: 'determined',
        slashArc: { radius: 88, startAngle: -0.9, endAngle: 0.7, color: pri, glow: sec, thickness: 8 },
      };
    }
    if (moveId === 'edd_l_finisher' || moveId === 'edd_h_finisher') {
      const isHeavy = moveId === 'edd_h_finisher';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: isHeavy ? -16 * whip : -12 * whip,
        hipOffsetX: (isHeavy ? 26 : 22) * snap,
        torsoLean: -0.24,
        fHipAngle: lerp(0.7, isHeavy ? 1.72 : 1.92, snap),
        fKneeAngle: -0.08,
        bHipAngle: -0.44,
        bKneeAngle: -0.26,
        fShoulderAngle: 0.28,
        fElbowAngle: 1.6,
        bShoulderAngle: -0.62,
        bElbowAngle: 1.1,
        flameHands: isPower || isHeavy ? pri : undefined,
        choreoVfx: isPower ? 'edd_energy_aura' : undefined,
        expression: 'determined',
        slashArc: { radius: isHeavy ? 114 : 100, startAngle: -1.1, endAngle: 0.9, color: '#f8fafc', glow: pri, thickness: isHeavy ? 13 : 10 },
      };
    }
    if (moveId === 'edd_air_l1' || moveId === 'edd_air_l2') {
      const fin = moveId === 'edd_air_l2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -36,
        torsoLean: fin ? -0.18 : 0.26,
        fShoulderAngle: fin ? 0.35 : 1.48,
        fElbowAngle: fin ? 1.5 : 0.14,
        fHipAngle: fin ? 1.78 : 1.18,
        fKneeAngle: fin ? -0.1 : -1.05,
        bHipAngle: -0.4,
        bKneeAngle: -0.78,
        flameHands: fin ? pri : undefined,
        expression: 'determined',
        slashArc: fin ? { radius: 96, startAngle: -1.0, endAngle: 0.95, color: pri, glow: sec, thickness: 10 } : undefined,
      };
    }
    if (moveId === 'edd_h1' || moveId === 'edd_h2' || moveId === 'edd_h3') {
      const step = moveId === 'edd_h1' ? 0 : moveId === 'edd_h2' ? 1 : 2;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (18 + step * 4) * snap,
        torsoLean: step === 1 ? -0.14 : 0.34,
        fShoulderAngle: step === 1 ? 0.42 : lerp(0.55, 1.52 + step * 0.22, snap),
        fElbowAngle: step === 1 ? 1.7 : 0.08,
        bShoulderAngle: -0.54,
        bElbowAngle: 1.24,
        fHipAngle: step === 1 ? lerp(0.6, 1.72, snap) : 0.78,
        fKneeAngle: step === 1 ? -0.12 : -0.74,
        bHipAngle: -0.52,
        bKneeAngle: -0.16,
        flameHands: pri,
        expression: 'determined',
        slashArc: { radius: 96 + step * 10, startAngle: -1.0, endAngle: 0.85, color: pri, glow: sec, thickness: 10 + step },
      };
    }
    if (moveId === 'edd_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 12 : 22,
        torsoLean: t < 0.45 ? 0.22 : 0.4,
        fShoulderAngle: t < 0.45 ? 1.28 : 1.56,
        fElbowAngle: t < 0.45 ? 0.28 : 0.08,
        bShoulderAngle: 1.2,
        bElbowAngle: 0.22,
        expression: 'determined',
      };
    }
    if (moveId === 'edd_projectile' || moveId === 'edd_sp_n' || moveId === 'edd_exe_sp_n' || moveId === 'edd_assist') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18 * snap,
        torsoLean: 0.26,
        fShoulderAngle: lerp(0.6, 1.52, snap),
        fElbowAngle: 0.08,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.5,
        fHipAngle: 0.68,
        fKneeAngle: -0.64,
        bHipAngle: -0.48,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: moveId === 'edd_projectile' ? 'edd_cola_prop' : 'edd_energy_aura',
        expression: 'determined',
        slashArc: { radius: 100, startAngle: -0.9, endAngle: 0.8, color: pri, glow: sec, thickness: 11 },
      };
    }
    if (moveId === 'edd_sp_f' || moveId === 'edd_exe_sp_f') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -12 * whip,
        hipOffsetX: 28 * whip,
        torsoLean: -0.14,
        fHipAngle: 1.66 + Math.sin(t * Math.PI * 4) * 0.22,
        fKneeAngle: -0.12,
        bHipAngle: -0.5,
        bKneeAngle: -0.26,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.72,
        bShoulderAngle: -0.56,
        bElbowAngle: 1.2,
        flameHands: isPower ? pri : undefined,
        choreoVfx: 'edd_energy_aura',
        expression: 'determined',
        slashArc: { radius: 116, startAngle: -1.1, endAngle: 0.9, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (moveId === 'edd_sp_b' || moveId === 'edd_exe_sp_b') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.08,
        fShoulderAngle: 0.92,
        fElbowAngle: 1.9,
        bShoulderAngle: 0.62,
        bElbowAngle: 1.96,
        fHipAngle: 0.48,
        fKneeAngle: -0.48,
        bHipAngle: -0.48,
        bKneeAngle: -0.18,
        flameHands: pri,
        choreoVfx: 'edd_energy_aura',
        expression: 'determined',
      };
    }
    if (moveId === 'edd_sp_d' || moveId === 'edd_exe_sp_d') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 20 * whip,
        torsoLean: 0.36,
        fHipAngle: 1.46,
        fKneeAngle: -0.1 + Math.sin(t * Math.PI * 6) * 0.14,
        bHipAngle: -0.46,
        bKneeAngle: -0.86,
        fShoulderAngle: 0.46,
        fElbowAngle: 1.66,
        flameHands: pri,
        choreoVfx: 'edd_energy_aura',
        expression: 'determined',
        slashArc: { radius: 102, startAngle: -0.2, endAngle: 1.3, color: pri, glow: sec, thickness: 11 },
      };
    }
    if (moveId === 'edd_sp_u' || moveId === 'edd_exe_sp_u') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -46 * whip,
        torsoLean: -0.22,
        fHipAngle: 1.98,
        fKneeAngle: -0.1,
        bHipAngle: -0.34,
        bKneeAngle: -0.68,
        fShoulderAngle: 1.42,
        fElbowAngle: 0.9,
        flameHands: pri,
        choreoVfx: 'edd_energy_aura',
        expression: 'determined',
        slashArc: { radius: 112, startAngle: 0.4, endAngle: -2.0, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (moveId === 'edd_super_1' || moveId === 'edd_super_2' || moveId === 'edd_super_3' || moveId === 'edd_tag_combo') {
      const flurry = Math.sin(t * Math.PI * 8);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: moveId === 'edd_super_1' ? 0.18 : 0.32,
        fShoulderAngle: moveId === 'edd_super_1' ? 1.54 : 1.46 + flurry * 0.46,
        fElbowAngle: 0.12,
        bShoulderAngle: moveId === 'edd_super_1' ? 1.46 : 1.06 - flurry * 0.44,
        bElbowAngle: 0.18,
        fHipAngle: 0.8,
        fKneeAngle: -0.76,
        bHipAngle: -0.56,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: 'edd_energy_aura',
        expression: 'determined',
        slashArc: { radius: 134, startAngle: -1.6, endAngle: 1.4, color: '#ffffff', glow: pri, thickness: 16 },
      };
    }
  }

  // ==================== TOM — COLD BOXING & DEMON POWER ====================
  if (charId === 'tom') {
    const isDemon = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isDemon ? '#a855f7' : '#3b82f6';
    const sec = isDemon ? '#e879f9' : '#1e3a8a';
    const snap = Math.sin(clamp01(t * 1.3) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'tom_l1' || moveId === 'tom_l2' || moveId === 'tom_l3') {
      const idx = moveId === 'tom_l1' ? 0 : moveId === 'tom_l2' ? 1 : 2;
      const alt = idx === 1;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(4, 16 + idx * 2, snap),
        torsoLean: 0.22 + idx * 0.05,
        fShoulderAngle: alt ? 0.46 : lerp(0.5, 1.46 + (idx === 2 ? 0.18 : 0), snap),
        fElbowAngle: alt ? 1.92 : lerp(1.82, idx === 2 ? 0.56 : 0.08, snap),
        bShoulderAngle: alt ? lerp(-0.18, 1.5, snap) : -0.18,
        bElbowAngle: alt ? lerp(1.94, 0.1, snap) : 1.96,
        fHipAngle: 0.58 + idx * 0.06,
        fKneeAngle: -0.56,
        bHipAngle: -0.46,
        bKneeAngle: -0.16,
        flameHands: isDemon ? pri : undefined,
        expression: 'cold_confident',
        slashArc: idx === 2 ? { radius: 88, startAngle: -0.9, endAngle: 0.7, color: pri, glow: sec, thickness: 9 } : undefined,
      };
    }
    if (moveId === 'tom_l_finisher' || moveId === 'tom_h_finisher') {
      const isHeavy = moveId === 'tom_h_finisher';
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (isHeavy ? 28 : 24) * snap,
        torsoLean: 0.44,
        fShoulderAngle: lerp(0.45, 1.54, snap),
        fElbowAngle: 0.06,
        bShoulderAngle: -0.82,
        bElbowAngle: 0.85,
        fHipAngle: 0.86,
        fKneeAngle: -0.82,
        bHipAngle: -0.6,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: isDemon ? 'tom_demon_aura' : undefined,
        expression: 'determined',
        slashArc: { radius: isHeavy ? 118 : 102, startAngle: -1.1, endAngle: 0.85, color: '#ffffff', glow: pri, thickness: isHeavy ? 14 : 11 },
      };
    }
    if (moveId === 'tom_air_l1' || moveId === 'tom_air_l2') {
      const slam = moveId === 'tom_air_l2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -34,
        torsoLean: slam ? 0.48 : -0.1,
        fShoulderAngle: slam ? 0.92 : 2.38,
        fElbowAngle: slam ? 0.16 : 0.22,
        bShoulderAngle: slam ? 0.72 : -0.38,
        bElbowAngle: slam ? 0.24 : 1.5,
        fHipAngle: 1.0,
        fKneeAngle: -1.24,
        bHipAngle: -0.3,
        bKneeAngle: -0.8,
        flameHands: pri,
        expression: 'determined',
        slashArc: { radius: 96, startAngle: slam ? -1.4 : 0.5, endAngle: slam ? 1.1 : -1.9, color: pri, glow: sec, thickness: 11 },
      };
    }
    if (moveId === 'tom_h1' || moveId === 'tom_h2' || moveId === 'tom_h3') {
      const idx = moveId === 'tom_h1' ? 0 : moveId === 'tom_h2' ? 1 : 2;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (20 + idx * 3) * snap,
        torsoLean: 0.36 + idx * 0.04,
        fShoulderAngle: idx === 1 ? 0.48 : 1.52,
        fElbowAngle: idx === 1 ? 1.88 : idx === 2 ? 0.45 : 0.08,
        bShoulderAngle: idx === 1 ? 1.52 : -0.6,
        bElbowAngle: idx === 1 ? 0.08 : 1.1,
        fHipAngle: 0.76,
        fKneeAngle: -0.74,
        bHipAngle: -0.54,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: isDemon ? 'tom_demon_aura' : undefined,
        expression: 'determined',
        slashArc: { radius: 100 + idx * 8, startAngle: -1.0, endAngle: 0.85, color: pri, glow: sec, thickness: 11 + idx },
      };
    }
    if (moveId === 'tom_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 10 : 22,
        torsoLean: t < 0.45 ? -0.12 : 0.42,
        fShoulderAngle: t < 0.45 ? 1.38 : 1.62,
        fElbowAngle: t < 0.45 ? 0.34 : 0.08,
        bShoulderAngle: 1.24,
        bElbowAngle: 0.24,
        expression: 'cold_confident',
      };
    }
    if (moveId === 'tom_projectile') {
      // Hellish Headbutt — dramatic lunging headbutt forward!
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28 * whip,
        torsoLean: 0.72 * snap,
        headTilt: 0.35,
        fShoulderAngle: -0.72,
        fElbowAngle: 0.9,
        bShoulderAngle: -0.64,
        bElbowAngle: 0.96,
        fHipAngle: 0.88,
        fKneeAngle: -0.82,
        bHipAngle: -0.64,
        bKneeAngle: -0.12,
        flameHands: isDemon ? '#a855f7' : undefined,
        choreoVfx: 'tom_demon_aura',
        expression: 'determined',
        slashArc: { radius: 98, startAngle: -0.8, endAngle: 0.6, color: '#c084fc', glow: '#581c87', thickness: 12 },
      };
    }
    if (moveId === 'tom_sp_n' || moveId === 'tom_exe_sp_n' || moveId === 'tom_assist') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24 * snap,
        torsoLean: 0.4,
        fShoulderAngle: 1.44,
        fElbowAngle: 0.56,
        bShoulderAngle: -0.56,
        bElbowAngle: 1.34,
        fHipAngle: 0.8,
        fKneeAngle: -0.76,
        bHipAngle: -0.54,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: isDemon ? 'tom_demon_aura' : undefined,
        expression: 'determined',
        slashArc: { radius: 112, startAngle: -1.1, endAngle: 0.9, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (moveId === 'tom_sp_f' || moveId === 'tom_exe_sp_f') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 30 * whip,
        torsoLean: 0.46,
        fShoulderAngle: 0.4,
        fElbowAngle: 1.8,
        bShoulderAngle: 1.56,
        bElbowAngle: 0.06,
        fHipAngle: 0.9,
        fKneeAngle: -0.82,
        bHipAngle: -0.62,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: isDemon ? 'tom_demon_aura' : undefined,
        expression: 'determined',
        slashArc: { radius: 122, startAngle: -1.0, endAngle: 0.8, color: '#ffffff', glow: pri, thickness: 15 },
      };
    }
    if (moveId === 'tom_sp_b' || moveId === 'tom_exe_sp_b') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.06,
        fShoulderAngle: 0.96,
        fElbowAngle: 2.02,
        bShoulderAngle: 0.72,
        bElbowAngle: 2.06,
        fHipAngle: 0.54,
        fKneeAngle: -0.56,
        bHipAngle: -0.5,
        bKneeAngle: -0.2,
        flameHands: pri,
        choreoVfx: isDemon ? 'tom_demon_aura' : undefined,
        expression: 'cold_confident',
      };
    }
    if (moveId === 'tom_sp_d' || moveId === 'tom_exe_sp_d') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 20 * snap,
        torsoLean: 0.52,
        fShoulderAngle: 1.12,
        fElbowAngle: 0.42,
        bShoulderAngle: -0.36,
        bElbowAngle: 1.52,
        fHipAngle: 0.88,
        fKneeAngle: -0.96,
        bHipAngle: -0.46,
        bKneeAngle: -0.24,
        flameHands: pri,
        choreoVfx: isDemon ? 'tom_demon_aura' : undefined,
        expression: 'determined',
        slashArc: { radius: 108, startAngle: -0.2, endAngle: 1.2, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (moveId === 'tom_sp_u' || moveId === 'tom_exe_sp_u') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -46 * whip,
        torsoLean: -0.14,
        fShoulderAngle: 2.62,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.52,
        bElbowAngle: 1.22,
        fHipAngle: 1.14,
        fKneeAngle: -1.26,
        bHipAngle: -0.32,
        bKneeAngle: -0.46,
        flameHands: pri,
        choreoVfx: isDemon ? 'tom_demon_aura' : undefined,
        expression: 'determined',
        slashArc: { radius: 118, startAngle: 0.45, endAngle: -2.1, color: pri, glow: sec, thickness: 14 },
      };
    }
    if (moveId === 'tom_super_1' || moveId === 'tom_super_2' || moveId === 'tom_super_3' || moveId === 'tom_tag_combo') {
      const flurry = Math.sin(t * Math.PI * 8);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 26,
        torsoLean: 0.36,
        fShoulderAngle: 1.48 + flurry * 0.48,
        fElbowAngle: 0.18,
        bShoulderAngle: 1.18 - flurry * 0.42,
        bElbowAngle: 0.24,
        fHipAngle: 0.86,
        fKneeAngle: -0.82,
        bHipAngle: -0.58,
        bKneeAngle: -0.16,
        flameHands: moveId === 'tom_super_3' ? '#c084fc' : pri,
        choreoVfx: 'tom_demon_aura',
        expression: 'determined',
        slashArc: { radius: 138, startAngle: -1.65, endAngle: 1.45, color: '#ffffff', glow: moveId === 'tom_super_3' ? '#a855f7' : pri, thickness: 17 },
      };
    }
  }

  // ==================== MATT — SPEED BOXING & MIRROR DEMON ====================
  if (charId === 'matt') {
    const isDemon = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isDemon ? '#e879f9' : '#a855f7';
    const sec = isDemon ? '#f43f5e' : '#38bdf8';
    const snap = Math.sin(clamp01(t * 1.38) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'matt_l1' || moveId === 'matt_l2' || moveId === 'matt_l3') {
      const idx = moveId === 'matt_l1' ? 0 : moveId === 'matt_l2' ? 1 : 2;
      const rush = Math.sin(t * Math.PI * (idx === 2 ? 5 : 3));
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 + idx * 3,
        torsoLean: 0.26,
        fShoulderAngle: idx === 2 ? 1.85 + rush * 0.3 : 1.48 + rush * 0.26,
        fElbowAngle: idx === 2 ? 0.28 : 0.12,
        bShoulderAngle: 0.92 - rush * 0.4,
        bElbowAngle: 0.42,
        fHipAngle: 0.62,
        fKneeAngle: -0.56,
        bHipAngle: -0.48,
        bKneeAngle: -0.14,
        flameHands: isDemon ? pri : undefined,
        choreoVfx: 'matt_mirror_aura',
        expression: 'smirk',
        slashArc: idx >= 1 ? { radius: 88, startAngle: -0.95, endAngle: 0.7, color: pri, glow: sec, thickness: 8 } : undefined,
      };
    }
    if (moveId === 'matt_l_finisher' || moveId === 'matt_h_finisher') {
      const isHeavy = moveId === 'matt_h_finisher';
      return {
        ...DEFAULT_POSE,
        grounded: !isHeavy,
        airLiftY: isHeavy ? -16 * whip : 0,
        hipOffsetX: 28 * snap,
        torsoLean: 0.42,
        fShoulderAngle: 1.54,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.86,
        bElbowAngle: 0.84,
        fHipAngle: 0.86,
        fKneeAngle: -0.78,
        bHipAngle: -0.6,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: isDemon ? 'matt_demon_aura' : 'matt_mirror_aura',
        expression: 'smirk',
        slashArc: { radius: isHeavy ? 118 : 104, startAngle: -1.2, endAngle: 0.95, color: '#ffffff', glow: pri, thickness: isHeavy ? 14 : 11 },
      };
    }
    if (moveId === 'matt_air_l1' || moveId === 'matt_air_l2') {
      const fin = moveId === 'matt_air_l2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -38,
        torsoLean: fin ? 0.5 : 0.24,
        fShoulderAngle: fin ? 0.88 : 1.5,
        fElbowAngle: 0.14,
        bShoulderAngle: fin ? 0.68 : -0.4,
        bElbowAngle: 0.28,
        fHipAngle: 1.06,
        fKneeAngle: -1.24,
        bHipAngle: -0.32,
        bKneeAngle: -0.76,
        flameHands: pri,
        choreoVfx: 'matt_mirror_aura',
        expression: 'determined',
      };
    }
    if (moveId === 'matt_h1' || moveId === 'matt_h2' || moveId === 'matt_h3') {
      const idx = moveId === 'matt_h1' ? 0 : moveId === 'matt_h2' ? 1 : 2;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (20 + idx * 3) * snap,
        torsoLean: idx === 2 ? -0.06 : 0.34,
        fShoulderAngle: idx === 2 ? 2.42 : 1.52,
        fElbowAngle: idx === 2 ? 0.2 : 0.08,
        bShoulderAngle: idx === 1 ? 1.46 : -0.58,
        bElbowAngle: idx === 1 ? 0.12 : 1.05,
        fHipAngle: 0.78,
        fKneeAngle: -0.72,
        bHipAngle: -0.54,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: isDemon ? 'matt_demon_aura' : 'matt_mirror_aura',
        expression: 'determined',
        slashArc: { radius: 102 + idx * 8, startAngle: idx === 2 ? 0.4 : -1.0, endAngle: idx === 2 ? -1.8 : 0.85, color: pri, glow: sec, thickness: 11 + idx },
      };
    }
    if (moveId === 'matt_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 10 : 22,
        torsoLean: t < 0.45 ? 0.16 : 0.38,
        fShoulderAngle: 1.54,
        fElbowAngle: 0.12,
        bShoulderAngle: 1.32,
        bElbowAngle: 0.18,
        expression: 'playful_smile',
      };
    }
    if (moveId === 'matt_projectile' || moveId === 'matt_sp_n' || moveId === 'matt_exe_sp_n' || moveId === 'matt_assist') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 20 * snap,
        torsoLean: 0.24,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.16,
        bShoulderAngle: -0.68,
        bElbowAngle: 1.12,
        selectSpinFactor: Math.sin(t * Math.PI) * 0.4,
        flameHands: pri,
        choreoVfx: isDemon ? 'matt_demon_aura' : 'matt_mirror_aura',
        expression: 'smirk',
        slashArc: { radius: 112, startAngle: -1.4, endAngle: 1.2, color: pri, glow: sec, thickness: 12 },
      };
    }
    if (moveId === 'matt_sp_f' || moveId === 'matt_exe_sp_f' || moveId === 'matt_sp_d' || moveId === 'matt_exe_sp_d') {
      const flurry = Math.sin(t * Math.PI * 10);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 30 * whip,
        torsoLean: 0.38,
        fShoulderAngle: 1.5 + flurry * 0.42,
        fElbowAngle: 0.12,
        bShoulderAngle: 1.24 - flurry * 0.4,
        bElbowAngle: 0.22,
        fHipAngle: 0.86,
        fKneeAngle: -0.78,
        bHipAngle: -0.58,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: isDemon ? 'matt_demon_aura' : 'matt_mirror_aura',
        expression: 'determined',
        slashArc: { radius: 118, startAngle: -1.2, endAngle: 1.0, color: '#ffffff', glow: pri, thickness: 13 },
      };
    }
    if (moveId === 'matt_sp_b' || moveId === 'matt_exe_sp_b') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.1,
        fShoulderAngle: 0.96,
        fElbowAngle: 1.94,
        bShoulderAngle: 0.68,
        bElbowAngle: 1.98,
        flameHands: pri,
        choreoVfx: isDemon ? 'matt_demon_aura' : 'matt_mirror_aura',
        expression: 'smirk',
      };
    }
    if (moveId === 'matt_sp_u' || moveId === 'matt_exe_sp_u') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -50 * whip,
        torsoLean: -0.12,
        fShoulderAngle: 2.6,
        fElbowAngle: 0.12,
        bShoulderAngle: -0.58,
        bElbowAngle: 1.16,
        fHipAngle: 1.18,
        fKneeAngle: -1.28,
        flameHands: pri,
        choreoVfx: isDemon ? 'matt_demon_aura' : 'matt_mirror_aura',
        expression: 'determined',
        slashArc: { radius: 116, startAngle: 0.4, endAngle: -2.1, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (moveId === 'matt_super_1' || moveId === 'matt_super_2' || moveId === 'matt_super_3' || moveId === 'matt_tag_combo') {
      const flurry = Math.sin(t * Math.PI * 10);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 26,
        torsoLean: 0.36,
        fShoulderAngle: 1.52 + flurry * 0.52,
        fElbowAngle: 0.1,
        bShoulderAngle: 1.18 - flurry * 0.48,
        bElbowAngle: 0.2,
        fHipAngle: 0.86,
        fKneeAngle: -0.8,
        bHipAngle: -0.58,
        bKneeAngle: -0.14,
        flameHands: '#f0abfc',
        choreoVfx: isDemon ? 'matt_demon_aura' : 'matt_mirror_aura',
        expression: 'smirk',
        slashArc: { radius: 136, startAngle: -1.7, endAngle: 1.5, color: '#ffffff', glow: pri, thickness: 16 },
      };
    }
  }

  // ==================== TORD — COMBAT SAMBO & RED LEADER ====================
  if (charId === 'tord') {
    const isLeader = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isLeader ? '#ef4444' : '#dc2626';
    const sec = isLeader ? '#fca5a5' : '#27272a';
    const snap = Math.sin(clamp01(t * 1.3) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'tord_l1' || moveId === 'tord_l2' || moveId === 'tord_l3' || moveId === 'tord_l4') {
      const idx = moveId === 'tord_l1' ? 0 : moveId === 'tord_l2' ? 1 : moveId === 'tord_l3' ? 2 : 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(4, 16 + idx * 2, snap),
        torsoLean: 0.26 + idx * 0.04,
        fShoulderAngle: idx === 1 ? 0.96 : lerp(0.48, 1.48, snap),
        fElbowAngle: idx === 1 ? 1.42 : 0.1,
        bShoulderAngle: idx === 2 ? 1.36 : -0.32,
        bElbowAngle: idx === 2 ? 0.24 : 1.76,
        fHipAngle: idx === 2 ? 1.24 : 0.64,
        fKneeAngle: idx === 2 ? -1.16 : -0.6,
        bHipAngle: -0.48,
        bKneeAngle: -0.16,
        flameHands: idx === 3 || isLeader ? pri : undefined,
        choreoVfx: idx >= 2 ? 'tord_sambo_arc' : undefined,
        expression: 'cold_confident',
        slashArc: idx === 3 ? { radius: 98, startAngle: -1.0, endAngle: 0.85, color: '#f8fafc', glow: pri, thickness: 10 } : undefined,
      };
    }
    if (moveId === 'tord_al1' || moveId === 'tord_al2') {
      const fin = moveId === 'tord_al2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -34,
        torsoLean: fin ? 0.42 : 0.22,
        fShoulderAngle: fin ? 1.0 : 1.56,
        fElbowAngle: fin ? 0.4 : 0.14,
        fHipAngle: fin ? 1.26 : 1.02,
        fKneeAngle: -1.24,
        flameHands: fin ? pri : undefined,
        choreoVfx: 'tord_sambo_arc',
        expression: 'cold_confident',
      };
    }
    if (moveId === 'tord_h1' || moveId === 'tord_h2' || moveId === 'tord_h3' || moveId === 'tord_h4') {
      const idx = moveId === 'tord_h1' ? 0 : moveId === 'tord_h2' ? 1 : moveId === 'tord_h3' ? 2 : 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (20 + idx * 3) * snap,
        torsoLean: 0.36 + (idx === 2 ? 0.16 : 0),
        fShoulderAngle: idx === 1 ? 0.94 : idx === 3 ? 2.2 : 1.52,
        fElbowAngle: idx === 1 ? 1.48 : 0.08,
        bShoulderAngle: -0.62,
        bElbowAngle: 1.05,
        fHipAngle: idx === 1 ? 1.32 : 0.8,
        fKneeAngle: idx === 1 ? -1.12 : -0.76,
        bHipAngle: -0.56,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: isLeader ? 'tord_red_leader_aura' : 'tord_sambo_arc',
        expression: 'determined',
        slashArc: { radius: 102 + idx * 8, startAngle: -1.0, endAngle: 0.85, color: pri, glow: sec, thickness: 11 + idx },
      };
    }
    if (moveId === 'tord_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 10 : 24,
        torsoLean: t < 0.45 ? 0.24 : 0.56,
        fShoulderAngle: 1.38,
        fElbowAngle: 0.28,
        bShoulderAngle: 1.24,
        bElbowAngle: 0.24,
        expression: 'cold_confident',
      };
    }
    if (moveId === 'tord_projectile' || moveId === 'tord_sp_neu' || moveId === 'tord_exe_neu' || moveId === 'tord_sp_down' || moveId === 'tord_exe_down' || moveId === 'tord_assist') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18 * snap,
        torsoLean: 0.2,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.64,
        fHipAngle: 0.68,
        fKneeAngle: -0.62,
        bHipAngle: -0.48,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: isLeader ? 'tord_red_leader_aura' : 'tord_sambo_arc',
        expression: 'cold_confident',
        slashArc: { radius: 102, startAngle: -0.8, endAngle: 0.65, color: pri, glow: sec, thickness: 10 },
      };
    }
    if (moveId === 'tord_sp_fwd' || moveId === 'tord_exe_fwd') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28 * whip,
        torsoLean: 0.48,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.78,
        bElbowAngle: 0.88,
        fHipAngle: 0.9,
        fKneeAngle: -0.82,
        flameHands: pri,
        choreoVfx: isLeader ? 'tord_red_leader_aura' : 'tord_sambo_arc',
        expression: 'determined',
        slashArc: { radius: 118, startAngle: -1.1, endAngle: 0.9, color: '#ffffff', glow: pri, thickness: 13 },
      };
    }
    if (moveId === 'tord_sp_back' || moveId === 'tord_exe_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.06,
        fShoulderAngle: 0.88,
        fElbowAngle: 1.94,
        bShoulderAngle: 0.62,
        bElbowAngle: 1.98,
        flameHands: pri,
        choreoVfx: isLeader ? 'tord_red_leader_aura' : 'tord_sambo_arc',
        expression: 'cold_confident',
      };
    }
    if (moveId === 'tord_sp_up' || moveId === 'tord_exe_up') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -46 * whip,
        torsoLean: -0.14,
        fShoulderAngle: 2.58,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.56,
        bElbowAngle: 1.18,
        fHipAngle: 1.16,
        fKneeAngle: -1.26,
        flameHands: pri,
        choreoVfx: isLeader ? 'tord_red_leader_aura' : 'tord_sambo_arc',
        expression: 'determined',
        slashArc: { radius: 114, startAngle: 0.4, endAngle: -2.1, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (moveId === 'tord_super_1' || moveId === 'tord_super_2' || moveId === 'tord_super_3' || moveId === 'tord_tag_combo') {
      const flurry = Math.sin(t * Math.PI * 8);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: 0.34,
        fShoulderAngle: 1.5 + flurry * 0.44,
        fElbowAngle: 0.12,
        bShoulderAngle: 1.18 - flurry * 0.38,
        bElbowAngle: 0.22,
        fHipAngle: 0.82,
        fKneeAngle: -0.78,
        bHipAngle: -0.56,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: 'tord_red_leader_aura',
        expression: 'cold_confident',
        slashArc: { radius: 136, startAngle: -1.65, endAngle: 1.45, color: '#ffffff', glow: pri, thickness: 16 },
      };
    }
  }

  // ==================== PIKALOLI — DIGITAL SPARK & YANDERE ====================
  if (charId === 'pikaloli') {
    const isYandere = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isYandere ? '#e11d48' : '#ec4899';
    const sec = isYandere ? '#22d3ee' : '#22d3ee';
    const snap = Math.sin(clamp01(t * 1.35) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'pikaloli_l1' || moveId === 'pikaloli_l2' || moveId === 'pikaloli_l3' || moveId === 'pikaloli_l4') {
      const idx = moveId === 'pikaloli_l1' ? 0 : moveId === 'pikaloli_l2' ? 1 : moveId === 'pikaloli_l3' ? 2 : 3;
      const isKick = idx >= 2;
      return {
        ...DEFAULT_POSE,
        grounded: idx !== 3,
        airLiftY: idx === 3 ? -12 * whip : 0,
        hipOffsetX: (14 + idx * 3) * snap,
        torsoLean: isKick ? -0.14 : 0.24,
        fShoulderAngle: isKick ? 0.38 : lerp(0.5, 1.48, snap),
        fElbowAngle: isKick ? 1.56 : 0.1,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.58,
        fHipAngle: isKick ? lerp(0.55, 1.72, snap) : 0.58,
        fKneeAngle: isKick ? -0.12 : -0.54,
        bHipAngle: -0.44,
        bKneeAngle: -0.18,
        flameHands: isYandere || idx === 3 ? pri : undefined,
        choreoVfx: isYandere ? 'pikaloli_yandere_aura' : 'pikaloli_pixel_stars',
        expression: isYandere ? 'sinister' : 'playful_smile',
        slashArc: idx >= 2 ? { radius: 96, startAngle: -1.0, endAngle: 0.85, color: pri, glow: sec, thickness: 10 } : undefined,
      };
    }
    if (moveId === 'pikaloli_al1' || moveId === 'pikaloli_al2') {
      const fin = moveId === 'pikaloli_al2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -38,
        torsoLean: fin ? -0.18 : 0.22,
        fShoulderAngle: fin ? 0.42 : 1.48,
        fElbowAngle: fin ? 1.48 : 0.14,
        fHipAngle: fin ? 1.76 : 1.06,
        fKneeAngle: fin ? -0.12 : -1.16,
        choreoVfx: isYandere ? 'pikaloli_yandere_aura' : 'pikaloli_pixel_stars',
        expression: isYandere ? 'sinister' : 'playful_smile',
        slashArc: fin ? { radius: 100, startAngle: -1.2, endAngle: 1.0, color: pri, glow: sec, thickness: 11 } : undefined,
      };
    }
    if (moveId === 'pikaloli_h1' || moveId === 'pikaloli_h2' || moveId === 'pikaloli_h3' || moveId === 'pikaloli_h4') {
      const idx = moveId === 'pikaloli_h1' ? 0 : moveId === 'pikaloli_h2' ? 1 : moveId === 'pikaloli_h3' ? 2 : 3;
      return {
        ...DEFAULT_POSE,
        grounded: idx !== 3,
        airLiftY: idx === 3 ? -16 * whip : 0,
        hipOffsetX: (18 + idx * 3) * snap,
        torsoLean: idx === 1 ? -0.14 : idx === 3 ? -0.1 : 0.32,
        fShoulderAngle: idx === 3 ? 2.48 : 1.52,
        fElbowAngle: idx === 3 ? 0.16 : 0.08,
        fHipAngle: idx === 1 ? 1.72 : 0.78,
        fKneeAngle: idx === 1 ? -0.1 : -0.72,
        flameHands: pri,
        choreoVfx: isYandere ? 'pikaloli_yandere_aura' : 'pikaloli_pixel_stars',
        expression: isYandere ? 'sinister' : 'determined',
        slashArc: { radius: 102 + idx * 8, startAngle: idx === 3 ? 0.4 : -1.0, endAngle: idx === 3 ? -1.9 : 0.9, color: pri, glow: sec, thickness: 11 + idx },
      };
    }
    if (moveId === 'pikaloli_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 10 : 22,
        torsoLean: t < 0.45 ? 0.14 : 0.36,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.12,
        choreoVfx: 'pikaloli_pixel_stars',
        expression: isYandere ? 'sinister' : 'playful_smile',
      };
    }
    if (
      moveId === 'pikaloli_projectile' ||
      moveId === 'pikaloli_sp_neu' ||
      moveId === 'pikaloli_exe_neu' ||
      moveId === 'pikaloli_sp_down' ||
      moveId === 'pikaloli_exe_down' ||
      moveId === 'pikaloli_assist'
    ) {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 * snap,
        torsoLean: 0.18,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.48,
        flameHands: pri,
        choreoVfx: isYandere ? 'pikaloli_yandere_aura' : 'pikaloli_pixel_stars',
        expression: isYandere ? 'sinister' : 'playful_smile',
        slashArc: { radius: 98, startAngle: -0.9, endAngle: 0.8, color: pri, glow: sec, thickness: 10 },
      };
    }
    if (moveId === 'pikaloli_sp_fwd' || moveId === 'pikaloli_exe_fwd') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28 * whip,
        torsoLean: 0.44,
        fShoulderAngle: 1.54,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.78,
        bElbowAngle: 0.88,
        flameHands: pri,
        choreoVfx: isYandere ? 'pikaloli_yandere_aura' : 'pikaloli_select_flash',
        expression: isYandere ? 'sinister' : 'determined',
        slashArc: { radius: 116, startAngle: -1.1, endAngle: 0.9, color: '#ffffff', glow: pri, thickness: 13 },
      };
    }
    if (moveId === 'pikaloli_sp_back' || moveId === 'pikaloli_exe_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.08,
        fShoulderAngle: 0.92,
        fElbowAngle: 1.88,
        bShoulderAngle: 0.6,
        bElbowAngle: 1.94,
        flameHands: pri,
        choreoVfx: isYandere ? 'pikaloli_yandere_aura' : 'pikaloli_pixel_stars',
        expression: isYandere ? 'sinister' : 'playful_smile',
      };
    }
    if (moveId === 'pikaloli_sp_up' || moveId === 'pikaloli_exe_up') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -48 * whip,
        torsoLean: -0.14,
        fShoulderAngle: 2.58,
        fElbowAngle: 0.12,
        fHipAngle: 1.16,
        fKneeAngle: -1.24,
        flameHands: pri,
        choreoVfx: isYandere ? 'pikaloli_yandere_aura' : 'pikaloli_pixel_stars',
        expression: isYandere ? 'sinister' : 'determined',
        slashArc: { radius: 116, startAngle: 0.4, endAngle: -2.1, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (moveId === 'pikaloli_super_1' || moveId === 'pikaloli_super_2' || moveId === 'pikaloli_super_3' || moveId === 'pikaloli_tag_combo') {
      const flurry = Math.sin(t * Math.PI * 8);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: 0.3,
        fShoulderAngle: 1.52 + flurry * 0.48,
        fElbowAngle: 0.12,
        bShoulderAngle: 1.16 - flurry * 0.42,
        bElbowAngle: 0.24,
        flameHands: pri,
        choreoVfx: isYandere ? 'pikaloli_yandere_aura' : 'pikaloli_pixel_stars',
        expression: isYandere ? 'sinister' : 'playful_smile',
        slashArc: { radius: 134, startAngle: -1.65, endAngle: 1.45, color: '#ffffff', glow: pri, thickness: 15 },
      };
    }
  }

  // ==================== GIRLFRIEND — INFERNAL DIVA ====================
  if (charId === 'girlfriend') {
    const isDemon = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isDemon ? '#dc2626' : '#ef4444';
    const sec = '#09090b';
    const snap = Math.sin(clamp01(t * 1.3) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'girlfriend_l1' || moveId === 'girlfriend_l2' || moveId === 'girlfriend_l3' || moveId === 'girlfriend_l4') {
      const idx = moveId === 'girlfriend_l1' ? 0 : moveId === 'girlfriend_l2' ? 1 : moveId === 'girlfriend_l3' ? 2 : 3;
      const isKick = idx === 2;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (14 + idx * 3) * snap,
        torsoLean: isKick ? -0.18 : 0.24,
        fShoulderAngle: isKick ? 0.36 : lerp(0.48, 1.5, snap),
        fElbowAngle: isKick ? 1.62 : 0.1,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.58,
        fHipAngle: isKick ? lerp(0.55, 1.84, snap) : 0.6,
        fKneeAngle: isKick ? -0.1 : -0.56,
        bHipAngle: -0.44,
        bKneeAngle: -0.16,
        flameHands: isDemon || idx >= 2 ? pri : undefined,
        choreoVfx: isDemon ? 'girlfriend_demonic_aura' : 'girlfriend_infernal_sparks',
        expression: isDemon ? 'sinister' : 'smirk',
        slashArc: idx >= 2 ? { radius: 98, startAngle: -1.0, endAngle: 0.85, color: pri, glow: sec, thickness: 10 } : undefined,
      };
    }
    if (moveId === 'girlfriend_al1' || moveId === 'girlfriend_al2') {
      const fin = moveId === 'girlfriend_al2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -36,
        torsoLean: fin ? -0.2 : 0.2,
        fShoulderAngle: fin ? 0.36 : 1.48,
        fElbowAngle: fin ? 1.5 : 0.14,
        fHipAngle: fin ? 1.82 : 1.06,
        fKneeAngle: fin ? -0.1 : -1.16,
        choreoVfx: isDemon ? 'girlfriend_demonic_aura' : 'girlfriend_infernal_sparks',
        expression: isDemon ? 'sinister' : 'smirk',
        slashArc: fin ? { radius: 104, startAngle: -1.2, endAngle: 1.0, color: pri, glow: sec, thickness: 11 } : undefined,
      };
    }
    if (moveId === 'girlfriend_h1' || moveId === 'girlfriend_h2' || moveId === 'girlfriend_h3' || moveId === 'girlfriend_h4') {
      const idx = moveId === 'girlfriend_h1' ? 0 : moveId === 'girlfriend_h2' ? 1 : moveId === 'girlfriend_h3' ? 2 : 3;
      return {
        ...DEFAULT_POSE,
        grounded: idx !== 3,
        airLiftY: idx === 3 ? -16 * whip : 0,
        hipOffsetX: (18 + idx * 3) * snap,
        torsoLean: idx === 2 ? -0.16 : 0.34,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.08,
        fHipAngle: idx === 2 ? 1.8 : 0.78,
        fKneeAngle: idx === 2 ? -0.1 : -0.74,
        flameHands: pri,
        choreoVfx: isDemon ? 'girlfriend_demonic_aura' : 'girlfriend_infernal_sparks',
        expression: isDemon ? 'sinister' : 'determined',
        slashArc: { radius: 104 + idx * 8, startAngle: -1.0, endAngle: 0.9, color: pri, glow: sec, thickness: 11 + idx },
      };
    }
    if (moveId === 'girlfriend_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 10 : 22,
        torsoLean: t < 0.45 ? -0.06 : 0.36,
        fShoulderAngle: 1.54,
        fElbowAngle: 0.1,
        choreoVfx: isDemon ? 'girlfriend_demonic_aura' : 'girlfriend_infernal_sparks',
        expression: 'smirk',
      };
    }
    if (
      moveId === 'girlfriend_projectile' ||
      moveId === 'girlfriend_sp_neu' ||
      moveId === 'girlfriend_exe_neu' ||
      moveId === 'girlfriend_sp_down' ||
      moveId === 'girlfriend_exe_down' ||
      moveId === 'girlfriend_assist'
    ) {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 14 * snap,
        torsoLean: 0.14,
        fShoulderAngle: 1.54,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.52,
        flameHands: pri,
        choreoVfx: isDemon ? 'girlfriend_demonic_aura' : 'girlfriend_infernal_sparks',
        expression: isDemon ? 'sinister' : 'smirk',
        slashArc: { radius: 102, startAngle: -0.9, endAngle: 0.85, color: pri, glow: sec, thickness: 11 },
      };
    }
    if (moveId === 'girlfriend_sp_fwd' || moveId === 'girlfriend_exe_fwd') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28 * whip,
        torsoLean: 0.42,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.78,
        bElbowAngle: 0.88,
        flameHands: pri,
        choreoVfx: isDemon ? 'girlfriend_demonic_aura' : 'girlfriend_infernal_sparks',
        expression: isDemon ? 'sinister' : 'determined',
        slashArc: { radius: 120, startAngle: -1.1, endAngle: 0.9, color: '#fca5a5', glow: pri, thickness: 14 },
      };
    }
    if (moveId === 'girlfriend_sp_back' || moveId === 'girlfriend_exe_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.08,
        fShoulderAngle: 0.92,
        fElbowAngle: 1.88,
        bShoulderAngle: 0.62,
        bElbowAngle: 1.94,
        flameHands: pri,
        choreoVfx: isDemon ? 'girlfriend_demonic_aura' : 'girlfriend_infernal_sparks',
        expression: 'smirk',
      };
    }
    if (moveId === 'girlfriend_sp_up' || moveId === 'girlfriend_exe_up') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -48 * whip,
        torsoLean: -0.14,
        fShoulderAngle: 2.58,
        fElbowAngle: 0.14,
        fHipAngle: 1.16,
        fKneeAngle: -1.26,
        flameHands: pri,
        choreoVfx: isDemon ? 'girlfriend_demonic_aura' : 'girlfriend_infernal_sparks',
        expression: isDemon ? 'sinister' : 'determined',
        slashArc: { radius: 118, startAngle: 0.4, endAngle: -2.1, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (moveId === 'girlfriend_super_1' || moveId === 'girlfriend_super_2' || moveId === 'girlfriend_super_3' || moveId === 'girlfriend_tag_combo') {
      const flurry = Math.sin(t * Math.PI * 8);
      return {
        ...DEFAULT_POSE,
        grounded: moveId !== 'girlfriend_super_3' || t > 0.78,
        airLiftY: moveId === 'girlfriend_super_3' ? -24 * whip : 0,
        hipOffsetX: 22,
        torsoLean: moveId === 'girlfriend_super_3' ? -0.12 : 0.28,
        fShoulderAngle: moveId === 'girlfriend_super_3' ? 2.26 : 1.52 + flurry * 0.42,
        fElbowAngle: moveId === 'girlfriend_super_3' ? 0.26 : 0.12,
        bShoulderAngle: moveId === 'girlfriend_super_3' ? -1.86 : 1.16 - flurry * 0.36,
        bElbowAngle: 0.28,
        flameHands: pri,
        choreoVfx: 'girlfriend_demonic_aura',
        expression: 'sinister',
        slashArc: { radius: moveId === 'girlfriend_super_3' ? 148 : 134, startAngle: -1.7, endAngle: 1.5, color: '#fca5a5', glow: pri, thickness: 16 },
      };
    }
  }

  // ==================== BOYFRIEND — RHYTHM STRIKER ====================
  if (charId === 'boyfriend') {
    const isExeMove = Boolean(isExe || moveId?.includes('_exe_'));
    const pri = isExeMove ? '#22d3ee' : '#38bdf8';
    const sec = isExeMove ? '#facc15' : '#0284c7';
    const snap = Math.sin(clamp01(t * 1.35) * Math.PI * 0.78);
    const whip = Math.sin(t * Math.PI);

    if (moveId === 'boyfriend_l1' || moveId === 'boyfriend_l2' || moveId === 'boyfriend_l3' || moveId === 'boyfriend_l4') {
      const idx = moveId === 'boyfriend_l1' ? 0 : moveId === 'boyfriend_l2' ? 1 : moveId === 'boyfriend_l3' ? 2 : 3;
      const isKick = idx === 2 || (idx === 3 && t > 0.45 && t < 0.78);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (14 + idx * 3) * snap,
        torsoLean: isKick ? -0.14 : 0.26,
        fShoulderAngle: isKick ? 0.38 : lerp(0.48, 1.5, snap) + (idx === 3 ? Math.sin(t * Math.PI * 6) * 0.24 : 0),
        fElbowAngle: isKick ? 1.62 : 0.1,
        bShoulderAngle: -0.28,
        bElbowAngle: 1.72,
        fHipAngle: isKick ? lerp(0.55, 1.78, snap) : 0.58,
        fKneeAngle: isKick ? -0.1 : -0.54,
        bHipAngle: -0.44,
        bKneeAngle: -0.16,
        flameHands: isExeMove || idx === 3 ? pri : undefined,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: idx === 3 ? 'determined' : 'smirk',
        slashArc: idx >= 2 ? { radius: 96, startAngle: -1.0, endAngle: 0.85, color: pri, glow: sec, thickness: 10 } : undefined,
      };
    }
    if (moveId === 'boyfriend_al1' || moveId === 'boyfriend_al2') {
      const fin = moveId === 'boyfriend_al2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -36,
        torsoLean: fin ? 0.36 : 0.22,
        fShoulderAngle: fin ? 0.94 : 1.5,
        fElbowAngle: 0.14,
        fHipAngle: fin ? 1.76 : 1.08,
        fKneeAngle: fin ? -0.12 : -1.18,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'determined',
        slashArc: fin ? { radius: 100, startAngle: -1.2, endAngle: 1.0, color: pri, glow: sec, thickness: 11 } : undefined,
      };
    }
    if (moveId === 'boyfriend_h1' || moveId === 'boyfriend_h2' || moveId === 'boyfriend_h3' || moveId === 'boyfriend_h4') {
      const idx = moveId === 'boyfriend_h1' ? 0 : moveId === 'boyfriend_h2' ? 1 : moveId === 'boyfriend_h3' ? 2 : 3;
      return {
        ...DEFAULT_POSE,
        grounded: idx !== 3,
        airLiftY: idx === 3 ? -16 * whip : 0,
        hipOffsetX: (18 + idx * 3) * snap,
        torsoLean: idx === 2 ? -0.16 : idx === 3 ? -0.1 : 0.34,
        fShoulderAngle: idx === 3 ? 2.48 : 1.54,
        fElbowAngle: idx === 3 ? 0.16 : 0.08,
        fHipAngle: idx === 1 ? 1.48 : idx === 2 ? 1.82 : 0.78,
        fKneeAngle: idx === 1 || idx === 2 ? -0.1 : -0.74,
        flameHands: pri,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'determined',
        slashArc: { radius: 102 + idx * 8, startAngle: idx === 3 ? 0.4 : -1.0, endAngle: idx === 3 ? -1.9 : 0.9, color: pri, glow: sec, thickness: 11 + idx },
      };
    }
    if (moveId === 'boyfriend_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: t < 0.45 ? 10 : 22,
        torsoLean: t < 0.45 ? 0.16 : 0.38,
        fShoulderAngle: 1.54,
        fElbowAngle: 0.1,
        bShoulderAngle: 1.32,
        bElbowAngle: 0.18,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'playful_smile',
      };
    }
    if (
      moveId === 'boyfriend_projectile' ||
      moveId === 'boyfriend_sp_neu' ||
      moveId === 'boyfriend_exe_neu' ||
      moveId === 'boyfriend_sp_down' ||
      moveId === 'boyfriend_exe_down' ||
      moveId === 'boyfriend_assist'
    ) {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 * snap,
        torsoLean: 0.18,
        fShoulderAngle: 1.54,
        fElbowAngle: 0.12,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.5,
        flameHands: pri,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'smirk',
        slashArc: { radius: 102, startAngle: -0.9, endAngle: 0.85, color: pri, glow: sec, thickness: 11 },
      };
    }
    if (moveId === 'boyfriend_sp_fwd' || moveId === 'boyfriend_exe_fwd') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28 * whip,
        torsoLean: 0.42,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.78,
        bElbowAngle: 0.88,
        flameHands: pri,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'determined',
        slashArc: { radius: 120, startAngle: -1.1, endAngle: 0.9, color: '#e0f2fe', glow: pri, thickness: 13 },
      };
    }
    if (moveId === 'boyfriend_sp_back' || moveId === 'boyfriend_exe_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.08,
        fShoulderAngle: 0.92,
        fElbowAngle: 1.88,
        bShoulderAngle: 0.6,
        bElbowAngle: 1.94,
        flameHands: pri,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'smirk',
      };
    }
    if (moveId === 'boyfriend_sp_up' || moveId === 'boyfriend_exe_up') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -48 * whip,
        torsoLean: -0.14,
        fShoulderAngle: 2.58,
        fElbowAngle: 0.12,
        fHipAngle: 1.16,
        fKneeAngle: -1.26,
        flameHands: pri,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'determined',
        slashArc: { radius: 116, startAngle: 0.4, endAngle: -2.1, color: pri, glow: sec, thickness: 13 },
      };
    }
    if (
      moveId === 'boyfriend_super_1' ||
      moveId === 'boyfriend_super_2' ||
      moveId === 'boyfriend_super_3' ||
      moveId === 'boyfriend_exe_ultimate' ||
      moveId === 'boyfriend_tag_combo'
    ) {
      const flurry = Math.sin(t * Math.PI * 8);
      const isFin = moveId === 'boyfriend_super_3' || moveId === 'boyfriend_exe_ultimate';
      return {
        ...DEFAULT_POSE,
        grounded: !isFin || t > 0.78,
        airLiftY: isFin ? -22 * whip : 0,
        hipOffsetX: 24,
        torsoLean: isFin ? 0.18 : 0.34,
        fShoulderAngle: isFin ? 1.56 : 1.5 + flurry * 0.46,
        fElbowAngle: 0.12,
        bShoulderAngle: isFin ? 1.24 : 1.16 - flurry * 0.4,
        bElbowAngle: 0.24,
        flameHands: pri,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'determined',
        slashArc: { radius: isFin ? 148 : 134, startAngle: -1.7, endAngle: 1.5, color: '#ffffff', glow: pri, thickness: isFin ? 18 : 15 },
      };
    }
  }

  if (charId === 'robert') {
    const pri = isExe ? '#dc2626' : '#ef4444';
    const vfx = isExe ? 'robert_true_form_aura' : 'robert_red_blast_sparks';
    const p = clamp01(t);
    const snap = p < 0.25 ? p / 0.25 : p < 0.65 ? 1 : 1 - (p - 0.65) / 0.35;
    const whip = Math.sin(p * Math.PI);

    // 10-hit Light Combo — Redline Assault
    if (moveId === 'robert_l1' || moveId === 'robert_l2' || moveId === 'robert_l3' || moveId === 'robert_l4') {
      const idx = moveId === 'robert_l1' ? 0 : moveId === 'robert_l2' ? 1 : moveId === 'robert_l3' ? 2 : 3;
      const isFin = idx === 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: idx * 4 + snap * 14,
        torsoLean: 0.14 + snap * (isFin ? 0.2 : 0.16),
        fShoulderAngle: idx === 1 ? 1.15 : 0.4 + snap * 1.18,
        fElbowAngle: isFin ? 0.08 : 1.3 - snap * 1.18,
        bShoulderAngle: idx === 1 ? 0.4 + snap * 1.12 : -0.22,
        bElbowAngle: 1.55 - (idx === 1 ? snap * 1.25 : 0),
        fHipAngle: idx === 2 ? 0.35 + snap * 0.88 : 0.4,
        fKneeAngle: idx === 2 ? -0.35 + snap * 0.3 : -0.32,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        flameHands: isExe || isFin ? pri : undefined,
        choreoVfx: isExe || isFin ? vfx : undefined,
        expression: isExe ? 'sinister' : isFin ? 'smirk' : 'determined',
        slashArc: isFin
          ? { radius: 108, startAngle: -1.1, endAngle: 1.1, color: '#ffffff', glow: pri, thickness: 13 }
          : undefined,
      };
    }
    // 5-hit Air Combo — Red Sky Assault
    if (moveId === 'robert_al1' || moveId === 'robert_al2') {
      const fin = moveId === 'robert_al2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -22 - whip * 18,
        torsoLean: fin ? 0.28 : 0.16,
        fShoulderAngle: 0.5 + snap * 1.12,
        fElbowAngle: 1.0 - snap * 0.9,
        bShoulderAngle: -0.3,
        bElbowAngle: 1.3,
        fHipAngle: fin ? 1.18 * snap : 0.72,
        fKneeAngle: fin ? -0.1 : -1.1,
        bHipAngle: -0.42,
        bKneeAngle: -0.65,
        flameHands: isExe || fin ? pri : undefined,
        choreoVfx: isExe || fin ? vfx : undefined,
        expression: isExe ? 'sinister' : 'determined',
        slashArc: fin
          ? { radius: 102, startAngle: -1.2, endAngle: 1.2, color: '#ffffff', glow: pri, thickness: 12 }
          : undefined,
      };
    }
    // 10-hit Heavy Combo — Impostor Execution
    if (moveId === 'robert_h1' || moveId === 'robert_h2' || moveId === 'robert_h3' || moveId === 'robert_h4') {
      const idx = moveId === 'robert_h1' ? 0 : moveId === 'robert_h2' ? 1 : moveId === 'robert_h3' ? 2 : 3;
      const isFin = idx === 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: idx * 5 + snap * 18,
        torsoLean: 0.18 + snap * (isFin ? 0.24 : 0.16),
        fShoulderAngle: 0.45 + snap * 1.22,
        fElbowAngle: isFin ? 0.06 : 1.2 - snap * 1.08,
        bShoulderAngle: -0.28 + (idx === 1 ? snap * 0.8 : 0),
        bElbowAngle: 1.4,
        fHipAngle: idx === 1 ? 0.95 * snap : 0.44,
        fKneeAngle: idx === 1 ? -0.2 : -0.36,
        bHipAngle: -0.4,
        bKneeAngle: -0.16,
        flameHands: isExe || isFin ? pri : undefined,
        choreoVfx: isExe || isFin ? vfx : undefined,
        expression: isExe ? 'sinister' : 'determined',
        slashArc:
          idx >= 2
            ? { radius: isFin ? 124 : 98, startAngle: -1.4, endAngle: 1.2, color: '#ffffff', glow: pri, thickness: isFin ? 15 : 12 }
            : undefined,
      };
    }
    // Throw — Impostor Takedown
    if (moveId === 'robert_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: snap * 22,
        torsoLean: 0.24 * whip,
        fShoulderAngle: 1.38 * snap,
        fElbowAngle: 0.28,
        bShoulderAngle: 0.82 * snap,
        bElbowAngle: 0.42,
        fHipAngle: 0.56,
        fKneeAngle: -0.28,
        choreoVfx: isExe ? vfx : undefined,
        expression: isExe ? 'sinister' : 'smirk',
      };
    }
    // Projectile / Neutral / Down / Assist — Bullet or True Form Crimson Blast / Inferno Pulse
    if (
      moveId === 'robert_projectile' ||
      moveId === 'robert_sp_neutral' ||
      moveId === 'robert_exe_sp_neutral' ||
      moveId === 'robert_sp_down' ||
      moveId === 'robert_exe_sp_down' ||
      moveId === 'robert_assist'
    ) {
      const isDown = moveId === 'robert_sp_down' || moveId === 'robert_exe_sp_down';
      return {
        ...DEFAULT_POSE,
        hipOffsetX: snap * (isDown ? 12 : 8),
        torsoLean: isDown ? (isExe ? 0.08 : 0.26) : 0.1 + snap * 0.08,
        fShoulderAngle: isDown && !isExe ? 0.72 : 1.56,
        fElbowAngle: isDown && isExe ? 1.1 - snap * 0.9 : 0.06,
        bShoulderAngle: isDown && isExe ? -1.4 : -0.24,
        bElbowAngle: 1.2,
        fHipAngle: isDown && !isExe ? 0.95 * snap : 0.42,
        fKneeAngle: isDown && !isExe ? -0.18 : -0.34,
        bHipAngle: -0.38,
        bKneeAngle: -0.16,
        flameHands: isExe ? pri : undefined,
        choreoVfx: isExe || isDown ? vfx : undefined,
        expression: isExe ? 'sinister' : 'determined',
        slashArc: isDown
          ? { radius: isExe ? 132 : 96, startAngle: -1.6, endAngle: 1.6, color: '#ffffff', glow: pri, thickness: isExe ? 14 : 10 }
          : undefined,
      };
    }
    // Forward Special — Redline Rush / EXE Redline Rush
    if (moveId === 'robert_sp_forward' || moveId === 'robert_exe_sp_forward') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: snap * 26,
        torsoLean: 0.34 * snap,
        fShoulderAngle: 1.48 * snap,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.45,
        bElbowAngle: 1.35,
        fHipAngle: 0.78 * snap,
        fKneeAngle: -0.46,
        bHipAngle: -0.62,
        bKneeAngle: -0.24,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'determined',
        slashArc: { radius: 118, startAngle: -1.2, endAngle: 1.1, color: '#ffffff', glow: pri, thickness: 13 },
      };
    }
    // Back Special — Tactical Counter / True Form Counter
    if (moveId === 'robert_sp_back' || moveId === 'robert_exe_sp_back') {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.14,
        fShoulderAngle: 0.76,
        fElbowAngle: 1.38,
        bShoulderAngle: -0.62,
        bElbowAngle: 1.24,
        fHipAngle: 0.38,
        fKneeAngle: -0.36,
        bHipAngle: -0.38,
        bKneeAngle: -0.18,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'cold_confident',
      };
    }
    // Up Special — Red Breaker / Crimson Wing Breaker
    if (moveId === 'robert_sp_up' || moveId === 'robert_exe_sp_up') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -46 * whip,
        torsoLean: -0.14,
        fShoulderAngle: 2.38 * snap,
        fElbowAngle: 0.16,
        bShoulderAngle: -0.36,
        bElbowAngle: 1.32,
        fHipAngle: 0.85,
        fKneeAngle: -0.92,
        bHipAngle: -0.35,
        bKneeAngle: -0.28,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'determined',
        slashArc: { radius: 122, startAngle: -2.2, endAngle: 0.2, color: '#ffffff', glow: pri, thickness: 14 },
      };
    }
    // Supers, Normal Ultimate, EXE Ultimate & Tag Combo
    if (
      moveId === 'robert_super_1' ||
      moveId === 'robert_super_2' ||
      moveId === 'robert_super_3' ||
      moveId === 'robert_exe_ultimate' ||
      moveId === 'robert_tag_combo'
    ) {
      const flurry = Math.sin(t * Math.PI * 8);
      const isFin = moveId === 'robert_super_3' || moveId === 'robert_exe_ultimate';
      return {
        ...DEFAULT_POSE,
        grounded: !isFin || t > 0.78,
        airLiftY: isFin ? -26 * whip : 0,
        hipOffsetX: 22,
        torsoLean: isFin ? 0.16 : 0.3,
        fShoulderAngle: isFin ? 1.56 : 1.48 + flurry * 0.44,
        fElbowAngle: 0.1,
        bShoulderAngle: isFin ? 1.24 : 1.12 - flurry * 0.38,
        bElbowAngle: 0.22,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'determined',
        slashArc: { radius: isFin ? 154 : 134, startAngle: -1.7, endAngle: 1.5, color: '#ffffff', glow: pri, thickness: isFin ? 19 : 15 },
      };
    }
  }

  if (charId === 'mitori') {
    const pri = isExe ? '#22c55e' : '#4ade80';
    const vfx = isExe ? 'mitori_true_form_aura' : 'mitori_green_blast_sparks';
    const p = clamp01(t);
    const whip = Math.sin(p * Math.PI);

    // Normal Attack — Green Rush Assault (10-hit: 2+2+3+3; knife ONLY in l4)
    if (moveId === 'mitori_l1' || moveId === 'mitori_l2' || moveId === 'mitori_l3' || moveId === 'mitori_l4') {
      const idx = moveId === 'mitori_l1' ? 0 : moveId === 'mitori_l2' ? 1 : moveId === 'mitori_l3' ? 2 : 3;
      const isFin = idx === 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 12 + idx * 5,
        torsoLean: 0.24 + idx * 0.05,
        fShoulderAngle: idx === 1 ? 1.54 : isFin ? 1.66 : 1.44,
        fElbowAngle: isFin ? 0.06 : 0.14,
        bShoulderAngle: idx % 2 === 0 ? -0.45 : 1.32,
        bElbowAngle: 1.25,
        fHipAngle: idx === 2 ? 1.18 : 0.46,
        fKneeAngle: idx === 2 ? -0.14 : -0.32,
        bHipAngle: -0.46,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : isFin ? 'smirk' : 'determined',
        slashArc: isFin || isExe
          ? { radius: isFin ? 128 : 98, startAngle: -1.45, endAngle: 1.05, color: '#ffffff', glow: pri, thickness: isFin ? 14 : 9 }
          : undefined,
      };
    }
    // Air Combo — Green Sky Assault (5-hit: 2+3; knife ONLY in al2)
    if (moveId === 'mitori_al1' || moveId === 'mitori_al2') {
      const fin = moveId === 'mitori_al2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -22 - whip * 12,
        hipOffsetX: 14,
        torsoLean: fin ? 0.34 : 0.18,
        fShoulderAngle: fin ? 1.64 : 1.38,
        fElbowAngle: 0.1,
        bShoulderAngle: -0.58,
        bElbowAngle: 0.85,
        fHipAngle: fin ? 0.92 : 0.56,
        fKneeAngle: -0.42,
        bHipAngle: -0.32,
        bKneeAngle: -0.82,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'determined',
        slashArc: fin || isExe
          ? { radius: 118, startAngle: -1.5, endAngle: 1.25, color: '#ffffff', glow: pri, thickness: 13 }
          : undefined,
      };
    }
    // Heavy Combo — Psychotic Green Execution (10-hit: 2+2+3+3; knife ONLY in h4)
    if (moveId === 'mitori_h1' || moveId === 'mitori_h2' || moveId === 'mitori_h3' || moveId === 'mitori_h4') {
      const idx = moveId === 'mitori_h1' ? 0 : moveId === 'mitori_h2' ? 1 : moveId === 'mitori_h3' ? 2 : 3;
      const isFin = idx === 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 15 + idx * 5,
        torsoLean: idx === 2 ? -0.14 : 0.3 + idx * 0.04,
        fShoulderAngle: isFin ? 1.68 : idx === 2 ? 1.72 : 1.36,
        fElbowAngle: 0.08,
        bShoulderAngle: idx === 1 ? 1.24 : -0.62,
        bElbowAngle: 0.82,
        fHipAngle: idx === 2 ? 1.28 : 0.56,
        fKneeAngle: idx === 2 ? -0.1 : -0.34,
        bHipAngle: -0.48,
        bKneeAngle: -0.12,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe || isFin ? 'sinister' : 'determined',
        slashArc: isFin || idx === 2 || isExe
          ? { radius: isFin ? 142 : 108, startAngle: -1.65, endAngle: 1.35, color: '#ffffff', glow: pri, thickness: isFin ? 16 : 11 }
          : undefined,
      };
    }
    // Single Throw — Green Imposter Takedown
    if (moveId === 'mitori_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18,
        torsoLean: 0.34,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.14,
        bShoulderAngle: 0.82,
        bElbowAngle: 0.5,
        fHipAngle: 0.58,
        fKneeAngle: -0.26,
        bHipAngle: -0.46,
        bKneeAngle: -0.12,
        flameHands: pri,
        choreoVfx: vfx,
        expression: 'sinister',
      };
    }
    // Projectile / Knife Feint / Green Sweep / Demonic Green Pulse / Assist
    if (
      moveId === 'mitori_projectile' ||
      moveId === 'mitori_sp_neutral' ||
      moveId === 'mitori_exe_sp_neutral' ||
      moveId === 'mitori_sp_down' ||
      moveId === 'mitori_exe_sp_down' ||
      moveId === 'mitori_assist'
    ) {
      const isDown = moveId === 'mitori_sp_down' || moveId === 'mitori_exe_sp_down';
      return {
        ...DEFAULT_POSE,
        hipOffsetX: isDown ? 8 : 16,
        torsoLean: isDown ? 0.44 : 0.14,
        fShoulderAngle: isDown ? 0.92 : 1.54,
        fElbowAngle: 0.1,
        bShoulderAngle: -0.32,
        bElbowAngle: 1.56,
        fHipAngle: isDown ? 0.96 : 0.42,
        fKneeAngle: isDown ? -0.68 : -0.28,
        bHipAngle: isDown ? -0.78 : -0.34,
        bKneeAngle: -0.16,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'smirk',
        slashArc: { radius: isDown ? 114 : 96, startAngle: -1.1, endAngle: 1.0, color: '#bbf7d0', glow: pri, thickness: isDown ? 13 : 9 },
      };
    }
    // Forward Special — Green Rush / True Form Green Rush
    if (moveId === 'mitori_sp_forward' || moveId === 'mitori_exe_sp_forward') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28,
        torsoLean: 0.46,
        fShoulderAngle: 1.66,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.82,
        bElbowAngle: 0.45,
        fHipAngle: 0.72,
        fKneeAngle: -0.36,
        bHipAngle: -0.64,
        bKneeAngle: -0.12,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'determined',
        slashArc: { radius: 132, startAngle: -0.95, endAngle: 0.95, color: '#ffffff', glow: pri, thickness: 14 },
      };
    }
    // Back Special — Psycho Counter / True Form Counter
    if (moveId === 'mitori_sp_back' || moveId === 'mitori_exe_sp_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -4,
        torsoLean: -0.12,
        fShoulderAngle: 0.95,
        fElbowAngle: 1.38,
        bShoulderAngle: -0.45,
        bElbowAngle: 1.65,
        fHipAngle: 0.38,
        fKneeAngle: -0.28,
        bHipAngle: -0.42,
        bKneeAngle: -0.14,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'smirk',
      };
    }
    // Up Special — Green Breaker / Green Wing Breaker
    if (moveId === 'mitori_sp_up' || moveId === 'mitori_exe_sp_up') {
      return {
        ...DEFAULT_POSE,
        grounded: t > 0.74,
        airLiftY: -36 * whip,
        hipOffsetX: 12,
        torsoLean: -0.12,
        fShoulderAngle: 2.38,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.42,
        bElbowAngle: 0.95,
        fHipAngle: 0.85,
        fKneeAngle: -0.78,
        bHipAngle: -0.34,
        bKneeAngle: -0.28,
        flameHands: pri,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'determined',
        slashArc: { radius: 124, startAngle: -2.2, endAngle: 0.2, color: '#ffffff', glow: pri, thickness: 14 },
      };
    }
    // Supers, Half-Transformed Ultimate, EXE Ultimate & Tag Combo
    if (
      moveId === 'mitori_super_1' ||
      moveId === 'mitori_super_2' ||
      moveId === 'mitori_super_3' ||
      moveId === 'mitori_exe_ultimate' ||
      moveId === 'mitori_tag_combo'
    ) {
      const flurry = Math.sin(t * Math.PI * 8);
      const isHalfUlt = moveId === 'mitori_super_3';
      const isFin = isHalfUlt || moveId === 'mitori_exe_ultimate';
      return {
        ...DEFAULT_POSE,
        grounded: !isFin || t > 0.78,
        airLiftY: isFin ? -28 * whip : 0,
        hipOffsetX: 24,
        torsoLean: isFin ? 0.18 : 0.3,
        fShoulderAngle: isFin ? 1.58 : 1.48 + flurry * 0.44,
        fElbowAngle: 0.08,
        bShoulderAngle: isFin ? 1.18 : 1.12 - flurry * 0.38,
        bElbowAngle: 0.22,
        flameHands: isHalfUlt ? '#ec4899' : pri,
        choreoVfx: isHalfUlt || isExe ? 'mitori_true_form_aura' : vfx,
        expression: 'sinister',
        slashArc: {
          radius: isFin ? 158 : 134,
          startAngle: -1.75,
          endAngle: 1.55,
          color: '#ffffff',
          glow: isHalfUlt ? '#ec4899' : pri,
          thickness: isFin ? 20 : 15,
        },
      };
    }
  }

  // Dillaw (Yellow Human Crewmate) — Adaptive Martial Arts + Improvised Weapon Combat
  // Full Power keeps Dillaw's EXACT original body/outfit/hair with golden electrical aura & glowing eyes (NO physical transformation!).
  if (charId === 'dillaw') {
    const pri = isExe ? '#fde047' : '#facc15';
    const vfx = isExe ? 'dillaw_full_power_aura' : 'dillaw_electric_sparks';
    const p = clamp01(t);
    const whip = Math.sin(p * Math.PI);

    // 10-Hit Light Combo — Yellow Rush (l1..l4; tool ONLY in l4 hit 9)
    if (moveId === 'dillaw_l1' || moveId === 'dillaw_l2' || moveId === 'dillaw_l3' || moveId === 'dillaw_l4') {
      const idx = moveId === 'dillaw_l1' ? 0 : moveId === 'dillaw_l2' ? 1 : moveId === 'dillaw_l3' ? 2 : 3;
      const isFin = idx === 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (idx === 1 ? 16 : isFin ? 22 : 12) + whip * (isFin ? 12 : 8),
        torsoLean: idx === 2 ? -0.1 : 0.24 + idx * 0.04,
        fShoulderAngle: idx === 2 ? 1.56 : isFin ? 1.66 : idx === 0 ? 1.48 : 1.18,
        fElbowAngle: idx === 1 ? 0.85 : 0.1,
        bShoulderAngle: idx === 0 ? 1.28 : -0.58,
        bElbowAngle: idx === 0 ? 0.18 : 1.48,
        fHipAngle: idx === 1 ? 1.05 : idx === 2 ? 1.18 : 0.48,
        fKneeAngle: idx === 1 ? -1.18 : idx === 2 ? -0.14 : -0.32,
        bHipAngle: -0.44,
        bKneeAngle: -0.14,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: isExe || isFin ? 'determined' : 'neutral',
        slashArc: isFin || isExe
          ? { radius: isFin ? 128 : 96, startAngle: -1.45, endAngle: 1.15, color: '#fefce8', glow: pri, thickness: isFin ? 14 : 9 }
          : undefined,
      };
    }

    // 5-Hit Air Combo — Yellow Sky Assault (al1..al2; tool ONLY in al2 hit 5)
    if (moveId === 'dillaw_al1' || moveId === 'dillaw_al2') {
      const isFin = moveId === 'dillaw_al2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -18,
        hipOffsetX: isFin ? 14 : 10,
        torsoLean: isFin ? 0.34 : 0.18,
        fShoulderAngle: isFin ? 1.92 : 1.54,
        fElbowAngle: 0.12,
        bShoulderAngle: isFin ? -0.68 : 1.2,
        bElbowAngle: 0.45,
        fHipAngle: isFin ? 1.15 : 0.72,
        fKneeAngle: isFin ? -0.24 : -0.82,
        bHipAngle: -0.52,
        bKneeAngle: -0.45,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: 'determined',
        slashArc: isFin || isExe
          ? { radius: 118, startAngle: -0.75, endAngle: 1.55, color: '#fefce8', glow: pri, thickness: 12 }
          : undefined,
      };
    }

    // 10-Hit Heavy Combo — Tactical Breakdown (h1..h4; tool ONLY in h4 hit 8)
    if (moveId === 'dillaw_h1' || moveId === 'dillaw_h2' || moveId === 'dillaw_h3' || moveId === 'dillaw_h4') {
      const idx = moveId === 'dillaw_h1' ? 0 : moveId === 'dillaw_h2' ? 1 : moveId === 'dillaw_h3' ? 2 : 3;
      const isFin = idx === 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 + idx * 4 + whip * 8,
        torsoLean: idx === 2 ? -0.14 : 0.28 + idx * 0.04,
        fShoulderAngle: isFin ? 1.7 : idx === 2 ? 1.6 : 1.38,
        fElbowAngle: idx === 1 ? 0.52 : 0.08,
        bShoulderAngle: idx === 1 ? 1.15 : -0.64,
        bElbowAngle: 0.85,
        fHipAngle: idx === 2 ? 1.26 : 0.54,
        fKneeAngle: idx === 2 ? -0.12 : -0.34,
        bHipAngle: -0.48,
        bKneeAngle: -0.12,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: 'determined',
        slashArc: isFin || idx === 2 || isExe
          ? { radius: isFin ? 140 : 106, startAngle: -1.6, endAngle: 1.3, color: '#fefce8', glow: pri, thickness: isFin ? 15 : 10 }
          : undefined,
      };
    }

    // Single Throw — Crew Takedown
    if (moveId === 'dillaw_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18,
        torsoLean: 0.32,
        fShoulderAngle: 1.58,
        fElbowAngle: 0.14,
        bShoulderAngle: 0.84,
        bElbowAngle: 0.48,
        fHipAngle: 0.56,
        fKneeAngle: -0.26,
        bHipAngle: -0.46,
        bKneeAngle: -0.12,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: 'determined',
      };
    }

    // Tool Toss / Golden Crew Breaker / Yellow Sweep / Golden Yellow Sweep / Crew Assist
    if (
      moveId === 'dillaw_projectile' ||
      moveId === 'dillaw_sp_neutral' ||
      moveId === 'dillaw_exe_sp_neutral' ||
      moveId === 'dillaw_sp_down' ||
      moveId === 'dillaw_exe_sp_down' ||
      moveId === 'dillaw_assist'
    ) {
      const isDown = moveId === 'dillaw_sp_down' || moveId === 'dillaw_exe_sp_down';
      return {
        ...DEFAULT_POSE,
        hipOffsetX: isDown ? 8 : 16,
        torsoLean: isDown ? 0.42 : 0.14,
        fShoulderAngle: isDown ? 0.94 : 1.54,
        fElbowAngle: 0.1,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.54,
        fHipAngle: isDown ? 0.96 : 0.42,
        fKneeAngle: isDown ? -0.68 : -0.26,
        bHipAngle: isDown ? -0.76 : -0.34,
        bKneeAngle: -0.14,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: 'determined',
        slashArc: isDown || isExe
          ? { radius: isDown ? 112 : 94, startAngle: -1.05, endAngle: 1.0, color: '#fef9c3', glow: pri, thickness: isDown ? 12 : 9 }
          : undefined,
      };
    }

    // Forward Special — Yellow Rush / Golden Thunder Rush
    if (moveId === 'dillaw_sp_forward' || moveId === 'dillaw_exe_sp_forward') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28,
        torsoLean: 0.44,
        fShoulderAngle: 1.64,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.8,
        bElbowAngle: 0.46,
        fHipAngle: 0.72,
        fKneeAngle: -0.36,
        bHipAngle: -0.64,
        bKneeAngle: -0.12,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: 'determined',
        slashArc: { radius: 130, startAngle: -0.95, endAngle: 0.95, color: '#fefce8', glow: pri, thickness: isExe ? 15 : 11 },
      };
    }

    // Back Special — Tactical Counter / Golden Tactical Counter
    if (moveId === 'dillaw_sp_back' || moveId === 'dillaw_exe_sp_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -4,
        torsoLean: -0.1,
        fShoulderAngle: 0.96,
        fElbowAngle: 1.38,
        bShoulderAngle: -0.44,
        bElbowAngle: 1.64,
        fHipAngle: 0.38,
        fKneeAngle: -0.28,
        bHipAngle: -0.42,
        bKneeAngle: -0.14,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: 'determined',
      };
    }

    // Up Special — Tool Breaker / Golden Thunder Break
    if (moveId === 'dillaw_sp_up' || moveId === 'dillaw_exe_sp_up') {
      return {
        ...DEFAULT_POSE,
        grounded: t > 0.74,
        airLiftY: -36 * whip,
        hipOffsetX: 12,
        torsoLean: -0.12,
        fShoulderAngle: 2.36,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.42,
        bElbowAngle: 0.95,
        fHipAngle: 0.84,
        fKneeAngle: -0.78,
        bHipAngle: -0.34,
        bKneeAngle: -0.28,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: 'determined',
        slashArc: { radius: 124, startAngle: -2.2, endAngle: 0.2, color: '#fefce8', glow: pri, thickness: isExe ? 15 : 12 },
      };
    }

    // Supers, Normal Ultimate, Golden Crew's Final Judgment & Crew Duo Takedown
    if (
      moveId === 'dillaw_super_1' ||
      moveId === 'dillaw_super_2' ||
      moveId === 'dillaw_super_3' ||
      moveId === 'dillaw_exe_ultimate' ||
      moveId === 'dillaw_tag_combo'
    ) {
      const flurry = Math.sin(t * Math.PI * 8);
      const isFin = moveId === 'dillaw_super_3' || moveId === 'dillaw_exe_ultimate';
      const isGoldenUlt = moveId === 'dillaw_exe_ultimate';
      return {
        ...DEFAULT_POSE,
        grounded: !isFin || t > 0.78,
        airLiftY: isFin ? -26 * whip : 0,
        hipOffsetX: 22,
        torsoLean: isFin ? 0.18 : 0.28,
        fShoulderAngle: isFin ? 1.56 : 1.46 + flurry * 0.42,
        fElbowAngle: 0.08,
        bShoulderAngle: isFin ? 1.18 : 1.12 - flurry * 0.36,
        bElbowAngle: 0.22,
        flameHands: isGoldenUlt || isFin || isExe ? pri : undefined,
        choreoVfx: isGoldenUlt || isExe ? 'dillaw_full_power_aura' : vfx,
        expression: 'determined',
        slashArc: {
          radius: isFin ? 156 : 132,
          startAngle: -1.7,
          endAngle: 1.5,
          color: '#fefce8',
          glow: pri,
          thickness: isFin ? 18 : 14,
        },
      };
    }
  }

  // Pinku (Pink Shadow Duelist) — Agile Martial Arts + Precision Knife Combat
  // Yangire Activated keeps Pinku's EXACT original body/outfit/hair with glowing crimson eyes, wide unsettling smile, dark pink/crimson aura & knife (NO mutation!).
  if (charId === 'pinku') {
    const pri = isExe ? '#dc2626' : '#f472b6';
    const glowCore = isExe ? '#fecdd3' : '#fce7f3';
    const vfx = isExe ? 'pinku_yangire_aura' : 'pinku_sparks';
    const expr = isExe ? 'unsettling_smile' : 'determined';
    const p = clamp01(t);
    const whip = Math.sin(p * Math.PI);

    // 10-Hit Light Combo — Pink Rush (l1..l4; Normal knife ONLY in l4 hit 9)
    if (moveId === 'pinku_l1' || moveId === 'pinku_l2' || moveId === 'pinku_l3' || moveId === 'pinku_l4') {
      const idx = moveId === 'pinku_l1' ? 0 : moveId === 'pinku_l2' ? 1 : moveId === 'pinku_l3' ? 2 : 3;
      const isFin = idx === 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (idx === 1 ? 18 : isFin ? 24 : 13) + whip * (isFin ? 12 : 8),
        torsoLean: idx === 2 ? -0.1 : 0.24 + idx * 0.04,
        fShoulderAngle: idx === 2 ? 1.62 : isFin ? 1.72 : idx === 0 ? 1.52 : 1.22,
        fElbowAngle: idx === 1 ? 0.8 : 0.08,
        bShoulderAngle: idx === 0 ? 1.32 : -0.6,
        bElbowAngle: idx === 0 ? 0.16 : 1.46,
        fHipAngle: idx === 1 ? 1.12 : idx === 2 ? 1.24 : 0.52,
        fKneeAngle: idx === 1 ? -1.16 : idx === 2 ? -0.12 : -0.32,
        bHipAngle: -0.46,
        bKneeAngle: -0.14,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : isFin ? 'determined' : 'playful_smile',
        disturbingSmile: isExe,
        slashArc: isFin || isExe
          ? { radius: isFin ? 126 : 94, startAngle: -1.48, endAngle: 1.18, color: glowCore, glow: pri, thickness: isFin ? 13 : 9 }
          : undefined,
      };
    }

    // 5-Hit Air Combo — Pink Sky Dance (al1..al2; Normal knife ONLY in al2 hit 5)
    if (moveId === 'pinku_al1' || moveId === 'pinku_al2') {
      const isFin = moveId === 'pinku_al2';
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -20,
        hipOffsetX: isFin ? 15 : 10,
        torsoLean: isFin ? 0.36 : 0.18,
        fShoulderAngle: isFin ? 1.96 : 1.56,
        fElbowAngle: 0.1,
        bShoulderAngle: isFin ? -0.7 : 1.22,
        bElbowAngle: 0.44,
        fHipAngle: isFin ? 1.18 : 0.74,
        fKneeAngle: isFin ? -0.22 : -0.8,
        bHipAngle: -0.54,
        bKneeAngle: -0.42,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: expr,
        disturbingSmile: isExe,
        slashArc: isFin || isExe
          ? { radius: 118, startAngle: -0.8, endAngle: 1.58, color: glowCore, glow: pri, thickness: 12 }
          : undefined,
      };
    }

    // 10-Hit Heavy Combo — Deadly Elegance (h1..h4; Normal knife ONLY in h4 hit 8)
    if (moveId === 'pinku_h1' || moveId === 'pinku_h2' || moveId === 'pinku_h3' || moveId === 'pinku_h4') {
      const idx = moveId === 'pinku_h1' ? 0 : moveId === 'pinku_h2' ? 1 : moveId === 'pinku_h3' ? 2 : 3;
      const isFin = idx === 3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 16 + idx * 4 + whip * 9,
        torsoLean: idx === 2 ? -0.14 : 0.28 + idx * 0.04,
        fShoulderAngle: isFin ? 1.74 : idx === 2 ? 1.64 : 1.4,
        fElbowAngle: idx === 1 ? 0.48 : 0.08,
        bShoulderAngle: idx === 1 ? 1.18 : -0.66,
        bElbowAngle: 0.82,
        fHipAngle: idx === 2 ? 1.28 : 0.56,
        fKneeAngle: idx === 2 ? -0.12 : -0.34,
        bHipAngle: -0.48,
        bKneeAngle: -0.12,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'determined',
        disturbingSmile: isExe,
        slashArc: isFin || idx === 2 || isExe
          ? { radius: isFin ? 138 : 104, startAngle: -1.62, endAngle: 1.32, color: glowCore, glow: pri, thickness: isFin ? 15 : 10 }
          : undefined,
      };
    }

    // Single Throw — Pink Surprise (NO knife in Normal Form)
    if (moveId === 'pinku_fthrow') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18,
        torsoLean: 0.32,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.14,
        bShoulderAngle: 0.86,
        bElbowAngle: 0.46,
        fHipAngle: 0.56,
        fKneeAngle: -0.26,
        bHipAngle: -0.46,
        bKneeAngle: -0.12,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: isExe ? 'unsettling_smile' : 'playful_smile',
        disturbingSmile: isExe,
      };
    }

    // Pink Blade / Crimson Blade / Pink Sweep / Yangire Sweep / Pink Assist
    if (
      moveId === 'pinku_projectile' ||
      moveId === 'pinku_sp_neutral' ||
      moveId === 'pinku_exe_sp_neutral' ||
      moveId === 'pinku_sp_down' ||
      moveId === 'pinku_exe_sp_down' ||
      moveId === 'pinku_assist'
    ) {
      const isDown = moveId === 'pinku_sp_down' || moveId === 'pinku_exe_sp_down';
      return {
        ...DEFAULT_POSE,
        hipOffsetX: isDown ? 9 : 17,
        torsoLean: isDown ? 0.44 : 0.14,
        fShoulderAngle: isDown ? 0.96 : 1.56,
        fElbowAngle: 0.1,
        bShoulderAngle: -0.36,
        bElbowAngle: 1.52,
        fHipAngle: isDown ? 1.0 : 0.42,
        fKneeAngle: isDown ? -0.66 : -0.26,
        bHipAngle: isDown ? -0.78 : -0.34,
        bKneeAngle: -0.14,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: expr,
        disturbingSmile: isExe,
        slashArc: isDown || isExe
          ? { radius: isDown ? 112 : 96, startAngle: -1.08, endAngle: 1.02, color: glowCore, glow: pri, thickness: isDown ? 12 : 9 }
          : undefined,
      };
    }

    // Forward Special — Pink Rush / Yangire Pink Rush
    if (moveId === 'pinku_sp_forward' || moveId === 'pinku_exe_sp_forward') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 30,
        torsoLean: 0.46,
        fShoulderAngle: 1.66,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.82,
        bElbowAngle: 0.46,
        fHipAngle: 0.74,
        fKneeAngle: -0.36,
        bHipAngle: -0.66,
        bKneeAngle: -0.12,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: isExe ? 'sinister' : 'determined',
        disturbingSmile: isExe,
        slashArc: { radius: 132, startAngle: -0.96, endAngle: 0.96, color: glowCore, glow: pri, thickness: isExe ? 15 : 11 },
      };
    }

    // Back Special — Playful Counter / Yangire Counter
    if (moveId === 'pinku_sp_back' || moveId === 'pinku_exe_sp_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -5,
        torsoLean: -0.1,
        fShoulderAngle: 0.98,
        fElbowAngle: 1.36,
        bShoulderAngle: -0.44,
        bElbowAngle: 1.64,
        fHipAngle: 0.38,
        fKneeAngle: -0.28,
        bHipAngle: -0.42,
        bKneeAngle: -0.14,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: isExe ? 'unsettling_smile' : 'playful_smile',
        disturbingSmile: isExe,
      };
    }

    // Up Special — Blade Launcher / Crimson Launcher
    if (moveId === 'pinku_sp_up' || moveId === 'pinku_exe_sp_up') {
      return {
        ...DEFAULT_POSE,
        grounded: t > 0.74,
        airLiftY: -38 * whip,
        hipOffsetX: 12,
        torsoLean: -0.14,
        fShoulderAngle: 2.38,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.44,
        bElbowAngle: 0.92,
        fHipAngle: 0.86,
        fKneeAngle: -0.78,
        bHipAngle: -0.34,
        bKneeAngle: -0.28,
        flameHands: isExe ? pri : undefined,
        choreoVfx: vfx,
        expression: expr,
        disturbingSmile: isExe,
        slashArc: { radius: 126, startAngle: -2.22, endAngle: 0.22, color: glowCore, glow: pri, thickness: isExe ? 15 : 12 },
      };
    }

    // Supers, Smile of the Last Survivor, Yangire's Final Smile & Pink Duo Strike
    if (
      moveId === 'pinku_super_1' ||
      moveId === 'pinku_super_2' ||
      moveId === 'pinku_super_3' ||
      moveId === 'pinku_exe_ultimate' ||
      moveId === 'pinku_tag_combo'
    ) {
      const flurry = Math.sin(t * Math.PI * 8);
      const isFin = moveId === 'pinku_super_3' || moveId === 'pinku_exe_ultimate';
      const isYangireUlt = moveId === 'pinku_exe_ultimate';
      return {
        ...DEFAULT_POSE,
        grounded: !isFin || t > 0.78,
        airLiftY: isFin ? -28 * whip : 0,
        hipOffsetX: 24,
        torsoLean: isFin ? 0.18 : 0.3,
        fShoulderAngle: isFin ? 1.6 : 1.48 + flurry * 0.44,
        fElbowAngle: 0.08,
        bShoulderAngle: isFin ? 1.18 : 1.12 - flurry * 0.38,
        bElbowAngle: 0.22,
        flameHands: isYangireUlt || isFin || isExe ? pri : undefined,
        choreoVfx: isYangireUlt || isExe ? 'pinku_yangire_aura' : vfx,
        expression: isYangireUlt || isExe ? 'sinister' : 'determined',
        disturbingSmile: isYangireUlt || isExe,
        slashArc: {
          radius: isFin ? 156 : 132,
          startAngle: -1.7,
          endAngle: 1.5,
          color: glowCore,
          glow: isYangireUlt ? '#dc2626' : pri,
          thickness: isFin ? 18 : 14,
        },
      };
    }
  }

  if (charId === 'tabi') {
    // Tabi (The Vengeful Ex) — Heavy hunched street-brawler & cold ruthless punisher.
    // Deliberately distinct from Pinku's nimble upright duelist choreography in weight, timing, arcs, and silhouette.
    const pri = isExe ? '#18181b' : '#5b7c99';
    const glowCore = isExe ? '#71717a' : '#cbd5e1';
    const vfx = isExe ? 'tabi_genocide_aura' : 'tabi_dark_sparks';
    const expr = isExe ? 'cold_genocide' : 'determined';
    const p = clamp01(t);
    const punch = Math.sin(p * Math.PI);
    const heavySnap = p < 0.32 ? -Math.sin((p / 0.32) * Math.PI * 0.5) * 0.6 : Math.sin(((p - 0.32) / 0.68) * Math.PI);

    // 10-Hit Light Combo: Broken Rhythm (heavy boxing 1-2 -> body hook & low kick -> elbow/knee/backfist -> gut blow, slash & shove)
    if (moveId === 'tabi_l1') {
      // Snappy compact boxing 1-2 alternating lead jab & rear straight cross
      const isCross = p >= 0.5;
      const ph = isCross ? (p - 0.5) / 0.5 : p / 0.5;
      const ext = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: isCross ? 14 + ext * 10 : 6 + ext * 7,
        torsoLean: isCross ? 0.34 : 0.2,
        headTilt: -0.09,
        fShoulderAngle: isCross ? 0.64 : 1.38 + ext * 0.28,
        fElbowAngle: isCross ? 1.88 : 0.26 - ext * 0.16,
        bShoulderAngle: isCross ? 1.48 + ext * 0.3 : 0.42,
        bElbowAngle: isCross ? 0.14 : 2.04,
        fHipAngle: isCross ? 0.58 : 0.48,
        fKneeAngle: -0.44,
        bHipAngle: isCross ? -0.52 : -0.4,
        bKneeAngle: -0.22,
        choreoVfx: vfx,
        expression: expr,
      };
    }
    if (moveId === 'tabi_l2') {
      // Deep horizontal body hook -> brutal low calf/shin kick
      const isLowKick = p >= 0.48;
      const ph = isLowKick ? (p - 0.48) / 0.52 : p / 0.48;
      const snap = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: isLowKick ? 12 + snap * 8 : 10 + snap * 12,
        torsoLean: isLowKick ? -0.04 : 0.42,
        headTilt: isLowKick ? -0.06 : -0.14,
        fShoulderAngle: isLowKick ? 0.38 : 1.06 + snap * 0.36,
        fElbowAngle: isLowKick ? 1.94 : 1.08 - snap * 0.18,
        bShoulderAngle: isLowKick ? -0.62 : -0.28,
        bElbowAngle: isLowKick ? 1.54 : 1.92,
        fHipAngle: isLowKick ? 0.72 + snap * 0.22 : 0.62,
        fKneeAngle: isLowKick ? -0.1 : -0.54,
        bHipAngle: isLowKick ? -0.32 : -0.48,
        bKneeAngle: -0.24,
        choreoVfx: vfx,
        expression: expr,
      };
    }
    if (moveId === 'tabi_l3') {
      // 3-phase street brawl: driving elbow -> crushing clinch knee -> spinning backfist
      const phase = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      const ph = phase === 0 ? p / 0.34 : phase === 1 ? (p - 0.34) / 0.34 : (p - 0.68) / 0.32;
      const snap = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (phase === 0 ? 14 : phase === 1 ? 18 : 20) + snap * 8,
        torsoLean: phase === 0 ? 0.38 : phase === 1 ? 0.14 : 0.32,
        headTilt: phase === 2 ? 0.14 : -0.12,
        fShoulderAngle: phase === 0 ? 1.18 : phase === 1 ? 0.78 : 1.52 + snap * 0.42,
        fElbowAngle: phase === 0 ? 2.18 : phase === 1 ? 1.62 : 0.24,
        bShoulderAngle: phase === 0 ? -0.22 : phase === 1 ? 0.66 : -0.78,
        bElbowAngle: phase === 0 ? 1.88 : phase === 1 ? 1.68 : 0.56,
        fHipAngle: phase === 1 ? 1.52 * snap + 0.3 : 0.54,
        fKneeAngle: phase === 1 ? -1.48 : -0.42,
        bHipAngle: phase === 1 ? -0.24 : -0.48,
        bKneeAngle: -0.22,
        choreoVfx: vfx,
        expression: expr,
      };
    }
    if (moveId === 'tabi_l4') {
      // 3-phase closer: coiled gut blow -> tight horizontal knife slash -> brutal shoulder shove
      const phase = p < 0.35 ? 0 : p < 0.72 ? 1 : 2;
      const ph = phase === 0 ? p / 0.35 : phase === 1 ? (p - 0.35) / 0.37 : (p - 0.72) / 0.28;
      const snap = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (phase === 0 ? 10 : phase === 1 ? 20 : 28) + snap * 8,
        torsoLean: phase === 0 ? 0.44 : phase === 1 ? 0.28 : 0.5,
        headTilt: -0.12,
        fShoulderAngle: phase === 0 ? 0.88 : phase === 1 ? 1.48 : 1.24,
        fElbowAngle: phase === 0 ? 0.66 : phase === 1 ? 0.14 : 0.92,
        bShoulderAngle: phase === 0 ? -0.58 : phase === 1 ? -0.82 : 1.18,
        bElbowAngle: phase === 0 ? 1.32 : phase === 1 ? 0.68 : 0.76,
        fHipAngle: phase === 0 ? 0.66 : 0.58,
        fKneeAngle: phase === 0 ? -0.58 : -0.4,
        bHipAngle: -0.56,
        bKneeAngle: -0.18,
        choreoVfx: vfx,
        expression: expr,
        slashArc: phase === 1
          ? { radius: 102, startAngle: -0.55, endAngle: 0.72, color: glowCore, glow: pri, thickness: 11 }
          : undefined,
      };
    }

    // 5-Hit Air Combo: Falling Anger (heavy tucked aerial knee + plunging vertical overhead cleaver chop)
    if (moveId === 'tabi_al1') {
      const snap = Math.sin(p * Math.PI);
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -12 * snap,
        hipOffsetX: 6 + snap * 6,
        torsoLean: 0.34,
        headTilt: -0.12,
        fShoulderAngle: 1.14 + snap * 0.22,
        fElbowAngle: 1.62,
        bShoulderAngle: -0.68,
        bElbowAngle: 1.88,
        fHipAngle: 1.46 * snap + 0.22,
        fKneeAngle: -1.42,
        bHipAngle: -0.26,
        bKneeAngle: -0.78,
        choreoVfx: vfx,
        expression: expr,
      };
    }
    if (moveId === 'tabi_al2') {
      // Steep downward overhead cleaver chop plunging toward the floor
      const drop = clamp01((p - 0.25) / 0.75);
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: lerp(-24, 2, drop),
        hipOffsetX: 8 + drop * 10,
        torsoLean: lerp(-0.18, 0.52, drop),
        headTilt: lerp(-0.1, 0.08, drop),
        fShoulderAngle: lerp(2.58, 0.62, drop),
        fElbowAngle: lerp(0.54, 0.14, drop),
        bShoulderAngle: lerp(2.1, -0.54, drop),
        bElbowAngle: lerp(0.84, 1.38, drop),
        fHipAngle: lerp(0.88, 0.42, drop),
        fKneeAngle: lerp(-0.92, -0.22, drop),
        bHipAngle: -0.52,
        bKneeAngle: -0.66,
        choreoVfx: vfx,
        expression: expr,
        slashArc: p >= 0.28
          ? { radius: 112, startAngle: -1.95, endAngle: 0.85, color: glowCore, glow: pri, thickness: 12 }
          : undefined,
      };
    }

    // 10-Hit Heavy Combo: No Forgiveness (telegraphed haymaker -> piston front kick -> shoulder tackle/hammerfist -> diagonal execution cleave)
    if (moveId === 'tabi_h1') {
      // Coiled overhead haymaker hook
      const coil = p < 0.36;
      const ph = coil ? p / 0.36 : (p - 0.36) / 0.64;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: coil ? -10 * ph : lerp(-10, 26, ph),
        torsoLean: coil ? -0.14 : 0.48,
        headTilt: -0.12,
        fShoulderAngle: coil ? 2.28 : lerp(2.28, 1.36, ph),
        fElbowAngle: coil ? 1.18 : 0.58,
        bShoulderAngle: coil ? -0.78 : 0.36,
        bElbowAngle: 1.78,
        fHipAngle: coil ? 0.48 : 0.66,
        fKneeAngle: -0.46,
        bHipAngle: -0.56,
        bKneeAngle: -0.2,
        choreoVfx: vfx,
        expression: expr,
      };
    }
    if (moveId === 'tabi_h2') {
      // Heavy straight piston front push-kick
      const kick = Math.sin(p * Math.PI);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 12 + kick * 10,
        torsoLean: -0.18 * kick,
        headTilt: 0.06,
        fShoulderAngle: 0.32,
        fElbowAngle: 2.04,
        bShoulderAngle: -0.72,
        bElbowAngle: 1.32,
        fHipAngle: 0.42 + kick * 0.72,
        fKneeAngle: -0.04,
        bHipAngle: -0.34,
        bKneeAngle: -0.22,
        choreoVfx: vfx,
        expression: expr,
      };
    }
    if (moveId === 'tabi_h3') {
      // Double-step shoulder tackle -> crushing downward hammerfist
      const slam = p >= 0.5;
      const ph = slam ? (p - 0.5) / 0.5 : p / 0.5;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: slam ? 22 : lerp(4, 24, ph),
        torsoLean: slam ? lerp(-0.12, 0.56, ph) : 0.52,
        headTilt: -0.16,
        fShoulderAngle: slam ? lerp(2.62, 0.68, ph) : 0.12,
        fElbowAngle: slam ? 0.36 : 1.94,
        bShoulderAngle: slam ? lerp(2.2, 0.46, ph) : -0.44,
        bElbowAngle: slam ? 0.52 : 1.82,
        fHipAngle: slam ? 0.74 : 0.62,
        fKneeAngle: slam ? -0.68 : -0.46,
        bHipAngle: -0.6,
        bKneeAngle: -0.22,
        choreoVfx: vfx,
        expression: expr,
      };
    }
    if (moveId === 'tabi_h4') {
      // Coiled crouch -> ruthless diagonal execution cleave -> heavy follow-through slam
      const phase = p < 0.28 ? 0 : p < 0.7 ? 1 : 2;
      const ph = phase === 0 ? p / 0.28 : phase === 1 ? (p - 0.28) / 0.42 : (p - 0.7) / 0.3;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: phase === 0 ? -12 * ph : phase === 1 ? lerp(-12, 30, ph) : 26,
        torsoLean: phase === 0 ? 0.36 : phase === 1 ? lerp(-0.1, 0.46, ph) : 0.58,
        headTilt: -0.14,
        fShoulderAngle: phase === 0 ? 2.52 : phase === 1 ? lerp(2.52, 0.82, ph) : 0.56,
        fElbowAngle: phase === 0 ? 0.68 : 0.12,
        bShoulderAngle: phase === 0 ? -0.68 : -0.86,
        bElbowAngle: 0.74,
        fHipAngle: phase === 0 ? 0.72 : 0.66,
        fKneeAngle: phase === 0 ? -0.78 : -0.42,
        bHipAngle: -0.62,
        bKneeAngle: -0.22,
        flameHands: isExe ? '#18181b' : pri,
        choreoVfx: vfx,
        expression: expr,
        slashArc: phase >= 1
          ? { radius: 132, startAngle: -1.85, endAngle: 0.95, color: glowCore, glow: pri, thickness: 14 }
          : undefined,
      };
    }

    // Single Throw: Broken Promise (one-handed collar grab & yank -> point-blank brutal chest slam shove)
    if (moveId === 'tabi_fthrow') {
      const shove = p >= 0.48;
      const ph = shove ? (p - 0.48) / 0.52 : p / 0.48;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: shove ? lerp(8, 28, ph) : 14 * Math.sin(ph * Math.PI * 0.5),
        torsoLean: shove ? lerp(-0.14, 0.5, ph) : -0.06,
        headTilt: -0.12,
        fShoulderAngle: shove ? 1.48 : 1.32,
        fElbowAngle: shove ? 0.16 : 0.72,
        bShoulderAngle: shove ? 1.24 : 2.18,
        bElbowAngle: shove ? 0.34 : 1.28,
        fHipAngle: shove ? 0.64 : 0.44,
        fKneeAngle: -0.36,
        bHipAngle: -0.58,
        bKneeAngle: -0.18,
        choreoVfx: vfx,
        expression: expr,
      };
    }

    // Cold side-arm whipping knife throw (coil behind hip -> flat horizontal flick, off-hand dead low)
    if (
      moveId === 'tabi_projectile' ||
      moveId === 'tabi_sp_neutral' ||
      moveId === 'tabi_exe_sp_neutral' ||
      moveId === 'tabi_assist'
    ) {
      const isAssist = moveId === 'tabi_assist';
      if (isAssist) {
        // Driving shoulder-ram tackle into low reverse-grip knife slash
        const slash = p >= 0.52;
        const ph = slash ? (p - 0.52) / 0.48 : p / 0.52;
        return {
          ...DEFAULT_POSE,
          hipOffsetX: slash ? 24 : lerp(-4, 22, ph),
          torsoLean: slash ? 0.34 : 0.56,
          headTilt: -0.14,
          fShoulderAngle: slash ? lerp(0.84, 1.84, ph) : 0.14,
          fElbowAngle: slash ? 0.18 : 1.92,
          bShoulderAngle: -0.74,
          bElbowAngle: 1.28,
          fHipAngle: 0.62,
          fKneeAngle: -0.44,
          bHipAngle: -0.58,
          bKneeAngle: -0.2,
          choreoVfx: vfx,
          expression: expr,
          slashArc: slash
            ? { radius: 108, startAngle: -0.4, endAngle: 1.05, color: glowCore, glow: pri, thickness: 11 }
            : undefined,
        };
      }
      const throwPhase = p >= 0.4;
      const ph = throwPhase ? (p - 0.4) / 0.6 : p / 0.4;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: throwPhase ? lerp(-8, 18, ph) : -8 * ph,
        torsoLean: throwPhase ? lerp(-0.1, 0.36, ph) : -0.12,
        headTilt: -0.08,
        fShoulderAngle: throwPhase ? lerp(0.18, 1.46, ph) : -0.42,
        fElbowAngle: throwPhase ? 0.12 : 0.88,
        bShoulderAngle: -0.18,
        bElbowAngle: 0.42,
        fHipAngle: throwPhase ? 0.56 : 0.42,
        fKneeAngle: -0.34,
        bHipAngle: -0.52,
        bKneeAngle: -0.18,
        choreoVfx: vfx,
        expression: expr,
      };
    }

    // Ground Breaker: two-handed overhead leap & violent smash straight into the stage floor
    if (moveId === 'tabi_sp_down' || moveId === 'tabi_exe_sp_down') {
      const slam = p >= 0.38;
      const ph = slam ? (p - 0.38) / 0.62 : p / 0.38;
      return {
        ...DEFAULT_POSE,
        grounded: slam,
        airLiftY: slam ? 0 : -16 * Math.sin(ph * Math.PI),
        hipOffsetX: slam ? 12 : 0,
        torsoLean: slam ? 0.62 : -0.18,
        headTilt: slam ? 0.14 : -0.12,
        fShoulderAngle: slam ? 0.48 : 2.74,
        fElbowAngle: slam ? 0.24 : 0.48,
        bShoulderAngle: slam ? 0.58 : 2.66,
        bElbowAngle: slam ? 0.32 : 0.56,
        fHipAngle: slam ? 0.94 : 0.44,
        fKneeAngle: slam ? -0.96 : -0.46,
        bHipAngle: slam ? -0.68 : -0.38,
        bKneeAngle: slam ? -0.78 : -0.32,
        choreoVfx: vfx,
        expression: expr,
        slashArc: slam
          ? { radius: 118, startAngle: 0.25, endAngle: 1.55, color: glowCore, glow: pri, thickness: 14 }
          : undefined,
      };
    }

    // Broken Rush / Genocide Rush: low bull-charging hunched sprint throwing alternating piston hooks
    if (moveId === 'tabi_sp_forward' || moveId === 'tabi_exe_sp_forward') {
      const stride = Math.sin(p * Math.PI * 6);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 28 * Math.sin(p * Math.PI * 0.85),
        torsoLean: 0.56,
        headTilt: -0.18,
        fShoulderAngle: 1.24 + stride * 0.42,
        fElbowAngle: stride > 0 ? 0.24 : 1.52,
        bShoulderAngle: 1.12 - stride * 0.42,
        bElbowAngle: stride < 0 ? 0.24 : 1.52,
        fHipAngle: 0.56 + stride * 0.38,
        fKneeAngle: -0.42 - Math.max(0, stride) * 0.26,
        bHipAngle: -0.48 - stride * 0.38,
        bKneeAngle: -0.32,
        flameHands: isExe ? '#18181b' : undefined,
        choreoVfx: vfx,
        expression: expr,
        slashArc: isExe
          ? { radius: 116, startAngle: -0.72, endAngle: 0.72, color: glowCore, glow: '#09090b', thickness: 12 }
          : undefined,
      };
    }

    // Bitter Counter / Genocide Counter: cold intimidating low-handed glare baiting the opponent in
    if (moveId === 'tabi_sp_back' || moveId === 'tabi_exe_sp_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -12,
        torsoLean: 0.14,
        headTilt: -0.16,
        fShoulderAngle: 0.16,
        fElbowAngle: 0.68,
        bShoulderAngle: -0.18,
        bElbowAngle: 0.56,
        fHipAngle: 0.48,
        fKneeAngle: -0.36,
        bHipAngle: -0.44,
        bKneeAngle: -0.16,
        choreoVfx: vfx,
        expression: isExe ? 'cold_genocide' : 'cold_confident',
      };
    }

    // Skull Crusher / Genocide Launcher: deep crouch coil -> explosive corkscrew jaw uppercut
    if (moveId === 'tabi_sp_up' || moveId === 'tabi_exe_sp_up') {
      const coil = p < 0.24;
      const ph = coil ? p / 0.24 : (p - 0.24) / 0.76;
      const rise = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        grounded: coil || p > 0.8,
        airLiftY: coil ? 0 : -40 * rise,
        hipOffsetX: coil ? -4 : 10,
        torsoLean: coil ? 0.52 : -0.24,
        headTilt: coil ? 0.08 : -0.14,
        fShoulderAngle: coil ? 0.36 : 2.52,
        fElbowAngle: coil ? 1.48 : 0.76,
        bShoulderAngle: coil ? -0.38 : -0.78,
        bElbowAngle: 1.62,
        fHipAngle: coil ? 0.92 : 0.76,
        fKneeAngle: coil ? -1.04 : -0.92,
        bHipAngle: coil ? -0.66 : -0.24,
        bKneeAngle: -0.38,
        flameHands: isExe ? '#18181b' : undefined,
        choreoVfx: vfx,
        expression: expr,
        slashArc: coil
          ? undefined
          : { radius: 112, startAngle: -2.05, endAngle: -0.35, color: glowCore, glow: pri, thickness: 13 },
      };
    }

    // Super 1 (Broken Memories): cold advancing 3-phase heavy combo (body hook -> overhead cross -> crushing slam)
    if (moveId === 'tabi_super_1') {
      const phase = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      const ph = phase === 0 ? p / 0.34 : phase === 1 ? (p - 0.34) / 0.34 : (p - 0.68) / 0.32;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: phase === 0 ? 14 : phase === 1 ? 22 : 28,
        torsoLean: phase === 0 ? 0.44 : phase === 1 ? 0.22 : 0.58,
        headTilt: -0.14,
        fShoulderAngle: phase === 0 ? 1.02 : phase === 1 ? 2.46 : 0.64,
        fElbowAngle: phase === 0 ? 1.12 : phase === 1 ? 0.48 : 0.22,
        bShoulderAngle: phase === 0 ? -0.62 : phase === 1 ? 0.72 : -0.74,
        bElbowAngle: 1.38,
        fHipAngle: phase === 2 ? 0.76 : 0.56,
        fKneeAngle: phase === 2 ? -0.64 : -0.42,
        bHipAngle: -0.58,
        flameHands: isExe ? '#18181b' : pri,
        choreoVfx: vfx,
        expression: isExe ? 'cold_genocide' : 'sinister',
        slashArc: phase >= 1
          ? { radius: 124, startAngle: phase === 1 ? -1.9 : -0.8, endAngle: phase === 1 ? 0.65 : 1.1, color: glowCore, glow: pri, thickness: 13 }
          : undefined,
      };
    }

    // Super 2 (No Second Chance): ferocious alternating heavy hook barrage with violent torso whip
    if (moveId === 'tabi_super_2') {
      const hook = Math.sin(p * Math.PI * 5);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18 + Math.abs(hook) * 10,
        torsoLean: 0.34 + hook * 0.16,
        headTilt: -0.12 - hook * 0.08,
        fShoulderAngle: 1.24 + hook * 0.68,
        fElbowAngle: 0.68 - Math.max(0, hook) * 0.44,
        bShoulderAngle: 1.14 - hook * 0.68,
        bElbowAngle: 0.68 + Math.min(0, hook) * 0.44,
        fHipAngle: 0.62,
        fKneeAngle: -0.48,
        bHipAngle: -0.56,
        flameHands: isExe ? '#18181b' : pri,
        choreoVfx: vfx,
        expression: isExe ? 'cold_genocide' : 'sinister',
        slashArc: { radius: 122, startAngle: -0.95, endAngle: 0.95, color: glowCore, glow: pri, thickness: 13 },
      };
    }

    // Tag Combo: brutal shoulder-ram entry into wide reverse-grip knife cleave
    if (moveId === 'tabi_tag_combo') {
      const slash = p >= 0.46;
      const ph = slash ? (p - 0.46) / 0.54 : p / 0.46;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: slash ? 28 : lerp(4, 24, ph),
        torsoLean: slash ? 0.38 : 0.56,
        headTilt: -0.14,
        fShoulderAngle: slash ? lerp(2.15, 0.72, ph) : 0.2,
        fElbowAngle: slash ? 0.16 : 1.94,
        bShoulderAngle: -0.78,
        bElbowAngle: 1.18,
        fHipAngle: 0.62,
        fKneeAngle: -0.46,
        bHipAngle: -0.58,
        flameHands: isExe ? '#18181b' : undefined,
        choreoVfx: vfx,
        expression: expr,
        slashArc: slash
          ? { radius: 132, startAngle: -1.45, endAngle: 0.92, color: glowCore, glow: pri, thickness: 14 }
          : undefined,
      };
    }

    // Super 3 (Final Vengeance) & Ultimate Genocide: No Mercy — 3-phase menacing X-cleave & crushing floor slam
    if (moveId === 'tabi_super_3' || moveId === 'tabi_exe_ultimate') {
      const isGenocideUlt = moveId === 'tabi_exe_ultimate';
      const phase = p < 0.26 ? 0 : p < 0.64 ? 1 : 2;
      const ph = phase === 0 ? p / 0.26 : phase === 1 ? (p - 0.26) / 0.38 : (p - 0.64) / 0.36;
      const crossDir = Math.sin(ph * Math.PI * 2) >= 0;
      return {
        ...DEFAULT_POSE,
        grounded: phase !== 1 || ph > 0.78,
        airLiftY: phase === 1 ? -18 * Math.sin(ph * Math.PI) : 0,
        hipOffsetX: phase === 0 ? -10 * ph : phase === 1 ? 26 : 30,
        torsoLean: phase === 0 ? 0.22 : phase === 1 ? 0.34 : 0.64,
        headTilt: phase === 0 ? -0.2 : phase === 1 ? -0.1 : 0.12,
        fShoulderAngle: phase === 0 ? 0.28 : phase === 1 ? (crossDir ? 2.38 : 0.88) : 0.52,
        fElbowAngle: phase === 0 ? 1.05 : 0.14,
        bShoulderAngle: phase === 0 ? -0.24 : phase === 1 ? (crossDir ? 0.82 : 2.26) : 0.6,
        bElbowAngle: phase === 0 ? 0.98 : 0.22,
        fHipAngle: phase === 2 ? 0.92 : 0.56,
        fKneeAngle: phase === 2 ? -0.92 : -0.42,
        bHipAngle: phase === 2 ? -0.72 : -0.52,
        flameHands: '#18181b',
        choreoVfx: isGenocideUlt || isExe ? 'tabi_genocide_aura' : vfx,
        expression: isGenocideUlt || isExe ? 'cold_genocide' : 'sinister',
        slashArc: phase === 0
          ? undefined
          : {
              radius: phase === 2 ? 158 : 146,
              startAngle: phase === 2 ? 0.1 : crossDir ? -1.88 : -0.4,
              endAngle: phase === 2 ? 1.68 : crossDir ? 0.72 : 1.72,
              color: glowCore,
              glow: isGenocideUlt ? '#09090b' : pri,
              thickness: phase === 2 ? 18 : 15,
            },
      };
    }

    // Fallback safety for any unmapped move
    return {
      ...DEFAULT_POSE,
      hipOffsetX: 16 * punch,
      torsoLean: 0.34,
      fShoulderAngle: 1.44 + heavySnap * 0.3,
      fElbowAngle: 0.38,
      bShoulderAngle: -0.44,
      bElbowAngle: 1.88,
      fHipAngle: 0.54,
      fKneeAngle: -0.42,
      bHipAngle: -0.48,
      choreoVfx: vfx,
      expression: expr,
    };
  }

  if (charId === 'agoti') {
    // Agoti (The Trapped Screen Demon) — Agile, snappy, sarcastic Screen Demon rushdown combatant.
    // Distinct wild energy, frame-skip dashes, angled palm/claw Void strikes & acrobatic kicks.
    const pri = '#c02b30';
    const glowCore = '#ffffff';
    const vfx = isExe ? 'agoti_void_aura' : 'agoti_glitch_sparks';
    const expr = isExe ? 'sinister' : 'smirk';
    const p = clamp01(t);
    const snap = Math.sin(p * Math.PI);
    const jitter = isExe ? Math.sin(p * 42) * 5 : 0;

    // 10-Hit Light Combo: Digital Breakdown (fast glitch jab/cross -> hook/knee -> frame kick/elbow/breaker -> backfist/strike/launcher)
    if (moveId === 'agoti_l1') {
      const isCross = p >= 0.48;
      const ph = isCross ? (p - 0.48) / 0.52 : p / 0.48;
      const ext = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (isCross ? 14 : 8) * ext + jitter,
        torsoLean: isCross ? 0.24 : 0.14,
        headTilt: isCross ? -0.06 : 0.02,
        fShoulderAngle: isCross ? 0.34 : 1.58 * ext + 0.38,
        fElbowAngle: isCross ? 1.82 : 0.16,
        bShoulderAngle: isCross ? 1.66 * ext + 0.18 : -0.32,
        bElbowAngle: isCross ? 0.14 : 1.94,
        fHipAngle: 0.48 + ext * 0.12,
        fKneeAngle: -0.38,
        bHipAngle: -0.44,
        bKneeAngle: -0.2,
        choreoVfx: vfx,
        expression: expr,
        slashArc: { radius: 88, startAngle: -0.5, endAngle: 0.55, color: glowCore, glow: pri, thickness: 8 },
      };
    }
    if (moveId === 'agoti_l2') {
      const isKnee = p >= 0.5;
      const ph = isKnee ? (p - 0.5) / 0.5 : p / 0.5;
      const ext = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        airLiftY: isKnee ? -10 * ext : 0,
        hipOffsetX: 16 * ext + jitter,
        torsoLean: isKnee ? -0.08 : 0.28,
        headTilt: -0.04,
        fShoulderAngle: isKnee ? 0.28 : 1.48,
        fElbowAngle: isKnee ? 1.38 : 0.68,
        bShoulderAngle: isKnee ? 0.38 : -0.44,
        bElbowAngle: isKnee ? 1.52 : 1.72,
        fHipAngle: isKnee ? 1.48 * ext + 0.24 : 0.52,
        fKneeAngle: isKnee ? -1.42 : -0.42,
        bHipAngle: -0.44,
        bKneeAngle: -0.18,
        choreoVfx: vfx,
        expression: expr,
        slashArc: { radius: 98, startAngle: -0.4, endAngle: 1.05, color: glowCore, glow: pri, thickness: 9 },
      };
    }
    if (moveId === 'agoti_l3') {
      const seg = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      const ph = seg === 0 ? p / 0.34 : seg === 1 ? (p - 0.34) / 0.34 : (p - 0.68) / 0.32;
      const ext = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18 * ext + jitter,
        torsoLean: seg === 0 ? -0.22 : seg === 1 ? 0.34 : 0.22,
        headTilt: -0.05,
        fShoulderAngle: seg === 1 ? 1.88 : seg === 2 ? 1.34 + 0.5 * ext : 0.38,
        fElbowAngle: seg === 1 ? 1.52 : seg === 2 ? 0.24 : 1.66,
        bShoulderAngle: seg === 2 ? -0.58 : -0.36,
        bElbowAngle: 1.78,
        fHipAngle: seg === 0 ? 1.64 * ext + 0.2 : 0.56,
        fKneeAngle: seg === 0 ? -0.18 : -0.46,
        bHipAngle: -0.46,
        bKneeAngle: -0.18,
        choreoVfx: vfx,
        expression: expr,
        slashArc: { radius: 112, startAngle: -0.75, endAngle: 1.0, color: glowCore, glow: pri, thickness: 10 },
      };
    }
    if (moveId === 'agoti_l4') {
      // Glitch Backfist -> Demon Strike -> Digital Collapse Launcher
      const launch = p >= 0.55;
      const ph = launch ? (p - 0.55) / 0.45 : p / 0.55;
      const ext = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        airLiftY: launch ? -26 * ext : 0,
        hipOffsetX: (launch ? 26 : 16) * ext + jitter,
        torsoLean: launch ? -0.18 : 0.32,
        headTilt: launch ? -0.12 : -0.04,
        fShoulderAngle: launch ? 2.52 * ext + 0.28 : 1.62,
        fElbowAngle: launch ? 0.24 : 0.38,
        bShoulderAngle: launch ? -0.54 : 1.48 * ext,
        bElbowAngle: 1.64,
        fHipAngle: launch ? 0.86 : 0.58,
        fKneeAngle: launch ? -0.78 : -0.44,
        bHipAngle: -0.54,
        bKneeAngle: -0.16,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: { radius: 132, startAngle: launch ? -1.95 : -0.45, endAngle: launch ? 0.35 : 1.15, color: glowCore, glow: pri, thickness: 13 },
      };
    }

    // 5-Hit Air Combo: Broken Frames
    if (moveId === 'agoti_al1') {
      const isKnee = p >= 0.5;
      const ph = isKnee ? (p - 0.5) / 0.5 : p / 0.5;
      const ext = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -54 - ext * 16,
        hipOffsetX: 12 * ext,
        torsoLean: isKnee ? 0.04 : 0.22,
        fShoulderAngle: isKnee ? 0.42 : 2.18,
        fElbowAngle: isKnee ? 1.54 : 0.22,
        bShoulderAngle: -0.42,
        bElbowAngle: 1.68,
        fHipAngle: isKnee ? 1.42 : 0.82,
        fKneeAngle: isKnee ? -1.36 : -0.84,
        bHipAngle: -0.34,
        bKneeAngle: -0.78,
        choreoVfx: vfx,
        expression: expr,
        slashArc: { radius: 102, startAngle: -1.45, endAngle: 0.45, color: glowCore, glow: pri, thickness: 9 },
      };
    }
    if (moveId === 'agoti_al2') {
      // Double Glitch Kick -> Void Backfist -> Screen Crash downward
      const crash = p >= 0.52;
      const ph = crash ? (p - 0.52) / 0.48 : p / 0.52;
      const ext = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: crash ? -36 + ph * 26 : -62,
        hipOffsetX: 16 * ext,
        torsoLean: crash ? 0.58 : -0.18,
        fShoulderAngle: crash ? 0.68 : 0.36,
        fElbowAngle: 0.22,
        bShoulderAngle: -0.48,
        bElbowAngle: 1.5,
        fHipAngle: crash ? 0.92 : 1.72 * ext,
        fKneeAngle: crash ? -0.84 : -0.22,
        bHipAngle: crash ? -0.58 : -0.36,
        bKneeAngle: -0.82,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: { radius: 124, startAngle: crash ? 0.2 : -1.0, endAngle: crash ? 1.85 : 0.6, color: glowCore, glow: pri, thickness: 12 },
      };
    }

    // 10-Hit Heavy Combo: Screen Meltdown
    if (moveId === 'agoti_h1' || moveId === 'agoti_h2' || moveId === 'agoti_h3') {
      const idx = moveId === 'agoti_h1' ? 0 : moveId === 'agoti_h2' ? 1 : 2;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (14 + idx * 6) * snap + jitter,
        torsoLean: idx === 0 ? 0.32 : idx === 1 ? -0.12 : 0.38,
        headTilt: -0.06,
        fShoulderAngle: idx === 0 ? 1.72 : idx === 1 ? 1.98 : 1.46 + snap * 0.44,
        fElbowAngle: idx === 1 ? 1.32 : 0.18,
        bShoulderAngle: idx === 0 ? -0.42 : 0.56,
        bElbowAngle: 1.74,
        fHipAngle: idx === 2 ? 1.42 * snap + 0.22 : 0.58,
        fKneeAngle: idx === 2 ? -0.26 : -0.46,
        bHipAngle: -0.5,
        bKneeAngle: -0.18,
        choreoVfx: idx >= 2 ? 'agoti_void_aura' : vfx,
        expression: expr,
        slashArc: { radius: 112 + idx * 10, startAngle: -0.9, endAngle: 1.15, color: glowCore, glow: pri, thickness: 11 + idx },
      };
    }
    if (moveId === 'agoti_h4') {
      // Screen Demon Strike -> Glitch Launcher -> Meltdown Impact
      const isFin = p >= 0.54;
      const ph = isFin ? (p - 0.54) / 0.46 : p / 0.54;
      const ext = Math.sin(ph * Math.PI);
      return {
        ...DEFAULT_POSE,
        airLiftY: isFin ? -22 * ext : 0,
        hipOffsetX: 28 * ext + jitter,
        torsoLean: isFin ? 0.48 : -0.14,
        headTilt: -0.08,
        fShoulderAngle: isFin ? 1.32 : 2.54 * ext,
        fElbowAngle: 0.14,
        bShoulderAngle: isFin ? 0.96 : -0.56,
        bElbowAngle: isFin ? 0.22 : 1.62,
        fHipAngle: 0.72,
        fKneeAngle: -0.54,
        bHipAngle: -0.58,
        bKneeAngle: -0.14,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: { radius: 146, startAngle: isFin ? -0.7 : -1.9, endAngle: isFin ? 1.45 : 0.4, color: glowCore, glow: pri, thickness: 15 },
      };
    }

    // Single Throw: Out of the Frame
    if (moveId === 'agoti_fthrow') {
      const hurl = p >= 0.44;
      const ph = hurl ? (p - 0.44) / 0.56 : p / 0.44;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: hurl ? lerp(-4, 24, ph) : 14 * ph,
        torsoLean: hurl ? lerp(-0.14, 0.52, ph) : 0.22,
        headTilt: hurl ? 0.04 : -0.06,
        fShoulderAngle: hurl ? lerp(2.15, 0.92, ph) : 1.38,
        fElbowAngle: hurl ? 0.22 : 0.72,
        bShoulderAngle: hurl ? lerp(1.9, 0.58, ph) : 1.18,
        bElbowAngle: hurl ? 0.34 : 0.86,
        fHipAngle: hurl ? 0.78 : 0.52,
        fKneeAngle: -0.48,
        bHipAngle: -0.52,
        bKneeAngle: -0.18,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: hurl ? { radius: 126, startAngle: -1.1, endAngle: 0.85, color: glowCore, glow: pri, thickness: 12 } : undefined,
      };
    }

    // Projectile / Neutral Special / Void Assist: Screen Blast & Broken Screen
    if (
      moveId === 'agoti_projectile' ||
      moveId === 'agoti_sp_neutral' ||
      moveId === 'agoti_exe_sp_neutral' ||
      moveId === 'agoti_assist'
    ) {
      const fire = p >= 0.34;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: (fire ? 18 : -6) * snap + jitter,
        torsoLean: fire ? 0.28 : -0.12,
        headTilt: -0.04,
        fShoulderAngle: fire ? 1.56 : 0.62,
        fElbowAngle: fire ? 0.08 : 1.48,
        bShoulderAngle: fire ? 1.32 : -0.26,
        bElbowAngle: fire ? 0.24 : 1.66,
        fHipAngle: 0.56,
        fKneeAngle: -0.42,
        bHipAngle: -0.48,
        bKneeAngle: -0.18,
        choreoVfx: moveId === 'agoti_exe_sp_neutral' || isExe ? 'agoti_void_aura' : vfx,
        expression: expr,
        slashArc: fire
          ? { radius: moveId === 'agoti_exe_sp_neutral' ? 136 : 108, startAngle: -0.55, endAngle: 0.55, color: glowCore, glow: pri, thickness: 11 }
          : undefined,
      };
    }

    // Forward Special: Void Rush / Void Rush EXE
    if (moveId === 'agoti_sp_forward' || moveId === 'agoti_exe_sp_forward') {
      const alt = Math.sin(p * Math.PI * 5);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 30 * snap + jitter,
        torsoLean: 0.44,
        headTilt: -0.1,
        fShoulderAngle: 1.52 + alt * 0.48,
        fElbowAngle: 0.14,
        bShoulderAngle: 1.36 - alt * 0.46,
        bElbowAngle: 0.2,
        fHipAngle: 0.86,
        fKneeAngle: -0.62,
        bHipAngle: -0.66,
        bKneeAngle: -0.12,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: { radius: 132, startAngle: -0.8, endAngle: 0.8, color: glowCore, glow: pri, thickness: 13 },
      };
    }

    // Back Special: Frame Skip / Demon Counter
    if (moveId === 'agoti_sp_back' || moveId === 'agoti_exe_sp_back') {
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -12 * snap + jitter,
        torsoLean: -0.16,
        headTilt: -0.06,
        fShoulderAngle: 0.96,
        fElbowAngle: 1.98,
        bShoulderAngle: 0.54,
        bElbowAngle: 1.88,
        fHipAngle: 0.48,
        fKneeAngle: -0.44,
        bHipAngle: -0.44,
        bKneeAngle: -0.22,
        choreoVfx: 'agoti_void_aura',
        expression: 'smirk',
      };
    }

    // Down Special: Void Breaker / Void Distortion (raises hand, distorts digital space, teleports behind!)
    if (moveId === 'agoti_sp_down' || moveId === 'agoti_exe_sp_down') {
      const isDistortion = moveId === 'agoti_exe_sp_down';
      const strike = p >= 0.46;
      return {
        ...DEFAULT_POSE,
        airLiftY: isDistortion && !strike ? -14 * snap : 0,
        hipOffsetX: strike ? 24 * snap : -6,
        torsoLean: isDistortion ? (strike ? 0.42 : -0.16) : 0.48,
        headTilt: -0.08,
        fShoulderAngle: isDistortion ? (strike ? 1.54 : 2.38) : 0.72,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.42,
        bElbowAngle: 1.62,
        fHipAngle: isDistortion ? 0.66 : 0.92,
        fKneeAngle: isDistortion ? -0.48 : -0.96,
        bHipAngle: -0.58,
        bKneeAngle: -0.2,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: { radius: isDistortion ? 148 : 114, startAngle: -0.25, endAngle: 1.45, color: glowCore, glow: pri, thickness: isDistortion ? 15 : 11 },
      };
    }

    // Up Special: Digital Launcher / Reality Split
    if (moveId === 'agoti_sp_up' || moveId === 'agoti_exe_sp_up') {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -44 * snap,
        hipOffsetX: 14 * snap + jitter,
        torsoLean: -0.18,
        headTilt: -0.14,
        fShoulderAngle: 2.74,
        fElbowAngle: 0.16,
        bShoulderAngle: -0.52,
        bElbowAngle: 1.58,
        fHipAngle: 0.96,
        fKneeAngle: -0.98,
        bHipAngle: -0.32,
        bKneeAngle: -0.36,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: { radius: 138, startAngle: -2.25, endAngle: 0.25, color: glowCore, glow: pri, thickness: 14 },
      };
    }

    // Supers & Ultimate (Void Overload, Screenplay: Broken Reality, Digital Damnation, Total Void, Digital Duo Break)
    if (
      moveId === 'agoti_super_1' ||
      moveId === 'agoti_super_2' ||
      moveId === 'agoti_tag_combo'
    ) {
      const cyc = Math.sin(p * Math.PI * 6);
      const isFin = p >= 0.72;
      return {
        ...DEFAULT_POSE,
        airLiftY: isFin ? -24 * Math.sin(((p - 0.72) / 0.28) * Math.PI) : 0,
        hipOffsetX: (isFin ? 28 : 18) * snap + jitter,
        torsoLean: isFin ? 0.5 : 0.28,
        headTilt: -0.1,
        fShoulderAngle: isFin ? 1.52 : 1.7 + cyc * 0.65,
        fElbowAngle: 0.14,
        bShoulderAngle: isFin ? 1.38 : 1.4 - cyc * 0.62,
        bElbowAngle: 0.18,
        fHipAngle: isFin ? 0.84 : 0.62,
        fKneeAngle: -0.54,
        bHipAngle: -0.56,
        bKneeAngle: -0.16,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: { radius: isFin ? 156 : 138, startAngle: -1.75, endAngle: 1.55, color: glowCore, glow: pri, thickness: isFin ? 17 : 13 },
      };
    }
    if (moveId === 'agoti_super_3' || moveId === 'agoti_exe_ultimate') {
      const isTotalVoid = moveId === 'agoti_exe_ultimate';
      const phase = p < 0.24 ? 0 : p < 0.72 ? 1 : 2;
      const ph = phase === 0 ? p / 0.24 : phase === 1 ? (p - 0.24) / 0.48 : (p - 0.72) / 0.28;
      const crossDir = Math.sin(ph * Math.PI * 6) >= 0;
      return {
        ...DEFAULT_POSE,
        airLiftY: phase === 1 ? -26 * Math.sin(ph * Math.PI) : 0,
        hipOffsetX: phase === 0 ? -12 * ph : phase === 1 ? 28 + jitter : 32,
        torsoLean: phase === 0 ? -0.1 : phase === 1 ? 0.34 : 0.56,
        headTilt: phase === 0 ? -0.06 : -0.1,
        fShoulderAngle: phase === 0 ? 0.24 : phase === 1 ? (crossDir ? 2.42 : 0.92) : 1.52,
        fElbowAngle: phase === 0 ? 1.15 : 0.12,
        bShoulderAngle: phase === 0 ? -0.22 : phase === 1 ? (crossDir ? 0.86 : 2.34) : 1.44,
        bElbowAngle: phase === 0 ? 1.1 : 0.18,
        fHipAngle: phase === 2 ? 0.92 : 0.62,
        fKneeAngle: -0.56,
        bHipAngle: -0.58,
        bKneeAngle: -0.18,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
        slashArc: phase === 0
          ? undefined
          : {
              radius: phase === 2 ? 168 : 150,
              startAngle: phase === 2 ? -1.4 : crossDir ? -1.95 : -0.5,
              endAngle: phase === 2 ? 1.68 : crossDir ? 0.78 : 1.75,
              color: glowCore,
              glow: pri,
              thickness: isTotalVoid ? 19 : 16,
            },
      };
    }

    return {
      ...DEFAULT_POSE,
      hipOffsetX: 16 * snap + jitter,
      torsoLean: 0.24,
      fShoulderAngle: 1.52,
      fElbowAngle: 0.28,
      bShoulderAngle: -0.36,
      bElbowAngle: 1.78,
      choreoVfx: vfx,
      expression: expr,
    };
  }

  return null;
}

function blendPoses(fromPose: PoseConfig, toPose: PoseConfig, alpha: number): PoseConfig {
  const k = clamp01(alpha);
  return {
    ...toPose,
    airLiftY: lerp(fromPose.airLiftY, toPose.airLiftY, k),
    hipOffsetX: lerp(fromPose.hipOffsetX, toPose.hipOffsetX, k),
    torsoLean: lerp(fromPose.torsoLean, toPose.torsoLean, k),
    headTilt: lerp(fromPose.headTilt, toPose.headTilt, k),
    fShoulderAngle: lerp(fromPose.fShoulderAngle, toPose.fShoulderAngle, k),
    fElbowAngle: lerp(fromPose.fElbowAngle, toPose.fElbowAngle, k),
    bShoulderAngle: lerp(fromPose.bShoulderAngle, toPose.bShoulderAngle, k),
    bElbowAngle: lerp(fromPose.bElbowAngle, toPose.bElbowAngle, k),
    fHipAngle: lerp(fromPose.fHipAngle, toPose.fHipAngle, k),
    fKneeAngle: lerp(fromPose.fKneeAngle, toPose.fKneeAngle, k),
    bHipAngle: lerp(fromPose.bHipAngle, toPose.bHipAngle, k),
    bKneeAngle: lerp(fromPose.bKneeAngle, toPose.bKneeAngle, k),
    swordAngle:
      fromPose.swordAngle !== undefined && toPose.swordAngle !== undefined
        ? lerp(fromPose.swordAngle, toPose.swordAngle, k)
        : toPose.swordAngle,
    scytheAngle:
      fromPose.scytheAngle !== undefined && toPose.scytheAngle !== undefined
        ? lerp(fromPose.scytheAngle, toPose.scytheAngle, k)
        : toPose.scytheAngle,
    scytheScale:
      fromPose.scytheScale !== undefined && toPose.scytheScale !== undefined
        ? lerp(fromPose.scytheScale, toPose.scytheScale, k)
        : toPose.scytheScale,
    knifeDrawn: Boolean(fromPose.knifeDrawn || toPose.knifeDrawn),
    knifeAngle:
      fromPose.knifeAngle !== undefined && toPose.knifeAngle !== undefined
        ? lerp(fromPose.knifeAngle, toPose.knifeAngle, k)
        : toPose.knifeAngle,
    knifeScale:
      fromPose.knifeScale !== undefined && toPose.knifeScale !== undefined
        ? lerp(fromPose.knifeScale, toPose.knifeScale, k)
        : toPose.knifeScale,
    boneDrawn: Boolean(fromPose.boneDrawn || toPose.boneDrawn),
    boneAngle:
      fromPose.boneAngle !== undefined && toPose.boneAngle !== undefined
        ? lerp(fromPose.boneAngle, toPose.boneAngle, k)
        : toPose.boneAngle,
    boneScale:
      fromPose.boneScale !== undefined && toPose.boneScale !== undefined
        ? lerp(fromPose.boneScale, toPose.boneScale, k)
        : toPose.boneScale,
  };
}

function getIntroPose(
  charId: CharacterId,
  variantId: string | undefined,
  t: number,
  timeSec: number
): PoseConfig {
  const breathe = Math.sin(timeSec * 3.8);
  const idleStance: PoseConfig = {
    ...DEFAULT_POSE,
    torsoLean: charId === 'loid' ? 0.14 : 0.1,
    fShoulderAngle: charId === 'loid' ? 0.34 : 0.28,
    fElbowAngle: charId === 'loid' ? 1.78 : 1.62,
    swordDrawn: charId === 'sotaku',
    swordAngle: -0.95,
    scytheDrawn: charId === 'betty',
    scytheAngle: -0.82,
    knifeDrawn: charId === 'chara',
    knifeAngle: 0.48,
    akumuAssist: charId === 'betty',
    akumuScale: 1,
  };

  // ---- SPECIAL INTRO: LOID & SOTAKU (Position-Independent Roles) ----
  if (variantId === 'loid_sotaku') {
    if (charId === 'loid') {
      // 1-4: Calmly hands in pockets -> cold unimpressed look -> removes one hand -> composed stance
      if (t < 0.41) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.04,
          headTilt: t > 0.22 ? 0.04 : -0.02,
          handsInPockets: 'both',
          expression: 'cold_confident',
          fHipAngle: 0.22,
          fKneeAngle: -0.14,
          bHipAngle: -0.2,
          bKneeAngle: -0.08,
        };
      }
      if (t < 0.8) {
        const k = clamp01((t - 0.41) / 0.14);
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.02,
          headTilt: -0.03,
          handsInPockets: 'back',
          fShoulderAngle: lerp(-0.14, 0.56, k),
          fElbowAngle: lerp(1.1, 1.05, k),
          expression: 'cold_confident',
          fHipAngle: 0.24,
          fKneeAngle: -0.16,
          bHipAngle: -0.22,
          bKneeAngle: -0.08,
        };
      }
      if (t < 0.9) {
        const k = (t - 0.8) / 0.1;
        return {
          ...DEFAULT_POSE,
          torsoLean: lerp(-0.02, 0.08, k),
          fShoulderAngle: lerp(0.56, 0.34, k),
          fElbowAngle: lerp(1.05, 1.78, k),
          bShoulderAngle: lerp(-0.2, -0.22, k),
          bElbowAngle: lerp(1.2, 1.9, k),
          expression: 'cold_confident',
          fHipAngle: lerp(0.24, 0.44, k),
          fKneeAngle: lerp(-0.16, -0.42, k),
        };
      }
      return { ...idleStance, expression: 'cold_confident' };
    }

    if (charId === 'sotaku') {
      // Playful smile -> draws sword -> sword flourish & teasing point -> playful gesture -> laugh -> stance
      if (t < 0.14) {
        const k = t / 0.14;
        return {
          ...DEFAULT_POSE,
          alpha: lerp(0.2, 1, k),
          torsoLean: 0.06,
          fShoulderAngle: lerp(-0.6, 0.25, k),
          fElbowAngle: 1.5,
          expression: 'playful_smile',
          swordDrawn: t > 0.08,
          swordAngle: -1.65,
        };
      }
      if (t < 0.41) {
        const k = (t - 0.14) / 0.27;
        const flourish = k < 0.45;
        return {
          ...DEFAULT_POSE,
          torsoLean: flourish ? lerp(-0.06, 0.16, k / 0.45) : 0.14,
          headTilt: flourish ? -0.06 : -0.1,
          fShoulderAngle: flourish ? lerp(-0.9, 1.52, k / 0.45) : 1.48,
          fElbowAngle: flourish ? 0.55 : 0.18,
          bShoulderAngle: -0.35,
          bElbowAngle: 1.55,
          swordDrawn: true,
          swordAngle: flourish ? lerp(-2.2, 0.04, k / 0.45) : 0.02 + Math.sin(timeSec * 8) * 0.04,
          swordGlow: flourish ? '#fef08a' : undefined,
          slashArc: flourish
            ? {
                radius: 84,
                startAngle: -2.0,
                endAngle: 0.3,
                color: '#fef08a',
                glow: '#facc15',
                thickness: 6,
              }
            : undefined,
          expression: 'playful_smile',
        };
      }
      if (t < 0.62) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.04,
          headTilt: -0.08 + breathe * 0.02,
          fShoulderAngle: 0.92,
          fElbowAngle: 0.95,
          bShoulderAngle: -0.25,
          bElbowAngle: 1.75,
          swordDrawn: true,
          swordAngle: -0.82,
          expression: 'playful_smile',
        };
      }
      if (t < 0.8) {
        const k = (t - 0.62) / 0.18;
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.12,
          headTilt: -0.12,
          fShoulderAngle: 1.18 + Math.sin(k * Math.PI * 2) * 0.25,
          fElbowAngle: 0.72,
          bShoulderAngle: 0.85,
          bElbowAngle: 1.35,
          swordDrawn: true,
          swordAngle: -1.15,
          swordGlow: '#fef08a',
          expression: 'playful_smile',
        };
      }
      if (t < 0.9) {
        const k = (t - 0.8) / 0.1;
        return {
          ...idleStance,
          torsoLean: lerp(0.02, 0.1, k),
          headTilt: -0.08,
          fShoulderAngle: lerp(0.85, 0.28, k),
          fElbowAngle: lerp(1.1, 1.62, k),
          swordDrawn: true,
          swordAngle: lerp(-1.3, -0.95, k),
          expression: 'laugh',
        };
      }
      return { ...idleStance, expression: 'playful_smile' };
    }
  }

  // ---- SPECIAL INTRO: BETTY NOIRE & CHARA DREEMURR (Position-Independent Roles) ----
  if (variantId === 'betty_chara') {
    if (charId === 'betty') {
      if (t < 0.18) {
        const k = t / 0.18;
        return {
          ...DEFAULT_POSE,
          alpha: lerp(0.15, 1, k),
          torsoLean: -0.06,
          fShoulderAngle: 0.45,
          fElbowAngle: 1.4,
          akumuAssist: true,
          akumuScale: lerp(0.25, 1, k),
          choreoVfx: 'betty_dark_magic',
          expression: 'sinister',
        };
      }
      if (t < 0.4) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.08,
          headTilt: -0.1,
          fShoulderAngle: 1.15,
          fElbowAngle: 0.75,
          bShoulderAngle: -0.25,
          bElbowAngle: 1.65,
          akumuAssist: true,
          akumuScale: 1,
          expression: 'sinister',
          sinisterExpression: true,
        };
      }
      if (t < 0.6) {
        const k = (t - 0.4) / 0.2;
        return {
          ...DEFAULT_POSE,
          torsoLean: lerp(-0.1, 0.1, k),
          fShoulderAngle: lerp(0.65, 1.65, k),
          fElbowAngle: 0.48,
          scytheDrawn: t > 0.45,
          scytheScale: clamp01((t - 0.45) / 0.1),
          scytheAngle: lerp(-2.2, -0.95, k),
          scytheGlow: '#ec4899',
          akumuAssist: true,
          choreoVfx: 'betty_dark_magic',
          expression: 'sinister',
          sinisterExpression: true,
        };
      }
      if (t < 0.8) {
        const k = (t - 0.6) / 0.2;
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.06,
          headTilt: -0.12,
          fShoulderAngle: 1.25 + Math.sin(k * Math.PI) * 0.25,
          fElbowAngle: 0.62,
          bShoulderAngle: 0.7,
          bElbowAngle: 1.35,
          scytheDrawn: true,
          scytheAngle: -1.18,
          akumuAssist: true,
          expression: 'laugh',
          sinisterExpression: true,
        };
      }
      if (t < 0.91) {
        const k = (t - 0.8) / 0.11;
        return {
          ...idleStance,
          fShoulderAngle: lerp(1.1, 0.28, k),
          fElbowAngle: lerp(0.75, 1.62, k),
          scytheAngle: lerp(-1.18, -0.82, k),
          expression: 'sinister',
          sinisterExpression: true,
        };
      }
      return { ...idleStance, expression: 'sinister', sinisterExpression: true };
    }

    if (charId === 'chara') {
      if (t < 0.22) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.02,
          headTilt: 0.22,
          fShoulderAngle: 0.12,
          fElbowAngle: 1.05,
          bShoulderAngle: -0.15,
          bElbowAngle: 0.8,
          knifeDrawn: true,
          knifeAngle: 0.75,
          expression: 'neutral',
        };
      }
      if (t < 0.48) {
        const k = clamp01((t - 0.22) / 0.18);
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.03,
          headTilt: lerp(0.22, -0.04, k),
          fShoulderAngle: 0.16,
          fElbowAngle: 1.15,
          knifeDrawn: true,
          knifeAngle: 0.68,
          expression: t > 0.32 ? 'unsettling_smile' : 'neutral',
          sinisterExpression: t > 0.32,
        };
      }
      if (t < 0.76) {
        const k = clamp01((t - 0.56) / 0.14);
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.06,
          headTilt: -0.05,
          fShoulderAngle: lerp(0.16, 0.92, k),
          fElbowAngle: lerp(1.15, 0.78, k),
          knifeDrawn: true,
          knifeAngle: lerp(0.68, -0.35, k),
          knifeGlow: t > 0.62 ? '#dc2626' : undefined,
          expression: 'unsettling_smile',
          sinisterExpression: true,
        };
      }
      if (t < 0.91) {
        const k = (t - 0.76) / 0.15;
        return {
          ...idleStance,
          fShoulderAngle: lerp(0.92, 0.28, k),
          fElbowAngle: lerp(0.78, 1.62, k),
          knifeAngle: lerp(-0.35, 0.48, k),
          knifeGlow: '#dc2626',
          choreoVfx: 'chara_determination',
          expression: 'unsettling_smile',
          sinisterExpression: true,
        };
      }
      return { ...idleStance, expression: 'unsettling_smile', sinisterExpression: true };
    }
  }

  // ---- SPECIAL INTROS WITH PAPYRUS (Position-Independent Roles) ----
  if (variantId === 'papyrus_loid') {
    if (charId === 'papyrus') {
      if (t < 0.14) {
        const k = t / 0.14;
        return {
          ...DEFAULT_POSE,
          grounded: false,
          airLiftY: lerp(-68, 0, k),
          torsoLean: -0.06,
          fShoulderAngle: 1.95,
          fElbowAngle: 0.42,
          expression: 'nyeh_laugh',
        };
      }
      if (t < 0.38) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.08,
          headTilt: -0.1,
          fShoulderAngle: 2.15,
          fElbowAngle: 0.25,
          bShoulderAngle: -0.35,
          bElbowAngle: 1.45,
          boneDrawn: true,
          boneAngle: -1.15,
          choreoVfx: 'papyrus_summon_aura',
          expression: 'nyeh_laugh',
        };
      }
      if (t < 0.84) {
        const excited = t >= 0.56;
        return {
          ...DEFAULT_POSE,
          torsoLean: excited ? -0.04 : 0.04,
          headTilt: -0.06,
          fShoulderAngle: excited ? 1.88 : 0.65,
          fElbowAngle: excited ? 0.35 : 1.55,
          bShoulderAngle: -0.25,
          bElbowAngle: 1.65,
          boneDrawn: true,
          boneAngle: excited ? -0.95 : -0.4,
          expression: excited ? 'nyeh_laugh' : 'heroic_proud',
        };
      }
      return { ...idleStance, boneDrawn: false, expression: 'heroic_proud' };
    }
    if (charId === 'loid') {
      if (t < 0.86) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.04,
          headTilt: t > 0.36 && t < 0.58 ? 0.05 : -0.02,
          handsInPockets: 'both',
          expression: 'cold_confident',
          fHipAngle: 0.22,
          fKneeAngle: -0.14,
          bHipAngle: -0.2,
          bKneeAngle: -0.08,
        };
      }
      const k = (t - 0.86) / 0.14;
      return {
        ...idleStance,
        fShoulderAngle: lerp(-0.1, 0.34, k),
        fElbowAngle: lerp(1.2, 1.78, k),
        expression: 'cold_confident',
      };
    }
  }

  if (variantId === 'papyrus_sotaku') {
    if (charId === 'papyrus') {
      if (t < 0.34) {
        const k = clamp01(t / 0.18);
        return {
          ...DEFAULT_POSE,
          grounded: t >= 0.12,
          airLiftY: t < 0.12 ? lerp(-64, 0, t / 0.12) : 0,
          torsoLean: -0.08,
          fShoulderAngle: lerp(0.5, 2.2, k),
          fElbowAngle: 0.32,
          boneDrawn: true,
          boneAngle: -1.1,
          choreoVfx: 'papyrus_summon_aura',
          expression: 'nyeh_laugh',
        };
      }
      if (t < 0.72) {
        return {
          ...DEFAULT_POSE,
          torsoLean: -0.04,
          fShoulderAngle: 1.38,
          fElbowAngle: 0.75,
          bShoulderAngle: -0.32,
          bElbowAngle: 1.65,
          boneDrawn: true,
          boneAngle: -0.65,
          expression: t > 0.49 ? 'nyeh_laugh' : 'heroic_proud',
        };
      }
      if (t < 0.9) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.12,
          fShoulderAngle: 1.68,
          fElbowAngle: 0.16,
          boneDrawn: true,
          boneAngle: -0.15,
          boneGlow: '#fef08a',
          expression: 'nyeh_laugh',
        };
      }
      return { ...idleStance, expression: 'heroic_proud' };
    }
    if (charId === 'sotaku') {
      const drawn = t >= 0.68;
      return {
        ...DEFAULT_POSE,
        torsoLean: drawn ? 0.1 : -0.02,
        headTilt: -0.04 + breathe * 0.02,
        fShoulderAngle: drawn ? 1.15 : 0.36,
        fElbowAngle: drawn ? 0.95 : 1.65,
        bShoulderAngle: -0.25,
        bElbowAngle: 1.65,
        swordDrawn: drawn,
        swordAngle: drawn ? -0.95 : -1.5,
        expression: 'playful_smile',
      };
    }
  }

  if (variantId === 'papyrus_betty') {
    if (charId === 'papyrus') {
      if (t < 0.34) {
        return {
          ...DEFAULT_POSE,
          grounded: t >= 0.12,
          airLiftY: t < 0.12 ? lerp(-64, 0, t / 0.12) : 0,
          torsoLean: 0.08,
          fShoulderAngle: 1.72,
          fElbowAngle: 0.18,
          boneDrawn: true,
          boneAngle: -0.35,
          choreoVfx: 'papyrus_summon_aura',
          expression: 'nyeh_laugh',
        };
      }
      if (t < 0.72) {
        const offended = t >= 0.49;
        return {
          ...DEFAULT_POSE,
          torsoLean: offended ? -0.1 : 0.04,
          headTilt: offended ? -0.1 : 0,
          fShoulderAngle: offended ? 2.15 : 0.85,
          fElbowAngle: offended ? 0.45 : 1.45,
          bShoulderAngle: offended ? 1.45 : -0.3,
          bElbowAngle: 1.5,
          boneDrawn: true,
          boneAngle: -1.1,
          expression: offended ? 'nyeh_laugh' : 'heroic_proud',
        };
      }
      if (t < 0.9) {
        return {
          ...DEFAULT_POSE,
          torsoLean: 0.12,
          fShoulderAngle: 1.74,
          fElbowAngle: 0.14,
          boneDrawn: true,
          boneAngle: -0.2,
          boneGlow: '#fb923c',
          expression: 'nyeh_laugh',
        };
      }
      return { ...idleStance, expression: 'heroic_proud' };
    }
    if (charId === 'betty') {
      const armed = t >= 0.68;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: -0.08 + breathe * 0.02,
        fShoulderAngle: armed ? 1.38 : 0.65,
        fElbowAngle: armed ? 0.55 : 1.35,
        akumuAssist: true,
        akumuScale: 1,
        scytheDrawn: armed,
        scytheAngle: -0.88,
        scytheGlow: armed ? '#ec4899' : undefined,
        expression: t >= 0.32 ? 'laugh' : 'sinister',
        sinisterExpression: true,
      };
    }
  }

  // ---- SHADOW SPECIAL INTROS ----
  if (variantId === 'shadow_loid' || variantId === 'shadow_sotaku' || variantId === 'shadow_betty') {
    if (charId === 'shadow') {
      const charge = t > 0.52 && t < 0.86;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: -0.03,
        fShoulderAngle: charge ? -1.4 : 0.42,
        fElbowAngle: charge ? -0.35 : 1.55,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.52,
        flameHands: charge ? '#ef4444' : undefined,
        choreoVfx: charge ? 'chaos_aura' : undefined,
        expression: 'determined',
      };
    }
  }

  // ---- EXETIOR SPECIAL INTROS ----
  if (variantId === 'exetior_shadow') {
    if (charId === 'exetior') {
      const flare = t > 0.55 && t < 0.88;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        headTilt: -0.02,
        fShoulderAngle: flare ? -1.45 : 0.42,
        fElbowAngle: flare ? -0.2 : 1.56,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.54,
        flameHands: flare ? '#9333ea' : undefined,
        choreoVfx: flare ? 'cosmic_aura' : undefined,
        expression: 'determined',
      };
    }
    if (charId === 'shadow') {
      const charge = t > 0.48 && t < 0.86;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        fShoulderAngle: charge ? -1.35 : 0.42,
        fElbowAngle: charge ? -0.28 : 1.56,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.54,
        flameHands: charge ? '#ef4444' : undefined,
        choreoVfx: charge ? 'chaos_aura' : undefined,
        expression: 'determined',
      };
    }
  }
  if (variantId === 'exetior_loid') {
    // Friendly fist bump between allies!
    const bump = t > 0.34 && t < 0.68;
    const step = bump ? Math.sin(clamp01((t - 0.34) / 0.34) * Math.PI) : 0;
    return {
      ...DEFAULT_POSE,
      hipOffsetX: step * 18,
      torsoLean: 0.06 * step,
      fShoulderAngle: lerp(0.42, -1.52, step),
      fElbowAngle: lerp(1.56, -0.08, step),
      bShoulderAngle: -0.38,
      bElbowAngle: 1.5,
      flameHands: step > 0.7 ? (charId === 'exetior' ? '#c084fc' : '#ef4444') : undefined,
      choreoVfx: step > 0.7 ? (charId === 'exetior' ? 'cosmic_aura' : 'loid_energy_flicker') : undefined,
      expression: 'determined',
    };
  }
  if (variantId === 'edd_loid') {
    // Mutual respectful, emotionally restrained stance between Edd & Loid (consistent regardless of side/slot)
    if (t < 0.25) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: -0.02,
        fShoulderAngle: 0.2,
        fElbowAngle: 1.15,
        bShoulderAngle: -0.2,
        bElbowAngle: 1.25,
        fHipAngle: 0.24,
        fKneeAngle: -0.16,
        bHipAngle: -0.22,
        bKneeAngle: -0.08,
        expression: 'determined',
      };
    }
    if (t < 0.72) {
      const nod = Math.sin(clamp01((t - 0.35) / 0.24) * Math.PI) * 0.11;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06,
        headTilt: nod,
        fShoulderAngle: 0.26,
        fElbowAngle: 1.48,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.56,
        fHipAngle: 0.34,
        fKneeAngle: -0.32,
        bHipAngle: -0.32,
        bKneeAngle: -0.12,
        expression: charId === 'loid' ? 'cold_confident' : 'neutral',
      };
    }
    const k = clamp01((t - 0.72) / 0.28);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.06, 0.14, k),
      headTilt: -0.03,
      fShoulderAngle: lerp(0.26, 0.42, k),
      fElbowAngle: lerp(1.48, 1.82, k),
      bShoulderAngle: lerp(-0.24, -0.18, k),
      bElbowAngle: lerp(1.56, 1.94, k),
      fHipAngle: lerp(0.34, 0.48, k),
      fKneeAngle: lerp(-0.32, -0.46, k),
      bHipAngle: lerp(-0.32, -0.42, k),
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  if (variantId === 'tom_loid') {
    // Mutual cold, serious, respectful silent acknowledgment between Tom & Loid
    if (t < 0.25) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        fShoulderAngle: 0.22,
        fElbowAngle: 1.18,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.28,
        fHipAngle: 0.24,
        fKneeAngle: -0.16,
        bHipAngle: -0.22,
        bKneeAngle: -0.08,
        expression: 'cold_confident',
      };
    }
    if (t < 0.72) {
      const nod = Math.sin(clamp01((t - 0.34) / 0.24) * Math.PI) * 0.09;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.05,
        headTilt: nod,
        fShoulderAngle: 0.24,
        fElbowAngle: 1.44,
        bShoulderAngle: -0.2,
        bElbowAngle: 1.54,
        fHipAngle: 0.32,
        fKneeAngle: -0.28,
        bHipAngle: -0.3,
        bKneeAngle: -0.12,
        expression: 'cold_confident',
      };
    }
    const k = clamp01((t - 0.72) / 0.28);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.05, 0.14, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.24, 0.44, k),
      fElbowAngle: lerp(1.44, 1.88, k),
      bShoulderAngle: lerp(-0.2, -0.16, k),
      bElbowAngle: lerp(1.54, 1.98, k),
      fHipAngle: lerp(0.32, 0.46, k),
      fKneeAngle: lerp(-0.28, -0.44, k),
      bHipAngle: lerp(-0.3, -0.42, k),
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  if (variantId === 'tom_edd') {
    // Familiar mutual respect into serious competitive stance between Tom & Edd
    if (t < 0.26) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.05,
        fShoulderAngle: 0.24,
        fElbowAngle: 1.24,
        bShoulderAngle: -0.2,
        bElbowAngle: 1.32,
        fHipAngle: 0.26,
        fKneeAngle: -0.18,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        expression: 'neutral',
      };
    }
    if (t < 0.7) {
      const nod = Math.sin(clamp01((t - 0.36) / 0.22) * Math.PI) * 0.1;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06,
        headTilt: nod,
        fShoulderAngle: 0.36,
        fElbowAngle: 1.62,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.72,
        fHipAngle: 0.36,
        fKneeAngle: -0.34,
        bHipAngle: -0.34,
        bKneeAngle: -0.12,
        expression: charId === 'tom' ? 'cold_confident' : 'determined',
      };
    }
    const k = clamp01((t - 0.7) / 0.3);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.06, 0.14, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.36, 0.44, k),
      fElbowAngle: lerp(1.62, 1.88, k),
      bShoulderAngle: lerp(-0.18, -0.16, k),
      bElbowAngle: lerp(1.72, 1.98, k),
      fHipAngle: lerp(0.36, 0.46, k),
      fKneeAngle: lerp(-0.34, -0.44, k),
      bHipAngle: lerp(-0.34, -0.42, k),
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  if (variantId === 'matt_edd' || variantId === 'matt_tom') {
    // Competitive rival intro between Matt & Edd/Tom
    if (t < 0.28) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.05,
        headTilt: -0.02,
        fShoulderAngle: 0.34,
        fElbowAngle: 1.56,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.48,
        choreoVfx: charId === 'matt' ? 'select_matt_mirror' : undefined,
        expression: charId === 'tom' ? 'cold_confident' : 'smirk',
      };
    }
    if (t < 0.68) {
      const k = Math.sin(clamp01((t - 0.28) / 0.4) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08 + k * 0.06,
        headTilt: -0.04,
        fShoulderAngle: 0.42 + k * 0.45,
        fElbowAngle: 1.78 - k * 0.85,
        bShoulderAngle: -0.16,
        bElbowAngle: 1.88,
        expression: charId === 'tom' ? 'cold_confident' : 'determined',
      };
    }
    const k = clamp01((t - 0.68) / 0.32);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.08, 0.14, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.42, 0.46, k),
      fElbowAngle: lerp(1.78, 1.9, k),
      bShoulderAngle: -0.18,
      bElbowAngle: 1.96,
      fHipAngle: 0.46,
      fKneeAngle: -0.44,
      bHipAngle: -0.42,
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  if (variantId === 'matt_loid') {
    // Respectful allies intro with mutual fist bump
    if (t < 0.36) {
      const k = clamp01(t / 0.36);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-24, 18, k),
        torsoLean: 0.05,
        fShoulderAngle: lerp(0.24, 0.48, k),
        fElbowAngle: lerp(1.3, 1.12, k),
        bShoulderAngle: -0.2,
        bElbowAngle: 1.32,
        expression: charId === 'matt' ? 'playful_smile' : 'cold_confident',
      };
    }
    if (t < 0.62) {
      // Fist bump forward reach
      const bump = Math.sin(clamp01((t - 0.38) / 0.22) * Math.PI);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18,
        torsoLean: 0.08 + bump * 0.06,
        fShoulderAngle: 0.56 + bump * 0.72,
        fElbowAngle: 1.18 - bump * 0.96,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.44,
        expression: charId === 'matt' ? 'smirk' : 'cold_confident',
      };
    }
    const k = clamp01((t - 0.62) / 0.38);
    return {
      ...DEFAULT_POSE,
      hipOffsetX: lerp(18, 0, k),
      torsoLean: lerp(0.08, 0.14, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.56, 0.42, k),
      fElbowAngle: lerp(1.18, 1.84, k),
      bShoulderAngle: -0.18,
      bElbowAngle: 1.9,
      fHipAngle: 0.44,
      fKneeAngle: -0.42,
      bHipAngle: -0.4,
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  if (variantId === 'tord_edd') {
    // Old Friends, New Enemies — small knowing smile, relaxed rivalry, no pistol
    const k = clamp01(t / 0.35);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.02, 0.12, clamp01((t - 0.6) / 0.4)),
      headTilt: charId === 'tord' ? -0.04 : -0.03,
      fShoulderAngle: charId === 'tord' ? lerp(0.22, 0.44, k) : 0.42,
      fElbowAngle: charId === 'tord' ? lerp(1.26, 1.82, k) : 1.78,
      bShoulderAngle: -0.16,
      bElbowAngle: 1.86,
      fHipAngle: 0.42,
      fKneeAngle: -0.38,
      bHipAngle: -0.36,
      bKneeAngle: -0.14,
      expression: t < 0.72 ? 'smirk' : 'determined',
    };
  }
  if (variantId === 'tord_tom') {
    // Cold Confrontation — tense serious guard, Tom tightens fists, Tord calmly observes into Sambo guard
    const k = clamp01((t - 0.55) / 0.45);
    return {
      ...DEFAULT_POSE,
      torsoLean: charId === 'tom' ? 0.14 : lerp(0.02, 0.13, k),
      headTilt: -0.04,
      fShoulderAngle: charId === 'tom' ? 0.48 + (t > 0.65 ? 0.08 : 0) : lerp(0.2, 0.46, k),
      fElbowAngle: charId === 'tom' ? 1.94 : lerp(1.28, 1.86, k),
      bShoulderAngle: -0.16,
      bElbowAngle: 1.92,
      fHipAngle: 0.46,
      fKneeAngle: -0.44,
      bHipAngle: -0.42,
      bKneeAngle: -0.16,
      expression: charId === 'tom' ? 'determined' : 'cold_confident',
    };
  }
  if (variantId === 'tord_matt') {
    // Tactical Rivalry — Matt checks mirror, Tord watches coldly, Matt puts it away (NO pistol)
    const mirrorOut = charId === 'matt' && t < 0.68;
    const k = clamp01((t - 0.68) / 0.32);
    return {
      ...DEFAULT_POSE,
      torsoLean: charId === 'matt' ? (mirrorOut ? 0.02 : lerp(0.02, 0.14, k)) : lerp(0.02, 0.12, k),
      headTilt: charId === 'matt' && mirrorOut ? -0.08 : -0.04,
      fShoulderAngle: charId === 'matt' ? (mirrorOut ? 0.92 : lerp(0.92, 0.44, k)) : lerp(0.22, 0.44, k),
      fElbowAngle: charId === 'matt' ? (mirrorOut ? 1.05 : lerp(1.05, 1.88, k)) : lerp(1.26, 1.84, k),
      bShoulderAngle: -0.18,
      bElbowAngle: mirrorOut ? 1.48 : 1.9,
      fHipAngle: 0.42,
      fKneeAngle: -0.36,
      bHipAngle: -0.36,
      bKneeAngle: -0.14,
      choreoVfx: mirrorOut ? 'select_matt_mirror' : undefined,
      expression: charId === 'matt' ? (mirrorOut ? 'playful_smile' : 'determined') : 'cold_confident',
    };
  }
  if (variantId === 'tord_loid') {
    // Mutual Respect — calm, serious standoff into disciplined combat stances (NO pistol)
    const k = clamp01((t - 0.68) / 0.32);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.02, 0.12, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.2, 0.42, k),
      fElbowAngle: lerp(1.28, 1.86, k),
      bShoulderAngle: -0.16,
      bElbowAngle: lerp(1.36, 1.92, k),
      fHipAngle: lerp(0.28, 0.44, k),
      fKneeAngle: lerp(-0.16, -0.4, k),
      bHipAngle: lerp(-0.24, -0.4, k),
      bKneeAngle: -0.15,
      expression: t < 0.72 ? 'cold_confident' : 'determined',
    };
  }
  if (variantId === 'pikaloli_loid') {
    // Timeline Anomaly — PikaLoli confused/curious, Loid calm/serious, NO knife, NO transformation
    const k = clamp01((t - 0.74) / 0.26);
    if (charId === 'pikaloli') {
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.02, 0.1, k),
        headTilt: t < 0.62 ? 0.08 : t < 0.76 ? -0.1 : -0.02,
        fShoulderAngle: lerp(0.28, 0.44, k),
        fElbowAngle: lerp(1.36, 1.84, k),
        bShoulderAngle: -0.18,
        bElbowAngle: lerp(1.38, 1.9, k),
        fHipAngle: lerp(0.24, 0.4, k),
        fKneeAngle: lerp(-0.14, -0.36, k),
        bHipAngle: lerp(-0.22, -0.36, k),
        bKneeAngle: -0.14,
        expression: t < 0.74 ? 'neutral' : 'determined',
      };
    }
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.02, 0.12, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.2, 0.42, k),
      fElbowAngle: lerp(1.28, 1.86, k),
      bShoulderAngle: -0.16,
      bElbowAngle: lerp(1.36, 1.92, k),
      fHipAngle: lerp(0.28, 0.44, k),
      fKneeAngle: lerp(-0.16, -0.4, k),
      bHipAngle: lerp(-0.24, -0.4, k),
      bKneeAngle: -0.15,
      expression: t < 0.76 ? 'cold_confident' : 'determined',
    };
  }
  if (variantId === 'girlfriend_exetior') {
    // Special Intro — Girlfriend vs Exetior (5-line exchange, NO Demonic Awakening)
    const k = clamp01((t - 0.8) / 0.2);
    if (charId === 'girlfriend') {
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.02, 0.1, k),
        headTilt: t < 0.35 ? 0.06 : t < 0.65 ? -0.05 : -0.02,
        fShoulderAngle: lerp(0.26, 0.42, k),
        fElbowAngle: lerp(1.42, 1.84, k),
        bShoulderAngle: -0.22,
        bElbowAngle: lerp(1.48, 1.9, k),
        fHipAngle: lerp(0.22, 0.4, k),
        fKneeAngle: lerp(-0.12, -0.36, k),
        bHipAngle: lerp(-0.22, -0.36, k),
        bKneeAngle: -0.14,
        choreoVfx: t > 0.25 && t < 0.85 ? 'girlfriend_infernal_sparks' : undefined,
        expression: t < 0.76 ? 'smirk' : 'determined',
      };
    }
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.04, 0.1, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.36, 0.42, k),
      fElbowAngle: lerp(1.56, 1.68, k),
      bShoulderAngle: lerp(-0.34, -0.28, k),
      bElbowAngle: lerp(1.54, 1.72, k),
      choreoVfx: t > 0.4 && t < 0.82 ? 'cosmic_aura' : undefined,
      expression: t < 0.78 ? 'cold_confident' : 'determined',
    };
  }
  if (variantId === 'boyfriend_girlfriend') {
    // Special Intro — Couple's Battle (GF speaks -> BF smiles & points at self -> GF raises fists -> battle stance; NO mic, NO transform)
    const k = clamp01((t - 0.78) / 0.22);
    if (charId === 'boyfriend') {
      const pointing = t >= 0.3 && t < 0.68;
      return {
        ...DEFAULT_POSE,
        torsoLean: pointing ? -0.05 : lerp(-0.04, 0.12, k),
        headTilt: pointing ? -0.06 : -0.02,
        fShoulderAngle: pointing ? 1.28 : lerp(0.36, 0.42, k),
        fElbowAngle: pointing ? 2.15 : lerp(1.52, 1.82, k),
        bShoulderAngle: -0.24,
        bElbowAngle: lerp(1.58, 1.88, k),
        fHipAngle: lerp(0.24, 0.42, k),
        fKneeAngle: lerp(-0.14, -0.38, k),
        bHipAngle: lerp(-0.22, -0.38, k),
        bKneeAngle: -0.14,
        choreoVfx: t > 0.28 && t < 0.86 ? 'boyfriend_sonic_sparks' : undefined,
        expression: pointing ? 'playful_smile' : 'determined',
      };
    }
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.04, 0.1, k),
      headTilt: t < 0.34 ? 0.06 : -0.02,
      fShoulderAngle: t >= 0.56 ? lerp(0.38, 0.92, clamp01((t - 0.56) / 0.22)) : 0.28,
      fElbowAngle: t >= 0.56 ? lerp(1.54, 1.84, clamp01((t - 0.56) / 0.22)) : 1.48,
      bShoulderAngle: -0.24,
      bElbowAngle: t >= 0.56 ? 1.88 : 1.52,
      fHipAngle: lerp(0.24, 0.42, k),
      fKneeAngle: lerp(-0.14, -0.36, k),
      bHipAngle: lerp(-0.22, -0.36, k),
      bKneeAngle: -0.14,
      choreoVfx: t > 0.26 && t < 0.84 ? 'girlfriend_infernal_sparks' : undefined,
      expression: t < 0.58 ? 'playful_smile' : 'determined',
    };
  }

  // ---- STANDARD INTROS ----
  if (charId === 'exetior') {
    if (t < 0.24) {
      const k = t / 0.24;
      return {
        ...DEFAULT_POSE,
        airLiftY: lerp(-58, 0, k),
        grounded: k > 0.9,
        torsoLean: 0.08 * (1 - k),
        fShoulderAngle: 0.42,
        fElbowAngle: 1.56,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.54,
        alpha: lerp(0.15, 1, k),
        choreoVfx: 'cosmic_rift',
        expression: 'determined',
      };
    }
    if (t < 0.64) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.58,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        choreoVfx: 'cosmic_aura',
        expression: 'determined',
      };
    }
    if (t < 0.88) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08,
        fShoulderAngle: 1.38,
        fElbowAngle: 0.22,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.54,
        flameHands: '#9333ea',
        choreoVfx: 'cosmic_blast',
        expression: 'determined',
      };
    }
    return { ...idleStance, expression: 'determined' };
  }

  if (charId === 'shadow') {
    if (t < 0.2) {
      const k = t / 0.2;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-24, 0, k),
        torsoLean: 0.14 * (1 - k),
        fShoulderAngle: 0.42,
        fElbowAngle: 1.52,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.5,
        alpha: k,
        expression: 'determined',
      };
    }
    if (t < 0.6) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.58,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        expression: 'determined',
      };
    }
    if (t < 0.86) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.12,
        fShoulderAngle: 1.24,
        fElbowAngle: 0.36,
        bShoulderAngle: -0.35,
        bElbowAngle: 1.5,
        flameHands: '#ef4444',
        choreoVfx: 'chaos_aura',
        expression: 'determined',
      };
    }
    return { ...idleStance, expression: 'determined' };
  }

  if (charId === 'papyrus') {
    if (t < 0.22) {
      const k = t / 0.22;
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: lerp(-78, 0, k),
        torsoLean: -0.08,
        fShoulderAngle: 1.65,
        fElbowAngle: 0.45,
        expression: 'heroic_proud',
      };
    }
    if (t < 0.68) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.08,
        headTilt: -0.1,
        fShoulderAngle: 2.18,
        fElbowAngle: 0.28,
        bShoulderAngle: -0.35,
        bElbowAngle: 1.5,
        boneDrawn: true,
        boneAngle: -1.15,
        boneGlow: '#fb923c',
        choreoVfx: 'papyrus_summon_aura',
        expression: 'nyeh_laugh',
      };
    }
    if (t < 0.88) {
      const k = (t - 0.68) / 0.2;
      return {
        ...idleStance,
        torsoLean: lerp(-0.08, 0.1, k),
        fShoulderAngle: lerp(2.18, 0.28, k),
        fElbowAngle: lerp(0.28, 1.62, k),
        boneDrawn: t < 0.8,
        boneAngle: lerp(-1.15, 0.25, k),
        expression: 'heroic_proud',
      };
    }
    return { ...idleStance, expression: 'heroic_proud' };
  }

  if (charId === 'pikaloli') {
    // Standard Intro — Digital Spark (normal form, NO knife, NO red eyes)
    if (t < 0.24) {
      const k = clamp01(t / 0.24);
      return {
        ...DEFAULT_POSE,
        alpha: lerp(0.15, 1, k),
        torsoLean: 0.04,
        fShoulderAngle: lerp(0.2, 1.15, k),
        fElbowAngle: lerp(1.4, 0.85, k),
        bShoulderAngle: -0.22,
        bElbowAngle: 1.4,
        choreoVfx: 'pikaloli_select_flash',
        expression: 'playful_smile',
      };
    }
    if (t < 0.62) {
      const wave = Math.sin((t - 0.24) * 18) * 0.22;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.02,
        headTilt: 0.06,
        fShoulderAngle: 1.25 + wave,
        fElbowAngle: 0.85,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.38,
        choreoVfx: 'pikaloli_pixel_stars',
        expression: 'playful_smile',
      };
    }
    const k = clamp01((t - 0.62) / 0.38);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.02, 0.12, k),
      fShoulderAngle: lerp(1.2, 0.44, k),
      fElbowAngle: lerp(0.85, 1.88, k),
      bShoulderAngle: -0.18,
      bElbowAngle: lerp(1.38, 1.94, k),
      fHipAngle: lerp(0.24, 0.42, k),
      fKneeAngle: lerp(-0.14, -0.38, k),
      bHipAngle: lerp(-0.2, -0.38, k),
      bKneeAngle: -0.14,
      expression: 'playful_smile',
    };
  }

  if (charId === 'girlfriend') {
    // Standard Intro — The Devil's Diva (seated on speakers, hops down, adjusts hair, crimson sparks, battle stance)
    if (t < 0.34) {
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -26,
        torsoLean: -0.04,
        headTilt: Math.sin(t * 16) * 0.05,
        fShoulderAngle: 0.26,
        fElbowAngle: 1.54,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.5,
        fHipAngle: 1.15,
        fKneeAngle: -1.15,
        bHipAngle: 1.05,
        bKneeAngle: -1.1,
        choreoVfx: 'girlfriend_speakers',
        expression: 'playful_smile',
      };
    }
    if (t < 0.56) {
      const k = clamp01((t - 0.34) / 0.22);
      const hopArc = Math.sin(k * Math.PI) * -28;
      return {
        ...DEFAULT_POSE,
        grounded: k > 0.9,
        airLiftY: lerp(-26, 0, k) + hopArc,
        torsoLean: lerp(-0.04, 0.14, k),
        fShoulderAngle: lerp(0.26, 0.92, k),
        fElbowAngle: lerp(1.54, 1.05, k),
        bShoulderAngle: -0.32,
        bElbowAngle: 1.42,
        fHipAngle: lerp(1.15, 0.44, k),
        fKneeAngle: lerp(-1.15, -0.38, k),
        bHipAngle: lerp(1.05, -0.38, k),
        bKneeAngle: lerp(-1.1, -0.14, k),
        choreoVfx: 'girlfriend_speakers',
        expression: 'playful_smile',
      };
    }
    if (t < 0.78) {
      // Hair flip / adjustment + crimson infernal sparks
      const sw = Math.sin(((t - 0.56) / 0.22) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04 - sw * 0.06,
        headTilt: -0.06 * sw,
        fShoulderAngle: 1.45,
        fElbowAngle: 1.52,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.58,
        fHipAngle: 0.36,
        fKneeAngle: -0.24,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        choreoVfx: 'girlfriend_infernal_sparks',
        expression: 'smirk',
      };
    }
    const k = clamp01((t - 0.78) / 0.22);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.04, 0.12, k),
      fShoulderAngle: lerp(1.15, 0.4, k),
      fElbowAngle: lerp(1.52, 1.84, k),
      bShoulderAngle: -0.22,
      bElbowAngle: lerp(1.58, 1.9, k),
      fHipAngle: lerp(0.36, 0.42, k),
      fKneeAngle: lerp(-0.24, -0.38, k),
      bHipAngle: lerp(-0.28, -0.38, k),
      bKneeAngle: -0.14,
      choreoVfx: 'girlfriend_infernal_sparks',
      expression: 'determined',
    };
  }

  if (charId === 'boyfriend') {
    // Standard Intro — Ready to Drop (roll shoulders, tap fists, quick air punch, rhythmic bounce, stance; NO mic)
    if (t < 0.28) {
      const k = t / 0.28;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03 + Math.sin(k * Math.PI * 2) * 0.04,
        headTilt: Math.sin(k * Math.PI * 2) * 0.05,
        fShoulderAngle: 0.36 + Math.sin(k * Math.PI * 2) * 0.16,
        fElbowAngle: 1.72,
        bShoulderAngle: -0.26 - Math.sin(k * Math.PI * 2) * 0.14,
        bElbowAngle: 1.78,
        fHipAngle: 0.28,
        fKneeAngle: -0.18,
        bHipAngle: -0.26,
        bKneeAngle: -0.12,
        expression: 'smirk',
      };
    }
    if (t < 0.54) {
      // Tap fists together
      const k = clamp01((t - 0.28) / 0.26);
      const tap = Math.sin(k * Math.PI * 2) * 0.18;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06,
        headTilt: -0.03,
        fShoulderAngle: 0.68 + tap,
        fElbowAngle: 1.62 - tap * 0.6,
        bShoulderAngle: 0.24 - tap * 0.8,
        bElbowAngle: 1.68,
        fHipAngle: 0.34,
        fKneeAngle: -0.26,
        bHipAngle: -0.32,
        bKneeAngle: -0.14,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'playful_smile',
      };
    }
    if (t < 0.78) {
      // Quick air punch
      const k = clamp01((t - 0.54) / 0.24);
      const punch = Math.sin(k * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + punch * 0.14,
        headTilt: -0.04,
        fShoulderAngle: 0.42 + punch * 1.15,
        fElbowAngle: 1.82 - punch * 1.62,
        bShoulderAngle: -0.26,
        bElbowAngle: 1.88,
        fHipAngle: 0.4,
        fKneeAngle: -0.34,
        bHipAngle: -0.36,
        bKneeAngle: -0.16,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.78) / 0.22);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.12, 0.1, k),
      fShoulderAngle: lerp(0.75, 0.4, k),
      fElbowAngle: lerp(1.55, 1.82, k),
      bShoulderAngle: -0.24,
      bElbowAngle: 1.9,
      fHipAngle: 0.42,
      fKneeAngle: -0.38,
      bHipAngle: -0.38,
      bKneeAngle: -0.14,
      choreoVfx: 'boyfriend_sonic_sparks',
      expression: 'determined',
    };
  }

  if (charId === 'robert') {
    // Standard Intro — Red Suspect (calm tactical entrance, inspects pistol briefly, holsters, confident smile, battle stance)
    if (t < 0.24) {
      const k = clamp01(t / 0.24);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-24, 0, k),
        torsoLean: lerp(0.1, -0.02, k),
        headTilt: Math.sin(k * Math.PI) * 0.08,
        fShoulderAngle: 0.28,
        fElbowAngle: 1.62,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.65,
        fHipAngle: 0.24 + Math.sin(k * Math.PI * 2) * 0.16,
        bHipAngle: -0.24 - Math.sin(k * Math.PI * 2) * 0.16,
        expression: 'cold_confident',
      };
    }
    if (t < 0.68) {
      const k = clamp01((t - 0.24) / 0.44);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: Math.sin(k * Math.PI * 2) * 0.06,
        fShoulderAngle: lerp(0.28, 1.32, Math.sin(k * Math.PI)),
        fElbowAngle: lerp(1.62, 0.56, Math.sin(k * Math.PI)),
        bShoulderAngle: -0.26,
        bElbowAngle: 1.62,
        fHipAngle: 0.28,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        expression: 'smirk',
      };
    }
    const k = clamp01((t - 0.68) / 0.32);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.04, 0.1, k),
      headTilt: -0.02,
      fShoulderAngle: lerp(0.55, 0.42, k),
      fElbowAngle: lerp(1.38, 1.72, k),
      bShoulderAngle: -0.28,
      bElbowAngle: 1.76,
      fHipAngle: 0.42,
      fKneeAngle: -0.34,
      bHipAngle: -0.36,
      bKneeAngle: -0.14,
      choreoVfx: 'robert_red_blast_sparks',
      expression: 'smirk',
    };
  }

  if (charId === 'mitori') {
    // Standard Intro — Green Imposter (confident stride in, briefly flips knife, hides it, battle stance)
    if (t < 0.22) {
      const k = clamp01(t / 0.22);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-26, 0, k),
        torsoLean: lerp(0.14, 0.0, k),
        headTilt: Math.sin(k * Math.PI) * 0.06,
        fShoulderAngle: 0.34,
        fElbowAngle: 1.54,
        bShoulderAngle: -0.26,
        bElbowAngle: 1.62,
        fHipAngle: 0.26 + Math.sin(k * Math.PI * 2) * 0.18,
        bHipAngle: -0.26 - Math.sin(k * Math.PI * 2) * 0.18,
        expression: 'playful_smile',
      };
    }
    if (t < 0.72) {
      const k = clamp01((t - 0.22) / 0.5);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.05,
        headTilt: Math.sin(k * Math.PI * 2) * 0.08,
        fShoulderAngle: lerp(0.34, 1.38, Math.sin(k * Math.PI)),
        fElbowAngle: lerp(1.54, 0.44, Math.sin(k * Math.PI)),
        bShoulderAngle: -0.32,
        bElbowAngle: 1.56,
        fHipAngle: 0.28,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        expression: 'smirk',
      };
    }
    const k = clamp01((t - 0.72) / 0.28);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.05, 0.12, k),
      headTilt: -0.02,
      fShoulderAngle: lerp(0.58, 0.44, k),
      fElbowAngle: lerp(1.36, 1.72, k),
      bShoulderAngle: -0.28,
      bElbowAngle: 1.76,
      fHipAngle: 0.42,
      fKneeAngle: -0.34,
      bHipAngle: -0.36,
      bKneeAngle: -0.14,
      choreoVfx: 'mitori_green_blast_sparks',
      expression: 'smirk',
    };
  }

  if (charId === 'dillaw') {
    // Standard Intro — Friendly Crew ("Hey! Ready for a little match?" — wave -> serious combat stance, NO tool!)
    if (t < 0.25) {
      const k = clamp01(t / 0.25);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-22, 0, k),
        torsoLean: lerp(0.08, -0.02, k),
        headTilt: 0.04,
        fShoulderAngle: lerp(0.35, 1.92, k),
        fElbowAngle: lerp(1.52, 0.72, k),
        bShoulderAngle: -0.26,
        bElbowAngle: 1.56,
        fHipAngle: 0.24,
        bHipAngle: -0.24,
        expression: 'playful_smile',
      };
    }
    if (t < 0.66) {
      const wave = Math.sin(((t - 0.25) / 0.41) * Math.PI * 3) * 0.24;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02,
        headTilt: 0.05,
        fShoulderAngle: 1.92 + wave,
        fElbowAngle: 0.72 - Math.abs(wave) * 0.25,
        bShoulderAngle: -0.28,
        bElbowAngle: 1.54,
        fHipAngle: 0.24,
        fKneeAngle: -0.14,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        expression: 'playful_smile',
      };
    }
    const k = clamp01((t - 0.66) / 0.34);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.02, 0.12, k),
      headTilt: lerp(0.05, -0.02, k),
      fShoulderAngle: lerp(1.9, 0.46, k),
      fElbowAngle: lerp(0.72, 1.7, k),
      bShoulderAngle: -0.28,
      bElbowAngle: 1.74,
      fHipAngle: lerp(0.24, 0.42, k),
      fKneeAngle: lerp(-0.14, -0.32, k),
      bHipAngle: lerp(-0.24, -0.36, k),
      bKneeAngle: -0.14,
      expression: 'determined',
    };
  }

  if (charId === 'pinku') {
    // A Cheerful Challenge ("Ready? Let's have some fun!" — light steps, friendly wave, flexible stance; NO knife!)
    if (t < 0.26) {
      const k = clamp01(t / 0.26);
      const hop = Math.sin(k * Math.PI) * -6;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-24, 0, k),
        airLiftY: hop,
        torsoLean: lerp(0.06, -0.02, k),
        headTilt: 0.06,
        fShoulderAngle: lerp(0.4, 2.02, k),
        fElbowAngle: lerp(1.5, 0.68, k),
        bShoulderAngle: -0.24,
        bElbowAngle: 1.52,
        fHipAngle: 0.26,
        bHipAngle: -0.24,
        expression: 'playful_smile',
      };
    }
    if (t < 0.66) {
      const wave = Math.sin(((t - 0.26) / 0.4) * Math.PI * 3) * 0.26;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        headTilt: 0.07,
        fShoulderAngle: 2.0 + wave,
        fElbowAngle: 0.66 - Math.abs(wave) * 0.24,
        bShoulderAngle: -0.28,
        bElbowAngle: 1.5,
        fHipAngle: 0.24,
        fKneeAngle: -0.14,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        expression: 'playful_smile',
      };
    }
    const k = clamp01((t - 0.66) / 0.34);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.03, 0.12, k),
      headTilt: lerp(0.07, -0.02, k),
      fShoulderAngle: lerp(1.94, 0.48, k),
      fElbowAngle: lerp(0.66, 1.72, k),
      bShoulderAngle: -0.32,
      bElbowAngle: 1.74,
      fHipAngle: lerp(0.24, 0.42, k),
      fKneeAngle: lerp(-0.14, -0.32, k),
      bHipAngle: lerp(-0.24, -0.36, k),
      bKneeAngle: -0.14,
      expression: 'playful_smile',
    };
  }

  if (charId === 'tabi') {
    // A Familiar Grudge ("Let's get this over with." — heavy steps, bitter glare, clenches fists, fighting stance; NO knife!)
    if (t < 0.32) {
      const k = clamp01(t / 0.32);
      const step = Math.sin(k * Math.PI * 2) * 0.16;
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-26, 0, k),
        torsoLean: 0.08,
        headTilt: -0.06,
        fShoulderAngle: 0.14 - step * 0.5,
        fElbowAngle: 0.62,
        bShoulderAngle: -0.14 + step * 0.5,
        bElbowAngle: 0.64,
        fHipAngle: 0.22 + step,
        bHipAngle: -0.22 - step,
        expression: 'cold_confident',
      };
    }
    if (t < 0.66) {
      const k = clamp01((t - 0.32) / 0.34);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.08, 0.04, k),
        headTilt: lerp(-0.06, -0.1, k),
        fShoulderAngle: lerp(0.14, 0.42, k),
        fElbowAngle: lerp(0.62, 1.84, k),
        bShoulderAngle: lerp(-0.14, -0.26, k),
        bElbowAngle: lerp(0.64, 1.8, k),
        fHipAngle: 0.32,
        fKneeAngle: -0.2,
        bHipAngle: -0.3,
        bKneeAngle: -0.12,
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.66) / 0.34);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.04, 0.2, k),
      headTilt: lerp(-0.1, -0.09, k),
      fShoulderAngle: lerp(0.42, 0.58, k),
      fElbowAngle: lerp(1.84, 2.02, k),
      bShoulderAngle: -0.34,
      bElbowAngle: 2.1,
      fHipAngle: lerp(0.32, 0.52, k),
      fKneeAngle: lerp(-0.2, -0.42, k),
      bHipAngle: lerp(-0.3, -0.46, k),
      bKneeAngle: -0.18,
      expression: 'determined',
    };
  }

  if (charId === 'agoti') {
    // Another Prisoner ("Well, look who's trapped with me." — hands in pockets, sarcastic grin, drops into Screen Demon stance!)
    if (t < 0.48) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: t > 0.24 ? -0.02 : -0.08,
        handsInPockets: 'both',
        expression: 'smirk',
      };
    }
    if (t < 0.74) {
      const k = clamp01((t - 0.48) / 0.26);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.04, 0.14, k),
        headTilt: -0.04,
        fShoulderAngle: lerp(0.18, 0.72, k),
        fElbowAngle: lerp(1.1, 1.48, k),
        bShoulderAngle: lerp(-0.18, -0.34, k),
        bElbowAngle: lerp(1.05, 1.62, k),
        choreoVfx: 'agoti_glitch_sparks',
        expression: 'smirk',
      };
    }
    const k = clamp01((t - 0.74) / 0.26);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.14, 0.18, k),
        headTilt: -0.04,
        fShoulderAngle: lerp(0.72, 0.46, k),
        fElbowAngle: lerp(1.48, 1.72, k),
        bShoulderAngle: -0.38,
        bElbowAngle: 1.82,
        fHipAngle: lerp(0.32, 0.48, k),
        fKneeAngle: lerp(-0.2, -0.44, k),
        bHipAngle: lerp(-0.3, -0.46, k),
        bKneeAngle: -0.18,
        choreoVfx: 'agoti_glitch_sparks',
        expression: 'smirk',
      };
    }

  if (charId === 'coverdp') {
    // The Investigator ("Alright. Let's see what you've got." — adjusts gloves, checks notebook, puts it away, takes stance)
    if (t < 0.24) {
      const k = clamp01(t / 0.24);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.04, 0.02, k),
        headTilt: -0.06,
        fShoulderAngle: lerp(0.28, 0.44, k),
        fElbowAngle: lerp(1.2, 1.88, k),
        bShoulderAngle: lerp(-0.2, 0.14, k),
        bElbowAngle: lerp(1.2, 1.92, k),
        fHipAngle: 0.26,
        fKneeAngle: -0.14,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        expression: 'smirk',
      };
    }
    if (t < 0.62) {
      const k = clamp01((t - 0.24) / 0.38);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: lerp(-0.06, 0.12, Math.sin(k * Math.PI)),
        fShoulderAngle: 0.56,
        fElbowAngle: 1.62,
        bShoulderAngle: -0.16,
        bElbowAngle: 1.72,
        fHipAngle: 0.28,
        fKneeAngle: -0.16,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        expression: 'determined',
      };
    }
    if (t < 0.8) {
      const k = clamp01((t - 0.62) / 0.18);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.04, 0.12, k),
        headTilt: lerp(0.06, -0.04, k),
        fShoulderAngle: lerp(0.56, 0.24, k),
        fElbowAngle: lerp(1.62, 1.15, k),
        bShoulderAngle: lerp(-0.16, -0.32, k),
        bElbowAngle: lerp(1.72, 1.68, k),
        fHipAngle: lerp(0.28, 0.44, k),
        fKneeAngle: lerp(-0.16, -0.38, k),
        bHipAngle: lerp(-0.26, -0.42, k),
        bKneeAngle: -0.16,
        expression: 'smirk',
      };
    }
    const k = clamp01((t - 0.8) / 0.2);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.12, 0.14, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.24, 0.38, k),
      fElbowAngle: lerp(1.15, 1.76, k),
      bShoulderAngle: -0.3,
      bElbowAngle: 1.84,
      fHipAngle: 0.44,
      fKneeAngle: -0.42,
      bHipAngle: -0.42,
      bKneeAngle: -0.16,
      expression: 'smirk',
    };
  }

  if (charId === 'loid') {
    if (t < 0.5) {
      return {
        ...DEFAULT_POSE,
        alpha: t < 0.15 ? lerp(0.2, 1, t / 0.15) : 1,
        torsoLean: -0.04,
        headTilt: t > 0.25 ? 0.02 : -0.05,
        handsInPockets: 'both',
        expression: 'cold_confident',
        fHipAngle: 0.22,
        fKneeAngle: -0.14,
        bHipAngle: -0.2,
        bKneeAngle: -0.08,
      };
    }
    if (t < 0.74) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02,
        headTilt: -0.02,
        handsInPockets: 'both',
        expression: 'cold_confident',
        choreoVfx: 'loid_energy_flicker',
        fHipAngle: 0.22,
        fKneeAngle: -0.14,
        bHipAngle: -0.2,
        bKneeAngle: -0.08,
      };
    }
    if (t < 0.9) {
      const k = (t - 0.74) / 0.16;
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.02, 0.14, k),
        fShoulderAngle: lerp(-0.1, 0.34, k),
        fElbowAngle: lerp(1.15, 1.78, k),
        bShoulderAngle: lerp(-0.18, -0.22, k),
        bElbowAngle: lerp(1.15, 1.9, k),
        fHipAngle: lerp(0.22, 0.44, k),
        fKneeAngle: lerp(-0.14, -0.42, k),
        expression: 'cold_confident',
      };
    }
    return { ...idleStance, expression: 'cold_confident' };
  }

  if (charId === 'sotaku') {
    if (t < 0.2) {
      const k = t / 0.2;
      return {
        ...DEFAULT_POSE,
        alpha: lerp(0.2, 1, k),
        torsoLean: 0.04,
        fShoulderAngle: lerp(-0.4, 0.55, k),
        fElbowAngle: 1.2,
        swordDrawn: true,
        swordAngle: lerp(-1.8, -0.9, k),
        expression: 'neutral',
      };
    }
    if (t < 0.54) {
      const k = (t - 0.2) / 0.34;
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.04, 0.18, Math.sin(k * Math.PI)),
        fShoulderAngle: lerp(0.55, 1.65, Math.sin(k * Math.PI)),
        fElbowAngle: 0.52,
        swordDrawn: true,
        swordAngle: lerp(-2.35, 0.25, k),
        swordGlow: '#fef08a',
        slashArc: {
          radius: 86,
          startAngle: -2.15,
          endAngle: 0.45,
          color: '#fef08a',
          glow: '#facc15',
          thickness: 6,
        },
        expression: 'cold_confident',
      };
    }
    if (t < 0.86) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08,
        headTilt: -0.04,
        fShoulderAngle: 0.85,
        fElbowAngle: 1.15,
        swordDrawn: true,
        swordAngle: -1.15,
        swordGlow: t < 0.72 ? '#fef08a' : undefined,
        choreoVfx: t < 0.72 ? 'sotaku_light_aura' : undefined,
        expression: 'cold_confident',
      };
    }
    const k = (t - 0.86) / 0.14;
    return {
      ...idleStance,
      fShoulderAngle: lerp(0.85, 0.28, k),
      fElbowAngle: lerp(1.15, 1.62, k),
      swordAngle: lerp(-1.15, -0.95, k),
      expression: 'cold_confident',
    };
  }

  if (charId === 'betty') {
    if (t < 0.25) {
      const k = t / 0.25;
      return {
        ...DEFAULT_POSE,
        alpha: lerp(0.1, 1, k),
        torsoLean: -0.05,
        fShoulderAngle: 0.35,
        fElbowAngle: 1.35,
        choreoVfx: 'betty_dark_magic',
        expression: 'neutral',
      };
    }
    if (t < 0.46) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: -0.1,
        fShoulderAngle: 0.55,
        fElbowAngle: 1.25,
        expression: 'sinister',
        sinisterExpression: true,
      };
    }
    if (t < 0.65) {
      const k = (t - 0.46) / 0.19;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06,
        headTilt: -0.08,
        fShoulderAngle: 0.65,
        fElbowAngle: 1.15,
        akumuAssist: true,
        akumuScale: lerp(0.2, 1, k),
        expression: 'sinister',
        sinisterExpression: true,
      };
    }
    if (t < 0.85) {
      const k = (t - 0.65) / 0.2;
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.08, 0.12, k),
        headTilt: -0.1,
        fShoulderAngle: lerp(0.65, 1.48, Math.sin(k * Math.PI)),
        fElbowAngle: 0.62,
        scytheDrawn: true,
        scytheScale: clamp01(k * 1.4),
        scytheAngle: lerp(-2.0, -0.82, k),
        scytheGlow: '#ec4899',
        akumuAssist: true,
        choreoVfx: 'betty_dark_magic',
        expression: 'sinister',
        sinisterExpression: true,
      };
    }
    return { ...idleStance, expression: 'sinister', sinisterExpression: true };
  }

  // Chara Standard Intro
  if (t < 0.28) {
    return {
      ...DEFAULT_POSE,
      alpha: t < 0.14 ? lerp(0.2, 1, t / 0.14) : 1,
      torsoLean: 0.02,
      headTilt: 0.22,
      fShoulderAngle: 0.14,
      fElbowAngle: 1.05,
      bShoulderAngle: -0.16,
      bElbowAngle: 0.85,
      knifeDrawn: true,
      knifeAngle: 0.72,
      expression: 'neutral',
    };
  }
  if (t < 0.5) {
    const k = (t - 0.28) / 0.22;
    return {
      ...DEFAULT_POSE,
      torsoLean: 0.03,
      headTilt: lerp(0.22, -0.04, k),
      fShoulderAngle: 0.16,
      fElbowAngle: 1.15,
      knifeDrawn: true,
      knifeAngle: 0.68,
      expression: 'neutral',
    };
  }
  if (t < 0.72) {
    return {
      ...DEFAULT_POSE,
      torsoLean: 0.05,
      headTilt: -0.04,
      fShoulderAngle: 0.25,
      fElbowAngle: 1.35,
      knifeDrawn: true,
      knifeAngle: 0.58,
      knifeGlow: '#dc2626',
      choreoVfx: 'chara_determination',
      expression: 'neutral',
    };
  }
  if (t < 0.88) {
    return {
      ...DEFAULT_POSE,
      torsoLean: 0.07,
      headTilt: -0.06,
      fShoulderAngle: 0.28,
      fElbowAngle: 1.5,
      knifeDrawn: true,
      knifeAngle: 0.52,
      knifeGlow: '#dc2626',
      choreoVfx: 'chara_determination',
      expression: 'unsettling_smile',
      sinisterExpression: true,
    };
  }
  if (charId === 'edd') {
    // Standard Intro: calm walk-in, glove adjust, checks stance, raises Kickboxing guard
    if (t < 0.3) {
      const k = clamp01(t / 0.3);
      const walk = Math.sin(k * Math.PI * 2);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-36, 0, k),
        torsoLean: 0.12,
        fShoulderAngle: 0.2 + walk * 0.12,
        fElbowAngle: 1.25,
        bShoulderAngle: -0.16 - walk * 0.12,
        bElbowAngle: 1.35,
        fHipAngle: 0.18 + walk * 0.34,
        fKneeAngle: -0.18 - Math.max(0, walk) * 0.28,
        bHipAngle: -0.16 - walk * 0.34,
        bKneeAngle: -0.16 - Math.max(0, -walk) * 0.28,
        expression: 'neutral',
      };
    }
    if (t < 0.62) {
      const k = clamp01((t - 0.3) / 0.32);
      const adjust = Math.sin(k * Math.PI * 2) * 0.14;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06,
        headTilt: 0.04,
        fShoulderAngle: 0.46 + adjust,
        fElbowAngle: 1.72,
        bShoulderAngle: 0.22 - adjust,
        bElbowAngle: 1.62,
        fHipAngle: 0.32,
        fKneeAngle: -0.26,
        bHipAngle: -0.3,
        bKneeAngle: -0.12,
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.62) / 0.38);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.06, 0.14, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.46, 0.42, k),
      fElbowAngle: lerp(1.72, 1.84, k),
      bShoulderAngle: lerp(0.22, -0.18, k),
      bElbowAngle: lerp(1.62, 1.96, k),
      fHipAngle: lerp(0.32, 0.48, k),
      fKneeAngle: lerp(-0.26, -0.46, k),
      bHipAngle: lerp(-0.3, -0.42, k),
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  if (charId === 'tom') {
    // Standard Intro: calm stoic walk-in, rolls shoulders/neck, drops into tight boxing guard
    if (t < 0.34) {
      const k = clamp01(t / 0.34);
      const walk = Math.sin(k * Math.PI * 2);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-34, 0, k),
        torsoLean: 0.06,
        headTilt: -0.02,
        fShoulderAngle: 0.16 + walk * 0.08,
        fElbowAngle: 1.05,
        bShoulderAngle: -0.14 - walk * 0.08,
        bElbowAngle: 1.15,
        fHipAngle: 0.16 + walk * 0.3,
        fKneeAngle: -0.14 - Math.max(0, walk) * 0.24,
        bHipAngle: -0.16 - walk * 0.3,
        bKneeAngle: -0.14 - Math.max(0, -walk) * 0.24,
        expression: 'determined',
      };
    }
    if (t < 0.66) {
      const k = clamp01((t - 0.34) / 0.32);
      const roll = Math.sin(k * Math.PI * 2) * 0.12;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: roll * 0.5,
        fShoulderAngle: 0.38 + roll,
        fElbowAngle: 1.88,
        bShoulderAngle: 0.2 - roll,
        bElbowAngle: 1.76,
        fHipAngle: 0.3,
        fKneeAngle: -0.24,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.66) / 0.34);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.04, 0.16, k),
      headTilt: -0.05,
      fShoulderAngle: lerp(0.38, 0.5, k),
      fElbowAngle: lerp(1.88, 2.02, k),
      bShoulderAngle: lerp(0.2, 0.08, k),
      bElbowAngle: lerp(1.76, 2.1, k),
      fHipAngle: lerp(0.3, 0.46, k),
      fKneeAngle: lerp(-0.24, -0.44, k),
      bHipAngle: lerp(-0.28, -0.42, k),
      bKneeAngle: -0.18,
      expression: 'determined',
    };
  }
  if (charId === 'matt') {
    // Standard Intro: Mirror Check (quick step in, checks reflection, stows mirror, raises agile boxing guard)
    if (t < 0.28) {
      const k = clamp01(t / 0.28);
      const step = Math.sin(k * Math.PI * 2);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-30, 0, k),
        torsoLean: 0.06,
        headTilt: -0.02,
        fShoulderAngle: 0.22 + step * 0.08,
        fElbowAngle: 1.24,
        bShoulderAngle: -0.16 - step * 0.08,
        bElbowAngle: 1.32,
        fHipAngle: 0.2 + step * 0.28,
        fKneeAngle: -0.16 - Math.max(0, step) * 0.22,
        bHipAngle: -0.18 - step * 0.28,
        bKneeAngle: -0.14,
        expression: 'smirk',
      };
    }
    if (t < 0.64) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.02,
        headTilt: -0.06,
        fShoulderAngle: 0.92,
        fElbowAngle: 1.05,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.48,
        fHipAngle: 0.34,
        fKneeAngle: -0.26,
        bHipAngle: -0.32,
        bKneeAngle: -0.12,
        choreoVfx: 'select_matt_mirror',
        expression: 'playful_smile',
      };
    }
    const k = clamp01((t - 0.64) / 0.36);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.02, 0.14, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.92, 0.44, k),
      fElbowAngle: lerp(1.05, 1.88, k),
      bShoulderAngle: lerp(-0.18, -0.16, k),
      bElbowAngle: lerp(1.48, 1.98, k),
      fHipAngle: lerp(0.34, 0.46, k),
      fKneeAngle: lerp(-0.26, -0.44, k),
      bHipAngle: lerp(-0.32, -0.42, k),
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  if (charId === 'tord') {
    // Standard Intro — Red Battlefield (calm steps, adjusts hoodie sleeves, Combat Sambo stance, NO pistol)
    if (t < 0.28) {
      const k = clamp01(t / 0.28);
      const step = Math.sin(k * Math.PI * 2);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-34, 0, k),
        torsoLean: 0.04,
        fShoulderAngle: 0.24 + step * 0.08,
        fElbowAngle: 1.28,
        bShoulderAngle: -0.16 - step * 0.08,
        bElbowAngle: 1.32,
        fHipAngle: 0.22 + step * 0.24,
        fKneeAngle: -0.16 - Math.max(0, step) * 0.16,
        bHipAngle: -0.2 - step * 0.24,
        bKneeAngle: -0.14,
        expression: 'cold_confident',
      };
    }
    if (t < 0.6) {
      const k = clamp01((t - 0.28) / 0.32);
      const adj = Math.sin(k * Math.PI * 2) * 0.12;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.02,
        headTilt: -0.04,
        fShoulderAngle: 0.56 + adj,
        fElbowAngle: 1.72,
        bShoulderAngle: 0.12 - adj,
        bElbowAngle: 1.66,
        fHipAngle: 0.28,
        fKneeAngle: -0.18,
        bHipAngle: -0.24,
        bKneeAngle: -0.12,
        expression: 'cold_confident',
      };
    }
    const k = clamp01((t - 0.6) / 0.4);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.02, 0.13, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.56, 0.44, k),
      fElbowAngle: lerp(1.72, 1.88, k),
      bShoulderAngle: lerp(0.12, -0.16, k),
      bElbowAngle: lerp(1.66, 1.94, k),
      fHipAngle: lerp(0.28, 0.44, k),
      fKneeAngle: lerp(-0.18, -0.42, k),
      bHipAngle: lerp(-0.24, -0.4, k),
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }

  return { ...idleStance, expression: 'unsettling_smile', sinisterExpression: true };
}

function getVictoryPose(
  charId: CharacterId,
  variantId: string | undefined,
  t: number,
  timeSec: number,
  skinId?: SkinId
): PoseConfig {
  const breathe = Math.sin(timeSec * 3.4);

  if (charId === 'loid') {
    if (variantId === 'loid_v2') {
      // Victory 2 — Temporal Dominance: activates crimson temporal energy around hand, then closes fist cleanly
      const activeFx = t >= 0.15 && t <= 0.68;
      const fistClose = t > 0.68;
      const k = clamp01((t - 0.1) / 0.2);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: -0.04,
        handsInPockets: 'back',
        fShoulderAngle: lerp(0.3, fistClose ? 0.82 : 1.05, k),
        fElbowAngle: fistClose ? 1.48 : 0.72,
        fHipAngle: 0.26,
        fKneeAngle: -0.18,
        bHipAngle: -0.24,
        bKneeAngle: -0.08,
        flameHands: activeFx ? '#ef4444' : undefined,
        choreoVfx: activeFx ? 'loid_temporal_hand' : undefined,
        expression: 'cold_confident',
      };
    }
    if (variantId === 'loid_v3') {
      // Victory 3 — No Challenge: turns away, adjusts hoodie, calmly walks a few steps
      const turning = t >= 0.22;
      const walking = t >= 0.34 && t <= 0.9;
      const walkStep = walking ? Math.sin(timeSec * 6.5) : 0;
      return {
        ...DEFAULT_POSE,
        turnAway: turning,
        torsoLean: 0.04,
        headTilt: -0.05,
        handsInPockets: t > 0.52 ? 'back' : 'none',
        fShoulderAngle: t < 0.52 ? 1.18 : 0.15,
        fElbowAngle: t < 0.52 ? 1.92 : 0.9, // reaches up to adjust hoodie collar/hem
        bShoulderAngle: -0.15,
        bElbowAngle: 1.2,
        fHipAngle: 0.18 + walkStep * 0.32,
        fKneeAngle: -0.18 - Math.max(0, walkStep) * 0.3,
        bHipAngle: -0.18 - walkStep * 0.32,
        bKneeAngle: -0.12 - Math.max(0, -walkStep) * 0.3,
        expression: 'cold_confident',
      };
    }
    // Victory 1 — Crimson Confidence: puts hand in pocket, looks at defeated opponent, confident smirk
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.06,
      headTilt: -0.05,
      handsInPockets: 'both',
      fHipAngle: 0.24,
      fKneeAngle: -0.16,
      bHipAngle: -0.22,
      bKneeAngle: -0.08,
      expression: 'smirk',
    };
  }

  if (charId === 'sotaku') {
    if (variantId === 'sotaku_v1') {
      // Victory 1 — Radiant Blade: graceful sword flourish then sheathes sword cleanly
      if (t < 0.58) {
        const k = t / 0.58;
        return {
          ...DEFAULT_POSE,
          torsoLean: lerp(0.14, -0.04, k),
          fShoulderAngle: lerp(1.55, 0.45, k),
          fElbowAngle: lerp(0.45, 1.3, k),
          swordDrawn: true,
          swordAngle: lerp(-2.2, 0.35, k),
          swordGlow: '#fef08a',
          slashArc:
            t < 0.42
              ? {
                  radius: 90,
                  startAngle: -2.1,
                  endAngle: 0.65,
                  color: '#ffffff',
                  glow: '#facc15',
                  thickness: 7,
                }
              : undefined,
          expression: 'cold_confident',
        };
      }
      const k = clamp01((t - 0.58) / 0.16);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        headTilt: -0.04,
        fShoulderAngle: lerp(0.45, -0.35, k),
        fElbowAngle: lerp(1.3, 1.55, k),
        bShoulderAngle: -0.22,
        bElbowAngle: 1.4,
        fHipAngle: 0.22,
        fKneeAngle: -0.14,
        bHipAngle: -0.2,
        bKneeAngle: -0.06,
        swordDrawn: t < 0.64,
        swordAngle: -2.35,
        expression: t > 0.78 ? 'playful_smile' : 'cold_confident',
      };
    }
    if (variantId === 'sotaku_v2') {
      // Victory 2 — Ninja Discipline: disciplined ninja pose with subtle light energy aura
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02,
        headTilt: -0.03,
        fShoulderAngle: 0.96,
        fElbowAngle: 1.52,
        bShoulderAngle: -0.35,
        bElbowAngle: 1.65,
        fHipAngle: 0.28,
        fKneeAngle: -0.24,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        swordDrawn: false,
        choreoVfx: t >= 0.18 && t <= 0.85 ? 'sotaku_light_aura' : undefined,
        expression: 'cold_confident',
      };
    }
    // Victory 3 — Perfect Precision: turns toward opponent, brief respectful salute/bow, composed stance
    const bowing = t >= 0.18 && t <= 0.58;
    const bowAmt = bowing ? Math.sin(((t - 0.18) / 0.4) * Math.PI) : 0;
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.02 + bowAmt * 0.28,
      headTilt: bowAmt * 0.18,
      fShoulderAngle: 0.62 + bowAmt * 0.25,
      fElbowAngle: 1.58,
      bShoulderAngle: -0.28,
      bElbowAngle: 1.65,
      fHipAngle: 0.22,
      fKneeAngle: -0.14,
      bHipAngle: -0.2,
      bKneeAngle: -0.06,
      swordDrawn: true,
      swordAngle: -1.42,
      expression: t > 0.64 ? 'playful_smile' : 'cold_confident',
    };
  }

  if (charId === 'betty') {
    if (variantId === 'betty_v2') {
      // Victory 2 — Fearful Victory: raises hand creating brief dark pink magical effect, then sadistic smile
      const k = clamp01(t / 0.25);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.06,
        headTilt: -0.08 + breathe * 0.02,
        fShoulderAngle: lerp(0.4, 1.85, k),
        fElbowAngle: 0.42,
        bShoulderAngle: -0.28,
        bElbowAngle: 1.5,
        fHipAngle: 0.26,
        fKneeAngle: -0.18,
        bHipAngle: -0.24,
        bKneeAngle: -0.08,
        scytheDrawn: false,
        flameHands: t >= 0.18 && t <= 0.72 ? '#ec4899' : undefined,
        choreoVfx: t >= 0.18 && t <= 0.72 ? 'betty_dark_magic' : undefined,
        expression: t > 0.55 ? 'sinister' : 'playful_smile',
        sinisterExpression: t > 0.55,
      };
    }
    if (variantId === 'betty_v3') {
      // Victory 3 — Another Victim: casually swings Scythe, looks at defeated opponent, sinister laugh
      const swinging = t < 0.48;
      const k = swinging ? t / 0.48 : 1;
      return {
        ...DEFAULT_POSE,
        torsoLean: swinging ? lerp(-0.1, 0.16, k) : -0.04,
        headTilt: -0.1,
        fShoulderAngle: swinging ? lerp(1.7, 0.48, k) : 0.62,
        fElbowAngle: swinging ? 0.55 : 1.15,
        bShoulderAngle: -0.32,
        bElbowAngle: 1.55,
        scytheDrawn: true,
        scytheAngle: swinging ? lerp(-2.2, 0.25, k) : -0.68,
        scytheGlow: swinging ? '#ec4899' : undefined,
        slashArc:
          t >= 0.14 && t <= 0.48
            ? {
                radius: 108,
                startAngle: -1.9,
                endAngle: 0.55,
                color: '#ec4899',
                glow: '#be185d',
                thickness: 8,
              }
            : undefined,
        akumuAssist: true,
        expression: t > 0.48 ? 'laugh' : 'sinister',
        sinisterExpression: true,
      };
    }
    // Victory 1 — Nightmare's Smile: laughs sinisterly while holding Scythe, with Akumu behind her
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.06,
      headTilt: -0.12 + breathe * 0.03,
      fShoulderAngle: 1.72,
      fElbowAngle: 0.48,
      bShoulderAngle: -0.3,
      bElbowAngle: 1.55,
      fHipAngle: 0.28,
      fKneeAngle: -0.2,
      bHipAngle: -0.26,
      bKneeAngle: -0.08,
      scytheDrawn: true,
      scytheAngle: -1.35,
      akumuAssist: true,
      expression: 'laugh',
      sinisterExpression: true,
    };
  }

  if (charId === 'papyrus') {
    if (variantId === 'papyrus_v2') {
      // Victory 2 — Royal Guard Material!: disciplined Royal Guard salute + summoned bone flourish + proud heroic flex
      const flourish = t >= 0.15 && t <= 0.58;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.06,
        headTilt: -0.08,
        fShoulderAngle: flourish ? 1.85 : 2.15,
        fElbowAngle: flourish ? 0.24 : 1.72,
        bShoulderAngle: -0.32,
        bElbowAngle: 1.68,
        fHipAngle: 0.28,
        fKneeAngle: -0.2,
        bHipAngle: -0.26,
        bKneeAngle: -0.08,
        boneDrawn: flourish,
        boneAngle: flourish ? lerp(-2.0, -0.45, (t - 0.15) / 0.43) : -1.0,
        boneScale: 1.24,
        boneGlow: flourish ? '#fb923c' : undefined,
        choreoVfx: t > 0.58 ? 'papyrus_summon_aura' : undefined,
        expression: 'heroic_proud',
      };
    }
    if (variantId === 'papyrus_v3') {
      // Victory 3 — NYEH HEH HEH HEH!: exaggerated pointing routine + summoned spinning bone + hearty laugh
      const k = clamp01(t / 0.28);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.09,
        headTilt: -0.12 + breathe * 0.03,
        fShoulderAngle: lerp(0.8, 1.98, k),
        fElbowAngle: 0.16,
        bShoulderAngle: -0.42,
        bElbowAngle: 1.78,
        fHipAngle: 0.3,
        fKneeAngle: -0.22,
        bHipAngle: -0.28,
        bKneeAngle: -0.08,
        boneDrawn: true,
        boneAngle: t * Math.PI * 3.5,
        boneScale: 1.28,
        boneGlow: '#fef08a',
        choreoVfx: 'papyrus_summon_aura',
        expression: 'nyeh_laugh',
      };
    }
    // Victory 1 — The Great Victory!: raises both arms triumphantly, hearty laugh, proud heroic pose
    const k = clamp01(t / 0.25);
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.08,
      headTilt: -0.1 + breathe * 0.02,
      fShoulderAngle: lerp(0.45, 2.38, k),
      fElbowAngle: 0.24,
      bShoulderAngle: lerp(-0.3, 2.3, k),
      bElbowAngle: 0.28,
      fHipAngle: 0.26,
      fKneeAngle: -0.18,
      bHipAngle: -0.24,
      bKneeAngle: -0.08,
      choreoVfx: 'papyrus_summon_aura',
      expression: 'nyeh_laugh',
    };
  }

  // Exetior: The Highest Victory Animations
  if (charId === 'exetior') {
    if (variantId === 'exetior_v2') {
      // Win 2 — Cosmic Power: raises hand holding crackling cosmic orb that vanishes
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: -0.02 + breathe * 0.015,
        fShoulderAngle: -2.05,
        fElbowAngle: -0.25,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        flameHands: t < 0.82 ? '#9333ea' : undefined,
        choreoVfx: t < 0.82 ? 'cosmic_aura' : undefined,
        expression: 'determined',
      };
    }
    if (variantId === 'exetior_v3') {
      // Win 3 — Cosmic Supremacy: raises hand slightly as cosmic energy radiates
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.05,
        headTilt: -0.03,
        fShoulderAngle: 1.75,
        fElbowAngle: 0.18,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        flameHands: '#c084fc',
        choreoVfx: 'cosmic_blast',
        expression: 'determined',
      };
    }
    // Win 1 — The Highest: stands calmly with arms crossed as cosmic energy fades
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.04,
      headTilt: -0.02 + breathe * 0.012,
      fShoulderAngle: 0.42,
      fElbowAngle: 1.58,
      bShoulderAngle: -0.38,
      bElbowAngle: 1.56,
      choreoVfx: t < 0.72 ? 'cosmic_aura' : undefined,
      expression: 'determined',
    };
  }

  // Shadow the Hedgehog Victory Animations
  if (charId === 'shadow') {
    if (variantId === 'shadow_v2') {
      // Win 2 — Chaos Control: brief teleport & reappear calmly
      const blinking = t > 0.2 && t < 0.48;
      return {
        ...DEFAULT_POSE,
        alpha: blinking ? 0.08 : 1,
        hipOffsetX: t >= 0.48 ? 14 : 0,
        torsoLean: -0.02,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.58,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        choreoVfx: t > 0.46 && t < 0.68 ? 'chaos_control' : undefined,
        expression: 'determined',
      };
    }
    if (variantId === 'shadow_v3') {
      // Win 3 — Mission Complete: looks at hands, turns away calmly
      const turn = t > 0.46;
      return {
        ...DEFAULT_POSE,
        turnAway: turn,
        torsoLean: 0.02,
        headTilt: turn ? 0.06 : 0.16,
        fShoulderAngle: turn ? 0.22 : -0.95,
        fElbowAngle: turn ? 0.35 : -0.82,
        bShoulderAngle: -0.25,
        bElbowAngle: 0.4,
        expression: 'determined',
      };
    }
    // Win 1 — Ultimate Life Form: crosses arms confidently
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.04,
      headTilt: -0.02 + breathe * 0.015,
      fShoulderAngle: 0.42,
      fElbowAngle: 1.58,
      bShoulderAngle: -0.38,
      bElbowAngle: 1.56,
      choreoVfx: 'chaos_aura',
      expression: 'determined',
    };
  }

  // Chara Dreemurr Victory Animations
  if (variantId === 'chara_v2') {
    // Victory 2 — Determination: raises Knife as red Determination aura appears, then lowers weapon
    const raising = t < 0.66;
    const k = raising ? clamp01(t / 0.26) : clamp01((t - 0.66) / 0.24);
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.02,
      headTilt: -0.05,
      fShoulderAngle: raising ? lerp(0.28, 2.25, k) : lerp(2.25, 0.22, k),
      fElbowAngle: raising ? lerp(1.4, 0.28, k) : lerp(0.28, 1.15, k),
      bShoulderAngle: -0.24,
      bElbowAngle: 1.45,
      knifeDrawn: true,
      knifeAngle: raising ? lerp(0.45, -1.05, k) : lerp(-1.05, 0.65, k),
      knifeScale: 1.18,
      knifeGlow: t >= 0.2 && t <= 0.72 ? '#dc2626' : undefined,
      choreoVfx: t >= 0.2 && t <= 0.72 ? 'chara_determination' : undefined,
      expression: 'unsettling_smile',
      sinisterExpression: true,
    };
  }
  if (variantId === 'chara_v3') {
    // Victory 3 — Genocide: briefly looks at defeated opponent, turns away, cold expression + dark red aura
    const turned = t >= 0.28;
    return {
      ...DEFAULT_POSE,
      turnAway: turned,
      glanceBack: turned,
      torsoLean: 0.02,
      headTilt: turned ? -0.03 : 0.08,
      fShoulderAngle: 0.18,
      fElbowAngle: 1.05,
      bShoulderAngle: -0.18,
      bElbowAngle: 1.25,
      fHipAngle: 0.2,
      fKneeAngle: -0.12,
      bHipAngle: -0.18,
      bKneeAngle: -0.06,
      knifeDrawn: true,
      knifeAngle: 0.72,
      knifeGlow: t >= 0.34 ? '#dc2626' : undefined,
      choreoVfx: t >= 0.34 ? 'chara_genocide_aura' : undefined,
      expression: t >= 0.28 ? 'cold_genocide' : 'neutral',
      sinisterExpression: t >= 0.28,
    };
  }
  if (charId === 'edd') {
    if (variantId === 'edd_v2') {
      // Win 2 — Cola Champion (restrained, serious)
      const k = clamp01(t / 0.35);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.02,
        headTilt: -0.02 + breathe * 0.012,
        fShoulderAngle: lerp(0.34, 0.56, k),
        fElbowAngle: lerp(1.6, 1.72, k),
        bShoulderAngle: -0.22,
        bElbowAngle: 1.38,
        choreoVfx: 'edd_cola_prop',
        expression: 'cold_confident',
      };
    }
    if (variantId === 'edd_v3') {
      // Win 3 — Power Edd Triumph
      const k = clamp01(t / 0.32);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: -0.05 + breathe * 0.015,
        fShoulderAngle: lerp(0.38, 1.78, k),
        fElbowAngle: lerp(1.6, 0.32, k),
        bShoulderAngle: -0.34,
        bElbowAngle: 1.56,
        fHipAngle: 0.46,
        fKneeAngle: -0.38,
        bHipAngle: -0.4,
        bKneeAngle: -0.14,
        choreoVfx: 'edd_energy_aura',
        expression: 'determined',
      };
    }
    // Win 1 — Kickboxing Victory
    const snap = t < 0.38 ? Math.sin(clamp01(t / 0.38) * Math.PI) : 0;
    return {
      ...DEFAULT_POSE,
      torsoLean: 0.12 + snap * 0.14,
      headTilt: -0.04,
      fShoulderAngle: 0.4 + snap * 1.12,
      fElbowAngle: 1.82 - snap * 1.52,
      bShoulderAngle: -0.22,
      bElbowAngle: 1.92,
      fHipAngle: 0.46,
      fKneeAngle: -0.44,
      bHipAngle: -0.42,
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  if (charId === 'tom') {
    if (variantId === 'tom_v2') {
      // Win 2 — Boxing Champion (controlled shadowbox cross into confident guard)
      const cross = t > 0.2 && t < 0.56 ? Math.sin(clamp01((t - 0.2) / 0.36) * Math.PI) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + cross * 0.14,
        headTilt: -0.04,
        fShoulderAngle: 0.42 + cross * 1.18,
        fElbowAngle: 1.88 - cross * 1.56,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.98,
        fHipAngle: 0.46,
        fKneeAngle: -0.42,
        bHipAngle: -0.4,
        bKneeAngle: -0.16,
        expression: 'determined',
      };
    }
    if (variantId === 'tom_v3') {
      // Win 3 — Demon Power (purely cinematic restrained aura hint, no transform activation!)
      const k = clamp01(t / 0.34);
      const hold = t < 0.8 ? 1 : clamp01((1 - t) / 0.2);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02,
        headTilt: -0.05 + breathe * 0.015,
        fShoulderAngle: lerp(0.32, 0.72, k),
        fElbowAngle: lerp(1.5, 1.96, k),
        bShoulderAngle: -0.26,
        bElbowAngle: 1.48,
        fHipAngle: 0.42,
        fKneeAngle: -0.34,
        bHipAngle: -0.38,
        bKneeAngle: -0.14,
        choreoVfx: hold > 0.1 ? 'tom_demon_aura' : undefined,
        expression: 'cold_confident',
      };
    }
    // Win 1 — Cold Victory (lowers fists, calm composed stance)
    const k = clamp01(t / 0.35);
    return {
      ...DEFAULT_POSE,
      torsoLean: 0.02,
      headTilt: -0.02 + breathe * 0.01,
      fShoulderAngle: lerp(0.38, 0.18, k),
      fElbowAngle: lerp(1.68, 0.82, k),
      bShoulderAngle: lerp(-0.18, -0.14, k),
      bElbowAngle: lerp(1.78, 0.94, k),
      fHipAngle: 0.26,
      fKneeAngle: -0.14,
      bHipAngle: -0.24,
      bKneeAngle: -0.1,
      expression: 'cold_confident',
    };
  }
  if (charId === 'matt') {
    if (variantId === 'matt_v2') {
      // Win 2 — Speed Champion (fast shadowbox flurry into agile boxing guard)
      const flurry = t > 0.18 && t < 0.62 ? Math.sin(clamp01((t - 0.18) / 0.44) * Math.PI * 3) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.12 + Math.abs(flurry) * 0.1,
        headTilt: -0.04,
        fShoulderAngle: 0.42 + Math.max(0, flurry) * 1.18,
        fElbowAngle: 1.86 - Math.max(0, flurry) * 1.56,
        bShoulderAngle: -0.16 + Math.max(0, -flurry) * 1.24,
        bElbowAngle: 1.94 - Math.max(0, -flurry) * 1.58,
        fHipAngle: 0.48,
        fKneeAngle: -0.44,
        bHipAngle: -0.42,
        bKneeAngle: -0.16,
        expression: 'smirk',
      };
    }
    if (variantId === 'matt_v3') {
      // Win 3 — Mirror Demon's Dominance (purely cinematic aura hint, no transform activation)
      const k = clamp01(t / 0.34);
      const hold = t < 0.82 ? 1 : clamp01((1 - t) / 0.18);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        headTilt: -0.06 + breathe * 0.015,
        fShoulderAngle: lerp(0.32, 0.78, k),
        fElbowAngle: lerp(1.5, 1.94, k),
        bShoulderAngle: -0.26,
        bElbowAngle: 1.44,
        fHipAngle: 0.42,
        fKneeAngle: -0.34,
        bHipAngle: -0.38,
        bKneeAngle: -0.14,
        choreoVfx: hold > 0.1 ? 'matt_demon_aura' : undefined,
        expression: 'cold_confident',
      };
    }
    // Win 1 — Perfect Reflection (checks handheld mirror calmly with confident smile)
    const k = clamp01(t / 0.35);
    return {
      ...DEFAULT_POSE,
      torsoLean: 0.02,
      headTilt: -0.05 + breathe * 0.01,
      fShoulderAngle: lerp(0.42, 0.9, k),
      fElbowAngle: lerp(1.68, 1.06, k),
      bShoulderAngle: -0.16,
      bElbowAngle: 1.22,
      fHipAngle: 0.28,
      fKneeAngle: -0.16,
      bHipAngle: -0.24,
      bKneeAngle: -0.1,
      choreoVfx: k > 0.45 ? 'select_matt_mirror' : undefined,
      expression: 'playful_smile',
    };
  }
  if (charId === 'tord') {
    if (variantId === 'tord_v2') {
      // Win 2 — Mission Complete: calm stance, exhale, scans arena ("Target neutralized.")
      const scan = Math.sin(clamp01((t - 0.25) / 0.6) * Math.PI * 2) * 0.08;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.01,
        headTilt: scan + breathe * 0.01,
        fShoulderAngle: 0.18,
        fElbowAngle: 1.06,
        bShoulderAngle: -0.14,
        bElbowAngle: 1.08,
        fHipAngle: 0.22,
        fKneeAngle: -0.1,
        bHipAngle: -0.2,
        bKneeAngle: -0.08,
        expression: 'cold_confident',
      };
    }
    if (variantId === 'tord_v3') {
      // Win 3 — Red Leader Dominance (cosmetic aura hint, closes mechanical fist, returns to normal visually)
      const hold = t > 0.12 && t < 0.84;
      const clench = clamp01((t - 0.28) / 0.24);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.05,
        headTilt: lerp(0.1, -0.06, clamp01(t / 0.55)),
        fShoulderAngle: lerp(0.32, 0.72, clench),
        fElbowAngle: lerp(1.24, 1.82, clench),
        bShoulderAngle: -0.18,
        bElbowAngle: 1.24,
        fHipAngle: 0.32,
        fKneeAngle: -0.2,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        choreoVfx: hold ? 'tord_red_leader_aura' : undefined,
        expression: 'cold_confident',
      };
    }
    // Win 1 — Tactical Victory: brushes dust off shoulder, cold look ("Predictable.")
    const brush = t > 0.2 && t < 0.6 ? Math.sin(clamp01((t - 0.2) / 0.4) * Math.PI * 2) * 0.18 : 0;
    return {
      ...DEFAULT_POSE,
      torsoLean: 0.02,
      headTilt: -0.04 + breathe * 0.01,
      fShoulderAngle: 0.58 + brush,
      fElbowAngle: 1.72,
      bShoulderAngle: -0.16,
      bElbowAngle: 1.22,
      fHipAngle: 0.26,
      fKneeAngle: -0.14,
      bHipAngle: -0.24,
      bKneeAngle: -0.1,
      expression: 'cold_confident',
    };
  }
  if (charId === 'pikaloli') {
    if (variantId === 'pikaloli_v2') {
      // Win 2 — Game Over? (cute victory sign, NO knife, NO red eyes)
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02,
        headTilt: 0.08 + breathe * 0.015,
        fShoulderAngle: 1.42,
        fElbowAngle: 0.72,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.48,
        fHipAngle: 0.22,
        fKneeAngle: -0.12,
        bHipAngle: -0.2,
        bKneeAngle: -0.08,
        choreoVfx: 'pikaloli_pixel_stars',
        expression: 'playful_smile',
      };
    }
    if (variantId === 'pikaloli_v3') {
      // Win 3 — Yandere's Obsession (cosmetic Yandere Activated look, glowing red eyes, knife, crimson pixel sparks; NO blood/gore)
      const hold = t > 0.1 && t < 0.92;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: lerp(0.14, -0.08, clamp01(t / 0.5)),
        fShoulderAngle: lerp(0.32, 0.74, clamp01((t - 0.18) / 0.28)),
        fElbowAngle: lerp(1.42, 1.15, clamp01((t - 0.18) / 0.28)),
        bShoulderAngle: -0.22,
        bElbowAngle: 1.38,
        fHipAngle: 0.26,
        fKneeAngle: -0.16,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        choreoVfx: hold ? 'pikaloli_yandere_aura' : undefined,
        expression: 'unsettling_smile',
        sinisterExpression: true,
        forceExeEyes: hold,
      };
    }
    // Win 1 — Pixel Perfect ("Hehe! Too slow!", NO knife, NO red eyes)
    const hop = t > 0.18 && t < 0.52 ? Math.abs(Math.sin((t - 0.18) * 14)) * -10 : 0;
    return {
      ...DEFAULT_POSE,
      airLiftY: hop,
      torsoLean: 0.04,
      headTilt: -0.04 + breathe * 0.015,
      fShoulderAngle: 1.05,
      fElbowAngle: 1.18,
      bShoulderAngle: -0.42,
      bElbowAngle: 1.24,
      fHipAngle: 0.26,
      fKneeAngle: -0.16,
      bHipAngle: -0.22,
      bKneeAngle: -0.1,
      choreoVfx: 'pikaloli_pixel_stars',
      expression: 'playful_smile',
    };
  }
  if (charId === 'girlfriend') {
    if (variantId === 'girlfriend_v2') {
      // Win 2 — Infernal Diva (raises hand, confident spin gesture, crimson aura flare; NO Demonic Awakening)
      const spin = t > 0.18 && t < 0.44 ? Math.sin(((t - 0.18) / 0.26) * Math.PI) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: 0.04 + breathe * 0.015,
        fShoulderAngle: lerp(0.4, 2.28, clamp01(t / 0.35)),
        fElbowAngle: lerp(1.7, 0.48, clamp01(t / 0.35)),
        bShoulderAngle: -0.34,
        bElbowAngle: 1.48,
        fHipAngle: 0.24,
        fKneeAngle: -0.12,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        selectSpinFactor: spin * 2,
        choreoVfx: 'girlfriend_infernal_sparks',
        expression: 'smirk',
      };
    }
    if (variantId === 'girlfriend_v3') {
      // Win 3 — Queen of Hell (cosmetic Demonic Awakening: glowing red eyes, horns, crimson-black aura)
      const hold = t > 0.08 && t < 0.94;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02,
        headTilt: lerp(0.1, -0.06, clamp01(t / 0.45)),
        fShoulderAngle: lerp(0.38, 0.92, clamp01((t - 0.14) / 0.3)),
        fElbowAngle: lerp(1.52, 1.12, clamp01((t - 0.14) / 0.3)),
        bShoulderAngle: -0.36,
        bElbowAngle: 1.38,
        fHipAngle: 0.3,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        choreoVfx: hold ? 'girlfriend_demonic_aura' : undefined,
        expression: 'cold_confident',
        sinisterExpression: true,
        forceExeEyes: hold,
      };
    }
    // Win 1 — Still the Queen (hands on hips, playful smile; NO Demonic Awakening)
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.04 + breathe * 0.015,
      headTilt: 0.05 + breathe * 0.015,
      fShoulderAngle: 0.18,
      fElbowAngle: 1.56,
      bShoulderAngle: -0.18,
      bElbowAngle: 1.58,
      fHipAngle: 0.24,
      fKneeAngle: -0.12,
      bHipAngle: -0.24,
      bKneeAngle: -0.1,
      choreoVfx: 'girlfriend_infernal_sparks',
      expression: 'playful_smile',
    };
  }
  if (charId === 'boyfriend') {
    if (variantId === 'boyfriend_v2') {
      // Win 2 — Beat Champion (confident fist pump + sonic flash; NO mic, NO transform)
      const k = clamp01(t / 0.34);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: 0.03 + breathe * 0.015,
        fShoulderAngle: lerp(0.42, 2.38, k),
        fElbowAngle: lerp(1.72, 0.56, k),
        bShoulderAngle: -0.32,
        bElbowAngle: 1.62,
        fHipAngle: 0.26,
        fKneeAngle: -0.14,
        bHipAngle: -0.26,
        bKneeAngle: -0.12,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'playful_smile',
      };
    }
    if (variantId === 'boyfriend_v3') {
      // Win 3 — Transformed Victory (cosmetic skin-specific transformation form!)
      const hold = t > 0.08 && t < 0.94;
      const vfx =
        skinId === 'timeskip' || skinId === 'ydc'
          ? 'boyfriend_psycho_aura'
          : skinId === 'pokeboy' || skinId === 'neojayden'
            ? 'boyfriend_electric_aura'
            : 'boyfriend_super_aura';
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        headTilt: lerp(0.1, -0.05, clamp01(t / 0.42)),
        fShoulderAngle: lerp(0.4, 1.05, clamp01((t - 0.12) / 0.28)),
        fElbowAngle: lerp(1.62, 1.24, clamp01((t - 0.12) / 0.28)),
        bShoulderAngle: -0.34,
        bElbowAngle: 1.48,
        fHipAngle: 0.32,
        fKneeAngle: -0.2,
        bHipAngle: -0.3,
        bKneeAngle: -0.14,
        choreoVfx: hold ? vfx : undefined,
        expression: skinId === 'ydc' ? 'cold_confident' : 'determined',
        sinisterExpression: skinId === 'ydc',
        forceExeEyes: hold && skinId === 'ydc',
      };
    }
    // Win 1 — Still Standing (relaxed victorious stance + confident smirk; NO mic, NO transform)
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.04 + breathe * 0.015,
      headTilt: 0.04 + breathe * 0.015,
      fShoulderAngle: 0.3,
      fElbowAngle: 1.62,
      bShoulderAngle: -0.24,
      bElbowAngle: 1.68,
      fHipAngle: 0.24,
      fKneeAngle: -0.12,
      bHipAngle: -0.24,
      bKneeAngle: -0.1,
      choreoVfx: 'boyfriend_sonic_sparks',
      expression: 'smirk',
    };
  }

  if (charId === 'robert') {
    if (variantId === 'robert_v2') {
      // Win 2 — Clean Kill (controlled pistol flourish, holsters, confident stance)
      const sw = Math.sin(clamp01((t - 0.18) / 0.58) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: 0.03,
        fShoulderAngle: 0.35 + sw * 1.15,
        fElbowAngle: 1.48 - sw * 1.15,
        bShoulderAngle: -0.28,
        bElbowAngle: 1.56,
        fHipAngle: 0.26,
        fKneeAngle: -0.16,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        expression: 'smirk',
      };
    }
    if (variantId === 'robert_v3') {
      // Win 3 — True Form Victory (spreads wings, fires small Red Blast upward, leans forward menacingly)
      const blast = Math.sin(clamp01((t - 0.3) / 0.4) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.08, 0.22, clamp01((t - 0.55) / 0.45)),
        headTilt: -0.06,
        fShoulderAngle: 1.2 + blast * 0.9,
        fElbowAngle: 0.25,
        bShoulderAngle: -0.95 - blast * 0.35,
        bElbowAngle: 0.38,
        fHipAngle: 0.36,
        fKneeAngle: -0.22,
        bHipAngle: -0.32,
        bKneeAngle: -0.14,
        choreoVfx: 'robert_true_form_aura',
        expression: 'sinister',
      };
    }
    // Win 1 — Still Suspicious (shakes out hands, points toward opponent confidently)
    const pt = clamp01((t - 0.25) / 0.3);
    return {
      ...DEFAULT_POSE,
      torsoLean: 0.02 + breathe * 0.015,
      headTilt: 0.03,
      fShoulderAngle: lerp(0.32, 1.52, pt),
      fElbowAngle: lerp(1.56, 0.14, pt),
      bShoulderAngle: -0.24,
      bElbowAngle: 1.56,
      fHipAngle: 0.26,
      fKneeAngle: -0.14,
      bHipAngle: -0.26,
      bKneeAngle: -0.12,
      expression: 'smirk',
    };
  }

  if (charId === 'mitori') {
    if (variantId === 'mitori_v2') {
      // Win 2 — Lights Down (swift playful pose, no knife)
      const sway = Math.sin(clamp01((t - 0.12) / 0.65) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.06 + sway * 0.14,
        headTilt: 0.08 * sway,
        fShoulderAngle: 0.42 + sway * 0.92,
        fElbowAngle: 1.54 - sway * 0.85,
        bShoulderAngle: -0.34,
        bElbowAngle: 1.62,
        fHipAngle: 0.28,
        fKneeAngle: -0.16,
        bHipAngle: -0.28,
        bKneeAngle: -0.1,
        choreoVfx: 'mitori_green_blast_sparks',
        expression: 'smirk',
      };
    }
    if (variantId === 'mitori_v3') {
      // Win 3 — True Form Victory (spreads wings & twin bladed tails menacingly, NO knife!)
      const flare = Math.sin(clamp01((t - 0.25) / 0.45) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.08, 0.2, clamp01((t - 0.5) / 0.45)),
        headTilt: -0.05,
        fShoulderAngle: 1.15 + flare * 0.82,
        fElbowAngle: 0.22,
        bShoulderAngle: -0.92 - flare * 0.36,
        bElbowAngle: 0.35,
        fHipAngle: 0.38,
        fKneeAngle: -0.22,
        bHipAngle: -0.34,
        bKneeAngle: -0.14,
        choreoVfx: 'mitori_true_form_aura',
        expression: 'sinister',
      };
    }
    // Win 1 — Green Victory (brief knife flourish, hides it, playful grin)
    const pt = clamp01((t - 0.16) / 0.58);
    const sw = Math.sin(pt * Math.PI);
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.04 + breathe * 0.015,
      headTilt: 0.05,
      fShoulderAngle: 0.38 + sw * 0.96,
      fElbowAngle: 1.54 - sw * 0.96,
      bShoulderAngle: -0.24,
      bElbowAngle: 1.56,
      fHipAngle: 0.26,
      fKneeAngle: -0.14,
      bHipAngle: -0.26,
      bKneeAngle: -0.12,
      choreoVfx: 'mitori_green_blast_sparks',
      expression: 'playful_smile',
    };
  }

  if (charId === 'dillaw') {
    if (variantId === 'dillaw_v2') {
      // Win 2 — Yellow Victory ("Ha! I knew I'd win!" — NO tool)
      const pump = Math.sin(clamp01((t - 0.14) / 0.56) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.06 + pump * 0.08,
        headTilt: 0.05,
        fShoulderAngle: 0.48 + pump * 1.48,
        fElbowAngle: 1.46 - pump * 0.85,
        bShoulderAngle: -0.36,
        bElbowAngle: 1.56,
        fHipAngle: 0.3,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        expression: 'playful_smile',
      };
    }
    if (variantId === 'dillaw_v3') {
      // Win 3 — Tactical Victory ("Never underestimate a crewmate." — briefly inspects improvised tool, then conceals it)
      const pt = clamp01((t - 0.18) / 0.54);
      const sw = Math.sin(pt * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03 + breathe * 0.015,
        headTilt: 0.04,
        fShoulderAngle: 0.38 + sw * 0.94,
        fElbowAngle: 1.56 - sw * 0.82,
        bShoulderAngle: -0.26,
        bElbowAngle: 1.58,
        fHipAngle: 0.28,
        fKneeAngle: -0.16,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        choreoVfx: 'dillaw_electric_sparks',
        expression: 'determined',
      };
    }
    // Win 1 — Good Game! ("Good game! That was fun!" — cheerful friendly nod/wave, NO tool)
    const nod = Math.sin(clamp01((t - 0.18) / 0.52) * Math.PI * 2) * 0.06;
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.02 + breathe * 0.015,
      headTilt: nod,
      fShoulderAngle: 1.72,
      fElbowAngle: 0.86,
      bShoulderAngle: -0.24,
      bElbowAngle: 1.54,
      fHipAngle: 0.24,
      fKneeAngle: -0.12,
      bHipAngle: -0.24,
      bKneeAngle: -0.1,
      expression: 'playful_smile',
    };
  }

  if (charId === 'pinku') {
    if (variantId === 'pinku_v2') {
      // Win 2 — A Better Life ("I'm glad I found another way to live." — gentle warm hand-to-heart smile, NO knife)
      const sway = Math.sin(clamp01((t - 0.16) / 0.68) * Math.PI) * 0.04;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03 + breathe * 0.015,
        headTilt: 0.06 + sway,
        fShoulderAngle: 0.72,
        fElbowAngle: 1.98,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.56,
        fHipAngle: 0.22,
        fKneeAngle: -0.12,
        bHipAngle: -0.22,
        bKneeAngle: -0.08,
        expression: 'playful_smile',
      };
    }
    if (variantId === 'pinku_v3') {
      // Win 3 — The Last Laugh (Yangire — "Did you really think you could beat me?" — glowing crimson eyes, wide smile, aura, knife!)
      const tilt = Math.sin(clamp01((t - 0.14) / 0.56) * Math.PI) * 0.1;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.05 + breathe * 0.02,
        headTilt: -0.08 - tilt,
        fShoulderAngle: 1.18,
        fElbowAngle: 0.88,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.48,
        fHipAngle: 0.3,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        choreoVfx: 'pinku_yangire_aura',
        expression: 'sinister',
        disturbingSmile: true,
        forceExeEyes: true,
      };
    }
    if (variantId === 'pinku_v4') {
      // Win 4 — Still Me (starts Yangire w/ crimson eyes, drops aura & returns to cheerful smile!)
      const early = t < 0.52;
      const relax = clamp01((t - 0.45) / 0.35);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.06, -0.01, relax),
        headTilt: lerp(-0.1, 0.08, relax),
        fShoulderAngle: lerp(1.12, 1.88, relax),
        fElbowAngle: lerp(0.92, 0.74, relax),
        bShoulderAngle: -0.24,
        bElbowAngle: 1.54,
        fHipAngle: 0.24,
        fKneeAngle: -0.14,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        choreoVfx: early ? 'pinku_yangire_aura' : undefined,
        expression: early ? 'unsettling_smile' : 'playful_smile',
        disturbingSmile: early,
        forceExeEyes: early,
      };
    }
    // Win 1 — Sweet Victory ("Good fight! Let's do it again sometime!" — happy cheerful wave, NO knife)
    const wave = Math.sin(clamp01((t - 0.16) / 0.62) * Math.PI * 3) * 0.22;
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.02 + breathe * 0.015,
      headTilt: 0.06,
      fShoulderAngle: 1.92 + wave,
      fElbowAngle: 0.74,
      bShoulderAngle: -0.24,
      bElbowAngle: 1.54,
      fHipAngle: 0.24,
      fKneeAngle: -0.12,
      bHipAngle: -0.24,
      bKneeAngle: -0.1,
      expression: 'playful_smile',
    };
  }

  if (charId === 'tabi') {
    if (variantId === 'tabi_v2') {
      // Win 2 — No Regrets ("I know exactly what I'm fighting for." — firm clenched fist, steady determined stance, NO knife)
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04 + breathe * 0.015,
        headTilt: -0.04,
        fShoulderAngle: 0.84,
        fElbowAngle: 1.46,
        bShoulderAngle: -0.28,
        bElbowAngle: 1.68,
        fHipAngle: 0.3,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        expression: 'determined',
      };
    }
    if (variantId === 'tabi_v3') {
      // Win 3 — Hollow Stare (Ultimate Genocide — "Not enough." — empty black eyes, holds knife & slowly lowers it!)
      const lower = clamp01((t - 0.22) / 0.58);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02 + breathe * 0.015,
        headTilt: -0.08,
        fShoulderAngle: lerp(1.16, 0.36, lower),
        fElbowAngle: lerp(0.92, 0.42, lower),
        bShoulderAngle: -0.3,
        bElbowAngle: 1.42,
        fHipAngle: 0.28,
        fKneeAngle: -0.16,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        choreoVfx: 'tabi_genocide_aura',
        expression: 'cold_genocide',
      };
    }
    if (variantId === 'tabi_v4') {
      // Win 4 — Unfinished Vengeance (Ultimate Genocide — "I'm not done with them." — empty black eyes, furious look away, NO knife!)
      const turn = clamp01((t - 0.16) / 0.52);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.02, -0.08, turn),
        headTilt: lerp(-0.04, -0.18, turn),
        fShoulderAngle: 0.34,
        fElbowAngle: 1.92,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.88,
        fHipAngle: 0.28,
        fKneeAngle: -0.16,
        bHipAngle: -0.26,
        bKneeAngle: -0.12,
        choreoVfx: 'tabi_genocide_aura',
        expression: 'cold_genocide',
      };
    }
    // Win 1 — Still Angry ("This changes nothing." — arms crossed, bitter glare, NO knife)
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.04 + breathe * 0.012,
      headTilt: -0.08,
      fShoulderAngle: 0.44,
      fElbowAngle: 2.02,
      bShoulderAngle: -0.3,
      bElbowAngle: 1.96,
      fHipAngle: 0.26,
      fKneeAngle: -0.14,
      bHipAngle: -0.26,
      bKneeAngle: -0.1,
      expression: 'cold_confident',
    };
  }

  if (charId === 'agoti') {
    if (variantId === 'agoti_v2') {
      // Win 2 — No Signal ("No signal. No escape." — brief glitch flicker, smirks at camera)
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04 + breathe * 0.014,
        headTilt: 0.04,
        fShoulderAngle: 0.48,
        fElbowAngle: 1.68,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.56,
        fHipAngle: 0.26,
        fKneeAngle: -0.14,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        choreoVfx: 'agoti_glitch_sparks',
        expression: 'smirk',
      };
    }
    if (variantId === 'agoti_v3') {
      // Win 3 — Void Dominance ("You never stood a chance." — glowing eyes in distorting Void!)
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.08 + breathe * 0.018,
        headTilt: -0.06,
        fShoulderAngle: 0.88,
        fElbowAngle: 0.72,
        bShoulderAngle: -0.68,
        bElbowAngle: 0.64,
        fHipAngle: 0.34,
        fKneeAngle: -0.22,
        bHipAngle: -0.32,
        bKneeAngle: -0.14,
        choreoVfx: 'agoti_void_aura',
        expression: 'sinister',
      };
    }
    // Win 1 — Still Trapped ("Guess you're staying here." — hands in pockets, sarcastic grin)
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.06 + breathe * 0.012,
      headTilt: 0.02,
      handsInPockets: 'both',
      expression: 'smirk',
    };
  }

  if (charId === 'coverdp') {
    if (variantId === 'coverdp_v2') {
      // Win 2 — Worth The Challenge ("Now THAT was worth my time!" — wide confident smile, adjusts hat/gloves)
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.06 + breathe * 0.014,
        headTilt: -0.05 + Math.sin(t * Math.PI) * 0.04,
        fShoulderAngle: lerp(0.42, 0.72, Math.sin(clamp01(t * 1.4) * Math.PI)),
        fElbowAngle: lerp(1.66, 2.08, Math.sin(clamp01(t * 1.4) * Math.PI)),
        bShoulderAngle: -0.22,
        bElbowAngle: 1.62,
        fHipAngle: 0.3,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        expression: 'smirk',
      };
    }
    if (variantId === 'coverdp_v3') {
      // Win 3 — The Next Investigation ("Who's next on my list?" — checks notebook & points forward confidently)
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04 + breathe * 0.012,
        headTilt: t < 0.55 ? 0.1 : -0.04,
        fShoulderAngle: t < 0.55 ? 0.54 : 0.96,
        fElbowAngle: t < 0.55 ? 1.66 : 0.42,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.68,
        fHipAngle: 0.32,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        expression: 'determined',
      };
    }
    // Win 1 — Case Closed ("Case closed." — closes notebook cleanly with a smirk)
    return {
      ...DEFAULT_POSE,
      torsoLean: -0.04 + breathe * 0.012,
      headTilt: 0.04,
      fShoulderAngle: 0.52,
      fElbowAngle: lerp(1.54, 1.88, clamp01(t * 1.6)),
      bShoulderAngle: -0.18,
      bElbowAngle: lerp(1.58, 1.82, clamp01(t * 1.6)),
      fHipAngle: 0.28,
      fKneeAngle: -0.14,
      bHipAngle: -0.26,
      bKneeAngle: -0.1,
      expression: 'smirk',
    };
  }

  // Victory 1 — The Smile: holds Knife, looks at defeated opponent, slowly reveals unsettling smile
  const smileReveal = t >= 0.36;
  return {
    ...DEFAULT_POSE,
    torsoLean: 0.02,
    headTilt: lerp(0.14, -0.06, clamp01(t / 0.45)),
    fShoulderAngle: 0.32,
    fElbowAngle: 1.48,
    bShoulderAngle: -0.22,
    bElbowAngle: 1.55,
    knifeDrawn: true,
    knifeAngle: 0.42,
    knifeScale: 1.12,
    knifeGlow: smileReveal ? '#dc2626' : undefined,
    expression: smileReveal ? 'unsettling_smile' : 'neutral',
    sinisterExpression: smileReveal,
  };
}

function getSelectPreviewPose(
  charId: CharacterId,
  tRaw: number,
  timeSec: number,
  settled: boolean
): PoseConfig {
  const t = clamp01(tRaw);
  const breathe = Math.sin(timeSec * 3.4);
  const slowPulse = Math.sin(timeSec * 1.9);

  // ---------- 1. LOID — TEMPORAL DOMINANCE ----------
  if (charId === 'loid') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08 + breathe * 0.012,
        headTilt: -0.02 + slowPulse * 0.015,
        fShoulderAngle: 0.34 + breathe * 0.025,
        fElbowAngle: 1.72,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.84,
        expression: 'cold_confident',
        choreoVfx: slowPulse > 0.45 ? 'loid_energy_flicker' : undefined,
      };
    }
    if (t < 0.2) {
      // Calm standing pose -> slowly raises head
      const k = clamp01(t / 0.2);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.02, 0.05, k),
        headTilt: lerp(0.24, -0.05, k),
        fShoulderAngle: 0.14,
        fElbowAngle: 0.38,
        bShoulderAngle: -0.1,
        bElbowAngle: 0.32,
        fHipAngle: 0.18,
        fKneeAngle: -0.12,
        bHipAngle: -0.16,
        bKneeAngle: -0.06,
        expression: 'cold_confident',
      };
    }
    if (t < 0.42) {
      // Eyes transition to black + red pupil; extends one hand slightly
      const k = clamp01((t - 0.2) / 0.22);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.05, 0.14, k),
        headTilt: -0.05,
        fShoulderAngle: lerp(0.14, -1.42, k),
        fElbowAngle: lerp(0.38, -0.12, k),
        bShoulderAngle: -0.12,
        bElbowAngle: 0.44,
        fHipAngle: 0.24,
        fKneeAngle: -0.16,
        bHipAngle: -0.22,
        bKneeAngle: -0.08,
        forceExeEyes: true,
        expression: 'cold_confident',
      };
    }
    if (t < 0.78) {
      // Small red flame + dark supernatural smoke & stopped-time distortion
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.14,
        headTilt: -0.05,
        fShoulderAngle: 1.42,
        fElbowAngle: 0.12,
        bShoulderAngle: -0.12,
        bElbowAngle: 0.44,
        fHipAngle: 0.24,
        fKneeAngle: -0.16,
        bHipAngle: -0.22,
        bKneeAngle: -0.08,
        forceExeEyes: true,
        flameHands: '#ef4444',
        choreoVfx: 'select_loid_flame',
        expression: 'cold_confident',
      };
    }
    // Flame vanishes -> return to serious fighting stance
    const k = clamp01((t - 0.78) / 0.22);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.14, 0.12, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(1.42, 0.34, k),
      fElbowAngle: lerp(0.12, 1.74, k),
      bShoulderAngle: lerp(-0.12, -0.24, k),
      bElbowAngle: lerp(0.44, 1.88, k),
      fHipAngle: lerp(0.24, 0.44, k),
      fKneeAngle: lerp(-0.16, -0.42, k),
      bHipAngle: lerp(-0.22, -0.4, k),
      bKneeAngle: lerp(-0.08, -0.14, k),
      expression: 'cold_confident',
    };
  }

  // ---------- 2. SOTAKU — LIGHT FLASH ENTRANCE ----------
  if (charId === 'sotaku') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + breathe * 0.02,
        headTilt: -0.04 + slowPulse * 0.025,
        fShoulderAngle: 0.32 + breathe * 0.05,
        fElbowAngle: 1.62,
        bShoulderAngle: -0.42,
        bElbowAngle: 1.38,
        expression: 'playful_smile',
        choreoVfx: slowPulse > 0.55 ? 'sotaku_light_aura' : undefined,
      };
    }
    if (t < 0.22) {
      // Flexible ninja stance
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.28,
        headTilt: -0.08,
        fShoulderAngle: 0.58,
        fElbowAngle: 1.4,
        bShoulderAngle: -0.78,
        bElbowAngle: 0.65,
        fHipAngle: 0.62,
        fKneeAngle: -0.58,
        bHipAngle: -0.56,
        bKneeAngle: -0.22,
        expression: 'playful_smile',
      };
    }
    if (t < 0.45) {
      // Agile spin + sword showcase
      const k = clamp01((t - 0.22) / 0.23);
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -Math.sin(k * Math.PI) * 34,
        torsoLean: 0.16 * Math.cos(k * Math.PI * 2),
        fShoulderAngle: lerp(0.58, -1.55, k),
        fElbowAngle: -0.18,
        bShoulderAngle: -0.6,
        bElbowAngle: 0.85,
        swordDrawn: true,
        swordAngle: -1.1 + k * 2.1,
        swordGlow: '#38bdf8',
        expression: 'playful_smile',
        slashArc: {
          radius: 96,
          startAngle: -1.5 + k * 1.4,
          endAngle: 0.4 + k * 1.4,
          color: '#f8fafc',
          glow: '#38bdf8',
          thickness: 9,
        },
      };
    }
    if (t < 0.66) {
      // Combined fire-and-ice effect -> white light flash
      const isFlash = t > 0.56;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08,
        headTilt: -0.04,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.22,
        bShoulderAngle: -0.35,
        bElbowAngle: 1.4,
        swordDrawn: false,
        choreoVfx: isFlash ? 'select_sotaku_flash' : 'select_sotaku_fire_ice',
        expression: 'playful_smile',
      };
    }
    if (t < 0.85) {
      // Confident smile & playful wink!
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: -0.09,
        fShoulderAngle: 0.22,
        fElbowAngle: 1.85,
        bShoulderAngle: -0.58,
        bElbowAngle: 1.12,
        wink: true,
        expression: 'playful_smile',
      };
    }
    // Dynamic fighting stance
    const k = clamp01((t - 0.85) / 0.15);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.04, 0.12, k),
      fShoulderAngle: lerp(0.22, 0.34, k),
      fElbowAngle: lerp(1.85, 1.64, k),
      bShoulderAngle: lerp(-0.58, -0.4, k),
      bElbowAngle: lerp(1.12, 1.4, k),
      expression: 'playful_smile',
    };
  }

  // ---------- 3. BETTY NOIRE — FEAR MANIFESTATION ----------
  if (charId === 'betty') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06 + breathe * 0.014,
        headTilt: -0.03 + slowPulse * 0.02,
        fShoulderAngle: 0.28,
        fElbowAngle: 1.38,
        bShoulderAngle: -0.26,
        bElbowAngle: 1.35,
        scytheDrawn: true,
        scytheAngle: -1.05,
        scytheScale: 0.88,
        scytheGlow: '#ec4899',
        choreoVfx: slowPulse > 0.35 ? 'select_betty_fear' : undefined,
        expression: 'smirk',
      };
    }
    if (t < 0.25) {
      // Calmly holding weapon -> turns head toward viewer
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.02,
        headTilt: lerp(0.14, -0.04, clamp01(t / 0.25)),
        fShoulderAngle: 0.24,
        fElbowAngle: 1.32,
        scytheDrawn: true,
        scytheAngle: -1.15,
        scytheScale: 0.9,
        expression: 'neutral',
      };
    }
    if (t < 0.56) {
      // Disturbing smile + dark pink fear energy + shadow distortion
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: -0.06,
        fShoulderAngle: -0.65,
        fElbowAngle: 0.95,
        scytheDrawn: true,
        scytheAngle: -0.82,
        scytheScale: 0.95,
        scytheGlow: '#ec4899',
        disturbingSmile: true,
        expression: 'sinister',
        choreoVfx: 'select_betty_fear',
      };
    }
    if (t < 0.82) {
      // Akumu manifests briefly + scythe showcase movement
      const k = clamp01((t - 0.56) / 0.26);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.2,
        headTilt: -0.02,
        fShoulderAngle: lerp(-0.65, -1.52, Math.sin(k * Math.PI)),
        fElbowAngle: -0.15,
        scytheDrawn: true,
        scytheAngle: lerp(-0.82, 0.55, k),
        scytheScale: 1.04,
        scytheGlow: '#f43f8e',
        akumuAssist: true,
        akumuScale: Math.sin(k * Math.PI) * 1.15 + 0.15,
        disturbingSmile: true,
        expression: 'sinister',
        choreoVfx: 'select_betty_fear',
        slashArc: {
          radius: 108,
          startAngle: -1.35,
          endAngle: 0.95,
          color: '#ec4899',
          glow: '#581c87',
          thickness: 12,
        },
      };
    }
    // Shadows disappear -> fighting stance
    const k = clamp01((t - 0.82) / 0.18);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.2, 0.08, k),
      scytheDrawn: true,
      scytheAngle: lerp(0.55, -1.05, k),
      scytheScale: 0.9,
      scytheGlow: '#ec4899',
      expression: 'smirk',
    };
  }

  // ---------- 4. CHARA — RED RESOLVE ----------
  if (charId === 'chara') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08 + breathe * 0.01,
        headTilt: 0.02 + slowPulse * 0.015,
        fShoulderAngle: 0.32,
        fElbowAngle: 1.48,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.4,
        knifeDrawn: true,
        knifeAngle: -0.58,
        knifeGlow: '#ef4444',
        choreoVfx: slowPulse > 0.25 ? 'select_chara_resolve' : undefined,
        expression: 'determined',
      };
    }
    if (t < 0.28) {
      // Quiet serious stance -> lowers head slightly
      const k = clamp01(t / 0.28);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.03,
        headTilt: lerp(0.02, 0.26, k),
        fShoulderAngle: 0.12,
        fElbowAngle: 0.36,
        bShoulderAngle: -0.1,
        bElbowAngle: 0.32,
        knifeDrawn: false,
        expression: 'cold_confident',
      };
    }
    if (t < 0.56) {
      // Raises eyes with determined gaze + red Determination aura + draws knife
      const k = clamp01((t - 0.28) / 0.28);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.03, 0.16, k),
        headTilt: lerp(0.26, -0.04, k),
        fShoulderAngle: lerp(0.12, -1.18, k),
        fElbowAngle: lerp(0.36, 0.22, k),
        knifeDrawn: true,
        knifeAngle: lerp(-0.9, -0.2, k),
        knifeScale: 1.08,
        knifeGlow: '#ef4444',
        sinisterExpression: true,
        expression: 'cold_genocide',
        choreoVfx: 'select_chara_resolve',
      };
    }
    if (t < 0.8) {
      // Short, precise slash through the air
      const k = clamp01((t - 0.56) / 0.24);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.28,
        headTilt: -0.05,
        fShoulderAngle: lerp(-1.18, 0.65, k),
        fElbowAngle: -0.08,
        knifeDrawn: true,
        knifeAngle: lerp(-0.2, 0.72, k),
        knifeScale: 1.15,
        knifeGlow: '#ef4444',
        sinisterExpression: true,
        expression: 'determined',
        choreoVfx: 'select_chara_resolve',
        slashArc: {
          radius: 102,
          startAngle: -1.1,
          endAngle: 0.75,
          color: '#ef4444',
          glow: '#fef08a',
          thickness: 10,
        },
      };
    }
    // Stable combat stance
    const k = clamp01((t - 0.8) / 0.2);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.28, 0.08, k),
      fShoulderAngle: lerp(0.65, 0.32, k),
      fElbowAngle: lerp(-0.08, 1.48, k),
      knifeDrawn: true,
      knifeAngle: lerp(0.72, -0.58, k),
      knifeGlow: '#ef4444',
      expression: 'determined',
    };
  }

  // ---------- 5. PAPYRUS — THE GREAT ENTRANCE! ----------
  if (charId === 'papyrus') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.05 + breathe * 0.02,
        headTilt: -0.04 + slowPulse * 0.03,
        fShoulderAngle: 0.42 + breathe * 0.05,
        fElbowAngle: 1.56,
        bShoulderAngle: -0.58,
        bElbowAngle: 1.42,
        boneDrawn: true,
        boneAngle: -0.92,
        boneGlow: '#38bdf8',
        expression: 'heroic_proud',
      };
    }
    if (t < 0.24) {
      // Dramatic stage drop-in
      const k = clamp01(t / 0.24);
      return {
        ...DEFAULT_POSE,
        grounded: k > 0.82,
        airLiftY: lerp(-68, 0, k * k),
        torsoLean: -0.1,
        fShoulderAngle: -2.15,
        fElbowAngle: 0.25,
        bShoulderAngle: 2.0,
        bElbowAngle: 0.28,
        expression: 'nyeh_laugh',
      };
    }
    if (t < 0.56) {
      // Proudly raises arms + magical bones appear around him
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.12,
        headTilt: -0.08,
        fShoulderAngle: -2.35,
        fElbowAngle: 0.22,
        bShoulderAngle: 2.15,
        bElbowAngle: -0.22,
        boneDrawn: true,
        boneAngle: -1.45,
        boneScale: 1.12,
        boneGlow: '#38bdf8',
        choreoVfx: 'select_papyrus_bones',
        expression: 'nyeh_laugh',
      };
    }
    if (t < 0.82) {
      // Exaggerated heroic pose!
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.08,
        headTilt: -0.05,
        fShoulderAngle: 1.35,
        fElbowAngle: 0.12,
        bShoulderAngle: -0.52,
        bElbowAngle: 1.58,
        boneDrawn: true,
        boneAngle: -0.35,
        boneGlow: '#f97316',
        choreoVfx: 'select_papyrus_bones',
        expression: 'heroic_proud',
      };
    }
    // Serious fighting stance maintaining his personality
    const k = clamp01((t - 0.82) / 0.18);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.08, 0.04, k),
      fShoulderAngle: lerp(1.35, 0.38, k),
      fElbowAngle: lerp(0.12, 1.56, k),
      bShoulderAngle: -0.55,
      bElbowAngle: 1.45,
      boneDrawn: true,
      boneAngle: -0.9,
      boneGlow: '#38bdf8',
      expression: 'heroic_proud',
    };
  }

  // ---------- 6. SHADOW — CHAOS CONTROL ----------
  if (charId === 'shadow') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03 + breathe * 0.01,
        headTilt: -0.02 + slowPulse * 0.012,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.58,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        choreoVfx: slowPulse > 0.35 ? 'chaos_aura' : undefined,
        expression: 'determined',
      };
    }
    if (t < 0.3) {
      // Starts arms crossed, focused forward
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: t < 0.14 ? 0.14 : -0.03,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.58,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        expression: 'determined',
      };
    }
    if (t < 0.68) {
      // Red Chaos Energy surrounds him + Chaos Control gesture + flash
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08,
        headTilt: -0.04,
        fShoulderAngle: 1.48,
        fElbowAngle: 0.18,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.54,
        flameHands: '#ef4444',
        choreoVfx: 'select_shadow_chaos',
        expression: 'determined',
      };
    }
    // Returns to established fighting stance
    const k = clamp01((t - 0.68) / 0.32);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.08, 0.1, k),
      fShoulderAngle: lerp(1.48, 0.34, k),
      fElbowAngle: lerp(0.18, 1.72, k),
      bShoulderAngle: -0.32,
      bElbowAngle: 1.74,
      choreoVfx: t < 0.86 ? 'chaos_aura' : undefined,
      expression: 'determined',
    };
  }

  // ---------- 7. EXETIOR — EXE AWAKENING ----------
  if (charId === 'exetior') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04 + breathe * 0.012,
        headTilt: -0.02 + slowPulse * 0.015,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.58,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        choreoVfx: slowPulse > 0.25 ? 'select_exetior_glitch' : 'cosmic_aura',
        expression: 'determined',
      };
    }
    if (t < 0.26) {
      // Powerful motionless stance with subtle glitches
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        headTilt: 0.12,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.58,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        choreoVfx: 'select_exetior_glitch',
        expression: 'determined',
      };
    }
    if (t < 0.7) {
      // Eyes glow, dark EXE energy intensifies, raises head imposing
      const k = clamp01((t - 0.26) / 0.44);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.03, -0.08, k),
        headTilt: lerp(0.12, -0.06, k),
        fShoulderAngle: lerp(0.42, 1.62, Math.sin(k * Math.PI)),
        fElbowAngle: lerp(1.58, 0.15, Math.sin(k * Math.PI)),
        bShoulderAngle: -0.38,
        bElbowAngle: 1.56,
        flameHands: k > 0.25 ? '#9333ea' : undefined,
        choreoVfx: 'select_exetior_glitch',
        expression: 'determined',
      };
    }
    // Return to established fighting stance
    const k = clamp01((t - 0.7) / 0.3);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.08, 0.1, k),
      headTilt: -0.03,
      fShoulderAngle: lerp(0.42, 0.34, k),
      fElbowAngle: lerp(1.58, 1.72, k),
      bShoulderAngle: -0.32,
      bElbowAngle: 1.72,
      choreoVfx: 'cosmic_aura',
      expression: 'determined',
    };
  }
  // ---------- 8. EDD — COLA CONFIDENCE ----------
  if (charId === 'edd') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.14 + breathe * 0.014,
        headTilt: -0.04,
        fShoulderAngle: 0.42 + breathe * 0.025,
        fElbowAngle: 1.84,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.94,
        fHipAngle: 0.46,
        fKneeAngle: -0.44 - breathe * 0.02,
        bHipAngle: -0.42,
        bKneeAngle: -0.16,
        expression: 'determined',
      };
    }
    if (t < 0.16) {
      // Relaxed pose, reaches for cola can
      const k = clamp01(t / 0.16);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.02, 0.05, k),
        headTilt: -0.02,
        fShoulderAngle: lerp(0.18, 0.62, k),
        fElbowAngle: lerp(0.86, 1.56, k),
        bShoulderAngle: -0.18,
        bElbowAngle: 1.12,
        choreoVfx: k > 0.4 ? 'edd_cola_prop' : undefined,
        expression: 'neutral',
      };
    }
    if (t < 0.34) {
      // Opens & sips cola calmly
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: -0.14,
        fShoulderAngle: 1.02,
        fElbowAngle: 1.78,
        bShoulderAngle: -0.16,
        bElbowAngle: 1.16,
        choreoVfx: 'edd_cola_prop',
        expression: 'neutral',
      };
    }
    if (t < 0.48) {
      // Tosses cola can cleanly upward
      const k = Math.sin(clamp01((t - 0.34) / 0.14) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06,
        headTilt: -0.08,
        fShoulderAngle: 0.92 + k * 0.65,
        fElbowAngle: 1.2 - k * 0.72,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.56,
        choreoVfx: 'select_edd_cola_toss',
        expression: 'smirk',
      };
    }
    if (t < 0.7) {
      // Quick controlled kickboxing strike while cola can is airborne
      const k = clamp01((t - 0.48) / 0.22);
      const strike = Math.sin(k * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.14 + strike * 0.1,
        headTilt: -0.05,
        fShoulderAngle: 0.44 + strike * 1.18,
        fElbowAngle: 1.84 - strike * 1.58,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.94,
        fHipAngle: 0.52,
        fKneeAngle: -0.48,
        bHipAngle: -0.46,
        bKneeAngle: -0.16,
        choreoVfx: 'select_edd_cola_toss',
        expression: 'determined',
      };
    }
    if (t < 0.84) {
      // Clean catch + confident smile
      const k = clamp01((t - 0.7) / 0.14);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06,
        headTilt: -0.04,
        fShoulderAngle: lerp(0.86, 0.56, k),
        fElbowAngle: lerp(1.18, 1.56, k),
        bShoulderAngle: -0.18,
        bElbowAngle: 1.72,
        choreoVfx: 'edd_cola_prop',
        expression: 'playful_smile',
      };
    }
    // Settle cleanly into Kickboxing Guard
    const k = clamp01((t - 0.84) / 0.16);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.06, 0.14, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.56, 0.42, k),
      fElbowAngle: lerp(1.56, 1.84, k),
      bShoulderAngle: -0.18,
      bElbowAngle: 1.94,
      fHipAngle: 0.46,
      fKneeAngle: -0.44,
      bHipAngle: -0.42,
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }
  // ---------- 9. TOM — COLD KNOCKOUT ----------
  if (charId === 'tom') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.14 + breathe * 0.012,
        headTilt: -0.05,
        fShoulderAngle: 0.44 + breathe * 0.02,
        fElbowAngle: 1.9,
        bShoulderAngle: -0.16,
        bElbowAngle: 2.0,
        fHipAngle: 0.46,
        fKneeAngle: -0.44 - breathe * 0.018,
        bHipAngle: -0.42,
        bKneeAngle: -0.16,
        expression: 'cold_confident',
      };
    }
    if (t < 0.2) {
      // Calmly adjusts headphones around neck
      const k = Math.sin(clamp01(t / 0.2) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.02,
        headTilt: -0.02,
        fShoulderAngle: 0.56 + k * 0.22,
        fElbowAngle: 1.92,
        bShoulderAngle: 0.04 - k * 0.14,
        bElbowAngle: 1.84,
        expression: 'cold_confident',
      };
    }
    if (t < 0.36) {
      // Tightens gloves / fists
      const k = Math.sin(clamp01((t - 0.2) / 0.16) * Math.PI);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.05,
        headTilt: -0.04,
        fShoulderAngle: 0.42 + k * 0.14,
        fElbowAngle: 1.72,
        bShoulderAngle: 0.16 - k * 0.12,
        bElbowAngle: 1.66,
        expression: 'cold_confident',
      };
    }
    if (t < 0.68) {
      // Controlled shadowboxing: Jab -> Cross -> Hook
      const k = clamp01((t - 0.36) / 0.32);
      const jab = k < 0.33 ? Math.sin(clamp01(k / 0.33) * Math.PI) : 0;
      const cross = k >= 0.33 && k < 0.66 ? Math.sin(clamp01((k - 0.33) / 0.33) * Math.PI) : 0;
      const hook = k >= 0.66 ? Math.sin(clamp01((k - 0.66) / 0.34) * Math.PI) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.14 + (jab * 0.06 + cross * 0.14 + hook * 0.1),
        headTilt: -0.05,
        fShoulderAngle: 0.44 + jab * 1.16 + hook * 1.02,
        fElbowAngle: 1.88 - jab * 1.6 - hook * 0.68,
        bShoulderAngle: -0.16 + cross * 1.56,
        bElbowAngle: 2.0 - cross * 1.72,
        fHipAngle: 0.52,
        fKneeAngle: -0.48,
        bHipAngle: -0.46,
        bKneeAngle: -0.16,
        choreoVfx: 'select_tom_boxing',
        expression: 'determined',
      };
    }
    if (t < 0.84) {
      // Stops abruptly with cold unimpressed expression
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: -0.06,
        fShoulderAngle: 0.28,
        fElbowAngle: 1.44,
        bShoulderAngle: -0.16,
        bElbowAngle: 1.52,
        fHipAngle: 0.38,
        fKneeAngle: -0.32,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        expression: 'cold_confident',
      };
    }
    // Raises Boxing Guard and settles
    const k = clamp01((t - 0.84) / 0.16);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.04, 0.14, k),
      headTilt: -0.05,
      fShoulderAngle: lerp(0.28, 0.44, k),
      fElbowAngle: lerp(1.44, 1.9, k),
      bShoulderAngle: -0.16,
      bElbowAngle: lerp(1.52, 2.0, k),
      fHipAngle: lerp(0.38, 0.46, k),
      fKneeAngle: lerp(-0.32, -0.44, k),
      bHipAngle: lerp(-0.36, -0.42, k),
      bKneeAngle: -0.16,
      expression: 'cold_confident',
    };
  }
  // ---------- 10. MATT — MIRROR CHAMPION ----------
  if (charId === 'matt') {
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.14 + breathe * 0.014,
        headTilt: -0.04,
        fShoulderAngle: 0.44 + breathe * 0.024,
        fElbowAngle: 1.88,
        bShoulderAngle: -0.16,
        bElbowAngle: 1.96,
        fHipAngle: 0.46,
        fKneeAngle: -0.44 - breathe * 0.02,
        bHipAngle: -0.42,
        bKneeAngle: -0.16,
        expression: 'smirk',
      };
    }
    if (t < 0.16) {
      // Quick confident steps in
      const k = clamp01(t / 0.16);
      const step = Math.sin(k * Math.PI * 2);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: lerp(-26, 0, k),
        torsoLean: 0.08,
        fShoulderAngle: 0.28 + step * 0.1,
        fElbowAngle: 1.48,
        bShoulderAngle: -0.14 - step * 0.1,
        bElbowAngle: 1.54,
        fHipAngle: 0.22 + step * 0.28,
        fKneeAngle: -0.18 - Math.max(0, step) * 0.2,
        bHipAngle: -0.2 - step * 0.28,
        bKneeAngle: -0.14,
        expression: 'smirk',
      };
    }
    if (t < 0.36) {
      // Pulls out small handheld mirror, checks appearance, confident smile & raised chin
      const chin = clamp01((t - 0.26) / 0.1);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.02,
        headTilt: lerp(-0.02, -0.1, chin),
        fShoulderAngle: 0.92,
        fElbowAngle: 1.04,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.44,
        choreoVfx: 'select_matt_mirror',
        expression: 'playful_smile',
      };
    }
    if (t < 0.46) {
      // Puts mirror away briskly
      const k = clamp01((t - 0.36) / 0.1);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.02, 0.12, k),
        headTilt: -0.04,
        fShoulderAngle: lerp(0.92, 0.44, k),
        fElbowAngle: lerp(1.04, 1.86, k),
        bShoulderAngle: -0.16,
        bElbowAngle: 1.92,
        expression: 'smirk',
      };
    }
    if (t < 0.78) {
      // Fast shadowboxing: Jab -> Cross -> Hook -> Backfist
      const k = clamp01((t - 0.46) / 0.32);
      const jab = k < 0.25 ? Math.sin(clamp01(k / 0.25) * Math.PI) : 0;
      const cross = k >= 0.25 && k < 0.5 ? Math.sin(clamp01((k - 0.25) / 0.25) * Math.PI) : 0;
      const hook = k >= 0.5 && k < 0.75 ? Math.sin(clamp01((k - 0.5) / 0.25) * Math.PI) : 0;
      const backfist = k >= 0.75 ? Math.sin(clamp01((k - 0.75) / 0.25) * Math.PI) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.14 + (jab * 0.06 + cross * 0.14 + hook * 0.1 - backfist * 0.06),
        headTilt: -0.04,
        fShoulderAngle: 0.44 + jab * 1.18 + hook * 1.02 + backfist * 1.38,
        fElbowAngle: 1.86 - jab * 1.58 - hook * 0.72 - backfist * 1.15,
        bShoulderAngle: -0.16 + cross * 1.58,
        bElbowAngle: 1.94 - cross * 1.66,
        fHipAngle: 0.5,
        fKneeAngle: -0.46,
        bHipAngle: -0.44,
        bKneeAngle: -0.16,
        choreoVfx: 'matt_mirror_aura',
        expression: 'determined',
      };
    }
    // Short agile footwork shuffle into Boxing Guard
    const k = clamp01((t - 0.78) / 0.22);
    const hop = Math.sin(k * Math.PI) * 14;
    return {
      ...DEFAULT_POSE,
      hipOffsetX: Math.sin(k * Math.PI) * 12,
      airLiftY: -hop * 0.4,
      torsoLean: 0.14,
      headTilt: -0.04,
      fShoulderAngle: 0.44,
      fElbowAngle: 1.88,
      bShoulderAngle: -0.16,
      bElbowAngle: 1.96,
      fHipAngle: 0.46,
      fKneeAngle: -0.44,
      bHipAngle: -0.42,
      bKneeAngle: -0.16,
      expression: 'smirk',
    };
  }
  if (charId === 'tord') {
    // Tord Selected Animation — Tactical Readiness (cosmetic only; NO pistol, NO Red Leader)
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.12 + breathe * 0.01,
        headTilt: -0.04,
        fShoulderAngle: 0.44,
        fElbowAngle: 1.88,
        bShoulderAngle: -0.16,
        bElbowAngle: 1.94,
        fHipAngle: 0.44,
        fKneeAngle: -0.4,
        bHipAngle: -0.4,
        bKneeAngle: -0.16,
        expression: 'cold_confident',
      };
    }
    if (t < 0.18) {
      // Stands naturally, hands relaxed
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.01,
        headTilt: breathe * 0.015,
        fShoulderAngle: 0.18,
        fElbowAngle: 0.96,
        bShoulderAngle: -0.14,
        bElbowAngle: 0.98,
        fHipAngle: 0.2,
        fKneeAngle: -0.1,
        bHipAngle: -0.18,
        bKneeAngle: -0.08,
        expression: 'cold_confident',
      };
    }
    if (t < 0.36) {
      // Adjusts sleeves of red hoodie
      const k = clamp01((t - 0.18) / 0.18);
      const adj = Math.sin(k * Math.PI * 2) * 0.14;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.03,
        headTilt: -0.03,
        fShoulderAngle: 0.62 + adj,
        fElbowAngle: 1.76,
        bShoulderAngle: 0.12 - adj,
        bElbowAngle: 1.66,
        fHipAngle: 0.28,
        fKneeAngle: -0.18,
        bHipAngle: -0.24,
        bKneeAngle: -0.12,
        expression: 'cold_confident',
      };
    }
    if (t < 0.72) {
      // Brief controlled Combat Sambo warm-up: short punch -> elbow motion -> defensive arm movement
      const k = clamp01((t - 0.36) / 0.36);
      const punch = k < 0.34 ? Math.sin(clamp01(k / 0.34) * Math.PI) : 0;
      const elbow = k >= 0.34 && k < 0.68 ? Math.sin(clamp01((k - 0.34) / 0.34) * Math.PI) : 0;
      const parry = k >= 0.68 ? Math.sin(clamp01((k - 0.68) / 0.32) * Math.PI) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.12 + punch * 0.1 + elbow * 0.08,
        headTilt: -0.04,
        fShoulderAngle: 0.44 + punch * 1.12 + elbow * 0.76 + parry * 0.42,
        fElbowAngle: 1.88 - punch * 1.62 + elbow * 0.38,
        bShoulderAngle: -0.16 + parry * 0.92,
        bElbowAngle: 1.94 - parry * 0.82,
        fHipAngle: 0.44,
        fKneeAngle: -0.4,
        bHipAngle: -0.4,
        bKneeAngle: -0.16,
        choreoVfx: 'tord_sambo_arc',
        expression: 'determined',
      };
    }
    // Stops abruptly, cold confident look, settles into normal Combat Sambo fighting stance
    const k = clamp01((t - 0.72) / 0.28);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.14, 0.12, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.62, 0.44, k),
      fElbowAngle: lerp(1.76, 1.88, k),
      bShoulderAngle: -0.16,
      bElbowAngle: 1.94,
      fHipAngle: 0.44,
      fKneeAngle: -0.4,
      bHipAngle: -0.4,
      bKneeAngle: -0.16,
      expression: 'cold_confident',
    };
  }
  if (charId === 'pikaloli') {
    // PikaLoli Selected Animation — Pika's Ready! (cosmetic only; NO knife, NO red eyes, NO Yandere)
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + breathe * 0.012,
        headTilt: 0.03,
        fShoulderAngle: 0.44 + breathe * 0.02,
        fElbowAngle: 1.84,
        bShoulderAngle: -0.2,
        bElbowAngle: 1.9,
        fHipAngle: 0.42,
        fKneeAngle: -0.36,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        choreoVfx: 'pikaloli_pixel_stars',
        expression: 'playful_smile',
      };
    }
    if (t < 0.22) {
      const k = clamp01(t / 0.22);
      return {
        ...DEFAULT_POSE,
        alpha: lerp(0.15, 1, k),
        airLiftY: lerp(-24, 0, k),
        fShoulderAngle: lerp(0.3, 1.32, k),
        fElbowAngle: lerp(1.5, 0.78, k),
        bShoulderAngle: -0.26,
        bElbowAngle: 1.4,
        choreoVfx: 'pikaloli_select_flash',
        expression: 'playful_smile',
      };
    }
    if (t < 0.46) {
      const wave = Math.sin((t - 0.22) * 24) * 0.24;
      return {
        ...DEFAULT_POSE,
        headTilt: 0.08,
        fShoulderAngle: 1.38 + wave,
        fElbowAngle: 0.82,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.42,
        choreoVfx: 'pikaloli_pixel_stars',
        expression: 'playful_smile',
      };
    }
    if (t < 0.74) {
      // Crisp punch & kick warm-up
      const k = clamp01((t - 0.46) / 0.28);
      const punch = k < 0.5 ? Math.sin((k / 0.5) * Math.PI) : 0;
      const kick = k >= 0.5 ? Math.sin(((k - 0.5) / 0.5) * Math.PI) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + punch * 0.1 - kick * 0.08,
        fShoulderAngle: 0.44 + punch * 1.15,
        fElbowAngle: 1.84 - punch * 1.62,
        bShoulderAngle: -0.2,
        bElbowAngle: 1.9,
        fHipAngle: 0.42 + kick * 1.15,
        fKneeAngle: -0.36 + kick * 0.34,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        choreoVfx: 'pikaloli_pixel_stars',
        expression: 'playful_smile',
      };
    }
    const k = clamp01((t - 0.74) / 0.26);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.14, 0.1, k),
      headTilt: 0.03,
      fShoulderAngle: lerp(0.8, 0.44, k),
      fElbowAngle: lerp(1.4, 1.84, k),
      bShoulderAngle: -0.2,
      bElbowAngle: 1.9,
      fHipAngle: 0.42,
      fKneeAngle: -0.36,
      bHipAngle: -0.36,
      bKneeAngle: -0.14,
      choreoVfx: 'pikaloli_pixel_stars',
      expression: 'playful_smile',
    };
  }
  if (charId === 'girlfriend') {
    // Girlfriend Selected Animation — Infernal Confidence (cosmetic only; NO Demonic Awakening)
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + breathe * 0.012,
        headTilt: -0.02,
        fShoulderAngle: 0.4 + breathe * 0.02,
        fElbowAngle: 1.84,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.9,
        fHipAngle: 0.42,
        fKneeAngle: -0.36,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        choreoVfx: 'girlfriend_infernal_sparks',
        expression: 'smirk',
      };
    }
    if (t < 0.24) {
      // Sits on speakers
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -24,
        torsoLean: -0.04,
        headTilt: Math.sin(t * 20) * 0.05,
        fShoulderAngle: 0.26,
        fElbowAngle: 1.54,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.5,
        fHipAngle: 1.15,
        fKneeAngle: -1.15,
        bHipAngle: 1.05,
        bKneeAngle: -1.1,
        choreoVfx: 'girlfriend_speakers',
        expression: 'playful_smile',
      };
    }
    if (t < 0.46) {
      // Hop down + confident spin
      const k = clamp01((t - 0.24) / 0.22);
      const hopArc = Math.sin(k * Math.PI) * -26;
      return {
        ...DEFAULT_POSE,
        grounded: k > 0.88,
        airLiftY: lerp(-24, 0, k) + hopArc,
        torsoLean: lerp(-0.04, 0.1, k),
        fShoulderAngle: lerp(0.26, 0.86, k),
        fElbowAngle: lerp(1.54, 1.38, k),
        bShoulderAngle: -0.32,
        bElbowAngle: 1.48,
        fHipAngle: lerp(1.15, 0.42, k),
        fKneeAngle: lerp(-1.15, -0.36, k),
        bHipAngle: lerp(1.05, -0.36, k),
        bKneeAngle: lerp(-1.1, -0.14, k),
        selectSpinFactor: Math.sin(k * Math.PI) * 2,
        choreoVfx: 'girlfriend_speakers',
        expression: 'playful_smile',
      };
    }
    if (t < 0.74) {
      // Warm-up punch & kick combo
      const k = clamp01((t - 0.46) / 0.28);
      const punch = k < 0.5 ? Math.sin((k / 0.5) * Math.PI) : 0;
      const kick = k >= 0.5 ? Math.sin(((k - 0.5) / 0.5) * Math.PI) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + punch * 0.12 - kick * 0.1,
        fShoulderAngle: 0.42 + punch * 1.18,
        fElbowAngle: 1.84 - punch * 1.62,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.9,
        fHipAngle: 0.42 + kick * 1.18,
        fKneeAngle: -0.36 + kick * 0.34,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        choreoVfx: 'girlfriend_infernal_sparks',
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.74) / 0.26);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.14, 0.1, k),
      headTilt: -0.02,
      fShoulderAngle: lerp(0.84, 0.4, k),
      fElbowAngle: lerp(1.4, 1.84, k),
      bShoulderAngle: -0.22,
      bElbowAngle: 1.9,
      fHipAngle: 0.42,
      fKneeAngle: -0.36,
      bHipAngle: -0.36,
      bKneeAngle: -0.14,
      choreoVfx: 'girlfriend_infernal_sparks',
      expression: 'smirk',
    };
  }
  if (charId === 'boyfriend') {
    // Boyfriend Selected Animation — Rhythm Ready (cosmetic only; NO mic, NO transform, NO guitar)
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + breathe * 0.012,
        headTilt: -0.02,
        fShoulderAngle: 0.4 + breathe * 0.02,
        fElbowAngle: 1.82,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.88,
        fHipAngle: 0.42,
        fKneeAngle: -0.36,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'smirk',
      };
    }
    if (t < 0.28) {
      // Rhythmic bounce + fist tap
      const tap = Math.sin((t / 0.28) * Math.PI * 2) * 0.16;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: tap * 0.3,
        fShoulderAngle: 0.64 + tap,
        fElbowAngle: 1.62,
        bShoulderAngle: 0.18 - tap,
        bElbowAngle: 1.68,
        fHipAngle: 0.32,
        fKneeAngle: -0.24,
        bHipAngle: -0.3,
        bKneeAngle: -0.14,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'playful_smile',
      };
    }
    if (t < 0.64) {
      // Quick warm-up jab + high kick
      const k = clamp01((t - 0.28) / 0.36);
      const punch = k < 0.48 ? Math.sin((k / 0.48) * Math.PI) : 0;
      const kick = k >= 0.48 ? Math.sin(((k - 0.48) / 0.52) * Math.PI) : 0;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + punch * 0.12 - kick * 0.08,
        fShoulderAngle: 0.42 + punch * 1.18,
        fElbowAngle: 1.82 - punch * 1.62,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.88,
        fHipAngle: 0.42 + kick * 1.12,
        fKneeAngle: -0.36 + kick * 0.32,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        choreoVfx: 'boyfriend_sonic_sparks',
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.64) / 0.36);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.12, 0.1, k),
      headTilt: -0.02,
      fShoulderAngle: lerp(0.76, 0.4, k),
      fElbowAngle: lerp(1.52, 1.82, k),
      bShoulderAngle: -0.24,
      bElbowAngle: 1.88,
      fHipAngle: 0.42,
      fKneeAngle: -0.36,
      bHipAngle: -0.36,
      bKneeAngle: -0.14,
      choreoVfx: 'boyfriend_sonic_sparks',
      expression: 'smirk',
    };
  }

  if (charId === 'robert') {
    // Red Alert — turns sharply, draws pistol & aims, scans cautiously, holsters, enters fighting stance
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08 + breathe * 0.02,
        headTilt: -0.03 + breathe * 0.015,
        fShoulderAngle: 0.42,
        fElbowAngle: 1.72,
        bShoulderAngle: -0.28,
        bElbowAngle: 1.78,
        fHipAngle: 0.42,
        fKneeAngle: -0.34,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        choreoVfx: 'robert_red_blast_sparks',
        expression: 'smirk',
      };
    }
    if (t < 0.22) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: Math.sin(t * 26) * 0.08,
        fShoulderAngle: 0.28,
        fElbowAngle: 1.62,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.66,
        fHipAngle: 0.24,
        fKneeAngle: -0.12,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        expression: 'cold_confident',
      };
    }
    if (t < 0.74) {
      const scan = Math.sin(((t - 0.22) / 0.52) * Math.PI * 2) * 0.14;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.14,
        headTilt: scan * 0.5,
        fShoulderAngle: 1.56,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.32,
        bElbowAngle: 1.54,
        fHipAngle: 0.44,
        fKneeAngle: -0.32,
        bHipAngle: -0.38,
        bKneeAngle: -0.14,
        choreoVfx: 'robert_red_blast_sparks',
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.74) / 0.26);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.14, 0.08, k),
      headTilt: -0.02,
      fShoulderAngle: lerp(1.56, 0.42, k),
      fElbowAngle: lerp(0.06, 1.72, k),
      bShoulderAngle: -0.28,
      bElbowAngle: 1.78,
      fHipAngle: 0.42,
      fKneeAngle: -0.34,
      bHipAngle: -0.36,
      bKneeAngle: -0.14,
      choreoVfx: 'robert_red_blast_sparks',
      expression: 'smirk',
    };
  }

  if (charId === 'mitori') {
    // Green Mischief — cheeky bounce, playful knife spin, disappears cleanly into combat stance!
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + breathe * 0.02,
        headTilt: -0.04 + breathe * 0.015,
        fShoulderAngle: 0.44,
        fElbowAngle: 1.72,
        bShoulderAngle: -0.32,
        bElbowAngle: 1.78,
        fHipAngle: 0.42,
        fKneeAngle: -0.32,
        bHipAngle: -0.38,
        bKneeAngle: -0.16,
        choreoVfx: 'mitori_green_blast_sparks',
        expression: 'smirk',
      };
    }
    if (t < 0.2) {
      const k = clamp01(t / 0.2);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.08, 0.08, k),
        headTilt: 0.08,
        fShoulderAngle: lerp(0.32, 0.9, k),
        fElbowAngle: lerp(1.62, 0.95, k),
        bShoulderAngle: -0.28,
        bElbowAngle: 1.62,
        fHipAngle: 0.28,
        fKneeAngle: -0.18,
        bHipAngle: -0.28,
        bKneeAngle: -0.12,
        expression: 'playful_smile',
      };
    }
    if (t < 0.72) {
      const wave = Math.sin(((t - 0.2) / 0.52) * Math.PI * 3) * 0.34;
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08,
        headTilt: -0.06 + wave * 0.22,
        fShoulderAngle: 1.34 + wave,
        fElbowAngle: 0.32 + Math.abs(wave) * 0.4,
        bShoulderAngle: -0.42,
        bElbowAngle: 1.48,
        fHipAngle: 0.4,
        fKneeAngle: -0.28,
        bHipAngle: -0.36,
        bKneeAngle: -0.14,
        choreoVfx: 'mitori_green_blast_sparks',
        expression: 'smirk',
      };
    }
    const k = clamp01((t - 0.72) / 0.28);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.08, 0.1, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(1.22, 0.44, k),
      fElbowAngle: lerp(0.55, 1.72, k),
      bShoulderAngle: -0.32,
      bElbowAngle: 1.78,
      fHipAngle: 0.42,
      fKneeAngle: -0.32,
      bHipAngle: -0.38,
      bKneeAngle: -0.16,
      choreoVfx: 'mitori_green_blast_sparks',
      expression: 'smirk',
    };
  }

  if (charId === 'dillaw') {
    // Ready Crew — friendly wave -> light shadowboxing -> arm stretch -> serious athletic stance (NO tool!)
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.1 + breathe * 0.02,
        headTilt: -0.02 + breathe * 0.015,
        fShoulderAngle: 0.46,
        fElbowAngle: 1.7,
        bShoulderAngle: -0.3,
        bElbowAngle: 1.76,
        fHipAngle: 0.42,
        fKneeAngle: -0.32,
        bHipAngle: -0.38,
        bKneeAngle: -0.16,
        expression: 'determined',
      };
    }
    if (t < 0.26) {
      const wave = Math.sin((t / 0.26) * Math.PI * 2) * 0.24;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02,
        headTilt: 0.05,
        fShoulderAngle: 1.88 + wave,
        fElbowAngle: 0.72,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.56,
        fHipAngle: 0.24,
        fKneeAngle: -0.14,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        expression: 'playful_smile',
      };
    }
    if (t < 0.6) {
      const punch = Math.sin(((t - 0.26) / 0.34) * Math.PI * 4);
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.18,
        headTilt: -0.02,
        fShoulderAngle: 1.2 + punch * 0.34,
        fElbowAngle: punch > 0 ? 0.22 : 1.2,
        bShoulderAngle: 0.9 - punch * 0.32,
        bElbowAngle: punch < 0 ? 0.25 : 1.26,
        fHipAngle: 0.38,
        fKneeAngle: -0.28,
        bHipAngle: -0.34,
        bKneeAngle: -0.14,
        expression: 'determined',
      };
    }
    if (t < 0.8) {
      const k = clamp01((t - 0.6) / 0.2);
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: 0.02,
        fShoulderAngle: lerp(0.95, 1.48, Math.sin(k * Math.PI)),
        fElbowAngle: 0.48,
        bShoulderAngle: -0.22,
        bElbowAngle: 1.44,
        fHipAngle: 0.32,
        fKneeAngle: -0.22,
        bHipAngle: -0.3,
        bKneeAngle: -0.12,
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.8) / 0.2);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.04, 0.1, k),
      headTilt: -0.02,
      fShoulderAngle: lerp(0.9, 0.46, k),
      fElbowAngle: lerp(0.85, 1.7, k),
      bShoulderAngle: -0.3,
      bElbowAngle: 1.76,
      fHipAngle: 0.42,
      fKneeAngle: -0.32,
      bHipAngle: -0.38,
      bKneeAngle: -0.16,
      expression: 'determined',
    };
  }

  if (charId === 'pinku') {
    // The Sweet Imposter — waves happily -> playful fighting stance -> confident smile (NO knife!)
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.08 + breathe * 0.02,
        headTilt: 0.04 + breathe * 0.015,
        fShoulderAngle: 0.48,
        fElbowAngle: 1.72,
        bShoulderAngle: -0.32,
        bElbowAngle: 1.74,
        fHipAngle: 0.38,
        fKneeAngle: -0.28,
        bHipAngle: -0.34,
        bKneeAngle: -0.14,
        expression: 'playful_smile',
      };
    }
    if (t < 0.36) {
      const wave = Math.sin((t / 0.36) * Math.PI * 3) * 0.26;
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.03,
        headTilt: 0.07,
        fShoulderAngle: 2.02 + wave,
        fElbowAngle: 0.68,
        bShoulderAngle: -0.24,
        bElbowAngle: 1.54,
        fHipAngle: 0.24,
        fKneeAngle: -0.12,
        bHipAngle: -0.24,
        bKneeAngle: -0.1,
        expression: 'playful_smile',
      };
    }
    if (t < 0.72) {
      const k = clamp01((t - 0.36) / 0.36);
      const bounce = Math.sin(k * Math.PI) * -5;
      return {
        ...DEFAULT_POSE,
        airLiftY: bounce,
        torsoLean: lerp(-0.03, 0.14, k),
        headTilt: lerp(0.07, -0.02, k),
        fShoulderAngle: lerp(1.92, 0.56, k),
        fElbowAngle: lerp(0.7, 1.66, k),
        bShoulderAngle: lerp(-0.24, -0.34, k),
        bElbowAngle: 1.72,
        fHipAngle: lerp(0.24, 0.4, k),
        fKneeAngle: lerp(-0.12, -0.3, k),
        bHipAngle: lerp(-0.24, -0.36, k),
        bKneeAngle: -0.14,
        expression: 'playful_smile',
      };
    }
    const k = clamp01((t - 0.72) / 0.28);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.14, 0.08, k),
      headTilt: lerp(-0.02, 0.04, k),
      fShoulderAngle: lerp(0.56, 0.48, k),
      fElbowAngle: lerp(1.66, 1.72, k),
      bShoulderAngle: -0.32,
      bElbowAngle: 1.74,
      fHipAngle: 0.38,
      fKneeAngle: -0.28,
      bHipAngle: -0.34,
      bKneeAngle: -0.14,
      expression: 'playful_smile',
    };
  }

  if (charId === 'tabi') {
    // The Broken Ex — arms crossed w/ furious glare -> pause -> uncross, clench fists, fighting stance (NO knife!)
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.2 + breathe * 0.015,
        headTilt: -0.09 + breathe * 0.01,
        fShoulderAngle: 0.58,
        fElbowAngle: 2.02,
        bShoulderAngle: -0.34,
        bElbowAngle: 2.1,
        fHipAngle: 0.52,
        fKneeAngle: -0.42,
        bHipAngle: -0.46,
        bKneeAngle: -0.18,
        expression: 'determined',
      };
    }
    if (t < 0.46) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: -0.08,
        fShoulderAngle: 0.44,
        fElbowAngle: 2.02,
        bShoulderAngle: -0.3,
        bElbowAngle: 1.96,
        fHipAngle: 0.26,
        fKneeAngle: -0.14,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        expression: 'cold_confident',
      };
    }
    if (t < 0.76) {
      const k = clamp01((t - 0.46) / 0.3);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.04, 0.24, k),
        headTilt: lerp(-0.08, -0.1, k),
        fShoulderAngle: lerp(0.44, 0.62, k),
        fElbowAngle: lerp(2.02, 2.0, k),
        bShoulderAngle: lerp(-0.3, -0.36, k),
        bElbowAngle: lerp(1.96, 2.12, k),
        fHipAngle: lerp(0.26, 0.54, k),
        fKneeAngle: lerp(-0.14, -0.44, k),
        bHipAngle: lerp(-0.26, -0.48, k),
        bKneeAngle: -0.18,
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.76) / 0.24);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.24, 0.2, k),
      headTilt: lerp(-0.1, -0.09, k),
      fShoulderAngle: lerp(0.62, 0.58, k),
      fElbowAngle: lerp(2.0, 2.02, k),
      bShoulderAngle: -0.34,
      bElbowAngle: 2.1,
      fHipAngle: 0.52,
      fKneeAngle: -0.42,
      bHipAngle: -0.46,
      bKneeAngle: -0.18,
      expression: 'determined',
    };
  }

  if (charId === 'agoti') {
    // The Trapped Artist — arms crossed -> raises head w/ sarcastic grin -> opens arms w/ glitch -> fighting stance
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.18 + breathe * 0.016,
        headTilt: -0.04 + breathe * 0.01,
        fShoulderAngle: 0.46,
        fElbowAngle: 1.72,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.82,
        fHipAngle: 0.48,
        fKneeAngle: -0.44,
        bHipAngle: -0.46,
        bKneeAngle: -0.18,
        expression: 'smirk',
      };
    }
    if (t < 0.38) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.04,
        headTilt: t > 0.2 ? -0.02 : 0.14,
        fShoulderAngle: 0.44,
        fElbowAngle: 2.02,
        bShoulderAngle: -0.3,
        bElbowAngle: 1.96,
        fHipAngle: 0.26,
        fKneeAngle: -0.14,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        expression: 'smirk',
      };
    }
    if (t < 0.72) {
      const k = clamp01((t - 0.38) / 0.34);
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(-0.04, -0.08, k),
        headTilt: -0.05,
        fShoulderAngle: lerp(0.44, 0.92, k),
        fElbowAngle: lerp(2.02, 0.56, k),
        bShoulderAngle: lerp(-0.3, -0.78, k),
        bElbowAngle: lerp(1.96, 0.54, k),
        fHipAngle: 0.32,
        fKneeAngle: -0.18,
        bHipAngle: -0.3,
        bKneeAngle: -0.12,
        choreoVfx: 'agoti_glitch_sparks',
        expression: 'smirk',
      };
    }
    const k = clamp01((t - 0.72) / 0.28);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(-0.08, 0.18, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.92, 0.46, k),
      fElbowAngle: lerp(0.56, 1.72, k),
      bShoulderAngle: lerp(-0.78, -0.38, k),
      bElbowAngle: lerp(0.54, 1.82, k),
      fHipAngle: lerp(0.32, 0.48, k),
      fKneeAngle: lerp(-0.18, -0.44, k),
      bHipAngle: lerp(-0.3, -0.46, k),
      bKneeAngle: -0.18,
      choreoVfx: 'agoti_glitch_sparks',
      expression: 'smirk',
    };
  }

  if (charId === 'coverdp') {
    // The Investigator — adjusts fedora/gloves -> peeks at investigator notebook -> confident ready stance
    if (settled) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.12 + breathe * 0.016,
        headTilt: -0.04 + breathe * 0.01,
        fShoulderAngle: 0.38,
        fElbowAngle: 1.76,
        bShoulderAngle: -0.3,
        bElbowAngle: 1.84,
        fHipAngle: 0.44,
        fKneeAngle: -0.4,
        bHipAngle: -0.42,
        bKneeAngle: -0.16,
        expression: 'smirk',
      };
    }
    if (t < 0.26) {
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.02,
        headTilt: -0.06,
        fShoulderAngle: 0.68,
        fElbowAngle: 2.08,
        bShoulderAngle: -0.2,
        bElbowAngle: 1.56,
        fHipAngle: 0.28,
        fKneeAngle: -0.14,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        expression: 'smirk',
      };
    }
    if (t < 0.72) {
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        headTilt: 0.1,
        fShoulderAngle: 0.56,
        fElbowAngle: 1.62,
        bShoulderAngle: -0.16,
        bElbowAngle: 1.72,
        fHipAngle: 0.28,
        fKneeAngle: -0.16,
        bHipAngle: -0.26,
        bKneeAngle: -0.1,
        expression: 'determined',
      };
    }
    const k = clamp01((t - 0.72) / 0.28);
    return {
      ...DEFAULT_POSE,
      torsoLean: lerp(0.04, 0.12, k),
      headTilt: -0.04,
      fShoulderAngle: lerp(0.56, 0.38, k),
      fElbowAngle: lerp(1.62, 1.76, k),
      bShoulderAngle: lerp(-0.16, -0.3, k),
      bElbowAngle: lerp(1.72, 1.84, k),
      fHipAngle: lerp(0.28, 0.44, k),
      fKneeAngle: lerp(-0.16, -0.4, k),
      bHipAngle: lerp(-0.26, -0.42, k),
      bKneeAngle: -0.16,
      expression: 'smirk',
    };
  }

  // Return to established fighting stance
  const k = clamp01((t - 0.7) / 0.3);
  return {
    ...DEFAULT_POSE,
    torsoLean: lerp(-0.08, 0.1, k),
    headTilt: -0.03,
    fShoulderAngle: lerp(0.42, 0.34, k),
    fElbowAngle: lerp(1.58, 1.72, k),
    bShoulderAngle: -0.32,
    bElbowAngle: 1.72,
    choreoVfx: 'cosmic_aura',
    expression: 'determined',
  };
}

function getTargetPose(
  charId: CharacterId,
  animState: FighterAnimState,
  stateProgress: number,
  timeSec: number,
  moveId?: string,
  isExeVariant?: boolean,
  introVariantId?: string,
  victoryVariantId?: string,
  skinId?: SkinId
): PoseConfig {
  if (animState === 'intro') {
    return getIntroPose(charId, introVariantId, stateProgress, timeSec);
  }
  if (animState === 'victory') {
    return getVictoryPose(charId, victoryVariantId, stateProgress, timeSec, skinId);
  }

  const custom = getMoveChoreographyPose(
    charId,
    moveId,
    animState,
    stateProgress,
    Boolean(isExeVariant)
  );
  if (custom) return custom;

  const breathe = Math.sin(timeSec * 4.2);
  const walkCycle = Math.sin(timeSec * 11.5);
  const pulse = Math.sin(timeSec * 16) * 0.12;
  const strikeCurve = Math.sin(Math.min(1, stateProgress * 1.35) * Math.PI * 0.72);

  switch (animState) {
    case 'idle': {
      const beat = Math.sin(timeSec * (charId === 'boyfriend' ? 9.4 : charId === 'matt' ? 6.2 : charId === 'pikaloli' ? 5.6 : 4.2));
      const swayIdle =
        charId === 'exetior'
          ? -0.04
          : charId === 'shadow'
            ? 0.08
            : charId === 'sotaku'
              ? 0.2
              : charId === 'chara'
                ? 0.18
                : charId === 'betty'
                  ? 0.06
                  : charId === 'papyrus'
                    ? -0.02
                    : charId === 'tabi'
                      ? 0.2
                      : charId === 'agoti'
                        ? 0.18
                        : charId === 'coverdp'
                          ? 0.12
                          : charId === 'loid'
                        ? 0.14
                        : charId === 'edd' || charId === 'tom' || charId === 'matt' || charId === 'tord'
                          ? 0.14
                          : 0.1;
      return {
        ...DEFAULT_POSE,
        airLiftY:
          charId === 'exetior'
            ? -8 + breathe * 4
            : charId === 'boyfriend' || charId === 'pikaloli'
              ? -Math.abs(beat) * 4.5
              : 0,
        torsoLean: swayIdle + breathe * 0.018,
        headTilt:
          charId === 'boyfriend'
            ? beat * 0.045
            : charId === 'betty'
              ? 0.06 + breathe * 0.02
              : charId === 'tabi'
                ? -0.09
                : charId === 'agoti' || charId === 'coverdp'
                  ? -0.04
                  : -0.03,
        fShoulderAngle:
          (charId === 'exetior'
            ? 0.42
            : charId === 'tabi'
              ? 0.56
              : charId === 'agoti'
                ? 0.46
                : charId === 'coverdp'
                  ? 0.38
                  : charId === 'tom' || charId === 'matt'
                ? 0.46
                : charId === 'loid'
                  ? 0.34
                  : 0.32) +
          breathe * 0.035,
        fElbowAngle:
          charId === 'tabi'
            ? 2.02
            : charId === 'agoti'
              ? 1.72
              : charId === 'coverdp'
                ? 1.76
                : charId === 'tom' || charId === 'matt' || charId === 'edd' || charId === 'tord'
              ? 1.9
              : charId === 'loid'
                ? 1.78
                : 1.66,
        bShoulderAngle:
          charId === 'exetior'
            ? -0.38
            : charId === 'sotaku'
              ? -0.46
              : charId === 'tabi'
                ? -0.34
                : charId === 'agoti'
                  ? -0.38
                  : charId === 'coverdp'
                    ? -0.3
                    : charId === 'loid'
                  ? -0.22
                  : -0.28,
        bElbowAngle: charId === 'tabi' ? 2.1 : charId === 'agoti' ? 1.82 : charId === 'coverdp' ? 1.84 : charId === 'tom' || charId === 'matt' ? 1.98 : charId === 'loid' ? 1.92 : 1.56,
        fHipAngle: charId === 'sotaku' ? 0.56 : charId === 'tabi' ? 0.52 : charId === 'agoti' ? 0.48 : charId === 'coverdp' ? 0.44 : charId === 'loid' ? 0.46 : 0.42,
        fKneeAngle: (charId === 'sotaku' ? -0.58 : charId === 'tabi' ? -0.46 : charId === 'agoti' ? -0.44 : charId === 'coverdp' ? -0.4 : -0.44) - Math.abs(beat) * 0.04,
        bHipAngle: charId === 'sotaku' ? -0.52 : charId === 'tabi' || charId === 'agoti' ? -0.46 : charId === 'coverdp' || charId === 'loid' ? -0.42 : -0.38,
        bKneeAngle: -0.16 - Math.abs(beat) * 0.03,
        swordDrawn: false,
        knifeDrawn: charId === 'chara',
        knifeAngle: 0.45,
      };
    }
    case 'walk_forward':
      return {
        ...DEFAULT_POSE,
        airLiftY: charId === 'shadow' ? -4 : -Math.abs(walkCycle) * 5,
        torsoLean: charId === 'shadow' ? 0.34 : 0.22,
        fShoulderAngle: (charId === 'shadow' ? -0.5 : 0.38) - walkCycle * 0.18,
        fElbowAngle: charId === 'shadow' ? 0.95 : 1.72,
        bShoulderAngle: (charId === 'shadow' ? -0.62 : -0.22) + walkCycle * 0.18,
        bElbowAngle: charId === 'shadow' ? 0.85 : 1.86,
        fHipAngle: 0.24 + walkCycle * 0.48,
        fKneeAngle: -0.22 - Math.max(0, walkCycle) * 0.52,
        bHipAngle: -0.18 - walkCycle * 0.48,
        bKneeAngle: -0.22 - Math.max(0, -walkCycle) * 0.52,
        swordDrawn: false,
      };
    case 'walk_backward':
      return {
        ...DEFAULT_POSE,
        airLiftY: -Math.abs(walkCycle) * 3.5,
        torsoLean: 0.03,
        fShoulderAngle: 0.46 + walkCycle * 0.14,
        fElbowAngle: 1.78,
        bShoulderAngle: -0.16 - walkCycle * 0.14,
        bElbowAngle: 1.9,
        fHipAngle: 0.2 - walkCycle * 0.4,
        fKneeAngle: -0.24 - Math.max(0, -walkCycle) * 0.42,
        bHipAngle: -0.2 - walkCycle * 0.4,
        bKneeAngle: -0.22 - Math.max(0, walkCycle) * 0.42,
        swordDrawn: false,
      };
    case 'crouch':
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.3,
        fShoulderAngle: 0.32,
        fElbowAngle: 1.68,
        bShoulderAngle: -0.18,
        bElbowAngle: 1.84,
        fHipAngle: 1.12,
        fKneeAngle: -1.28,
        bHipAngle: 0.36,
        bKneeAngle: -1.22,
      };
    case 'jump':
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -10,
        torsoLean: 0.18,
        fShoulderAngle: 0.62,
        fElbowAngle: 1.52,
        bShoulderAngle: -0.48,
        bElbowAngle: 1.38,
        fHipAngle: 1.06,
        fKneeAngle: -1.36,
        bHipAngle: -0.28,
        bKneeAngle: -0.85,
      };
    case 'landing':
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.26,
        fShoulderAngle: 0.28,
        fElbowAngle: 1.56,
        bShoulderAngle: -0.3,
        bElbowAngle: 1.62,
        fHipAngle: 0.88,
        fKneeAngle: -1.08,
        bHipAngle: -0.32,
        bKneeAngle: -0.78,
      };
    case 'block':
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.06,
        fShoulderAngle: 0.82,
        fElbowAngle: 1.86,
        bShoulderAngle: 0.6,
        bElbowAngle: 1.9,
        fHipAngle: 0.56,
        fKneeAngle: -0.56,
        bHipAngle: -0.52,
        bKneeAngle: -0.18,
        swordDrawn: charId === 'sotaku',
        swordAngle: -1.48,
      };
    case 'charge':
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.1,
        headTilt: -0.08,
        fShoulderAngle: -0.38,
        fElbowAngle: 1.82 + pulse,
        bShoulderAngle: -0.56,
        bElbowAngle: 1.86 - pulse,
        fHipAngle: 0.62,
        fKneeAngle: -0.66,
        bHipAngle: -0.58,
        bKneeAngle: -0.32,
        flameHands: charId === 'loid' ? '#ef4444' : '#facc15',
      };
    case 'light_1':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 10 * strikeCurve,
        torsoLean: 0.24,
        fShoulderAngle: lerp(0.55, 1.36, strikeCurve),
        fElbowAngle: lerp(1.2, 0.08, strikeCurve),
        bShoulderAngle: -0.32,
        bElbowAngle: 1.68,
        fHipAngle: 0.62,
        fKneeAngle: -0.62,
        bHipAngle: -0.48,
        bKneeAngle: -0.14,
        swordDrawn: charId === 'sotaku',
        swordAngle: -0.08,
        slashArc:
          charId === 'sotaku'
            ? {
                radius: 76,
                startAngle: -0.9,
                endAngle: 0.5,
                color: '#f8fafc',
                glow: '#fde047',
                thickness: 6,
              }
            : undefined,
      };
    case 'light_2':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 14,
        torsoLean: charId === 'loid' ? -0.1 : 0.28,
        fShoulderAngle: charId === 'loid' ? 0.52 : lerp(0.65, 1.88, strikeCurve),
        fElbowAngle: charId === 'loid' ? 1.5 : 0.14,
        bShoulderAngle: charId === 'loid' ? -0.45 : -0.38,
        bElbowAngle: 1.55,
        fHipAngle: charId === 'loid' ? lerp(0.55, 1.5, strikeCurve) : 0.66,
        fKneeAngle: charId === 'loid' ? -0.1 : -0.66,
        bHipAngle: charId === 'loid' ? -0.2 : -0.5,
        bKneeAngle: -0.16,
        swordDrawn: charId === 'sotaku',
        swordAngle: -0.55,
        slashArc:
          charId === 'sotaku'
            ? {
                radius: 82,
                startAngle: 0.8,
                endAngle: -0.8,
                color: '#fef08a',
                glow: '#f59e0b',
                thickness: 7,
              }
            : undefined,
      };
    case 'light_3':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18,
        torsoLean: 0.3,
        fShoulderAngle: 1.38 + Math.sin(stateProgress * Math.PI * 3) * 0.26,
        fElbowAngle: 0.12,
        bShoulderAngle: 0.98 - Math.sin(stateProgress * Math.PI * 3) * 0.22,
        bElbowAngle: 0.42,
        fHipAngle: 0.7,
        fKneeAngle: -0.7,
        bHipAngle: -0.52,
        bKneeAngle: -0.14,
        swordDrawn: charId === 'sotaku',
        swordAngle: -0.25 + Math.sin(stateProgress * Math.PI * 3) * 0.55,
        flameHands: charId === 'loid' ? '#991b1b' : '#fef08a',
        slashArc: {
          radius: 86,
          startAngle: -1.1,
          endAngle: 0.85,
          color: charId === 'loid' ? '#ef4444' : '#fef08a',
          glow: charId === 'loid' ? '#7f1d1d' : '#facc15',
          thickness: 8,
        },
      };
    case 'light_finisher':
    case 'air_light':
      return {
        ...DEFAULT_POSE,
        grounded: animState !== 'air_light',
        airLiftY: animState === 'air_light' ? -12 : 0,
        hipOffsetX: 20,
        torsoLean: 0.36,
        fShoulderAngle: 1.5,
        fElbowAngle: 0.08,
        bShoulderAngle: -0.78,
        bElbowAngle: 0.92,
        fHipAngle: animState === 'air_light' ? 1.05 : 0.82,
        fKneeAngle: animState === 'air_light' ? -1.28 : -0.84,
        bHipAngle: -0.56,
        bKneeAngle: animState === 'air_light' ? -0.75 : -0.14,
        swordDrawn: charId === 'sotaku',
        swordAngle: 0.22,
        flameHands: charId === 'loid' ? '#dc2626' : '#fef08a',
        slashArc: {
          radius: 96,
          startAngle: -1.3,
          endAngle: 1.0,
          color: charId === 'loid' ? '#f87171' : '#ffffff',
          glow: charId === 'loid' ? '#dc2626' : '#facc15',
          thickness: 10,
        },
      };
    case 'heavy_1':
    case 'heavy_2':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 22 * strikeCurve,
        torsoLean: 0.34,
        fShoulderAngle: lerp(0.5, 1.46, strikeCurve),
        fElbowAngle: 0.08,
        bShoulderAngle: lerp(-0.35, 1.15, strikeCurve),
        bElbowAngle: 0.24,
        fHipAngle: 0.84,
        fKneeAngle: -0.86,
        bHipAngle: -0.58,
        bKneeAngle: -0.14,
        swordDrawn: charId === 'sotaku',
        swordAngle: animState === 'heavy_1' ? 0.08 : -0.42,
        flameHands: charId === 'loid' ? '#ef4444' : undefined,
        slashArc: {
          radius: 98,
          startAngle: -1.1,
          endAngle: 0.9,
          color: charId === 'loid' ? '#ef4444' : '#fde047',
          glow: charId === 'loid' ? '#450a0a' : '#f59e0b',
          thickness: 10,
        },
      };
    case 'heavy_finisher':
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -10,
        hipOffsetX: 22,
        torsoLean: -0.06,
        fShoulderAngle: 2.32,
        fElbowAngle: 0.22,
        bShoulderAngle: -0.78,
        bElbowAngle: 0.95,
        fHipAngle: 1.02,
        fKneeAngle: -1.24,
        bHipAngle: -0.38,
        bKneeAngle: -0.45,
        swordDrawn: charId === 'sotaku',
        swordAngle: -1.18,
        flameHands: charId === 'loid' ? '#dc2626' : '#facc15',
        slashArc: {
          radius: 108,
          startAngle: 0.9,
          endAngle: -1.6,
          color: charId === 'loid' ? '#f87171' : '#fef9c3',
          glow: charId === 'loid' ? '#dc2626' : '#eab308',
          thickness: 13,
        },
      };
    case 'throw_startup':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 12,
        torsoLean: 0.28,
        fShoulderAngle: 1.32,
        fElbowAngle: 0.22,
        bShoulderAngle: 1.14,
        bElbowAngle: 0.3,
        fHipAngle: 0.68,
        fKneeAngle: -0.68,
        bHipAngle: -0.46,
        bKneeAngle: -0.14,
        flameHands: charId === 'loid' ? '#ef4444' : '#f97316',
      };
    case 'throw_forward':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 18,
        torsoLean: 0.38,
        fShoulderAngle: 1.65,
        fElbowAngle: 0.12,
        bShoulderAngle: 1.45,
        bElbowAngle: 0.16,
        fHipAngle: 0.84,
        fKneeAngle: -0.84,
        bHipAngle: -0.56,
        bKneeAngle: -0.16,
        flameHands: charId === 'loid' ? '#ef4444' : '#f97316',
      };
    case 'throw_back':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -8,
        torsoLean: -0.32,
        headTilt: -0.18,
        fShoulderAngle: 2.48,
        fElbowAngle: 0.28,
        bShoulderAngle: 2.28,
        bElbowAngle: 0.32,
        fHipAngle: 0.56,
        fKneeAngle: -0.58,
        bHipAngle: -0.52,
        bKneeAngle: -0.22,
        flameHands: charId === 'loid' ? '#ef4444' : '#f97316',
      };
    case 'projectile':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 14,
        torsoLean: 0.22,
        fShoulderAngle: 1.38,
        fElbowAngle: 0.08,
        bShoulderAngle: 1.24,
        bElbowAngle: 0.12,
        fHipAngle: 0.68,
        fKneeAngle: -0.68,
        bHipAngle: -0.48,
        bKneeAngle: -0.14,
        swordDrawn: charId === 'sotaku',
        swordAngle: 0.05,
        flameHands: charId === 'loid' ? '#ef4444' : '#fde047',
        slashArc:
          charId === 'sotaku'
            ? {
                radius: 90,
                startAngle: -1.1,
                endAngle: 0.9,
                color: '#fef9c3',
                glow: '#facc15',
                thickness: 10,
              }
            : undefined,
      };
    case 'special_neutral':
    case 'special_forward':
    case 'assist':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: 0.38,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.06,
        bShoulderAngle: -0.82,
        bElbowAngle: 0.92,
        fHipAngle: 0.9,
        fKneeAngle: -0.92,
        bHipAngle: -0.62,
        bKneeAngle: -0.14,
        swordDrawn: charId === 'sotaku',
        swordAngle: 0.18,
        flameHands: charId === 'loid' ? '#ef4444' : '#fb923c',
        slashArc: {
          radius: 108,
          startAngle: -1.25,
          endAngle: 0.95,
          color:
            animState === 'special_forward' && charId === 'sotaku'
              ? '#fb923c'
              : charId === 'loid'
                ? '#ef4444'
                : '#fef08a',
          glow: charId === 'loid' ? '#7f1d1d' : '#f59e0b',
          thickness: 12,
        },
      };
    case 'special_back':
      if (charId === 'shadow') {
        // Shadow Chaos Control: raises one hand presenting the glowing faceted GREEN Chaos Emerald above his palm!
        return {
          ...DEFAULT_POSE,
          hipOffsetX: -4,
          torsoLean: -0.06,
          headTilt: -0.04,
          fShoulderAngle: 1.68,
          fElbowAngle: 0.46,
          bShoulderAngle: -0.32,
          bElbowAngle: 1.24,
          fHipAngle: 0.34,
          fKneeAngle: -0.28,
          bHipAngle: -0.32,
          bKneeAngle: -0.16,
          flameHands: '#22c55e',
          choreoVfx: 'chaos_control',
          expression: 'determined',
        };
      }
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -12,
        torsoLean: -0.18,
        fShoulderAngle: 1.42,
        fElbowAngle: 0.24,
        bShoulderAngle: -0.48,
        bElbowAngle: 1.15,
        fHipAngle: 0.34,
        fKneeAngle: -0.46,
        bHipAngle: -0.64,
        bKneeAngle: -0.24,
        swordDrawn: charId === 'sotaku',
        swordAngle: -0.48,
        flameHands: charId === 'loid' ? '#7e22ce' : '#38bdf8',
        slashArc: {
          radius: 102,
          startAngle: -1.3,
          endAngle: 1.1,
          color: charId === 'loid' ? '#a855f7' : '#7dd3fc',
          glow: charId === 'loid' ? '#581c87' : '#0284c7',
          thickness: 11,
        },
      };
    case 'special_down':
    case 'tag_guard':
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.06,
        fShoulderAngle: 0.95,
        fElbowAngle: 1.44,
        bShoulderAngle: 0.62,
        bElbowAngle: 1.56,
        fHipAngle: 0.66,
        fKneeAngle: -0.74,
        bHipAngle: -0.56,
        bKneeAngle: -0.22,
        swordDrawn: charId === 'sotaku',
        swordAngle: -1.42,
        flameHands: charId === 'loid' ? '#dc2626' : '#fef08a',
        slashArc: {
          radius: 112,
          startAngle: -Math.PI,
          endAngle: Math.PI * 0.4,
          color: charId === 'loid' ? '#ef4444' : '#fef9c3',
          glow: charId === 'loid' ? '#7f1d1d' : '#facc15',
          thickness: 10,
        },
      };
    case 'special_up':
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -22,
        torsoLean: -0.14,
        fShoulderAngle: 2.68,
        fElbowAngle: 0.14,
        bShoulderAngle: -0.65,
        bElbowAngle: 1.12,
        fHipAngle: 1.24,
        fKneeAngle: -1.44,
        bHipAngle: -0.28,
        bKneeAngle: -0.42,
        swordDrawn: charId === 'sotaku',
        swordAngle: -1.55,
        flameHands: charId === 'loid' ? '#ef4444' : '#a855f7',
        slashArc: {
          radius: 110,
          startAngle: 0.4,
          endAngle: -2.1,
          color: charId === 'loid' ? '#f87171' : '#e0f2fe',
          glow: charId === 'loid' ? '#dc2626' : '#38bdf8',
          thickness: 12,
        },
      };
    case 'super_1':
    case 'super_2':
    case 'super_3':
    case 'tag_combo':
    case 'divine_zero':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 22,
        torsoLean: 0.32,
        fShoulderAngle: 1.52 + Math.sin(stateProgress * Math.PI * 6) * 0.42,
        fElbowAngle: 0.14,
        bShoulderAngle: 1.2 - Math.sin(stateProgress * Math.PI * 6) * 0.36,
        bElbowAngle: 0.26,
        fHipAngle: 0.84,
        fKneeAngle: -0.86,
        bHipAngle: -0.58,
        bKneeAngle: -0.18,
        swordDrawn: charId === 'sotaku',
        swordAngle: -0.2 + Math.sin(stateProgress * Math.PI * 6) * 0.9,
        flameHands: charId === 'loid' ? '#ef4444' : '#fde047',
        slashArc: {
          radius: 124,
          startAngle: -1.8,
          endAngle: 1.4,
          color:
            animState === 'super_3' || animState === 'divine_zero'
              ? '#ffffff'
              : charId === 'loid'
                ? '#ef4444'
                : '#fde047',
          glow: charId === 'loid' ? '#b91c1c' : '#f59e0b',
          thickness: 15,
        },
      };
    case 'awakening':
      return {
        ...DEFAULT_POSE,
        torsoLean: -0.16,
        headTilt: -0.18,
        fShoulderAngle: 2.25,
        fElbowAngle: 0.65,
        bShoulderAngle: -1.25,
        bElbowAngle: 0.85,
        fHipAngle: 0.58,
        fKneeAngle: -0.62,
        bHipAngle: -0.54,
        bKneeAngle: -0.22,
        morphClaws: charId === 'betty',
        akumuAssist: charId === 'betty',
        knifeDrawn: charId === 'chara',
        knifeAngle: -0.95,
        knifeScale: 1.25,
        knifeGlow: '#dc2626',
        boneDrawn: charId === 'papyrus',
        boneAngle: -1.1,
        boneScale: 1.4,
        boneGlow: '#38bdf8',
        sinisterExpression: charId === 'chara',
        expression: charId === 'papyrus' ? 'nyeh_laugh' : undefined,
        flameHands:
          charId === 'loid'
            ? '#ef4444'
            : charId === 'betty'
              ? '#ec4899'
              : charId === 'chara'
                ? '#dc2626'
                : charId === 'papyrus'
                  ? '#38bdf8'
                  : '#fde047',
      };
    case 'assist':
      return {
        ...DEFAULT_POSE,
        hipOffsetX: 24,
        torsoLean: 0.38,
        fShoulderAngle: 1.52,
        fElbowAngle: 0.08,
        scytheDrawn: charId === 'betty',
        scytheAngle: 0.15,
        knifeDrawn: charId === 'chara',
        knifeAngle: 0.12,
        knifeScale: 1.18,
        knifeGlow: '#dc2626',
        boneDrawn: charId === 'papyrus',
        boneAngle: -0.25,
        boneScale: 1.25,
        boneGlow: '#fb923c',
        morphClaws: charId === 'betty',
        akumuAssist: charId === 'betty',
        flameHands:
          charId === 'betty'
            ? '#ec4899'
            : charId === 'chara'
              ? '#dc2626'
              : charId === 'papyrus'
                ? '#fb923c'
                : undefined,
      };
    case 'tag_guard':
      return {
        ...DEFAULT_POSE,
        torsoLean: 0.04,
        fShoulderAngle: 0.95,
        fElbowAngle: 1.44,
        bShoulderAngle: 0.62,
        bElbowAngle: 1.56,
        akumuAssist: charId === 'betty',
        morphClaws: charId === 'betty',
        knifeDrawn: charId === 'chara',
        knifeAngle: -1.35,
        boneDrawn: charId === 'papyrus',
        boneAngle: -1.35,
        boneGlow: '#fb923c',
        flameHands:
          charId === 'loid' || charId === 'chara'
            ? '#dc2626'
            : charId === 'betty'
              ? '#ec4899'
              : charId === 'papyrus'
                ? '#fb923c'
                : '#fef08a',
      };
    case 'hit': {
      const recoil = 1 - clamp01(stateProgress * 0.72);
      return {
        ...DEFAULT_POSE,
        hipOffsetX: -16 * recoil,
        torsoLean: -0.22 - 0.16 * recoil,
        headTilt: -0.18 - 0.14 * recoil,
        fShoulderAngle: 0.2 + 0.15 * recoil,
        fElbowAngle: 0.8 + 0.25 * recoil,
        bShoulderAngle: -0.58 - 0.16 * recoil,
        bElbowAngle: 0.72,
        fHipAngle: 0.34,
        fKneeAngle: -0.46,
        bHipAngle: -0.48,
        bKneeAngle: -0.34,
      };
    }
    case 'knockdown':
    case 'defeat':
      return {
        ...DEFAULT_POSE,
        grounded: false,
        floorRestY: 16,
        hipOffsetX: -10,
        torsoLean: -1.46,
        headTilt: -0.16,
        fShoulderAngle: 2.38,
        fElbowAngle: 0.58,
        bShoulderAngle: -0.22,
        bElbowAngle: 0.2,
        fHipAngle: 1.98,
        fKneeAngle: -1.48,
        bHipAngle: 1.56,
        bKneeAngle: -0.06,
      };
    case 'recovery':
      return {
        ...DEFAULT_POSE,
        torsoLean: lerp(0.32, 0.12, stateProgress),
        fHipAngle: lerp(0.95, 0.44, stateProgress),
        fKneeAngle: lerp(-1.12, -0.42, stateProgress),
        bHipAngle: lerp(-0.18, -0.4, stateProgress),
        bKneeAngle: lerp(-0.78, -0.14, stateProgress),
      };
    case 'tag_entry':
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -12 * (1 - stateProgress),
        torsoLean: 0.22,
        fShoulderAngle: 0.65,
        fElbowAngle: 1.48,
        bShoulderAngle: -0.38,
        bElbowAngle: 1.62,
        fHipAngle: 0.85,
        fKneeAngle: -1.05,
        bHipAngle: -0.35,
        bKneeAngle: -0.45,
        akumuAssist: charId === 'betty',
      };
    case 'tag_exit':
      return {
        ...DEFAULT_POSE,
        grounded: false,
        airLiftY: -14,
        hipOffsetX: -16,
        torsoLean: -0.16,
        fShoulderAngle: 0.52,
        fElbowAngle: 1.54,
        bShoulderAngle: -0.48,
        bElbowAngle: 1.25,
        fHipAngle: 0.72,
        fKneeAngle: -1.18,
        bHipAngle: -0.42,
        bKneeAngle: -0.55,
      };
    default:
      return DEFAULT_POSE;
  }
}

export interface FighterRenderParams {
  characterId: CharacterId;
  skinId: SkinId;
  animState: FighterAnimState;
  stateProgress: number;
  timeSec: number;
  isTransformed: boolean;
  exeShieldActive: boolean;
  lightningShieldActive?: boolean;
  nightmareShieldActive?: boolean;
  genocideShieldActive?: boolean;
  greatShieldActive?: boolean;
  chaosShieldActive?: boolean;
  chaosCounterActive?: boolean;
  luminousBarrierActive: boolean;
  lightCounterActive: boolean;
  hitFlash: boolean;
  facing: 1 | -1;
  moveId?: string;
  isExeVariant?: boolean;
  introVariantId?: string;
  victoryVariantId?: string;
  frozenType?: 'temporal' | 'frost' | 'chaos' | null;
  prevAnimState?: FighterAnimState | null;
  blendAlpha?: number;
  // Preview-only Character Select fields (never used by CombatEngine)
  selectPreviewMode?: boolean;
  selectProgress?: number;
  selectSettled?: boolean;
  mimickedCharacterId?: CharacterId | null;
  mimicGreenTint?: boolean;
}

/**
 * Draws a tapered, cel-shaded anatomical segment (quadrilateral with rounded joint caps)
 * instead of flat uniform-thickness lines.
 */
function drawTaperedSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r1: number,
  r2: number,
  fill: string,
  outline = '#09090b'
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const ang = Math.atan2(dy, dx);
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);

  ctx.beginPath();
  ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
  ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
  ctx.arc(x2, y2, r2, ang + Math.PI / 2, ang - Math.PI / 2, true);
  ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
  ctx.arc(x1, y1, r1, ang - Math.PI / 2, ang + Math.PI / 2, true);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.1;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export const FIGHTER_CANVAS_WIDTH = 720;
export const FIGHTER_CANVAS_HEIGHT = 600;
export const FIGHTER_ORIGIN_Y = 0.8;

export function renderFighterToContext(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: FighterRenderParams
) {
  ctx.clearRect(0, 0, width, height);

  const skin = getSkinAsset(params.characterId, params.skinId);
  const p = skin.palette;
  const isCoverdp = params.characterId === 'coverdp';
  const isCoverdpKaylen = isCoverdp && params.skinId === 'kaylen';
  const isIdentityAnim = Boolean(
    params.selectPreviewMode ||
      params.animState === 'intro' ||
      params.animState === 'victory'
  );
  const mimicTargetId: CharacterId | null =
    isCoverdp &&
    !isIdentityAnim &&
    params.mimickedCharacterId &&
    params.mimickedCharacterId !== 'coverdp'
      ? params.mimickedCharacterId
      : null;
  const combatCharId: CharacterId = mimicTargetId ?? params.characterId;
  const isMimicGreen = Boolean(isCoverdp && !isIdentityAnim && (mimicTargetId || params.mimicGreenTint));
  const mimicGreenPrimary = '#22c55e';
  const mimicGreenBright = '#4ade80';
  const mimicGreenLight = '#86efac';
  const mimicGreenDeep = '#15803d';
  const mimicGreenOutline = '#052e16';

  const rawPose = params.selectPreviewMode
    ? getSelectPreviewPose(
        params.characterId,
        params.selectProgress ?? 0,
        params.timeSec,
        Boolean(params.selectSettled)
      )
    : getTargetPose(
        combatCharId,
        params.animState,
        params.stateProgress,
        params.timeSec,
        params.moveId,
        params.isExeVariant,
        params.introVariantId,
        params.victoryVariantId,
        mimicTargetId ? 'default' : params.skinId
      );
  const basePose =
    params.prevAnimState &&
    params.blendAlpha !== undefined &&
    params.blendAlpha < 1
      ? blendPoses(
          getTargetPose(combatCharId, params.prevAnimState, 0.85, params.timeSec),
          rawPose,
          params.blendAlpha
        )
      : rawPose;
  const pose = isMimicGreen
    ? {
        ...basePose,
        swordGlow: basePose.swordGlow ? mimicGreenBright : undefined,
        knifeGlow: basePose.knifeGlow ? mimicGreenBright : undefined,
        scytheGlow: basePose.scytheGlow ? mimicGreenBright : undefined,
        boneGlow: basePose.boneGlow ? mimicGreenBright : undefined,
        flameHands: basePose.flameHands ? mimicGreenPrimary : undefined,
        slashArc: basePose.slashArc
          ? { ...basePose.slashArc, color: mimicGreenLight, glow: mimicGreenPrimary }
          : undefined,
        secondaryArc: basePose.secondaryArc
          ? { ...basePose.secondaryArc, color: mimicGreenBright, glow: mimicGreenDeep }
          : undefined,
      }
    : basePose;

  const isLoid = params.characterId === 'loid';
  const isSotaku = params.characterId === 'sotaku';
  const isBetty = params.characterId === 'betty';
  const isChara = params.characterId === 'chara';
  const isPapyrus = params.characterId === 'papyrus';
  const isShadow = params.characterId === 'shadow';
  const isShadowSuper = isShadow && params.isTransformed;
  const isShadic = isShadow && params.skinId === 'shadic';
  const isExetior = params.characterId === 'exetior';
  // Combat weapon-owner flags follow CoverDP's mimicked target during combat while keeping his own body/outfit/head!
  const wIsSotaku = combatCharId === 'sotaku';
  const wIsBetty = combatCharId === 'betty';
  const wIsChara = combatCharId === 'chara';
  const wIsPapyrus = combatCharId === 'papyrus';
  const wIsShadow = combatCharId === 'shadow';
  const wIsTord = combatCharId === 'tord';
  const wIsPikaLoli = combatCharId === 'pikaloli';
  const wIsBoyfriend = combatCharId === 'boyfriend';
  const wIsRobert = combatCharId === 'robert';
  const wIsMitori = combatCharId === 'mitori';
  const wIsDillaw = combatCharId === 'dillaw';
  const wIsPinku = combatCharId === 'pinku';
  const wIsTabi = combatCharId === 'tabi';
  const isExetiorSuper = isExetior && params.isTransformed;
  const isExetiorSonic = isExetior && params.skinId === 'sonic';
  const isSuperExetiorGold = isExetiorSuper && !isExetiorSonic;
  const isDarkSuperSonic = isExetiorSuper && isExetiorSonic;
  const isEdd = params.characterId === 'edd';
  const isEddPower = isEdd && params.isTransformed;
  const isEddExeSkin = isEdd && params.skinId === 'exe';
  const eddPowerPrimary = isEddExeSkin ? '#991b1b' : '#16a34a';
  const eddPowerAccent = isEddExeSkin ? '#dc2626' : '#22c55e';
  const eddPowerGlove = isEddExeSkin ? '#7f1d1d' : '#eab308';
  const eddPowerLight = isEddExeSkin ? '#fca5a5' : '#86efac';
  const isTom = params.characterId === 'tom';
  const isTomDemon = isTom && params.isTransformed;
  const tomDemonSkin = '#6c4396';
  const tomDemonLight = '#c084fc';
  const tomDemonDark = '#3f2261';
  const isMatt = params.characterId === 'matt';
  const isMattDemon = isMatt && params.isTransformed;
  const mattDemonLight = '#e879f9';
  const mattDemonCrimson = '#f43f5e';
  const isTord = params.characterId === 'tord';
  // Cosmetic Red Leader visual during Win 3 window only (never touches Transform Gauge)
  const isTordWinLeader =
    isTord && params.victoryVariantId === 'tord_v3' && params.stateProgress > 0.12 && params.stateProgress < 0.84;
  const isTordRedLeader = isTord && (params.isTransformed || isTordWinLeader);
  const tordRLRed = '#b91c1c';
  const tordRLSteel = '#64748b';
  const tordDualMechArms =
    isTordRedLeader &&
    (params.skinId === 'street_fighter' || params.skinId === 'champion');
  const tordPistolDrawn =
    wIsTord &&
    !params.isTransformed &&
    !params.selectPreviewMode &&
    (params.moveId === 'tord_sp_neu' ||
      params.moveId === 'tord_sp_down' ||
      ((params.moveId === 'tord_super_1' || params.moveId === 'tord_super_2') &&
        params.stateProgress >= 0.56 &&
        params.stateProgress <= 0.84) ||
      (params.moveId === 'tord_super_3' &&
        params.stateProgress >= 0.52 &&
        params.stateProgress <= 0.78));
  const isPikaLoli = params.characterId === 'pikaloli';
  const isPikaLoliWinYandere =
    isPikaLoli &&
    params.victoryVariantId === 'pikaloli_v3' &&
    params.stateProgress > 0.1 &&
    params.stateProgress < 0.92;
  const isPikaLoliYandere = isPikaLoli && (params.isTransformed || isPikaLoliWinYandere);
  const pikaCrimsonShieldEyes =
    isPikaLoli && params.exeShieldActive && !params.selectPreviewMode;
  const pikaRedEyes = isPikaLoliYandere || pikaCrimsonShieldEyes;
  // STRICT RULE: PikaLoli's knife appears ONLY during Yandere Activated transformation or Win 3 (never in normal form, combos, intro, select anim, or Wins 1-2)
  const pikaKnifeDrawn =
    ((wIsPikaLoli && (params.isTransformed || isPikaLoliWinYandere)) ||
      (isPikaLoli && isPikaLoliYandere)) &&
    !params.selectPreviewMode &&
    !isIdentityAnim;
  const isGirlfriend = params.characterId === 'girlfriend';
  const isGirlfriendWinDemonic =
    isGirlfriend &&
    params.victoryVariantId === 'girlfriend_v3' &&
    params.stateProgress > 0.08 &&
    params.stateProgress < 0.94;
  // STRICT RULE: Demonic Awakening horns/eyes/aura appear ONLY during transformation or Win 3 (EXE Shield uses glowing crimson eyes + aura dome without horns)
  const isGirlfriendDemonic = isGirlfriend && (params.isTransformed || isGirlfriendWinDemonic);
  const gfExeShieldEyes =
    isGirlfriend && params.exeShieldActive && !params.selectPreviewMode;
  const gfRedEyes = isGirlfriendDemonic || gfExeShieldEyes;
  const isBoyfriend = params.characterId === 'boyfriend';
  const bfForm: 'super' | 'psycho' | 'demon' | 'electric_neo' =
    params.skinId === 'timeskip'
      ? 'psycho'
      : params.skinId === 'ydc'
        ? 'demon'
        : params.skinId === 'pokeboy' || params.skinId === 'neojayden'
          ? 'electric_neo'
          : 'super';
  const isBoyfriendWinTransformed =
    isBoyfriend &&
    params.victoryVariantId === 'boyfriend_v3' &&
    params.stateProgress > 0.08 &&
    params.stateProgress < 0.94;
  const isBoyfriendTransformed = isBoyfriend && (params.isTransformed || isBoyfriendWinTransformed);
  const isBfSuper = isBoyfriendTransformed && bfForm === 'super';
  const isBfPsycho = isBoyfriendTransformed && bfForm === 'psycho';
  const isBfDemon = isBoyfriendTransformed && bfForm === 'demon';
  const isBfElectricNeo = isBoyfriendTransformed && bfForm === 'electric_neo';
  // STRICT PROP RULE 1: Microphone appears briefly ONLY during Sonic Boom & BF: Final Beat (never idle/walk/combos/throw/select/win)
  const bfMicDrawn =
    wIsBoyfriend &&
    !params.selectPreviewMode &&
    ((params.moveId === 'boyfriend_projectile' || params.moveId === 'boyfriend_sp_neu')
      ? params.stateProgress >= 0.14 && params.stateProgress <= 0.72
      : params.moveId === 'boyfriend_super_3' &&
        params.stateProgress >= 0.34 &&
        params.stateProgress <= 0.84);
  // STRICT PROP RULE 2: Electric Guitar appears ONLY for Electric Neo (pokeboy/neojayden) when transformed during EXE Specials & EXE Ultimate
  const bfGuitarDrawn =
    (isBfElectricNeo || (wIsBoyfriend && isMimicGreen && params.isTransformed)) &&
    !params.selectPreviewMode &&
    Boolean(
      params.moveId &&
        (params.moveId.startsWith('boyfriend_exe_') || params.moveId === 'boyfriend_exe_ultimate')
    );
  const bfAccentHex = isBfSuper
    ? '#facc15'
    : isBfPsycho || isBfDemon
      ? '#ef4444'
      : isBfElectricNeo
        ? '#22d3ee'
        : '#38bdf8';
  const isRobert = params.characterId === 'robert';
  const isRobertWinTrueForm =
    isRobert &&
    params.victoryVariantId === 'robert_v3' &&
    params.stateProgress > 0.08 &&
    params.stateProgress < 0.94;
  const isRobertTrueForm = isRobert && (params.isTransformed || isRobertWinTrueForm);
  const robertRedEyes =
    isRobertTrueForm || (isRobert && params.exeShieldActive && !params.selectPreviewMode);
  // STRICT WEAPON RULE: Robert's pistol NEVER appears in True Form, Idle, Walk, Block, or non-gun strikes!
  const robertPistolDrawn =
    wIsRobert &&
    !isRobertTrueForm &&
    !params.isTransformed &&
    (params.selectPreviewMode
      ? !params.selectSettled && (params.selectProgress ?? 0) >= 0.22 && (params.selectProgress ?? 0) <= 0.74
      : params.animState === 'intro'
        ? params.stateProgress >= 0.24 && params.stateProgress <= 0.72
        : params.animState === 'victory'
          ? params.victoryVariantId === 'robert_v2' &&
            params.stateProgress >= 0.18 &&
            params.stateProgress <= 0.76
          : Boolean(
              params.moveId &&
                (params.moveId === 'robert_l4' ||
                  params.moveId === 'robert_h4' ||
                  params.moveId === 'robert_al2' ||
                  params.moveId === 'robert_fthrow' ||
                  params.moveId === 'robert_projectile' ||
                  params.moveId.startsWith('robert_sp_') ||
                  params.moveId.startsWith('robert_super_') ||
                  params.moveId === 'robert_assist' ||
                  params.moveId === 'robert_tag_combo')
            ));
  const isMitori = params.characterId === 'mitori';
  const isMitoriWinTrueForm =
    isMitori &&
    params.victoryVariantId === 'mitori_v3' &&
    params.stateProgress > 0.08 &&
    params.stateProgress < 0.94;
  const isMitoriTrueForm = isMitori && (params.isTransformed || isMitoriWinTrueForm);
  // Half Transformed activates ONLY temporarily during Mitori's Lv3 Ultimate (Green Psycho Rampage)
  const isMitoriHalfTransformed =
    isMitori &&
    !isMitoriTrueForm &&
    params.moveId === 'mitori_super_3' &&
    params.stateProgress >= 0.08 &&
    params.stateProgress <= 0.92;
  const mitoriGreenEyes =
    isMitoriTrueForm || (isMitori && params.exeShieldActive && !params.selectPreviewMode);
  // STRICT WEAPON RULE: Mitori's knife NEVER appears in True Form, Half Transformed, Idle, Walk, Block, non-knife strikes, mitori_super_3, or settled select preview!
  const mitoriKnifeDrawn =
    wIsMitori &&
    !isMitoriTrueForm &&
    !isMitoriHalfTransformed &&
    !params.isTransformed &&
    (params.selectPreviewMode
      ? !params.selectSettled && (params.selectProgress ?? 0) >= 0.2 && (params.selectProgress ?? 0) <= 0.72
      : params.animState === 'intro'
        ? params.stateProgress >= 0.22 && params.stateProgress <= 0.72
        : params.animState === 'victory'
          ? params.victoryVariantId === 'mitori_v1' &&
            params.stateProgress >= 0.16 &&
            params.stateProgress <= 0.74
          : Boolean(
              params.moveId &&
                (params.moveId === 'mitori_l4' ||
                  params.moveId === 'mitori_h4' ||
                  params.moveId === 'mitori_al2' ||
                  params.moveId === 'mitori_fthrow' ||
                  params.moveId === 'mitori_sp_neutral' ||
                  params.moveId === 'mitori_sp_back' ||
                  params.moveId === 'mitori_sp_down' ||
                  params.moveId === 'mitori_super_1' ||
                  params.moveId === 'mitori_super_2' ||
                  params.moveId === 'mitori_assist' ||
                  params.moveId === 'mitori_tag_combo')
            ));
  const isDillaw = params.characterId === 'dillaw';
  // Full Power keeps Dillaw's EXACT original body/outfit/hair with golden electrical aura & glowing eyes (NO physical transformation!)
  const isDillawFullPower = isDillaw && params.isTransformed;
  const dillawGoldEyes =
    isDillawFullPower || (isDillaw && params.exeShieldActive && !params.selectPreviewMode);
  // STRICT WEAPON RULE: Dillaw's improvised tactical tool appears ONLY during designated tool strikes, Tool Toss, Tactical Counter, Tool Breaker, Supers 1/2/3, Crew Assist & Win 3!
  const dillawToolDrawn =
    wIsDillaw &&
    (params.selectPreviewMode
      ? false
      : params.animState === 'intro'
        ? false
        : params.animState === 'victory'
          ? params.victoryVariantId === 'dillaw_v3' &&
            params.stateProgress >= 0.18 &&
            params.stateProgress <= 0.72
          : Boolean(
              params.moveId &&
                (params.moveId === 'dillaw_l4' ||
                  params.moveId === 'dillaw_h4' ||
                  params.moveId === 'dillaw_al2' ||
                  params.moveId === 'dillaw_fthrow' ||
                  params.moveId === 'dillaw_projectile' ||
                  params.moveId === 'dillaw_sp_neutral' ||
                  params.moveId === 'dillaw_exe_sp_neutral' ||
                  params.moveId === 'dillaw_sp_back' ||
                  params.moveId === 'dillaw_sp_up' ||
                  params.moveId === 'dillaw_super_1' ||
                  params.moveId === 'dillaw_super_2' ||
                  params.moveId === 'dillaw_super_3' ||
                  params.moveId === 'dillaw_assist')
            ));
  const isPinku = params.characterId === 'pinku';
  const isPinkuWinYangire =
    isPinku &&
    params.animState === 'victory' &&
    (params.victoryVariantId === 'pinku_v3' ||
      (params.victoryVariantId === 'pinku_v4' && params.stateProgress < 0.52));
  // Yangire Activated keeps Pinku's EXACT original body/outfit/hair with glowing crimson eyes, wide smile & dark pink/crimson aura (NO physical mutation!)
  const isPinkuYangire = isPinku && (params.isTransformed || isPinkuWinYangire);
  const pinkuCrimsonEyes =
    isPinkuYangire || (isPinku && params.exeShieldActive && !params.selectPreviewMode);
  // STRICT KNIFE RULE:
  // - Yangire Activated: knife visibly held during idle, stance & combat animations (and Win 3 / early Win 4).
  // - Normal Form: STRICTLY NO knife in idle, walk, crouch, block, intro, normal wins, select preview, or non-knife attacks!
  //   Knife appears ONLY in l4, h4, al2, projectile, sp_neutral, sp_up, super_1, super_2, super_3, assist, tag_combo.
  const pinkuKnifeDrawn =
    wIsPinku &&
    (params.selectPreviewMode
      ? false
      : isPinkuYangire || (isMimicGreen && params.isTransformed && !isIdentityAnim)
        ? true
        : params.animState === 'intro' || params.animState === 'victory'
          ? false
          : Boolean(
              params.moveId &&
                (params.moveId === 'pinku_l4' ||
                  params.moveId === 'pinku_h4' ||
                  params.moveId === 'pinku_al2' ||
                  params.moveId === 'pinku_projectile' ||
                  params.moveId === 'pinku_sp_neutral' ||
                  params.moveId === 'pinku_sp_up' ||
                  params.moveId === 'pinku_super_1' ||
                  params.moveId === 'pinku_super_2' ||
                  params.moveId === 'pinku_super_3' ||
                  params.moveId === 'pinku_assist' ||
                  params.moveId === 'pinku_tag_combo')
            ));
  const isTabi = params.characterId === 'tabi';
  const isTabiWinGenocide =
    isTabi &&
    params.animState === 'victory' &&
    (params.victoryVariantId === 'tabi_v3' || params.victoryVariantId === 'tabi_v4');
  // Ultimate Genocide keeps Tabi's EXACT recognizable base design on both skins with completely black empty eyes & dark energy!
  const isTabiGenocide = isTabi && (params.isTransformed || isTabiWinGenocide);
  const tabiHollowEyes = isTabiGenocide;
  const isAgoti = params.characterId === 'agoti';
  const isAgotiGreen = isAgoti && params.skinId === 'anasxagoti';
  const agotiAccent = isAgotiGreen ? '#1ea055' : '#c02b30';
  const agotiHoodieMain = isAgotiGreen ? '#1ea055' : '#a92429';
  const agotiHoodieDark = isAgotiGreen ? '#146c3a' : '#7f1a1e';
  const agotiStripeCol = isAgotiGreen ? '#dce7e0' : '#e5e7eb';
  const isAgotiWinVoid =
    isAgoti &&
    params.animState === 'victory' &&
    params.victoryVariantId === 'agoti_v3';
  const isAgotiVoid = isAgoti && (params.isTransformed || isAgotiWinVoid);
  // STRICT TABI KNIFE RULE:
  // - Select preview / intro / normal wins (v1, v2) / v4: NO knife.
  // - Win 3 (Hollow Stare): knife visibly held & slowly lowered.
  // - Ultimate Genocide (combat/idle): knife visibly held (hidden briefly after projectile release).
  // - Normal Form: ONLY on l4, h4, al2, super_1, super_2, super_3, assist, tag_combo, or early projectile/sp_neutral draw (<0.52).
  const tabiKnifeDrawn =
    wIsTabi &&
    (params.selectPreviewMode || params.animState === 'intro'
      ? false
      : params.animState === 'victory'
        ? params.victoryVariantId === 'tabi_v3'
        : isTabiGenocide || (isMimicGreen && params.isTransformed && !isIdentityAnim)
          ? !(
              (params.moveId === 'tabi_projectile' ||
                params.moveId === 'tabi_sp_neutral' ||
                params.moveId === 'tabi_exe_sp_neutral') &&
              params.stateProgress >= 0.52
            )
          : Boolean(
              params.moveId &&
                (params.moveId === 'tabi_l4' ||
                  params.moveId === 'tabi_h4' ||
                  params.moveId === 'tabi_al2' ||
                  params.moveId === 'tabi_super_1' ||
                  params.moveId === 'tabi_super_2' ||
                  params.moveId === 'tabi_super_3' ||
                  params.moveId === 'tabi_assist' ||
                  params.moveId === 'tabi_tag_combo' ||
                  ((params.moveId === 'tabi_projectile' ||
                    params.moveId === 'tabi_sp_neutral') &&
                    params.stateProgress < 0.52))
            ));
  // Exact colors matching attached references: Default / Super Exetior / Sonic / Dark Super Sonic
  const exFur = isSuperExetiorGold
    ? '#fde047'
    : isDarkSuperSonic
      ? '#141824'
      : '#0a254d';
  const exFurLight = isSuperExetiorGold
    ? '#fef9c3'
    : isDarkSuperSonic
      ? '#2d3548'
      : '#1e467d';
  const exFurDark = isSuperExetiorGold
    ? '#ca8a04'
    : isDarkSuperSonic
      ? '#080a10'
      : '#051329';
  const exSkin = isDarkSuperSonic ? '#a7b8c0' : '#fce0c8';
  const exSkinDark = isDarkSuperSonic ? '#7c8e99' : '#e2b698';
  const exShoe = isDarkSuperSonic ? '#7f1d1d' : '#dc2626';
  const shadowFur = isShadowSuper
    ? isShadic
      ? '#fde047'
      : '#f6de92'
    : isShadic
      ? '#1e46b0'
      : '#15151a';
  const shadowFurLight = isShadowSuper
    ? isShadic
      ? '#fef9c3'
      : '#fff6c9'
    : isShadic
      ? '#4f82f7'
      : '#3e3f4a';
  const shadowFurDark = isShadowSuper
    ? isShadic
      ? '#ca8a04'
      : '#c2973b'
    : isShadic
      ? '#0f2561'
      : '#09090d';
  const shadowStripe = '#dc2626';
  const shadowStripeHi = '#ff4d57';
  const shadowMuzzle = isShadic ? '#f7c37c' : '#f7ba65';
  const shadowMuzzleDark = isShadic ? '#d9984c' : '#d18c3c';
  const shadowBelly = isShadic ? shadowMuzzle : null;
  const isBettyTrueForm = isBetty && params.isTransformed;
  const isCharaTrueForm = isChara && params.isTransformed;
  const isPapyrusUnleashed = isPapyrus && params.isTransformed;
  const isCharaSinister =
    isCharaTrueForm ||
    Boolean(
      isChara &&
        (pose.sinisterExpression ||
          pose.expression === 'unsettling_smile' ||
          pose.expression === 'cold_genocide')
    );
  const cx = width * 0.5 - 8 + pose.hipOffsetX;
  const groundY = height >= 480 ? Math.round(height * FIGHTER_ORIGIN_Y) : height - 41;
  const thighLen = isPapyrus ? 42 : isLoid ? 39 : isShadow || isExetior ? 34 : isBetty || isChara ? 36 : 37;
  const shinLen = isPapyrus ? 42 : isLoid ? 39 : isShadow || isExetior ? 34 : isBetty || isChara ? 36 : 37;
  const fAnkleRelY =
    Math.cos(pose.fHipAngle) * thighLen + Math.cos(pose.fHipAngle + pose.fKneeAngle) * shinLen;
  const bAnkleRelY =
    Math.cos(pose.bHipAngle) * thighLen + Math.cos(pose.bHipAngle + pose.bKneeAngle) * shinLen;
  const lowestFootRelY = Math.max(fAnkleRelY, bAnkleRelY) + 7.5;

  const hipX = cx;
  const hipY =
    pose.floorRestY !== undefined
      ? groundY - pose.floorRestY
      : pose.grounded
        ? groundY - lowestFootRelY
        : groundY - lowestFootRelY + pose.airLiftY;

  const sway = Math.sin(params.timeSec * 3.8) * 3;
  const torsoLen = isPapyrus ? 59 : isLoid ? 58 : isBetty || isChara ? 50 : 52;
  const shoulderX = hipX + Math.sin(pose.torsoLean) * torsoLen;
  const shoulderY = hipY - Math.cos(pose.torsoLean) * torsoLen;

  ctx.save();
  if (pose.alpha !== undefined && pose.alpha < 1) {
    ctx.globalAlpha = pose.alpha;
  }
  if (pose.turnAway) {
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-cx, 0);
  }

  // Ground shadow (skip when airborne so it doesn't float with jumping sprite)
  if (pose.grounded || pose.floorRestY !== undefined) {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(
      cx,
      groundY + 3,
      pose.floorRestY !== undefined ? 64 : 42,
      9,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Grounded Girlfriend speaker rig matching reference image (locked to groundY so it never jumps with GF)
  if (pose.choreoVfx === 'girlfriend_speakers') {
    const speakerX = width * 0.5 - 8;
    const baseLine = groundY + 3;
    const centerW = 86;
    const centerH = 84;
    const cxLeft = speakerX - centerW / 2;
    const cyTop = baseLine - centerH;
    const pulse = Math.sin(params.timeSec * 14) * 1.4;

    ctx.save();
    // Contact shadow firmly beneath the full speaker array
    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.beginPath();
    ctx.ellipse(speakerX, baseLine, 84, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#09090b';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;

    // Angled left & right side speaker towers (two stacked circular dark woofers each)
    for (const side of [-1, 1] as const) {
      const innerX = speakerX + side * (centerW / 2 + 2);
      const outerX = speakerX + side * (centerW / 2 + 34);
      const topOuterY = baseLine - 56;
      const topInnerY = baseLine - 62;
      const depthTopY = baseLine - 66;
      // Side bevel panel
      ctx.fillStyle = '#363547';
      ctx.beginPath();
      ctx.moveTo(innerX, topInnerY);
      ctx.lineTo(innerX + side * 6, depthTopY);
      ctx.lineTo(innerX + side * 6, baseLine);
      ctx.lineTo(innerX, baseLine);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main front angled face
      ctx.fillStyle = '#4e4d62';
      ctx.beginPath();
      ctx.moveTo(innerX + side * 5, topInnerY - 2);
      ctx.lineTo(outerX, topOuterY);
      ctx.lineTo(outerX, baseLine - 1);
      ctx.lineTo(innerX + side * 3, baseLine);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Two stacked dark circular woofers
      for (const wyFrac of [0.3, 0.72]) {
        const wx = innerX + side * 20;
        const wy = topOuterY + (baseLine - topOuterY) * wyFrac;
        ctx.fillStyle = '#262430';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.ellipse(wx, wy, 10.2 + pulse * 0.35, 11.4 + pulse * 0.35, side * -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18161f';
        ctx.beginPath();
        ctx.ellipse(wx - side * 1.2, wy, 4.4, 4.9, side * -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.lineWidth = 2.6;
    }

    // Center wide slate blue-gray cabinet
    ctx.fillStyle = '#4e4d62';
    ctx.beginPath();
    ctx.moveTo(cxLeft + 3, cyTop);
    ctx.lineTo(cxLeft + centerW - 3, cyTop);
    ctx.lineTo(cxLeft + centerW, baseLine);
    ctx.lineTo(cxLeft, baseLine);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Two stacked horizontal rounded-rectangle speaker grilles with oval dustcaps
    for (const row of [0, 1]) {
      const gy = cyTop + 7 + row * 37;
      const gw = centerW - 18;
      const gh = 31;
      const gx = speakerX - gw / 2;
      ctx.fillStyle = '#262430';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(gx, gy, gw, gh, 12);
      ctx.fill();
      ctx.stroke();
      // Subtle rim groove
      ctx.strokeStyle = '#383647';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(gx + 3, gy + 3, gw - 6, gh - 6, 9);
      ctx.stroke();
      // Inner oval dustcap
      ctx.fillStyle = '#1d1b25';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(speakerX - 15 - pulse * 0.4, gy + 9 - pulse * 0.25, 30 + pulse * 0.8, 13 + pulse * 0.5, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Four small corner screw dots on center cabinet
    ctx.fillStyle = '#262430';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.4;
    for (const [sx, sy] of [
      [cxLeft + 6, cyTop + 6],
      [cxLeft + centerW - 6, cyTop + 6],
      [cxLeft + 6, baseLine - 6],
      [cxLeft + centerW - 6, baseLine - 6],
    ] as const) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // EXE Awakening Aura (Blue-and-white magical glow for Great Papyrus Unleashed, Golden electric for Super Shadow!)
  if (params.isTransformed) {
    const auraColor = isShadow
      ? 'rgba(250, 204, 21, 0.48)'
      : isDarkSuperSonic
        ? 'rgba(88, 28, 135, 0.52)'
        : isSuperExetiorGold
          ? 'rgba(250, 204, 21, 0.5)'
          : isPapyrus
            ? 'rgba(56, 189, 248, 0.42)'
            : isLoid || isChara
              ? 'rgba(220, 38, 38, 0.40)'
              : isBetty
                ? 'rgba(236, 72, 153, 0.42)'
                : isEdd
                  ? isEddExeSkin
                    ? 'rgba(220, 38, 38, 0.46)'
                    : 'rgba(34, 197, 94, 0.46)'
                  : isTom
                    ? 'rgba(147, 51, 234, 0.48)'
                    : isMatt
                      ? 'rgba(192, 132, 252, 0.5)'
                      : isMitori
                        ? 'rgba(34, 197, 94, 0.46)'
                        : isDillaw
                          ? 'rgba(250, 204, 21, 0.52)'
                          : isPinku
                            ? 'rgba(219, 39, 119, 0.52)'
                            : isTabi
                              ? 'rgba(24, 24, 27, 0.62)'
                              : isAgoti
                                ? isAgotiGreen
                                  ? 'rgba(30, 160, 85, 0.5)'
                                  : 'rgba(192, 43, 48, 0.52)'
                                : isCoverdp
                                  ? 'rgba(34, 197, 94, 0.48)'
                                  : 'rgba(250, 204, 21, 0.38)';
    const auraOuter = isDarkSuperSonic
      ? 'rgba(9, 6, 16, 0)'
      : isPapyrus
        ? 'rgba(248, 250, 252, 0)'
        : isLoid || isChara
          ? 'rgba(127, 29, 29, 0)'
          : isBetty
            ? 'rgba(24, 9, 20, 0)'
            : isEdd
              ? isEddExeSkin
                ? 'rgba(127, 29, 29, 0)'
                : 'rgba(20, 83, 45, 0)'
              : isTom || isMatt
                ? 'rgba(59, 7, 100, 0)'
                : isMitori || isCoverdp
                  ? 'rgba(20, 83, 45, 0)'
                  : isDillaw
                    ? 'rgba(202, 138, 4, 0)'
                    : isPinku
                      ? 'rgba(136, 19, 55, 0)'
                      : isTabi || isAgoti
                        ? 'rgba(9, 9, 11, 0)'
                        : 'rgba(254, 240, 138, 0)';
    const grad = ctx.createRadialGradient(hipX, hipY - 24, 14, hipX, hipY - 24, 98);
    grad.addColorStop(0, auraColor);
    grad.addColorStop(1, auraOuter);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 24, 78 + Math.sin(params.timeSec * 14) * 6, 114, 0, 0, Math.PI * 2);
    ctx.fill();

    // Super Shadow & Super Shadic jagged golden aura + crackling lightning arcs!
    if (isShadowSuper) {
      const auraIntensity = isShadic ? 1.15 : 0.85;
      ctx.save();
      ctx.translate(hipX, hipY - 34);
      // Outer spiky aura flame halo
      const flamePts = 14;
      ctx.fillStyle = isShadic ? 'rgba(254, 240, 138, 0.36)' : 'rgba(250, 204, 21, 0.24)';
      ctx.strokeStyle = isShadic ? 'rgba(253, 224, 71, 0.72)' : 'rgba(254, 240, 138, 0.5)';
      ctx.lineWidth = isShadic ? 2.4 : 1.6;
      ctx.beginPath();
      for (let i = 0; i <= flamePts * 2; i++) {
        const ang = (i / (flamePts * 2)) * Math.PI * 2 - Math.PI * 0.5;
        const isTip = i % 2 === 0;
        const wobble = Math.sin(params.timeSec * 16 + i * 1.9) * (isTip ? 9 : 4);
        const rx = (isTip ? 72 : 48) * auraIntensity + wobble;
        const ry = (isTip ? 104 : 74) * auraIntensity + wobble;
        const px = Math.cos(ang) * rx;
        const py = Math.sin(ang) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sharp crackling golden-white lightning arcs around body
      const boltCount = isShadic ? 6 : 4;
      for (let b = 0; b < boltCount; b++) {
        const seed = Math.floor(params.timeSec * 14) * 3.1 + b * 2.1;
        const baseAng = (b / boltCount) * Math.PI * 2 + Math.sin(seed) * 0.35;
        const sx0 = Math.cos(baseAng) * 34;
        const sy0 = Math.sin(baseAng) * 58;
        ctx.strokeStyle = isShadic ? '#fef9c3' : '#fde047';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 10;
        ctx.lineWidth = isShadic ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
        for (let seg = 1; seg <= 3; seg++) {
          const rStep = 34 + seg * (isShadic ? 15 : 11);
          const jitter = Math.sin(seed * 7.3 + seg * 4.1) * 14;
          const bx = Math.cos(baseAng) * rStep - Math.sin(baseAng) * jitter;
          const by = Math.sin(baseAng) * (rStep * 1.35) + Math.cos(baseAng) * jitter;
          ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // Super Exetior (radiant gold flames + crackling lightning + red/gold sparks)
    // Dark Super Sonic (swirling dark obsidian & purple-black smoky flame aura)
    if (isExetiorSuper) {
      ctx.save();
      ctx.translate(hipX, hipY - 34);
      const flamePts = isDarkSuperSonic ? 16 : 14;
      ctx.fillStyle = isDarkSuperSonic
        ? 'rgba(17, 12, 28, 0.56)'
        : 'rgba(253, 224, 71, 0.30)';
      ctx.strokeStyle = isDarkSuperSonic
        ? 'rgba(126, 34, 206, 0.72)'
        : 'rgba(254, 240, 138, 0.74)';
      ctx.lineWidth = isDarkSuperSonic ? 2.6 : 2.1;
      ctx.beginPath();
      for (let i = 0; i <= flamePts * 2; i++) {
        const ang = (i / (flamePts * 2)) * Math.PI * 2 - Math.PI * 0.5;
        const isTip = i % 2 === 0;
        const wobble = Math.sin(params.timeSec * (isDarkSuperSonic ? 12 : 16) + i * 2.1) * (isTip ? 11 : 5);
        const rx = (isTip ? 74 : 50) + wobble;
        const ry = (isTip ? 108 : 76) + wobble;
        const px = Math.cos(ang) * rx;
        const py = Math.sin(ang) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (isSuperExetiorGold) {
        for (let b = 0; b < 5; b++) {
          const seed = Math.floor(params.timeSec * 15) * 2.9 + b * 2.4;
          const baseAng = (b / 5) * Math.PI * 2 + Math.sin(seed) * 0.3;
          ctx.strokeStyle = b % 2 === 0 ? '#fef9c3' : '#fde047';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(baseAng) * 32, Math.sin(baseAng) * 54);
          for (let seg = 1; seg <= 3; seg++) {
            const rStep = 32 + seg * 14;
            const jitter = Math.sin(seed * 6.7 + seg * 3.9) * 13;
            ctx.lineTo(
              Math.cos(baseAng) * rStep - Math.sin(baseAng) * jitter,
              Math.sin(baseAng) * (rStep * 1.32) + Math.cos(baseAng) * jitter
            );
          }
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      } else {
        // Dark smoky wisps curling outward
        for (let w = 0; w < 6; w++) {
          const phase = (params.timeSec * 1.8 + w / 6) % 1;
          const a = (w / 6) * Math.PI * 2 + params.timeSec * 1.2;
          const wx = Math.cos(a) * (40 + phase * 34);
          const wy = Math.sin(a) * 44 - phase * 48;
          ctx.fillStyle = `rgba(10, 8, 18, ${(1 - phase) * 0.72})`;
          ctx.beginPath();
          ctx.arc(wx, wy, 10 + phase * 9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Demon Tom spiked tail + crackling purple lightning aura
    if (isTomDemon) {
      ctx.save();
      const sway = Math.sin(params.timeSec * 5.2) * 8;
      // Spiked thick purple dragon-demon tail curving behind
      ctx.fillStyle = tomDemonSkin;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(hipX - 10, hipY - 2);
      ctx.quadraticCurveTo(hipX - 58, hipY + 12 + sway * 0.4, hipX - 88, hipY - 34 + sway);
      ctx.quadraticCurveTo(hipX - 78, hipY - 12 + sway, hipX - 52, hipY + 24 + sway * 0.3);
      ctx.quadraticCurveTo(hipX - 24, hipY + 22, hipX - 4, hipY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tail ridge spikes
      ctx.fillStyle = tomDemonDark;
      for (let s = 0; s < 5; s++) {
        const u = 0.18 + s * 0.16;
        const sx = hipX - 12 - u * 72;
        const sy = hipY + 2 - u * u * 38 + Math.sin(u * Math.PI) * 14 + sway * u;
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy);
        ctx.lineTo(sx - 8, sy - 11);
        ctx.lineTo(sx + 4, sy - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Purple lightning arcs crackling around Demon Tom
      ctx.translate(hipX, hipY - 32);
      for (let b = 0; b < 4; b++) {
        const seed = Math.floor(params.timeSec * 14) * 3.1 + b * 2.1;
        const baseAng = (b / 4) * Math.PI * 2 + Math.sin(seed) * 0.35;
        ctx.strokeStyle = b % 2 === 0 ? '#f3e8ff' : tomDemonLight;
        ctx.shadowColor = '#9333ea';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(Math.cos(baseAng) * 32, Math.sin(baseAng) * 52);
        for (let seg = 1; seg <= 3; seg++) {
          const rStep = 32 + seg * 14;
          const jitter = Math.sin(seed * 6.5 + seg * 4.2) * 12;
          ctx.lineTo(
            Math.cos(baseAng) * rStep - Math.sin(baseAng) * jitter,
            Math.sin(baseAng) * (rStep * 1.3) + Math.cos(baseAng) * jitter
          );
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // Mirror Demon floating crystalline mirror shards & crimson-purple aura
    if (isMattDemon) {
      ctx.save();
      ctx.translate(hipX, hipY - 30);
      for (let i = 0; i < 6; i++) {
        const ang = params.timeSec * 2.1 + (i * Math.PI * 2) / 6;
        const sx = Math.cos(ang) * 64;
        const sy = Math.sin(ang) * 78;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang + 0.5);
        ctx.fillStyle = i % 2 === 0 ? '#e0f2fe' : '#e879f9';
        ctx.strokeStyle = i % 2 === 0 ? '#9333ea' : '#f43f5e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(6, 0);
        ctx.lineTo(0, 11);
        ctx.lineTo(-6, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Red Leader restrained crimson mechanical energy aura
    if (isTordRedLeader) {
      ctx.save();
      ctx.translate(hipX, hipY - 30);
      const auraGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 92);
      auraGrad.addColorStop(0, 'rgba(220, 38, 38, 0.36)');
      auraGrad.addColorStop(0.6, 'rgba(127, 29, 29, 0.22)');
      auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 98, 0, 0, Math.PI * 2);
      ctx.fill();
      if (params.skinId === 'exe') {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.82)';
        ctx.lineWidth = 1.8;
        for (let i = 0; i < 4; i++) {
          const ang = params.timeSec * 5 + i * 1.57;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 32, Math.sin(ang) * 44);
          ctx.lineTo(Math.cos(ang + 0.15) * 48, Math.sin(ang - 0.1) * 58);
          ctx.lineTo(Math.cos(ang - 0.08) * 62, Math.sin(ang + 0.12) * 70);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Yandere Activated crimson-pink Digital Corruption aura behind PikaLoli
    if (isPikaLoliYandere) {
      ctx.save();
      ctx.translate(hipX, hipY - 28);
      const yGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 96);
      yGrad.addColorStop(0, 'rgba(225, 29, 72, 0.42)');
      yGrad.addColorStop(0.55, 'rgba(236, 72, 153, 0.24)');
      yGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = yGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 98, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const px = Math.sin(params.timeSec * 6.5 + i * 1.4) * 52;
        const py = -62 + ((i * 22 + Math.floor(params.timeSec * 30)) % 124);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(225, 29, 72, 0.85)' : 'rgba(34, 211, 238, 0.72)';
        ctx.fillRect(px - 3, py - 3, 6, 6);
      }
      ctx.restore();
    }

    // Demonic Awakening crimson-black Infernal Aura behind Girlfriend
    if (isGirlfriendDemonic) {
      ctx.save();
      ctx.translate(hipX, hipY - 30);
      const gfGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, 108);
      gfGrad.addColorStop(0, 'rgba(220, 38, 38, 0.46)');
      gfGrad.addColorStop(0.5, 'rgba(127, 29, 29, 0.34)');
      gfGrad.addColorStop(0.82, 'rgba(15, 7, 10, 0.32)');
      gfGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gfGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 104, 0, 0, Math.PI * 2);
      ctx.fill();
      // Jagged dark-crimson infernal flame licks
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.0;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
        const wob = Math.sin(params.timeSec * 12 + i * 1.9) * 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 34, Math.sin(ang) * 58);
        ctx.quadraticCurveTo(
          Math.cos(ang + 0.16) * (54 + wob),
          Math.sin(ang - 0.12) * (76 + wob),
          Math.cos(ang - 0.08) * 64,
          Math.sin(ang) * (94 + wob) - 10
        );
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const ex = Math.sin(params.timeSec * 4.5 + i * 1.35) * 50;
        const ey = 46 - ((i * 22 + params.timeSec * 64) % 130);
        ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#09090b';
        ctx.beginPath();
        ctx.moveTo(ex, ey - 5);
        ctx.lineTo(ex + 3.5, ey);
        ctx.lineTo(ex, ey + 5);
        ctx.lineTo(ex - 3.5, ey);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Demonic Awakening large bat wings & heart-tipped devil tail (ALL 6 skins, inspired by uploaded references)
    if (isGirlfriendDemonic) {
      const wingFlap = Math.sin(params.timeSec * 5.2) * 0.08;
      // Heart-tipped curving black devil tail extending behind lower back/hips
      ctx.save();
      ctx.translate(hipX - 6, hipY + 2);
      const tailSway = Math.sin(params.timeSec * 4.4) * 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Thin dark-crimson glow rim behind black tail for silhouette clarity on dark stages
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
      ctx.lineWidth = 7.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-24, 14, -52, 8 + tailSway, -64, -22 + tailSway * 0.8);
      ctx.quadraticCurveTo(-70, -40 + tailSway * 0.6, -54, -46 + tailSway * 0.5);
      ctx.stroke();
      // Main sleek jet-black devil tail
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-24, 14, -52, 8 + tailSway, -64, -22 + tailSway * 0.8);
      ctx.quadraticCurveTo(-70, -40 + tailSway * 0.6, -54, -46 + tailSway * 0.5);
      ctx.stroke();
      // Crisp heart-shaped tip at tail end
      ctx.save();
      ctx.translate(-52, -46 + tailSway * 0.5);
      ctx.rotate(-0.55);
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.bezierCurveTo(-9, 1, -10, -8, -4.2, -9.2);
      ctx.bezierCurveTo(-1.2, -9.8, 0, -6.5, 0, -5.2);
      ctx.bezierCurveTo(0, -6.5, 1.2, -9.8, 4.2, -9.2);
      ctx.bezierCurveTo(10, -8, 9, 1, 0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      // Pair of wide bat/demon wings anchored at upper back
      const drawGfBatWing = (side: -1 | 1, scale: number, rotBase: number) => {
        ctx.save();
        ctx.translate(shoulderX + side * 6, shoulderY + 6);
        ctx.rotate(rotBase + side * wingFlap);
        ctx.scale(side * scale, scale);
        // Deep purple-crimson inner wing membrane (inspired by image_700a1cec.png)
        const wGrad = ctx.createLinearGradient(0, -34, 68, 52);
        wGrad.addColorStop(0, '#12081c');
        wGrad.addColorStop(0.55, '#3b1058');
        wGrad.addColorStop(1, '#1e0b2e');
        ctx.fillStyle = wGrad;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(22, -42, 54, -36);
        ctx.quadraticCurveTo(72, -14, 78, 34);
        // Scalloped bat-wing lower membrane arcs
        ctx.quadraticCurveTo(60, 22, 50, 38);
        ctx.quadraticCurveTo(34, 24, 24, 40);
        ctx.quadraticCurveTo(10, 26, 0, 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Bold black outer wing frame & interior bone ribs
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(24, -44, 56, -38);
        ctx.quadraticCurveTo(74, -14, 80, 36);
        ctx.lineTo(71, 30);
        ctx.quadraticCurveTo(64, -10, 48, -28);
        ctx.quadraticCurveTo(26, -31, 4, -2);
        ctx.closePath();
        ctx.fill();
        // Rib 1 & Rib 2
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(42, -30);
        ctx.quadraticCurveTo(50, 2, 50, 37);
        ctx.moveTo(30, -25);
        ctx.quadraticCurveTo(28, 6, 24, 39);
        ctx.stroke();
        // Subtle crimson specular highlight along top ridge
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(8, -14);
        ctx.quadraticCurveTo(28, -38, 52, -34);
        ctx.stroke();
        ctx.restore();
      };
      // Far wing (slightly smaller, sweeping forward-side)
      drawGfBatWing(1, 0.84, -0.06);
      // Near wing (large dramatic sweep behind back)
      drawGfBatWing(-1, 1.06, -0.14);
    }

    // Boyfriend transformation auras & Demon Boyfriend wings/tail (ydc transformed keeps SHORT hair!)
    if (isBfDemon) {
      const wingFlap = Math.sin(params.timeSec * 5.2) * 0.08;
      // Heart-tipped curving black devil tail (identical properties to GF Demonic Awakening)
      ctx.save();
      ctx.translate(hipX - 6, hipY + 2);
      const tailSway = Math.sin(params.timeSec * 4.4) * 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
      ctx.lineWidth = 7.0;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-24, 14, -52, 8 + tailSway, -64, -22 + tailSway * 0.8);
      ctx.quadraticCurveTo(-70, -40 + tailSway * 0.6, -54, -46 + tailSway * 0.5);
      ctx.stroke();
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-24, 14, -52, 8 + tailSway, -64, -22 + tailSway * 0.8);
      ctx.quadraticCurveTo(-70, -40 + tailSway * 0.6, -54, -46 + tailSway * 0.5);
      ctx.stroke();
      ctx.save();
      ctx.translate(-52, -46 + tailSway * 0.5);
      ctx.rotate(-0.55);
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.bezierCurveTo(-9, 1, -10, -8, -4.2, -9.2);
      ctx.bezierCurveTo(-1.2, -9.8, 0, -6.5, 0, -5.2);
      ctx.bezierCurveTo(0, -6.5, 1.2, -9.8, 4.2, -9.2);
      ctx.bezierCurveTo(10, -8, 9, 1, 0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      const drawBfBatWing = (side: -1 | 1, scale: number, rotBase: number) => {
        ctx.save();
        ctx.translate(shoulderX + side * 6, shoulderY + 6);
        ctx.rotate(rotBase + side * wingFlap);
        ctx.scale(side * scale, scale);
        const wGrad = ctx.createLinearGradient(0, -34, 68, 52);
        wGrad.addColorStop(0, '#12081c');
        wGrad.addColorStop(0.55, '#4c0519');
        wGrad.addColorStop(1, '#1e0b16');
        ctx.fillStyle = wGrad;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(22, -42, 54, -36);
        ctx.quadraticCurveTo(72, -14, 78, 34);
        ctx.quadraticCurveTo(60, 22, 50, 38);
        ctx.quadraticCurveTo(34, 24, 24, 40);
        ctx.quadraticCurveTo(10, 26, 0, 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.58)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(8, -14);
        ctx.quadraticCurveTo(28, -38, 52, -34);
        ctx.stroke();
        ctx.restore();
      };
      drawBfBatWing(1, 0.84, -0.06);
      drawBfBatWing(-1, 1.04, -0.14);

      // Exact same crimson/violet psychic aura as Psycho Boyfriend
      ctx.save();
      ctx.translate(hipX, hipY - 32);
      const pGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, 108);
      pGrad.addColorStop(0, 'rgba(239, 68, 68, 0.36)');
      pGrad.addColorStop(0.58, 'rgba(147, 51, 234, 0.24)');
      pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 102, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 4; i++) {
        const ang = params.timeSec * 4.4 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, 56 + i * 5, ang, ang + 0.9);
        ctx.stroke();
      }
      ctx.restore();
    } else if (isRobert) {
      // Among Us oxygen tank backpack behind shoulders (Normal & True Form Among Us!)
      if (params.skinId === 'among_us') {
        ctx.fillStyle = isRobertTrueForm ? '#991b1b' : '#b91c1c';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.roundRect(shoulderX - 28, shoulderY - 2, 22, 46, 8);
        ctx.fill();
        ctx.stroke();
      }
      // True Form demonic eye-slit bat wings & crimson-black abyssal aura
      if (isRobertTrueForm) {
        const wingFlap = Math.sin(params.timeSec * 5.0) * 0.08;
        const drawRobertWing = (side: -1 | 1, scale: number, rotBase: number) => {
          ctx.save();
          ctx.translate(shoulderX + side * 6, shoulderY + 4);
          ctx.rotate(rotBase + side * wingFlap);
          ctx.scale(side * scale, scale);
          const wGrad = ctx.createLinearGradient(0, -36, 78, 56);
          wGrad.addColorStop(0, '#0f0612');
          wGrad.addColorStop(0.55, '#3b0a18');
          wGrad.addColorStop(1, '#120710');
          ctx.fillStyle = wGrad;
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(28, -50, 72, -32);
          ctx.quadraticCurveTo(56, 4, 82, 24);
          ctx.quadraticCurveTo(54, 18, 48, 46);
          ctx.quadraticCurveTo(30, 26, 20, 48);
          ctx.quadraticCurveTo(8, 28, 0, 36);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Glowing red demonic eye slits embedded in wing membranes
          for (const [ex, ey, er] of [
            [28, 4, 0.25],
            [48, -6, -0.2],
          ] as const) {
            ctx.save();
            ctx.translate(ex, ey);
            ctx.rotate(er);
            ctx.fillStyle = '#09090b';
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(0, 0, 7.5, 3.6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fca5a5';
            ctx.beginPath();
            ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        };
        drawRobertWing(1, 0.92, -0.06);
        drawRobertWing(-1, 1.12, -0.14);

        const rGrad = ctx.createRadialGradient(hipX, hipY - 30, 12, hipX, hipY - 30, 114);
        rGrad.addColorStop(0, 'rgba(220, 38, 38, 0.44)');
        rGrad.addColorStop(0.6, 'rgba(88, 28, 135, 0.22)');
        rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 30, 72, 106, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (isMitori) {
      // Among Us green oxygen tank backpack behind shoulders (Normal, Half & True Form Among Us!)
      if (params.skinId === 'among_us') {
        ctx.fillStyle = isMitoriTrueForm ? '#15803d' : '#16a34a';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.roundRect(shoulderX - 28, shoulderY - 2, 22, 46, 8);
        ctx.fill();
        ctx.stroke();
      }
      // True Form: glowing white-green angular wings (Default/Among Us) OR purple-green lightning bat wings (Tactical), plus twin blade-tipped black tails!
      if (isMitoriTrueForm) {
        const wingFlap = Math.sin(params.timeSec * 5.2) * 0.08;
        const tailWave = Math.sin(params.timeSec * 4.4) * 9;
        // Twin long black tails ending in purple-collared glowing green blade tips
        for (const side of [-1, 1] as const) {
          ctx.save();
          const tx0 = hipX + side * 6;
          const ty0 = hipY - 4;
          const cx1 = hipX + side * 46;
          const cy1 = hipY - 58 + tailWave * side;
          const cx2 = hipX + side * 86;
          const cy2 = hipY - 34 - tailWave * 0.5;
          const tipX = hipX + side * 78;
          const tipY = hipY + 12 + tailWave * 0.4;
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 8.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tx0, ty0);
          ctx.bezierCurveTo(cx1, cy1, cx2, cy2, tipX, tipY);
          ctx.stroke();
          ctx.strokeStyle = '#14532d';
          ctx.lineWidth = 2.2;
          ctx.stroke();
          // Purple spiked collar at tail blade base
          ctx.fillStyle = '#581c87';
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(tipX - 8, tipY - 4);
          ctx.lineTo(tipX, tipY + 6);
          ctx.lineTo(tipX + 8, tipY - 4);
          ctx.lineTo(tipX + 4, tipY + 10);
          ctx.lineTo(tipX - 4, tipY + 10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Glowing green crystal blade tip
          ctx.fillStyle = '#86efac';
          ctx.strokeStyle = '#22c55e';
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(tipX - 5, tipY + 8);
          ctx.lineTo(tipX, tipY + 34);
          ctx.lineTo(tipX + 5, tipY + 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.restore();
        }
        // True Form Wings (bat wings w/ purple membrane & green lightning cracks on Tactical; angular glowing white-green energy wings on Default & Among Us)
        const drawMitoriWing = (side: -1 | 1, scale: number, rotBase: number) => {
          ctx.save();
          ctx.translate(shoulderX + side * 6, shoulderY + 4);
          ctx.rotate(rotBase + side * wingFlap);
          ctx.scale(side * scale, scale);
          if (params.skinId === 'tactical') {
            const wGrad = ctx.createLinearGradient(0, -40, 82, 48);
            wGrad.addColorStop(0, '#1e1b2e');
            wGrad.addColorStop(0.65, '#4c1d6e');
            wGrad.addColorStop(1, '#18181b');
            ctx.fillStyle = wGrad;
            ctx.strokeStyle = '#09090b';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(26, -54, 78, -36);
            ctx.quadraticCurveTo(58, -4, 84, 18);
            ctx.quadraticCurveTo(54, 12, 48, 40);
            ctx.quadraticCurveTo(28, 20, 18, 42);
            ctx.quadraticCurveTo(8, 22, 0, 32);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Neon green lightning vein cracks inside Tactical bat wing
            ctx.strokeStyle = '#4ade80';
            ctx.shadowColor = '#22c55e';
            ctx.shadowBlur = 8;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(16, -8);
            ctx.lineTo(36, -16);
            ctx.lineTo(44, -4);
            ctx.lineTo(66, -10);
            ctx.moveTo(28, 4);
            ctx.lineTo(44, 14);
            ctx.stroke();
            ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = '#f0fdf4';
            ctx.strokeStyle = '#22c55e';
            ctx.shadowColor = '#4ade80';
            ctx.shadowBlur = 12;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(64, -24);
            ctx.lineTo(48, 2);
            ctx.lineTo(70, 18);
            ctx.lineTo(32, 16);
            ctx.lineTo(14, 30);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
          ctx.restore();
        };
        drawMitoriWing(1, 0.94, -0.06);
        drawMitoriWing(-1, 1.12, -0.14);

        const mGrad = ctx.createRadialGradient(hipX, hipY - 30, 12, hipX, hipY - 30, 114);
        mGrad.addColorStop(0, 'rgba(34, 197, 94, 0.44)');
        mGrad.addColorStop(0.6, 'rgba(88, 28, 135, 0.22)');
        mGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 30, 72, 106, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (isDillaw) {
      // Among Us bright yellow oxygen tank backpack behind shoulders (stays intact in Full Power!)
      if (params.skinId === 'among_us') {
        ctx.fillStyle = '#eab308';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.roundRect(shoulderX - 28, shoulderY - 2, 22, 46, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(shoulderX - 24, shoulderY + 4, 5, 30);
      }
      // Full Power: crackling golden-yellow electrical aura & lightning bolts (NO physical transformation, NO horns/wings/tail!)
      if (isDillawFullPower) {
        const dGrad = ctx.createRadialGradient(hipX, hipY - 30, 10, hipX, hipY - 30, 114);
        dGrad.addColorStop(0, 'rgba(254, 240, 138, 0.56)');
        dGrad.addColorStop(0.5, 'rgba(250, 204, 21, 0.34)');
        dGrad.addColorStop(1, 'rgba(202, 138, 4, 0)');
        ctx.fillStyle = dGrad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 30, 74, 108, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.strokeStyle = '#fef08a';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 8 + (i * Math.PI * 2) / 6;
          const r0 = 32;
          const r1 = 56 + ((i % 2) * 10);
          const r2 = 76;
          ctx.beginPath();
          ctx.moveTo(hipX + Math.cos(ang) * r0, hipY - 32 + Math.sin(ang) * r0 * 1.25);
          ctx.lineTo(hipX + Math.cos(ang + 0.24) * r1, hipY - 32 + Math.sin(ang + 0.24) * r1 * 1.2);
          ctx.lineTo(hipX + Math.cos(ang - 0.08) * r2, hipY - 32 + Math.sin(ang - 0.08) * r2 * 1.15);
          ctx.stroke();
        }
        ctx.restore();
      }
    } else if (isPinku) {
      // Among Us pastel-pink oxygen tank backpack behind shoulders (stays intact in Yangire Activated!)
      if (params.skinId === 'among_us') {
        ctx.fillStyle = '#f48fb1';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.roundRect(shoulderX - 28, shoulderY - 2, 22, 46, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbcfe8';
        ctx.fillRect(shoulderX - 24, shoulderY + 4, 5, 30);
      }
      // Yangire Activated: dark-rose shadow mist, sweeping crimson ribbon tendrils & floating rose petals (NO electric lightning!)
      if (isPinkuYangire) {
        const pkGrad = ctx.createRadialGradient(hipX, hipY - 30, 10, hipX, hipY - 30, 118);
        pkGrad.addColorStop(0, 'rgba(244, 63, 94, 0.44)');
        pkGrad.addColorStop(0.52, 'rgba(159, 18, 57, 0.3)');
        pkGrad.addColorStop(1, 'rgba(76, 5, 25, 0)');
        ctx.fillStyle = pkGrad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 30, 76, 112, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        // Smooth swirling silk/shadow ribbons curling upward around Pinku
        for (let r = 0; r < 3; r++) {
          const dir = r % 2 === 0 ? 1 : -1;
          const phase = params.timeSec * (2.6 + r * 0.45) + r * 2.1;
          ctx.strokeStyle = r === 1 ? 'rgba(251, 113, 133, 0.78)' : 'rgba(190, 24, 93, 0.82)';
          ctx.lineWidth = r === 1 ? 2.4 : 4.2 - r * 0.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          const startY = hipY + 54;
          const endY = hipY - 118 + Math.sin(phase) * 8;
          ctx.moveTo(hipX + dir * (22 + r * 10), startY);
          ctx.bezierCurveTo(
            hipX + dir * (74 + Math.sin(phase) * 14),
            hipY + 14,
            hipX - dir * (62 + Math.cos(phase * 1.1) * 12),
            hipY - 58,
            hipX + dir * (18 + Math.sin(phase * 1.3) * 26),
            endY
          );
          ctx.stroke();
        }
        // Floating crimson sakura petals swirling lazily upward
        for (let i = 0; i < 9; i++) {
          const cycle = (params.timeSec * 0.42 + i / 9) % 1;
          const sway = Math.sin(params.timeSec * 2.8 + i * 1.9) * (32 + (i % 3) * 16);
          const px = hipX + sway;
          const py = hipY + 58 - cycle * 176;
          const rot = params.timeSec * 2.4 + i * 1.4;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(rot);
          ctx.fillStyle = i % 3 === 0 ? '#fecdd3' : i % 2 === 0 ? '#fb7185' : '#9f1239';
          ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.9;
          ctx.beginPath();
          ctx.moveTo(0, -6.5);
          ctx.quadraticCurveTo(5.5, -1, 0, 6.5);
          ctx.quadraticCurveTo(-5.5, -1, 0, -6.5);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    } else if (isTabi && isTabiGenocide) {
      // Ultimate Genocide: billowing abyssal void smoke plumes, drifting ash cinders & fracture fissures (NO electric lightning, NO monster redesign!)
      const tbGrad = ctx.createRadialGradient(hipX, hipY - 26, 14, hipX, hipY - 26, 124);
      tbGrad.addColorStop(0, 'rgba(9, 9, 11, 0.7)');
      tbGrad.addColorStop(0.54, 'rgba(24, 24, 27, 0.44)');
      tbGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = tbGrad;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 78, 114, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      // Rising billowing dark smoke/void flame plumes
      for (let s = 0; s < 10; s++) {
        const cycle = (params.timeSec * 0.52 + s / 10) % 1;
        const spread = ((s % 5) - 2) * 20 + Math.sin(params.timeSec * 1.9 + s * 2.2) * 9;
        const sx = hipX + spread;
        const sy = hipY + 58 - cycle * 168;
        const sr = (18 + (s % 3) * 8) * (1 - cycle * 0.35);
        ctx.fillStyle = s % 3 === 0 ? 'rgba(39, 39, 42, 0.52)' : 'rgba(9, 9, 11, 0.6)';
        ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.85;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Faint cracked void fissures beneath boots
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 2.0;
      for (let c = 0; c < 4; c++) {
        const side = c % 2 === 0 ? -1 : 1;
        const reach = 38 + (c >> 1) * 26;
        const yOff = 56 + (c >> 1) * 4;
        ctx.beginPath();
        ctx.moveTo(hipX + side * 12, hipY + yOff);
        ctx.lineTo(hipX + side * (reach * 0.58), hipY + yOff + (c % 2 === 0 ? 5 : -4));
        ctx.lineTo(hipX + side * reach, hipY + yOff + (c >> 1 ? 8 : -2));
        ctx.stroke();
      }
      // Slow heavy rising ash/cinder flakes
      for (let a = 0; a < 8; a++) {
        const cycle = (params.timeSec * 0.34 + a * 0.13) % 1;
        const ax = hipX + Math.sin(params.timeSec * 1.4 + a * 2.5) * 52;
        const ay = hipY + 60 - cycle * 184;
        ctx.fillStyle = a % 3 === 0 ? '#e4e4e7' : '#71717a';
        ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.78;
        ctx.fillRect(ax - 1.8, ay - 2.6, 3.6, 5.2);
      }
      ctx.restore();
    } else if (isAgoti && isAgotiVoid) {
      // Void Unleashed: Screen Demon VHS scanline tear slices, floating pixel fragments & cracked screen-frame brackets (NO lightning, NO petals, NO smoke!)
      const agGrad = ctx.createRadialGradient(hipX, hipY - 26, 12, hipX, hipY - 26, 122);
      agGrad.addColorStop(0, isAgotiGreen ? 'rgba(30, 160, 85, 0.42)' : 'rgba(192, 43, 48, 0.45)');
      agGrad.addColorStop(0.58, 'rgba(9, 9, 11, 0.56)');
      agGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = agGrad;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 82, 116, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      // Horizontal VHS tear scanline slices jittering around silhouette
      for (let s = 0; s < 8; s++) {
        const sy = hipY - 94 + s * 22 + Math.sin(params.timeSec * 24 + s * 3.1) * 4;
        const shift = Math.sin(params.timeSec * 34 + s * 2.3) * 18;
        const sw = 44 + (s % 3) * 28;
        ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? agotiAccent : '#09090b';
        ctx.globalAlpha = s % 3 === 0 ? 0.52 : 0.68;
        ctx.fillRect(hipX - sw * 0.5 + shift, sy, sw, 2.8 + (s % 2) * 1.4);
      }
      // Floating crisp pixel/digital-frame fragment squares
      for (let q = 0; q < 9; q++) {
        const cycle = (params.timeSec * 0.68 + q / 9) % 1;
        const qx = hipX + (q % 2 === 0 ? -1 : 1) * (34 + (q % 4) * 12) + Math.sin(params.timeSec * 12 + q) * 4;
        const qy = hipY + 56 - cycle * 158;
        const qs = 5 + (q % 3) * 2.5;
        ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.88;
        ctx.fillStyle = q % 3 === 0 ? '#09090b' : agotiAccent;
        ctx.fillRect(qx - qs * 0.5, qy - qs * 0.5, qs, qs);
        if (q % 2 === 0) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.0;
          ctx.strokeRect(qx - qs * 0.5, qy - qs * 0.5, qs, qs);
        }
      }
      // Corner screen-frame brackets pulsing outward
      ctx.globalAlpha = 0.78;
      ctx.strokeStyle = agotiAccent;
      ctx.lineWidth = 2.6;
      const bw = 66 + Math.sin(params.timeSec * 10) * 4;
      const bh = 96;
      const cy = hipY - 26;
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(hipX + sx * (bw - 14), cy + sy * bh);
          ctx.lineTo(hipX + sx * bw, cy + sy * bh);
          ctx.lineTo(hipX + sx * bw, cy + sy * (bh - 14));
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (isCoverdp && !isIdentityAnim) {
      // CoverDP Adaptive Mimicry: mirrors the exact special transformation silhouette & shape of EVERY fighter in pure emerald-green energy!
      const t = params.timeSec;
      const cg = ctx.createRadialGradient(hipX, hipY - 26, 10, hipX, hipY - 26, 120);
      cg.addColorStop(0, 'rgba(74, 222, 128, 0.42)');
      cg.addColorStop(0.55, 'rgba(22, 163, 74, 0.28)');
      cg.addColorStop(1, 'rgba(5, 46, 22, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 78, 114, 0, 0, Math.PI * 2);
      ctx.fill();

      const drawGreenFlameHalo = (pts: number, rxTip: number, rxIn: number, ryTip: number, ryIn: number, speed: number, wobAmt: number, fillAlpha = 0.28) => {
        ctx.save();
        ctx.translate(hipX, hipY - 34);
        ctx.fillStyle = `rgba(34, 197, 94, ${fillAlpha})`;
        ctx.strokeStyle = mimicGreenLight;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let i = 0; i <= pts * 2; i++) {
          const ang = (i / (pts * 2)) * Math.PI * 2 - Math.PI * 0.5;
          const isTip = i % 2 === 0;
          const wobble = Math.sin(t * speed + i * 2.0) * (isTip ? wobAmt : wobAmt * 0.42);
          const px = Math.cos(ang) * ((isTip ? rxTip : rxIn) + wobble);
          const py = Math.sin(ang) * ((isTip ? ryTip : ryIn) + wobble);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      const drawGreenLightningBolts = (count: number, seedMult: number, rBase: number, segLen: number, lineW = 2.0) => {
        ctx.save();
        ctx.translate(hipX, hipY - 32);
        ctx.shadowColor = mimicGreenPrimary;
        ctx.shadowBlur = 10;
        ctx.lineWidth = lineW;
        for (let b = 0; b < count; b++) {
          const seed = Math.floor(t * 14) * seedMult + b * 2.2;
          const baseAng = (b / count) * Math.PI * 2 + Math.sin(seed) * 0.35;
          ctx.strokeStyle = b % 2 === 0 ? '#dcfce7' : mimicGreenBright;
          ctx.beginPath();
          ctx.moveTo(Math.cos(baseAng) * rBase, Math.sin(baseAng) * (rBase * 1.55));
          for (let seg = 1; seg <= 3; seg++) {
            const rStep = rBase + seg * segLen;
            const jitter = Math.sin(seed * 6.7 + seg * 4.1) * 12;
            ctx.lineTo(
              Math.cos(baseAng) * rStep - Math.sin(baseAng) * jitter,
              Math.sin(baseAng) * (rStep * 1.32) + Math.cos(baseAng) * jitter
            );
          }
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        ctx.restore();
      };

      const drawGreenBatWingsAndHeartTail = (withRibs: boolean) => {
        const wingFlap = Math.sin(t * 5.2) * 0.08;
        const tailSway = Math.sin(t * 4.4) * 6;
        // Heart-tipped curving emerald devil tail
        ctx.save();
        ctx.translate(hipX - 6, hipY + 2);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
        ctx.lineWidth = 7.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-24, 14, -52, 8 + tailSway, -64, -22 + tailSway * 0.8);
        ctx.quadraticCurveTo(-70, -40 + tailSway * 0.6, -54, -46 + tailSway * 0.5);
        ctx.stroke();
        ctx.strokeStyle = mimicGreenOutline;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-24, 14, -52, 8 + tailSway, -64, -22 + tailSway * 0.8);
        ctx.quadraticCurveTo(-70, -40 + tailSway * 0.6, -54, -46 + tailSway * 0.5);
        ctx.stroke();
        ctx.save();
        ctx.translate(-52, -46 + tailSway * 0.5);
        ctx.rotate(-0.55);
        ctx.fillStyle = mimicGreenDeep;
        ctx.strokeStyle = mimicGreenLight;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.bezierCurveTo(-9, 1, -10, -8, -4.2, -9.2);
        ctx.bezierCurveTo(-1.2, -9.8, 0, -6.5, 0, -5.2);
        ctx.bezierCurveTo(0, -6.5, 1.2, -9.8, 4.2, -9.2);
        ctx.bezierCurveTo(10, -8, 9, 1, 0, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        const drawWing = (side: -1 | 1, scale: number, rotBase: number) => {
          ctx.save();
          ctx.translate(shoulderX + side * 6, shoulderY + 6);
          ctx.rotate(rotBase + side * wingFlap);
          ctx.scale(side * scale, scale);
          const wGrad = ctx.createLinearGradient(0, -34, 68, 52);
          wGrad.addColorStop(0, 'rgba(5, 46, 22, 0.86)');
          wGrad.addColorStop(0.55, 'rgba(22, 163, 74, 0.72)');
          wGrad.addColorStop(1, 'rgba(5, 46, 22, 0.82)');
          ctx.fillStyle = wGrad;
          ctx.strokeStyle = mimicGreenLight;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.quadraticCurveTo(22, -42, 54, -36);
          ctx.quadraticCurveTo(72, -14, 78, 34);
          ctx.quadraticCurveTo(60, 22, 50, 38);
          ctx.quadraticCurveTo(34, 24, 24, 40);
          ctx.quadraticCurveTo(10, 26, 0, 34);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (withRibs) {
            ctx.strokeStyle = mimicGreenOutline;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(42, -30);
            ctx.quadraticCurveTo(50, 2, 50, 37);
            ctx.moveTo(30, -25);
            ctx.quadraticCurveTo(28, 6, 24, 39);
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(134, 239, 172, 0.7)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(8, -14);
          ctx.quadraticCurveTo(28, -38, 52, -34);
          ctx.stroke();
          ctx.restore();
        };
        drawWing(1, 0.84, -0.06);
        drawWing(-1, 1.05, -0.14);
      };

      switch (mimicTargetId) {
        case 'shadow': {
          drawGreenFlameHalo(14, 72, 48, 104, 74, 16, 9, 0.28);
          drawGreenLightningBolts(5, 3.1, 34, 12, 2.0);
          break;
        }
        case 'exetior': {
          drawGreenFlameHalo(16, 74, 50, 108, 76, 15, 11, 0.32);
          drawGreenLightningBolts(5, 2.9, 32, 14, 2.1);
          ctx.save();
          ctx.translate(hipX, hipY - 34);
          for (let w = 0; w < 6; w++) {
            const phase = (t * 1.8 + w / 6) % 1;
            const a = (w / 6) * Math.PI * 2 + t * 1.2;
            ctx.fillStyle = `rgba(5, 46, 22, ${(1 - phase) * 0.65})`;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * (40 + phase * 34), Math.sin(a) * 44 - phase * 48, 10 + phase * 8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          break;
        }
        case 'edd': {
          drawGreenFlameHalo(12, 68, 48, 102, 74, 15, 9, 0.26);
          drawGreenLightningBolts(4, 2.7, 32, 13, 2.0);
          break;
        }
        case 'tom': {
          // Spiked thick dragon-demon tail in emerald energy + crackling green lightning arcs
          ctx.save();
          const tSway = Math.sin(t * 5.2) * 8;
          ctx.fillStyle = 'rgba(21, 128, 61, 0.85)';
          ctx.strokeStyle = mimicGreenLight;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(hipX - 10, hipY - 2);
          ctx.quadraticCurveTo(hipX - 58, hipY + 12 + tSway * 0.4, hipX - 88, hipY - 34 + tSway);
          ctx.quadraticCurveTo(hipX - 78, hipY - 12 + tSway, hipX - 52, hipY + 24 + tSway * 0.3);
          ctx.quadraticCurveTo(hipX - 24, hipY + 22, hipX - 4, hipY + 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = mimicGreenOutline;
          for (let s = 0; s < 5; s++) {
            const u = 0.18 + s * 0.16;
            const sx = hipX - 12 - u * 72;
            const sy = hipY + 2 - u * u * 38 + Math.sin(u * Math.PI) * 14 + tSway * u;
            ctx.beginPath();
            ctx.moveTo(sx - 4, sy);
            ctx.lineTo(sx - 8, sy - 11);
            ctx.lineTo(sx + 4, sy - 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
          drawGreenLightningBolts(4, 3.1, 32, 14, 2.0);
          break;
        }
        case 'matt': {
          // Orbiting faceted crystalline diamond mirror shards in emerald energy
          ctx.save();
          ctx.translate(hipX, hipY - 30);
          ctx.strokeStyle = 'rgba(134, 239, 172, 0.42)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, 64, 78, 0, 0, Math.PI * 2);
          ctx.stroke();
          for (let i = 0; i < 6; i++) {
            const ang = t * 2.1 + (i * Math.PI * 2) / 6;
            ctx.save();
            ctx.translate(Math.cos(ang) * 64, Math.sin(ang) * 78);
            ctx.rotate(ang + 0.5);
            ctx.fillStyle = i % 2 === 0 ? '#dcfce7' : mimicGreenBright;
            ctx.strokeStyle = mimicGreenDeep;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(6.5, 0);
            ctx.lineTo(0, 12);
            ctx.lineTo(-6.5, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
          break;
        }
        case 'tord': {
          // Mechanical energy halo + rotating segmented tactical reticle & angular circuit ticks
          ctx.save();
          ctx.translate(hipX, hipY - 30);
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)';
          ctx.lineWidth = 2.0;
          for (let i = 0; i < 4; i++) {
            const ang = t * 2.8 + i * (Math.PI / 2);
            ctx.beginPath();
            ctx.arc(0, 0, 58, ang, ang + 0.72);
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(134, 239, 172, 0.85)';
          ctx.lineWidth = 1.8;
          for (let i = 0; i < 4; i++) {
            const ang = t * 5 + i * 1.57;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * 34, Math.sin(ang) * 46);
            ctx.lineTo(Math.cos(ang + 0.15) * 48, Math.sin(ang - 0.1) * 60);
            ctx.lineTo(Math.cos(ang - 0.08) * 62, Math.sin(ang + 0.12) * 72);
            ctx.stroke();
          }
          ctx.restore();
          break;
        }
        case 'pikaloli': {
          // Digital corruption aura + crisp floating green glitch squares
          ctx.save();
          ctx.translate(hipX, hipY - 28);
          for (let i = 0; i < 8; i++) {
            const px = Math.sin(t * 6.5 + i * 1.4) * 54;
            const py = -64 + ((i * 20 + Math.floor(t * 30)) % 128);
            const sz = 5 + (i % 3) * 2;
            ctx.fillStyle = i % 3 === 0 ? '#dcfce7' : i % 2 === 0 ? mimicGreenPrimary : mimicGreenOutline;
            ctx.globalAlpha = 0.86;
            ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
          }
          ctx.restore();
          break;
        }
        case 'girlfriend': {
          drawGreenBatWingsAndHeartTail(true);
          ctx.save();
          ctx.translate(hipX, hipY - 30);
          ctx.strokeStyle = mimicGreenBright;
          ctx.lineWidth = 2.0;
          for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
            const wob = Math.sin(t * 12 + i * 1.9) * 8;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * 34, Math.sin(ang) * 58);
            ctx.quadraticCurveTo(
              Math.cos(ang + 0.16) * (54 + wob),
              Math.sin(ang - 0.12) * (76 + wob),
              Math.cos(ang - 0.08) * 64,
              Math.sin(ang) * (94 + wob) - 10
            );
            ctx.stroke();
          }
          for (let i = 0; i < 6; i++) {
            const ex = Math.sin(t * 4.5 + i * 1.35) * 50;
            const ey = 46 - ((i * 22 + t * 64) % 130);
            ctx.fillStyle = i % 2 === 0 ? mimicGreenLight : mimicGreenOutline;
            ctx.beginPath();
            ctx.moveTo(ex, ey - 5);
            ctx.lineTo(ex + 3.5, ey);
            ctx.lineTo(ex, ey + 5);
            ctx.lineTo(ex - 3.5, ey);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
          break;
        }
        case 'boyfriend': {
          drawGreenBatWingsAndHeartTail(false);
          ctx.save();
          ctx.translate(hipX, hipY - 32);
          ctx.strokeStyle = mimicGreenLight;
          ctx.lineWidth = 1.9;
          for (let i = 0; i < 4; i++) {
            const ang = t * 4.4 + (i * Math.PI) / 2;
            ctx.beginPath();
            ctx.arc(0, 0, 56 + i * 5, ang, ang + 0.9);
            ctx.stroke();
          }
          ctx.restore();
          drawGreenLightningBolts(4, 2.5, 34, 11, 1.8);
          break;
        }
        case 'robert': {
          // Demon bat wings with glowing emerald eye slits embedded inside the membranes
          const wingFlap = Math.sin(t * 5.0) * 0.08;
          const drawRobWing = (side: -1 | 1, scale: number, rotBase: number) => {
            ctx.save();
            ctx.translate(shoulderX + side * 6, shoulderY + 4);
            ctx.rotate(rotBase + side * wingFlap);
            ctx.scale(side * scale, scale);
            const wGrad = ctx.createLinearGradient(0, -36, 78, 56);
            wGrad.addColorStop(0, 'rgba(5, 46, 22, 0.9)');
            wGrad.addColorStop(0.55, 'rgba(21, 128, 61, 0.72)');
            wGrad.addColorStop(1, 'rgba(5, 46, 22, 0.88)');
            ctx.fillStyle = wGrad;
            ctx.strokeStyle = mimicGreenBright;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(28, -50, 72, -32);
            ctx.quadraticCurveTo(56, 4, 82, 24);
            ctx.quadraticCurveTo(54, 18, 48, 46);
            ctx.quadraticCurveTo(30, 26, 20, 48);
            ctx.quadraticCurveTo(8, 28, 0, 36);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            for (const [ex, ey, er] of [
              [28, 4, 0.25],
              [48, -6, -0.2],
            ] as const) {
              ctx.save();
              ctx.translate(ex, ey);
              ctx.rotate(er);
              ctx.fillStyle = mimicGreenOutline;
              ctx.strokeStyle = mimicGreenLight;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.ellipse(0, 0, 7.5, 3.6, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#dcfce7';
              ctx.beginPath();
              ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            ctx.restore();
          };
          drawRobWing(1, 0.92, -0.06);
          drawRobWing(-1, 1.12, -0.14);
          break;
        }
        case 'mitori': {
          // Angular glowing emerald energy wings + twin curving blade-tipped tails with spiked collars
          const wingFlap = Math.sin(t * 5.2) * 0.08;
          const tailWave = Math.sin(t * 4.4) * 9;
          for (const side of [-1, 1] as const) {
            ctx.save();
            const tipX = hipX + side * 78;
            const tipY = hipY + 12 + tailWave * 0.4;
            ctx.strokeStyle = mimicGreenOutline;
            ctx.lineWidth = 8.0;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(hipX + side * 6, hipY - 4);
            ctx.bezierCurveTo(
              hipX + side * 46,
              hipY - 58 + tailWave * side,
              hipX + side * 86,
              hipY - 34 - tailWave * 0.5,
              tipX,
              tipY
            );
            ctx.stroke();
            ctx.strokeStyle = mimicGreenPrimary;
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.fillStyle = mimicGreenDeep;
            ctx.strokeStyle = mimicGreenOutline;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(tipX - 8, tipY - 4);
            ctx.lineTo(tipX, tipY + 6);
            ctx.lineTo(tipX + 8, tipY - 4);
            ctx.lineTo(tipX + 4, tipY + 10);
            ctx.lineTo(tipX - 4, tipY + 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = mimicGreenLight;
            ctx.strokeStyle = mimicGreenPrimary;
            ctx.shadowColor = mimicGreenPrimary;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(tipX - 5, tipY + 8);
            ctx.lineTo(tipX, tipY + 34);
            ctx.lineTo(tipX + 5, tipY + 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.restore();
          }
          const drawMitWing = (side: -1 | 1, scale: number, rotBase: number) => {
            ctx.save();
            ctx.translate(shoulderX + side * 6, shoulderY + 4);
            ctx.rotate(rotBase + side * wingFlap);
            ctx.scale(side * scale, scale);
            ctx.fillStyle = 'rgba(220, 252, 231, 0.85)';
            ctx.strokeStyle = mimicGreenPrimary;
            ctx.shadowColor = mimicGreenBright;
            ctx.shadowBlur = 12;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(64, -24);
            ctx.lineTo(48, 2);
            ctx.lineTo(70, 18);
            ctx.lineTo(32, 16);
            ctx.lineTo(14, 30);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.restore();
          };
          drawMitWing(1, 0.94, -0.06);
          drawMitWing(-1, 1.12, -0.14);
          break;
        }
        case 'dillaw': {
          // Full Power crackling green electrical aura & 6 radiating lightning bolts (NO wings/tail/horns)
          ctx.save();
          ctx.strokeStyle = mimicGreenLight;
          ctx.shadowColor = mimicGreenPrimary;
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2.2;
          for (let i = 0; i < 6; i++) {
            const ang = t * 8 + (i * Math.PI * 2) / 6;
            const r0 = 32;
            const r1 = 56 + (i % 2) * 10;
            const r2 = 76;
            ctx.beginPath();
            ctx.moveTo(hipX + Math.cos(ang) * r0, hipY - 32 + Math.sin(ang) * r0 * 1.25);
            ctx.lineTo(hipX + Math.cos(ang + 0.24) * r1, hipY - 32 + Math.sin(ang + 0.24) * r1 * 1.2);
            ctx.lineTo(hipX + Math.cos(ang - 0.08) * r2, hipY - 32 + Math.sin(ang - 0.08) * r2 * 1.15);
            ctx.stroke();
          }
          ctx.restore();
          break;
        }
        case 'pinku': {
          // Sweeping swirling emerald ribbon tendrils + floating sakura petals (NO lightning)
          ctx.save();
          for (let r = 0; r < 3; r++) {
            const dir = r % 2 === 0 ? 1 : -1;
            const phase = t * (2.6 + r * 0.45) + r * 2.1;
            ctx.strokeStyle = r === 1 ? 'rgba(134, 239, 172, 0.82)' : 'rgba(21, 128, 61, 0.85)';
            ctx.lineWidth = r === 1 ? 2.4 : 4.2 - r * 0.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(hipX + dir * (22 + r * 10), hipY + 54);
            ctx.bezierCurveTo(
              hipX + dir * (74 + Math.sin(phase) * 14),
              hipY + 14,
              hipX - dir * (62 + Math.cos(phase * 1.1) * 12),
              hipY - 58,
              hipX + dir * (18 + Math.sin(phase * 1.3) * 26),
              hipY - 118 + Math.sin(phase) * 8
            );
            ctx.stroke();
          }
          for (let i = 0; i < 9; i++) {
            const cycle = (t * 0.42 + i / 9) % 1;
            const swayP = Math.sin(t * 2.8 + i * 1.9) * (32 + (i % 3) * 16);
            ctx.save();
            ctx.translate(hipX + swayP, hipY + 58 - cycle * 176);
            ctx.rotate(t * 2.4 + i * 1.4);
            ctx.fillStyle = i % 3 === 0 ? '#dcfce7' : i % 2 === 0 ? mimicGreenBright : mimicGreenDeep;
            ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.9;
            ctx.beginPath();
            ctx.moveTo(0, -6.5);
            ctx.quadraticCurveTo(5.5, -1, 0, 6.5);
            ctx.quadraticCurveTo(-5.5, -1, 0, -6.5);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
          break;
        }
        case 'tabi': {
          // Billowing dark-emerald void smoke plumes, cracked ground fissures & rising cinders (NO lightning)
          ctx.save();
          for (let s = 0; s < 10; s++) {
            const cycle = (t * 0.52 + s / 10) % 1;
            const spread = ((s % 5) - 2) * 20 + Math.sin(t * 1.9 + s * 2.2) * 9;
            const sr = (18 + (s % 3) * 8) * (1 - cycle * 0.35);
            ctx.fillStyle = s % 3 === 0 ? 'rgba(21, 128, 61, 0.48)' : 'rgba(5, 46, 22, 0.62)';
            ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.85;
            ctx.beginPath();
            ctx.arc(hipX + spread, hipY + 58 - cycle * 168, sr, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 0.78;
          ctx.strokeStyle = mimicGreenBright;
          ctx.lineWidth = 2.0;
          for (let c = 0; c < 4; c++) {
            const side = c % 2 === 0 ? -1 : 1;
            const reach = 38 + (c >> 1) * 26;
            const yOff = 56 + (c >> 1) * 4;
            ctx.beginPath();
            ctx.moveTo(hipX + side * 12, hipY + yOff);
            ctx.lineTo(hipX + side * (reach * 0.58), hipY + yOff + (c % 2 === 0 ? 5 : -4));
            ctx.lineTo(hipX + side * reach, hipY + yOff + (c >> 1 ? 8 : -2));
            ctx.stroke();
          }
          for (let a = 0; a < 8; a++) {
            const cycle = (t * 0.34 + a * 0.13) % 1;
            ctx.fillStyle = a % 3 === 0 ? '#dcfce7' : mimicGreenPrimary;
            ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.8;
            ctx.fillRect(hipX + Math.sin(t * 1.4 + a * 2.5) * 52 - 1.8, hipY + 60 - cycle * 184 - 2.6, 3.6, 5.2);
          }
          ctx.restore();
          break;
        }
        case 'agoti': {
          // Horizontal VHS tear scanline slices, digital pixel squares & pulsing screen-frame brackets
          ctx.save();
          for (let s = 0; s < 8; s++) {
            const sy = hipY - 94 + s * 22 + Math.sin(t * 24 + s * 3.1) * 4;
            const shift = Math.sin(t * 34 + s * 2.3) * 18;
            const sw = 44 + (s % 3) * 28;
            ctx.fillStyle = s % 3 === 0 ? '#dcfce7' : s % 2 === 0 ? mimicGreenPrimary : mimicGreenOutline;
            ctx.globalAlpha = s % 3 === 0 ? 0.56 : 0.72;
            ctx.fillRect(hipX - sw * 0.5 + shift, sy, sw, 2.8 + (s % 2) * 1.4);
          }
          for (let q = 0; q < 9; q++) {
            const cycle = (t * 0.68 + q / 9) % 1;
            const qx = hipX + (q % 2 === 0 ? -1 : 1) * (34 + (q % 4) * 12) + Math.sin(t * 12 + q) * 4;
            const qy = hipY + 56 - cycle * 158;
            const qs = 5 + (q % 3) * 2.5;
            ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.88;
            ctx.fillStyle = q % 3 === 0 ? mimicGreenOutline : mimicGreenPrimary;
            ctx.fillRect(qx - qs * 0.5, qy - qs * 0.5, qs, qs);
            if (q % 2 === 0) {
              ctx.strokeStyle = '#dcfce7';
              ctx.lineWidth = 1.0;
              ctx.strokeRect(qx - qs * 0.5, qy - qs * 0.5, qs, qs);
            }
          }
          ctx.globalAlpha = 0.82;
          ctx.strokeStyle = mimicGreenBright;
          ctx.lineWidth = 2.6;
          const bw = 66 + Math.sin(t * 10) * 4;
          const bh = 96;
          const cy = hipY - 26;
          for (const sx of [-1, 1]) {
            for (const sy of [-1, 1]) {
              ctx.beginPath();
              ctx.moveTo(hipX + sx * (bw - 14), cy + sy * bh);
              ctx.lineTo(hipX + sx * bw, cy + sy * bh);
              ctx.lineTo(hipX + sx * bw, cy + sy * (bh - 14));
              ctx.stroke();
            }
          }
          ctx.restore();
          break;
        }
        case 'betty': {
          // Floating emerald Akumu/Kumu spirit silhouette + curving fear tendrils
          ctx.save();
          const akX = hipX - 44 + Math.sin(t * 3.1) * 5;
          const akY = shoulderY - 40 + Math.cos(t * 4.2) * 5;
          ctx.translate(akX, akY);
          ctx.fillStyle = 'rgba(22, 163, 74, 0.78)';
          ctx.strokeStyle = mimicGreenLight;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(-10, 14);
          ctx.quadraticCurveTo(-12, 26, -6 + sway * 0.4, 28);
          ctx.quadraticCurveTo(-2, 22, 0, 16);
          ctx.quadraticCurveTo(6, 26, 12 - sway * 0.3, 27);
          ctx.quadraticCurveTo(14, 20, 11, 13);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = mimicGreenOutline;
          ctx.beginPath();
          ctx.ellipse(-5, -3, 3.6, 2.5, 0.15, 0, Math.PI * 2);
          ctx.ellipse(6, -3, 3.6, 2.5, -0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#dcfce7';
          ctx.beginPath();
          ctx.arc(-4.5, -3.5, 1.3, 0, Math.PI * 2);
          ctx.arc(6.3, -3.5, 1.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.strokeStyle = mimicGreenBright;
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          for (let i = 0; i < 4; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const y0 = hipY + (i >> 1) * -28;
            ctx.beginPath();
            ctx.moveTo(hipX + side * 18, y0);
            ctx.quadraticCurveTo(
              hipX + side * (58 + Math.sin(t * 5 + i) * 10),
              y0 - 16,
              hipX + side * (72 + Math.cos(t * 4 + i) * 8),
              y0 - 44
            );
            ctx.stroke();
          }
          ctx.restore();
          break;
        }
        case 'papyrus': {
          // Great Papyrus Unleashed: radiant emerald halo + 4 orbiting magic bones
          ctx.save();
          ctx.translate(hipX, hipY - 28);
          ctx.strokeStyle = mimicGreenLight;
          ctx.lineWidth = 2.0;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.ellipse(0, 0, 68, 96, 0, 0, Math.PI * 2);
          ctx.stroke();
          for (let b = 0; b < 4; b++) {
            const ang = t * 2.6 + (b * Math.PI) / 2;
            ctx.save();
            ctx.translate(Math.cos(ang) * 68, Math.sin(ang) * 84);
            ctx.rotate(ang + Math.PI * 0.5);
            ctx.fillStyle = '#dcfce7';
            ctx.strokeStyle = mimicGreenPrimary;
            ctx.lineWidth = 1.5;
            ctx.fillRect(-10, -2.6, 20, 5.2);
            ctx.beginPath();
            ctx.arc(-10, -3, 3.2, 0, Math.PI * 2);
            ctx.arc(-10, 3, 3.2, 0, Math.PI * 2);
            ctx.arc(10, -3, 3.2, 0, Math.PI * 2);
            ctx.arc(10, 3, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeRect(-10, -2.6, 20, 5.2);
            ctx.restore();
          }
          ctx.restore();
          break;
        }
        case 'chara': {
          // Determination dark-emerald flame aura + floating green slash crescents
          drawGreenFlameHalo(10, 66, 48, 100, 74, 13, 8, 0.24);
          ctx.save();
          ctx.translate(hipX, hipY - 28);
          ctx.strokeStyle = mimicGreenLight;
          ctx.lineWidth = 2.4;
          for (let s = 0; s < 3; s++) {
            const ang = t * 3.4 + (s * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.arc(0, 0, 62 + s * 6, ang, ang + 0.85);
            ctx.stroke();
          }
          ctx.restore();
          break;
        }
        case 'loid': {
          // Rising emerald energy flame silhouette + dual concentric power rings
          drawGreenFlameHalo(12, 70, 50, 106, 76, 14, 9, 0.26);
          ctx.save();
          ctx.translate(hipX, hipY - 30);
          ctx.strokeStyle = mimicGreenLight;
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.ellipse(0, 0, 64, 98, Math.sin(t * 3) * 0.08, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          break;
        }
        case 'sotaku': {
          // Swirling wind-blade rings + crescent slash arcs in emerald energy
          ctx.save();
          ctx.translate(hipX, hipY - 28);
          for (let i = 0; i < 4; i++) {
            const ang = t * 4.8 + (i * Math.PI) / 2;
            ctx.strokeStyle = i % 2 === 0 ? '#dcfce7' : mimicGreenBright;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.ellipse(0, 0, 66, 26, ang * 0.35, ang, ang + 1.4);
            ctx.stroke();
          }
          ctx.restore();
          break;
        }
        default: {
          // Default Adaptive Mimicry Aura: clean emerald swirl halo + floating diamond shards
          ctx.save();
          ctx.strokeStyle = mimicGreenBright;
          ctx.lineWidth = 2.0;
          ctx.globalAlpha = 0.68;
          ctx.beginPath();
          ctx.ellipse(
            hipX,
            hipY - 24,
            68 + Math.sin(t * 8) * 4,
            100,
            Math.sin(t * 3) * 0.08,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          for (let d = 0; d < 6; d++) {
            const ang = t * 2.1 + (d * Math.PI) / 3;
            const dx = hipX + Math.cos(ang) * 62;
            const dy = hipY - 26 + Math.sin(ang) * 86;
            ctx.fillStyle = d % 2 === 0 ? mimicGreenLight : mimicGreenPrimary;
            ctx.globalAlpha = 0.84;
            ctx.beginPath();
            ctx.moveTo(dx, dy - 7);
            ctx.lineTo(dx + 5, dy);
            ctx.lineTo(dx, dy + 7);
            ctx.lineTo(dx - 5, dy);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
          break;
        }
      }
    } else if (isBfSuper) {
      // Intense golden flame aura + pale-cyan/white lightning bolts (Super Boyfriend & Super Yacine!)
      ctx.save();
      ctx.translate(hipX, hipY - 32);
      const flamePts = 12;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let i = 0; i <= flamePts * 2; i++) {
        const ang = (i / (flamePts * 2)) * Math.PI * 2 - Math.PI * 0.5;
        const isTip = i % 2 === 0;
        const wobble = Math.sin(params.timeSec * 16 + i * 2.1) * (isTip ? 10 : 4);
        const rx = (isTip ? 70 : 50) + wobble;
        const ry = (isTip ? 108 : 78) + wobble;
        const px = Math.cos(ang) * rx;
        const py = Math.sin(ang) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crackling cyan-white lightning arcs
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 1.8;
      for (let l = 0; l < 4; l++) {
        const ang = params.timeSec * 5.2 + (l * Math.PI) / 2;
        const x0 = Math.cos(ang) * 44;
        const y0 = Math.sin(ang) * 58;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 * 1.18 + Math.sin(params.timeSec * 22 + l) * 6, y0 * 0.72);
        ctx.lineTo(x0 * 1.32, y0 * 0.44);
        ctx.stroke();
      }
      ctx.restore();
    } else if (isBfPsycho || isBfDemon) {
      // Intense crimson/violet psychic aura (shared identically by Psycho Boyfriend & Demon Boyfriend)
      ctx.save();
      ctx.translate(hipX, hipY - 32);
      const pGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, 108);
      pGrad.addColorStop(0, 'rgba(239, 68, 68, 0.36)');
      pGrad.addColorStop(0.58, 'rgba(147, 51, 234, 0.24)');
      pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 102, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 4; i++) {
        const ang = params.timeSec * 4.4 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, 56 + i * 5, ang, ang + 0.9);
        ctx.stroke();
      }
      ctx.restore();
    } else if (isBfElectricNeo) {
      // Radiant electric-blue/cyan lightning aura around Pokeboy / NeoJayden Electric Neo
      ctx.save();
      ctx.translate(hipX, hipY - 32);
      const eGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 110);
      eGrad.addColorStop(0, 'rgba(34, 211, 238, 0.42)');
      eGrad.addColorStop(0.6, 'rgba(59, 130, 246, 0.26)');
      eGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 106, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let b = 0; b < 5; b++) {
        const ang = params.timeSec * 6.5 + (b * Math.PI * 2) / 5;
        const bx = Math.cos(ang) * 48;
        const by = Math.sin(ang) * 66;
        ctx.strokeStyle = b % 2 === 0 ? '#67e8f9' : '#ffffff';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(bx * 0.72, by * 0.72);
        ctx.lineTo(bx + Math.sin(params.timeSec * 28 + b) * 9, by - 14);
        ctx.lineTo(bx * 1.18, by - 28);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Power Edd crackling green (or crimson for EXE skin) energy aura + lightning arcs
    if (isEddPower) {
      ctx.save();
      ctx.translate(hipX, hipY - 32);
      const flamePts = 12;
      ctx.fillStyle = isEddExeSkin
        ? 'rgba(220, 38, 38, 0.24)'
        : 'rgba(34, 197, 94, 0.24)';
      ctx.strokeStyle = eddPowerLight;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let i = 0; i <= flamePts * 2; i++) {
        const ang = (i / (flamePts * 2)) * Math.PI * 2 - Math.PI * 0.5;
        const isTip = i % 2 === 0;
        const wobble = Math.sin(params.timeSec * 15 + i * 2.0) * (isTip ? 9 : 4);
        const rx = (isTip ? 68 : 48) + wobble;
        const ry = (isTip ? 102 : 74) + wobble;
        const px = Math.cos(ang) * rx;
        const py = Math.sin(ang) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let b = 0; b < 4; b++) {
        const seed = Math.floor(params.timeSec * 14) * 2.7 + b * 2.3;
        const baseAng = (b / 4) * Math.PI * 2 + Math.sin(seed) * 0.35;
        ctx.strokeStyle = b % 2 === 0 ? '#ffffff' : eddPowerLight;
        ctx.shadowColor = eddPowerAccent;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(Math.cos(baseAng) * 32, Math.sin(baseAng) * 52);
        for (let seg = 1; seg <= 3; seg++) {
          const rStep = 32 + seg * 13;
          const jitter = Math.sin(seed * 6.5 + seg * 4.2) * 12;
          ctx.lineTo(
            Math.cos(baseAng) * rStep - Math.sin(baseAng) * jitter,
            Math.sin(baseAng) * (rStep * 1.3) + Math.cos(baseAng) * jitter
          );
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    for (let i = 0; i < 8; i++) {
      const phase = (params.timeSec * 2.1 + i * 0.125) % 1;
      const wx = hipX + Math.sin(i * 2.1 + params.timeSec * 4.4) * 38;
      const wy = groundY - phase * 180;
      ctx.fillStyle = isPapyrus
        ? i % 2 === 0
          ? `rgba(56, 189, 248, ${0.78 * (1 - phase)})`
          : `rgba(255, 255, 255, ${0.8 * (1 - phase)})`
        : isLoid || isChara
          ? isChara && i % 2 === 1
            ? `rgba(15, 10, 12, ${0.75 * (1 - phase)})`
            : `rgba(239,68,68,${0.7 * (1 - phase)})`
          : isBetty
            ? i % 2 === 0
              ? `rgba(236,72,153,${0.75 * (1 - phase)})`
              : `rgba(15,10,18,${0.72 * (1 - phase)})`
            : isCoverdp
              ? i % 2 === 0
                ? `rgba(134,239,172,${0.86 * (1 - phase)})`
                : `rgba(34,197,94,${0.78 * (1 - phase)})`
              : isShadowSuper && i % 2 === 0
                ? `rgba(255,255,220,${0.92 * (1 - phase)})`
                : `rgba(253,224,71,${0.8 * (1 - phase)})`;
      ctx.beginPath();
      ctx.arc(wx, wy, 4.4 * (1 - phase) + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // CoverDP Back Layer: Default flowing black cape w/ neon emerald-green inner lining, or Kaylen long wavy brown hair!
  if (isCoverdp) {
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(pose.torsoLean * 0.55);
    if (isCoverdpKaylen) {
      // Kaylen: long flowing wavy brown hair cascading behind shoulders & blazer
      ctx.fillStyle = p.hair;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-20, -24);
      ctx.quadraticCurveTo(-34, -10, -32, 6);
      ctx.quadraticCurveTo(-26, 16, -35 + sway * 0.4, 34);
      ctx.quadraticCurveTo(-26, 44, -22 + sway * 0.55, 58);
      ctx.quadraticCurveTo(-12, 48, -4 + sway * 0.4, 62);
      ctx.quadraticCurveTo(6, 50, 16 - sway * 0.25, 58);
      ctx.quadraticCurveTo(22, 42, 28 - sway * 0.35, 34);
      ctx.quadraticCurveTo(24, 18, 28, 4);
      ctx.quadraticCurveTo(24, -12, 16, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = p.hairHighlight || '#8d5b3c';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-18, 4);
      ctx.quadraticCurveTo(-24 + sway * 0.35, 26, -16 + sway * 0.45, 48);
      ctx.moveTo(10, 4);
      ctx.quadraticCurveTo(16 - sway * 0.2, 26, 12 - sway * 0.25, 46);
      ctx.stroke();
    } else {
      // Default: dramatic flowing black cape with glowing neon emerald-green inner lining & outer trim!
      ctx.fillStyle = '#0f1114';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-15, -4);
      ctx.quadraticCurveTo(-36 + sway * 0.4, 26, -46 + sway * 1.15, 76);
      ctx.lineTo(-34 + sway * 0.9, 98);
      ctx.quadraticCurveTo(-22 + sway * 0.7, 74, -12 + sway * 0.5, 68);
      ctx.quadraticCurveTo(0 + sway * 0.3, 62, 14 + sway * 0.25, 70);
      ctx.quadraticCurveTo(26 - sway * 0.2, 76, 32 - sway * 0.35, 100);
      ctx.lineTo(42 - sway * 0.45, 78);
      ctx.quadraticCurveTo(32 - sway * 0.25, 28, 16, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing neon emerald-green inner lining panels peeking wide beneath the coat
      const capeGlow = ctx.createLinearGradient(0, 6, 0, 92);
      capeGlow.addColorStop(0, '#16a34a');
      capeGlow.addColorStop(0.55, '#22c55e');
      capeGlow.addColorStop(1, '#4ade80');
      ctx.fillStyle = capeGlow;
      ctx.beginPath();
      ctx.moveTo(-16, 4);
      ctx.quadraticCurveTo(-30 + sway * 0.4, 34, -38 + sway * 0.95, 74);
      ctx.lineTo(-32 + sway * 0.85, 92);
      ctx.quadraticCurveTo(-18 + sway * 0.65, 68, -6 + sway * 0.45, 66);
      ctx.lineTo(14 + sway * 0.2, 68);
      ctx.quadraticCurveTo(24 - sway * 0.2, 72, 30 - sway * 0.3, 94);
      ctx.lineTo(36 - sway * 0.4, 76);
      ctx.quadraticCurveTo(26 - sway * 0.2, 34, 15, 4);
      ctx.closePath();
      ctx.fill();
      // Outer crisp emerald edge piping along both cape sides
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-15, -3);
      ctx.quadraticCurveTo(-36 + sway * 0.4, 26, -46 + sway * 1.15, 76);
      ctx.lineTo(-34 + sway * 0.9, 98);
      ctx.moveTo(16, -3);
      ctx.quadraticCurveTo(32 - sway * 0.25, 28, 42 - sway * 0.45, 78);
      ctx.lineTo(32 - sway * 0.35, 100);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Girlfriend long, full flowing wavy hair back layer (matches reference height/length in BOTH normal & transformed forms)
  if (isGirlfriend) {
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(pose.torsoLean * 0.52);
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    // Left upper cheek flare -> lush waves cascading past waist/hips
    ctx.moveTo(-22, -24);
    ctx.quadraticCurveTo(-36, -12, -34, 4);
    ctx.quadraticCurveTo(-28, 12, -38 + sway * 0.35, 28);
    ctx.quadraticCurveTo(-29, 36, -37 + sway * 0.55, 52);
    ctx.quadraticCurveTo(-24, 52, -22 + sway * 0.65, 64);
    ctx.quadraticCurveTo(-12, 56, -8 + sway * 0.5, 68);
    ctx.quadraticCurveTo(0, 56, 8 + sway * 0.35, 66);
    ctx.quadraticCurveTo(15, 55, 24 - sway * 0.25, 60);
    ctx.quadraticCurveTo(22, 46, 30 - sway * 0.3, 40);
    ctx.quadraticCurveTo(24, 28, 30 - sway * 0.2, 16);
    ctx.quadraticCurveTo(24, 4, 28, -8);
    ctx.quadraticCurveTo(24, -18, 16, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Layered wavy depth highlights
    ctx.strokeStyle = p.hairHighlight || '#b5583c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.quadraticCurveTo(-26 + sway * 0.3, 28, -18 + sway * 0.5, 54);
    ctx.moveTo(10, 4);
    ctx.quadraticCurveTo(16 - sway * 0.15, 28, 14 - sway * 0.25, 52);
    ctx.stroke();
    // YDC Girl royal blue underlayer streaks extending full length
    if (params.skinId === 'ydc_girl') {
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(-22, 4);
      ctx.quadraticCurveTo(-28, 28, -22 + sway * 0.5, 58);
      ctx.lineTo(-10, 50);
      ctx.quadraticCurveTo(-13, 28, -9, 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(6, 4);
      ctx.quadraticCurveTo(16, 26, 17 - sway * 0.25, 56);
      ctx.lineTo(8, 48);
      ctx.quadraticCurveTo(5, 26, 2, 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Akumu Companion Floating Visual (matches Akumu.jpeg: glossy pink blob, jagged teeth, glowing pink eyes, tendrils)
  if (isBetty && (params.isTransformed || pose.akumuAssist)) {
    const akX = hipX - 42 + Math.sin(params.timeSec * 3.1) * 5;
    const akY = shoulderY - 38 + Math.cos(params.timeSec * 4.2) * 5;
    ctx.save();
    ctx.translate(akX, akY);
    const akScale = (isBettyTrueForm ? 1.16 : 0.92) * (pose.akumuScale ?? 1);
    ctx.scale(akScale, akScale);

    // Subtle pink liquid energy aura wisps
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 22 + Math.sin(params.timeSec * 8) * 2, 0.4, 2.6);
    ctx.stroke();

    // Wispy tendril tails underneath
    ctx.fillStyle = '#ec4899';
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.quadraticCurveTo(-12, 26, -6 + sway * 0.4, 28);
    ctx.quadraticCurveTo(-2, 22, 0, 16);
    ctx.quadraticCurveTo(6, 26, 12 - sway * 0.3, 27);
    ctx.quadraticCurveTo(14, 20, 11, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy pink blob body + stubby arms
    const akGrad = ctx.createRadialGradient(-5, -7, 3, 0, 0, 22);
    akGrad.addColorStop(0, '#fbcfe8');
    akGrad.addColorStop(0.45, '#f472b6');
    akGrad.addColorStop(1, '#db2777');
    ctx.fillStyle = akGrad;
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stubby arms
    ctx.beginPath();
    ctx.ellipse(-16, 4, 4.5, 6, 0.4, 0, Math.PI * 2);
    ctx.ellipse(15, 5, 4.5, 6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing pink eyes
    ctx.fillStyle = '#be185d';
    ctx.beginPath();
    ctx.ellipse(-5.5, -4, 4, 2.8, 0.15, 0, Math.PI * 2);
    ctx.ellipse(6.5, -4, 4, 2.8, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fdf2f8';
    ctx.beginPath();
    ctx.arc(-5, -4.4, 1.5, 0, Math.PI * 2);
    ctx.arc(6.8, -4.4, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Jagged white teeth grin
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, 3);
    ctx.quadraticCurveTo(0, 12, 10, 3);
    ctx.quadraticCurveTo(0, 5, -9, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Helper: Draw complete articulated arm with skin-specific sleeves/bracers/stripes
  const drawArm = (isFront: boolean) => {
    const inPocket =
      pose.handsInPockets === 'both' || (pose.handsInPockets === 'back' && !isFront);
    const sx = shoulderX + (isFront ? 6 : -6);
    const sy = shoulderY + 6;
    const ang1 = (isFront ? pose.fShoulderAngle : pose.bShoulderAngle) + pose.torsoLean;
    const ang2 = isFront ? pose.fElbowAngle : pose.bElbowAngle;
    const uLen = isLoid ? 28 : 25;
    const fLen = isLoid ? 26 : 24;

    const jx = inPocket ? sx + (isFront ? -8 : -11) : sx + Math.sin(ang1) * uLen;
    const jy = inPocket ? sy + 24 : sy + Math.cos(ang1) * uLen;
    const ex = inPocket ? hipX + (isFront ? 5 : -5) : jx + Math.sin(ang1 + ang2) * fLen;
    const ey = inPocket ? hipY - 3 : jy + Math.cos(ang1 + ang2) * fLen;

    let upperCol = p.topPrimary;
    let lowerCol = p.topPrimary;
    let handCol = p.skin;

    if (isLoid && params.skinId === 'phantom') {
      upperCol = p.topSecondary;
      lowerCol = p.topSecondary;
    } else if (isLoid && params.skinId === 'commander') {
      upperCol = p.skin; // Short-sleeve vest exposes muscular forearm/bicep
      lowerCol = p.topSecondary; // Black/gold bracers
      handCol = '#18181b'; // Fingerless gloves
    } else if (isSotaku && params.skinId === 'dawn') {
      upperCol = p.topSecondary; // Dark navy starry tee sleeve
      lowerCol = p.skin;
    } else if (isSotaku && params.skinId === 'shadow') {
      upperCol = p.topPrimary;
      lowerCol = p.topPrimary;
      handCol = '#1c1d21'; // Tactical gloves
    } else if (isBetty) {
      if (params.skinId === 'default') {
        upperCol = p.topPrimary; // Lavender sweater upper
        lowerCol = p.topSecondary; // Bright pink cuff sleeve end
      } else if (params.skinId === 'chara') {
        upperCol = p.topPrimary; // Green sweater
        lowerCol = p.topPrimary;
      } else if (params.skinId === 'sans') {
        upperCol = p.topPrimary; // Cobalt blue zip hoodie sleeve
        lowerCol = p.topPrimary;
      }
      if (isBettyTrueForm) {
        lowerCol = '#831843'; // Corrupted dark-pink clawed forearm
      }
    } else if (isChara) {
      upperCol = p.topPrimary;
      lowerCol = p.topPrimary;
      if (params.skinId === 'storyfell') {
        handCol = '#18181b'; // Fingerless black tactical gloves (StoryFell)
      }
    } else if (isPapyrus) {
      if (params.skinId === 'default') {
        upperCol = p.skin; // Articulated white skeletal humerus
        lowerCol = p.topSecondary; // Sleek orange-red battle glove forearm
        handCol = p.topSecondary; // Orange-red glove hand
      } else if (params.skinId === 'sans') {
        upperCol = p.topPrimary; // Cobalt blue zip hoodie sleeve
        lowerCol = p.topPrimary;
        handCol = p.skin; // Exposed white skeletal finger bones
      } else if (params.skinId === 'underfell') {
        upperCol = p.skin; // White skeletal upper arm
        lowerCol = p.topSecondary; // Spiked crimson-red forearm glove
        handCol = p.topSecondary;
      }
    } else if (isShadow) {
      upperCol = shadowFur;
      lowerCol = shadowFur;
      handCol = '#f8fafc'; // Iconic white gloves
    } else if (isExetior) {
      upperCol = exSkin;
      lowerCol = exSkin;
      handCol = '#f8fafc'; // Iconic white Sonic gloves
    } else if (isEdd) {
      if (isEddPower) {
        upperCol = p.skin;
        lowerCol = eddPowerGlove;
        handCol = eddPowerGlove;
      } else if (params.skinId === 'street_fighter') {
        upperCol = p.topPrimary;
        lowerCol = p.topPrimary;
        handCol = '#18181b';
      } else if (params.skinId === 'dragon_warrior') {
        upperCol = p.topPrimary;
        lowerCol = p.topSecondary;
        handCol = '#1f2124';
      } else {
        upperCol = p.topPrimary;
      }
    } else if (isTom) {
      if (isTomDemon) {
        upperCol = tomDemonSkin;
        lowerCol = tomDemonSkin;
        handCol = tomDemonDark;
      } else if (params.skinId === 'street_fighter') {
        upperCol = p.skin;
        lowerCol = '#e4e4e7';
        handCol = '#245aa3';
      } else if (params.skinId === 'dragon_warrior') {
        upperCol = p.skin;
        lowerCol = '#ebe3d0'; // Heavy cream-white cloth forearm wraps
        handCol = '#1e429f';
      } else if (params.skinId === 'exe') {
        upperCol = p.topPrimary;
        lowerCol = '#1c1d21';
        handCol = '#7f1d1d';
      } else if (params.skinId === 'champion') {
        upperCol = p.topPrimary;
        lowerCol = p.topPrimary;
        handCol = '#ca9e3d';
      } else {
        upperCol = p.topPrimary;
        lowerCol = p.topPrimary;
        handCol = p.skin;
      }
    } else if (isMatt) {
      if (isMattDemon) {
        upperCol = '#3b1d5e';
        lowerCol = '#2a1245';
        handCol = mattDemonCrimson;
      } else if (params.skinId === 'street_fighter') {
        upperCol = p.skin;
        lowerCol = '#e4e4e7';
        handCol = '#7848a0';
      } else if (params.skinId === 'dragon_warrior') {
        upperCol = p.skin;
        lowerCol = '#6b3f96';
        handCol = '#d4a34a';
      } else if (params.skinId === 'exe') {
        upperCol = p.topPrimary;
        lowerCol = '#231f24';
        handCol = '#18181b';
      } else if (params.skinId === 'champion') {
        upperCol = p.skin;
        lowerCol = '#e4e4e7';
        handCol = '#247346';
      } else {
        upperCol = p.topPrimary;
        lowerCol = p.topSecondary;
        handCol = p.skin;
      }
    } else if (isTord) {
      if (isTordRedLeader) {
        if (isFront || tordDualMechArms) {
          // Articulated crimson/gunmetal mechanical arm(s) matching Red Leader reference portraits
          upperCol = tordRLSteel;
          lowerCol = tordRLRed;
          handCol = '#991b1b';
        } else if (params.skinId === 'dragon_warrior') {
          upperCol = p.skin;
          lowerCol = '#2a2426';
          handCol = '#27272a';
        } else {
          upperCol = '#27272a';
          lowerCol = '#27272a';
          handCol = '#18181b';
        }
      } else if (params.skinId === 'street_fighter') {
        upperCol = p.skin;
        lowerCol = '#e5dcc5';
        handCol = '#b92b27';
      } else if (params.skinId === 'dragon_warrior') {
        upperCol = p.topPrimary;
        lowerCol = '#2d2629';
        handCol = '#27272a';
      } else if (params.skinId === 'exe') {
        upperCol = p.topPrimary;
        lowerCol = '#26272b';
        handCol = '#18181b';
      } else if (params.skinId === 'champion') {
        upperCol = p.skin;
        lowerCol = '#7f1d1d';
        handCol = '#272225';
      } else {
        // Default red hoodie sleeves
        upperCol = p.topPrimary;
        lowerCol = p.topPrimary;
        handCol = p.skin;
      }
    } else if (isPikaLoli) {
      if (params.skinId === 'casual') {
        upperCol = '#f9a8d4'; // soft pink zip hoodie sleeves
        lowerCol = '#f9a8d4';
        handCol = p.skin;
      } else if (params.skinId === 'school') {
        upperCol = '#f8fafc'; // white short sailor sleeve
        lowerCol = p.skin;
        handCol = p.skin;
      } else {
        // Default black cropped hoodie sleeves
        upperCol = p.topPrimary;
        lowerCol = p.topPrimary;
        handCol = p.skin;
      }
    } else if (isGirlfriend) {
      if (params.skinId === 'dark_player') {
        upperCol = '#dc2626';
        lowerCol = '#dc2626';
        handCol = '#27272a'; // black fingerless gloves
      } else if (params.skinId === 'ydc_girl') {
        upperCol = '#f97316'; // orange short sleeve
        lowerCol = p.skin;
        handCol = '#27272a';
      } else if (params.skinId === 'jackson') {
        upperCol = '#db2777'; // hot magenta short sleeve
        lowerCol = p.skin;
        handCol = '#3f3f46';
      } else if (params.skinId === 'daria') {
        upperCol = p.skin; // thin-strap camisole
        lowerCol = p.skin;
        handCol = '#27272a';
      } else if (params.skinId === 'talia') {
        upperCol = '#39e600'; // lime-neon short sleeve
        lowerCol = p.skin;
        handCol = p.skin;
      } else {
        // Default sleeveless red mini dress
        upperCol = p.skin;
        lowerCol = p.skin;
        handCol = p.skin;
      }
    } else if (isBoyfriend) {
      if (params.skinId === 'pokeboy') {
        upperCol = '#27272a'; // dark charcoal hoodie sleeve
        lowerCol = '#27272a';
        handCol = p.skin;
      } else if (params.skinId === 'neojayden') {
        upperCol = '#18181b'; // black tee sleeve w/ cyan trim
        lowerCol = p.skin;
        handCol = '#18181b'; // black fingerless glove w/ cyan X
      } else if (params.skinId === 'ydc') {
        upperCol = '#f3e8ff'; // off-white/lavender tee sleeve
        lowerCol = p.skin;
        handCol = '#18181b'; // black fingerless glove w/ red cuff
      } else if (params.skinId === 'timeskip') {
        upperCol = '#27272a'; // charcoal-black tee sleeve
        lowerCol = p.skin;
        handCol = p.skin;
      } else {
        upperCol = '#f8fafc'; // white tee sleeve (Default & Yacine)
        lowerCol = p.skin;
        handCol = p.skin;
      }
    } else if (isRobert) {
      if (isRobertTrueForm) {
        upperCol = params.skinId === 'among_us' ? '#dc2626' : '#09090b';
        lowerCol = '#09090b';
        handCol = '#09090b';
      } else if (params.skinId === 'among_us') {
        upperCol = '#dc2626';
        lowerCol = '#dc2626';
        handCol = '#b91c1c';
      } else if (params.skinId === 'tactical') {
        upperCol = '#27272a';
        lowerCol = '#27272a';
        handCol = '#18181b';
      } else {
        upperCol = '#27272a';
        lowerCol = '#27272a';
        handCol = p.skin;
      }
    } else if (isMitori) {
      if (isMitoriTrueForm || (isMitoriHalfTransformed && isFront)) {
        upperCol = '#09090b';
        lowerCol = '#115e59';
        handCol = '#134e4a';
      } else if (params.skinId === 'among_us') {
        upperCol = '#22c55e';
        lowerCol = '#22c55e';
        handCol = '#16a34a';
      } else if (params.skinId === 'tactical') {
        upperCol = '#166534';
        lowerCol = '#14532d';
        handCol = '#18181b';
      } else {
        upperCol = '#fef3c7';
        lowerCol = '#fef3c7';
        handCol = p.skin;
      }
    } else if (isDillaw) {
      if (params.skinId === 'among_us') {
        upperCol = '#facc15';
        lowerCol = '#facc15';
        handCol = '#eab308';
      } else if (params.skinId === 'tactical') {
        upperCol = '#27272a';
        lowerCol = '#18181b';
        handCol = '#18181b';
      } else {
        // Default: golden-yellow zip jacket sleeves w/ bare hands
        upperCol = '#facc15';
        lowerCol = '#eab308';
        handCol = p.skin;
      }
    } else if (isPinku) {
      if (params.skinId === 'among_us') {
        upperCol = '#f9a8c4';
        lowerCol = '#f48fb1';
        handCol = '#f48fb1';
      } else if (params.skinId === 'tactical') {
        // Cropped pink tactical jacket sleeves w/ rolled cuff, black undersuit forearm & fingerless glove
        upperCol = '#ec7ca2';
        lowerCol = '#27272a';
        handCol = '#18181b';
      } else {
        // Default: cozy coral-pink ribbed turtleneck sleeves w/ bare hands
        upperCol = '#f2848f';
        lowerCol = '#eb7784';
        handCol = p.skin;
      }
    } else if (isTabi) {
      if (params.skinId === 'human') {
        // Human: black short-sleeve tee sleeve over taupe-brown ribbed long-sleeve undershirt
        upperCol = '#18181b';
        lowerCol = '#7d6c64';
        handCol = p.skin;
      } else {
        // Default: muted teal-blue zip hoodie sleeves w/ dark slate cuff & fair flesh-toned hands
        upperCol = '#425e73';
        lowerCol = '#3b5367';
        handCol = p.skin;
      }
    } else if (isAgoti) {
      // Pullover hoodie sleeves (crimson red for Default AGOTI, vibrant emerald green for AnasXAgoti) & black fingerless gloves
      upperCol = agotiHoodieMain;
      lowerCol = agotiHoodieDark;
      handCol = '#18181b';
    } else if (isCoverdp) {
      // Dark charcoal open coat (Default) or tailored black blazer (Kaylen) sleeves + sleek black fitted gloves
      upperCol = isCoverdpKaylen ? '#1c1d21' : '#25272d';
      lowerCol = isCoverdpKaylen ? '#18191c' : '#1e2025';
      handCol = '#141518';
    }

    const uRad1 = isPapyrus && params.skinId !== 'sans' ? 3.8 : isMitoriHalfTransformed && isFront ? 9.5 : isMitoriTrueForm ? 8.2 : 6.8;
    const uRad2 = isPapyrus && params.skinId !== 'sans' ? 3.4 : isMitoriHalfTransformed && isFront ? 8.2 : isMitoriTrueForm ? 7.6 : 5.4;
    const lRad1 = isPapyrus && params.skinId !== 'sans' ? 5.6 : isMitoriHalfTransformed && isFront ? 12.2 : isMitoriTrueForm ? 10.6 : 5.4;
    const lRad2 = isPapyrus && params.skinId !== 'sans' ? 4.8 : isMitoriHalfTransformed && isFront ? 13.8 : isMitoriTrueForm ? 11.4 : 4.4;
    drawTaperedSegment(ctx, sx, sy, jx, jy, uRad1, uRad2, upperCol);
    drawTaperedSegment(ctx, jx, jy, ex, ey, lRad1, lRad2, lowerCol);

    // Papyrus shoulder puffs / spiked pauldrons / bone elbow & glove cuffs
    if (isPapyrus) {
      if (params.skinId === 'default') {
        // White armor ball shoulder + gold trim ring + gold glove cuff
        ctx.fillStyle = p.topPrimary;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = p.topTrim;
        ctx.beginPath();
        ctx.arc(jx, jy, 5.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (params.skinId === 'underfell') {
        // Spiked black shoulder armor pauldron
        ctx.fillStyle = p.topPrimary;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(sx - 6, sy - 4);
        ctx.lineTo(sx - 15, sy - 14);
        ctx.lineTo(sx + 6, sy - 6);
        ctx.lineTo(sx + 5, sy + 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Jagged red glove cuff spikes
        ctx.fillStyle = p.topSecondary;
        ctx.beginPath();
        ctx.arc(jx, jy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Shadow outer crimson arm stripes + cel highlight + rectangular black-red gauntlet cuff + 3D golden Inhibitor Ring!
    if (isShadow) {
      const drawEdgeStripe = (x1: number, y1: number, x2: number, y2: number, offset: number) => {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * offset;
        const ny = (dx / len) * offset;
        ctx.strokeStyle = shadowStripe;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1 + nx, y1 + ny);
        ctx.lineTo(x2 + nx, y2 + ny);
        ctx.stroke();
        ctx.strokeStyle = shadowStripeHi;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(x1 + nx * 1.12, y1 + ny * 1.12);
        ctx.lineTo(x2 + nx * 1.12, y2 + ny * 1.12);
        ctx.stroke();
      };
      drawEdgeStripe(sx, sy, jx, jy, -2.6);
      drawEdgeStripe(jx, jy, ex, ey, -2.1);

      // Properly oriented black-and-red rectangular gauntlet cuff & thick 3D gold Inhibitor Ring
      const fAng = ang1 + ang2;
      const cuffX = lerp(jx, ex, 0.72);
      const cuffY = lerp(jy, ey, 0.72);
      ctx.save();
      ctx.translate(cuffX, cuffY);
      ctx.rotate(-fAng);
      // Black/red cuff sleeve
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-7.8, -5.5, 15.6, 10.5, 3);
      ctx.fill();
      ctx.stroke();
      // Crimson cuff band accent
      ctx.fillStyle = shadowStripe;
      ctx.fillRect(-6.8, -3.5, 13.6, 4.4);
      // White cuff flare edge toward glove
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-8.8, 3.6, 17.6, 4.4, 2);
      ctx.fill();
      ctx.stroke();
      // Thick 3D Golden Inhibitor Ring around wrist
      const ringGrad = ctx.createLinearGradient(-9.5, 0, 9.5, 0);
      ringGrad.addColorStop(0, '#b45309');
      ringGrad.addColorStop(0.28, '#fde047');
      ringGrad.addColorStop(0.55, '#fef9c3');
      ringGrad.addColorStop(0.82, '#eab308');
      ringGrad.addColorStop(1, '#92400e');
      ctx.fillStyle = ringGrad;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-9.2, -1.8, 18.4, 6.2, 3.1);
      ctx.fill();
      ctx.stroke();
      // Crisp specular highlight dot on ring
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(-2.6, 0.4, 3.4, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    // Exetior folded white Sonic glove cuff at wrist
    if (isExetior) {
      const fAng = ang1 + ang2;
      const cuffX = lerp(jx, ex, 0.74);
      const cuffY = lerp(jy, ey, 0.74);
      ctx.save();
      ctx.translate(cuffX, cuffY);
      ctx.rotate(-fAng);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(-8.8, -4.6, 17.6, 9.6, 4.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-7.6, 0.8, 15.2, 3.2);
      ctx.restore();
    }

    // Tom Dragon Warrior heavy cream-white cloth forearm wraps with royal-blue wrist cuffs
    if (isTom && !isTomDemon && params.skinId === 'dragon_warrior') {
      const fAng = ang1 + ang2;
      const cuffX = lerp(jx, ex, 0.72);
      const cuffY = lerp(jy, ey, 0.72);
      ctx.save();
      ctx.translate(cuffX, cuffY);
      ctx.rotate(-fAng);
      ctx.fillStyle = '#1e429f';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-6.8, -4.4, 13.6, 8.8, 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Diagonal cream wrap criss-cross lines
      ctx.strokeStyle = '#b9ad92';
      ctx.lineWidth = 1.4;
      for (let w = 0.22; w <= 0.62; w += 0.2) {
        const wx = lerp(jx, ex, w);
        const wy = lerp(jy, ey, w);
        ctx.beginPath();
        ctx.moveTo(wx - 4.8, wy - 2.2);
        ctx.lineTo(wx + 4.8, wy + 2.2);
        ctx.stroke();
      }
    }

    // Commander short sleeve cap & gold bracer trim
    if (isLoid && params.skinId === 'commander') {
      const capX = sx + Math.sin(ang1) * 14;
      const capY = sy + Math.cos(ang1) * 14;
      drawTaperedSegment(ctx, sx, sy, capX, capY, 8.0, 7.6, p.topSecondary);
      // Crimson flame accent on sleeve
      ctx.fillStyle = p.topPrimary;
      ctx.beginPath();
      ctx.arc((sx + capX) * 0.5, (sy + capY) * 0.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Gold bracer cuff
      ctx.strokeStyle = p.topTrim;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(jx, jy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }

    // Loid Phantom gold shoulder pauldron
    if (isLoid && params.skinId === 'phantom') {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-ang1 * 0.3);
      ctx.fillStyle = p.topSecondary;
      ctx.strokeStyle = p.topTrim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -2, 11, 6, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Sotaku Default double purple forearm stripes
    if (isSotaku && params.skinId === 'default') {
      const midX = lerp(jx, ex, 0.45);
      const midY = lerp(jy, ey, 0.45);
      const mid2X = lerp(jx, ex, 0.65);
      const mid2Y = lerp(jy, ey, 0.65);
      ctx.fillStyle = p.topTrim;
      ctx.beginPath();
      ctx.arc(midX, midY, 4.2, 0, Math.PI * 2);
      ctx.arc(mid2X, mid2Y, 4.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sotaku Shadow crimson arm straps
    if (isSotaku && params.skinId === 'shadow') {
      const m1x = lerp(sx, jx, 0.65);
      const m1y = lerp(sy, jy, 0.65);
      const m2x = lerp(jx, ex, 0.55);
      const m2y = lerp(jy, ey, 0.55);
      ctx.fillStyle = p.topSecondary;
      ctx.beginPath();
      ctx.arc(m1x, m1y, 5.4, 0, Math.PI * 2);
      ctx.arc(m2x, m2y, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hand extended slightly past wrist cuff along forearm axis (hidden neatly inside pocket when tucked!)
    const handAngle = inPocket ? 0 : ang1 + ang2;
    const hxHand = inPocket ? ex : ex + Math.sin(handAngle) * 2.8;
    const hyHand = inPocket ? ey : ey + Math.cos(handAngle) * 2.8;

    if (inPocket) {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ex - 5, ey - 3);
      ctx.lineTo(ex + 5, ey + 2);
      ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(hxHand, hyHand);
      ctx.rotate(-handAngle);
      if (isBetty && (isBettyTrueForm || pose.morphClaws)) {
        // Shapeshifting monstrous dark-pink/black claws!
        const clawLen = isBettyTrueForm ? 19 : 14;
        ctx.fillStyle = isBettyTrueForm ? '#180c16' : '#831843';
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.4, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let c = -1; c <= 1; c++) {
          ctx.beginPath();
          ctx.moveTo(c * 2.6 - 1.5, 4);
          ctx.lineTo(c * 3.4, clawLen);
          ctx.lineTo(c * 2.6 + 1.5, 4);
          ctx.closePath();
          ctx.fillStyle = isBettyTrueForm ? '#ec4899' : '#db2777';
          ctx.fill();
          ctx.stroke();
        }
      } else if (isMitori && (isMitoriTrueForm || (isMitoriHalfTransformed && isFront))) {
        // Massive monstrous dark-green clawed hand (single left arm in Half Transformed, dual in True Form)
        ctx.fillStyle = '#115e59';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.ellipse(0, 2, 11.2, 10.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let c = -1; c <= 1; c++) {
          ctx.beginPath();
          ctx.moveTo(c * 4.8 - 2.6, 6);
          ctx.quadraticCurveTo(c * 8.2, 19, c * 5.8, 25);
          ctx.lineTo(c * 4.8 + 2.6, 6);
          ctx.closePath();
          ctx.fillStyle = '#0f766e';
          ctx.fill();
          ctx.stroke();
        }
      } else if (isShadow || isExetior) {
        // Iconic oversized white Sonic-style gloved fist with sculpted fingers, thumb, & cel shade!
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.ellipse(0, 1.5, 8.6, 9.2, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Cool blue-grey underside cel shadow on glove palm
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(-1.4, 4.2, 6.2, 5.0, 0.1, 0, Math.PI * 2);
        ctx.fill();
        // Curled finger knuckle ridges
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        for (const fx of [-3.6, 0.2, 3.8]) {
          ctx.beginPath();
          ctx.moveTo(fx, 1.2);
          ctx.quadraticCurveTo(fx + 0.6, 5.2, fx - 0.3, 8.4);
          ctx.stroke();
        }
        // Sculpted tucked thumb
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(5.8, -0.4, 3.4, 5.1, 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (isAgoti) {
        // Agoti wide hoodie cuff double white/light-grey horizontal stripes + black fingerless glove w/ pale peach fingertips
        ctx.save();
        ctx.fillStyle = agotiHoodieMain;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-5.6, -12.5, 11.2, 8.2);
        ctx.strokeRect(-5.6, -12.5, 11.2, 8.2);
        ctx.fillStyle = agotiStripeCol;
        ctx.fillRect(-5.3, -11.2, 10.6, 2.0);
        ctx.fillRect(-5.3, -7.8, 10.6, 2.0);
        ctx.restore();
        // Black fingerless glove body + pale fingertips
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0.5, 5.1, 5.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = p.skin;
        ctx.beginPath();
        ctx.ellipse(0.6, 4.4, 3.6, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (isCoverdp) {
        // Coat cuff trim (Default tattered edge / Kaylen tailored cuff w/ buttons) + fitted black glove
        ctx.save();
        if (isCoverdpKaylen) {
          ctx.fillStyle = '#18191c';
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 1.4;
          ctx.fillRect(-5.0, -10.5, 10.0, 6.2);
          ctx.strokeRect(-5.0, -10.5, 10.0, 6.2);
          ctx.fillStyle = '#52525b';
          ctx.fillRect(2.2, -9.2, 1.3, 1.3);
          ctx.fillRect(2.2, -6.8, 1.3, 1.3);
        } else {
          ctx.fillStyle = '#2e3138';
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-5.4, -11.5);
          ctx.lineTo(5.4, -11.5);
          ctx.lineTo(5.8, -5.2);
          ctx.lineTo(2.4, -6.6);
          ctx.lineTo(0, -4.4);
          ctx.lineTo(-2.8, -6.6);
          ctx.lineTo(-5.8, -5.0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = '#141518';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0.4, 4.9, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#3f3f46';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-2.4, -1.2);
        ctx.lineTo(2.4, -1.2);
        ctx.stroke();
      } else {
        ctx.fillStyle = handCol;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.5, 5.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    if (pose.flameHands && !inPocket) {
      ctx.fillStyle = pose.flameHands;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(hxHand, hyHand, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    return { sx, sy, jx, jy, ex: hxHand, ey: hyHand };
  };

  // Helper: Draw complete articulated leg with skin-accurate pants/socks/boots/sneakers
  const drawLeg = (isFront: boolean) => {
    const hx = hipX + (isFront ? 5 : -6);
    const hy = hipY;
    const ang1 = isFront ? pose.fHipAngle : pose.bHipAngle;
    const ang2 = isFront ? pose.fKneeAngle : pose.bKneeAngle;

    const kx = hx + Math.sin(ang1) * thighLen;
    const ky = hy + Math.cos(ang1) * thighLen;
    const ax = kx + Math.sin(ang1 + ang2) * shinLen;
    const ay = ky + Math.cos(ang1 + ang2) * shinLen;

    const thighW =
      isPapyrus && params.skinId === 'default'
        ? 4.4
        : isLoid && params.skinId === 'commander'
          ? 10.5
          : isLoid
            ? 8.6
            : 7.8;
    const kneeW =
      isPapyrus && params.skinId !== 'underfell'
        ? 4.2
        : isLoid && params.skinId === 'commander'
          ? 9.5
          : 6.8;
    const ankleW = isPapyrus && params.skinId === 'sans' ? 4.0 : 5.6;

    const thighCol = isShadow
      ? shadowFur
      : isExetior
        ? exFur
        : isMitoriTrueForm
          ? '#09090b'
          : isEddPower
            ? '#4b453f'
            : isBfPsycho
              ? '#dc2626'
              : (isSotaku && params.skinId === 'dawn') ||
                  (isBetty && params.skinId === 'sans') ||
                  (isPapyrus && params.skinId === 'default') ||
                  (isPikaLoli && params.skinId === 'school') ||
                  (isGirlfriend &&
                    (params.skinId === 'default' ||
                      params.skinId === 'ydc_girl' ||
                      params.skinId === 'daria'))
                ? p.skin
                : p.pants;
    const shinCol = isShadow
      ? shadowFur
      : isExetior
        ? exFur
        : isMitoriTrueForm
          ? '#09090b'
          : isEddPower
            ? eddPowerPrimary
            : isBfPsycho
              ? '#dc2626'
              : (isBetty && params.skinId === 'sans') ||
                  isChara ||
                  (isPapyrus && params.skinId !== 'underfell') ||
                  (isPikaLoli && params.skinId === 'school') ||
                  (isDillaw && params.skinId === 'default') ||
                  (isPinku && params.skinId === 'default') ||
                  (isGirlfriend &&
                    (params.skinId === 'default' ||
                      params.skinId === 'ydc_girl' ||
                      params.skinId === 'daria' ||
                      params.skinId === 'jackson'))
                ? p.skin
                : p.pants;

    drawTaperedSegment(ctx, hx, hy, kx, ky, thighW, kneeW, thighCol);

    if (isPapyrus && params.skinId === 'default') {
      // Exposed bone knee joint + tall orange-red folded boots with 2 gold straps!
      drawTaperedSegment(ctx, kx, ky, ax, ay, 4.0, 3.6, p.skin);
      ctx.fillStyle = p.skin;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(kx, ky, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const bootTopX = lerp(kx, ax, 0.25);
      const bootTopY = lerp(ky, ay, 0.25);
      drawTaperedSegment(ctx, bootTopX, bootTopY, ax, ay, 8.2, 6.2, p.shoes);
      // Folded boot collar + 2 gold horizontal straps
      ctx.fillStyle = p.shoes;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bootTopX - 8, bootTopY - 3, 16, 7, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.shoeAccent;
      ctx.fillRect(lerp(bootTopX, ax, 0.4) - 5, lerp(bootTopY, ay, 0.4), 10, 3);
      ctx.fillRect(lerp(bootTopX, ax, 0.68) - 5, lerp(bootTopY, ay, 0.68), 10, 3);
    } else if (isPapyrus && params.skinId === 'sans') {
      // Black athletic shorts with white side stripe -> exposed white bone shins -> white socks -> fuzzy pink slippers!
      const shortEndX = lerp(hx, kx, 0.72);
      const shortEndY = lerp(hy, ky, 0.72);
      drawTaperedSegment(ctx, hx, hy, shortEndX, shortEndY, 8.4, 7.2, '#18181b');
      const sockTopX = lerp(kx, ax, 0.56);
      const sockTopY = lerp(ky, ay, 0.56);
      drawTaperedSegment(ctx, kx, ky, sockTopX, sockTopY, 4.2, 3.6, p.skin);
      ctx.fillStyle = p.skin;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(kx, ky, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawTaperedSegment(ctx, sockTopX, sockTopY, ax, ay, 5.4, 5.0, p.socksColor || '#f8fafc');
    } else if (isPapyrus && params.skinId === 'underfell') {
      // Fitted black pants -> tall crimson boots with 3 black straps!
      drawTaperedSegment(ctx, kx, ky, ax, ay, 6.2, 5.4, p.pants);
      const bootTopX = lerp(kx, ax, 0.25);
      const bootTopY = lerp(ky, ay, 0.25);
      drawTaperedSegment(ctx, bootTopX, bootTopY, ax, ay, 7.8, 6.0, p.shoes);
      ctx.fillStyle = p.shoeAccent;
      for (const frac of [0.25, 0.48, 0.72]) {
        ctx.fillRect(lerp(bootTopX, ax, frac) - 5, lerp(bootTopY, ay, frac), 10, 2.8);
      }
    } else if (isSotaku && params.skinId === 'dawn') {
      // Exposed knee -> navy starry knee-high sock starting just below knee
      const sockStartX = lerp(kx, ax, 0.28);
      const sockStartY = lerp(ky, ay, 0.28);
      drawTaperedSegment(ctx, kx, ky, sockStartX, sockStartY, 6.2, 5.8, p.skin);
      drawTaperedSegment(ctx, sockStartX, sockStartY, ax, ay, 6.0, 5.0, shinCol);
      // Yellow star accent on sock
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(lerp(sockStartX, ax, 0.45), lerp(sockStartY, ay, 0.45), 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (isBetty && params.skinId === 'sans') {
      // Black athletic shorts with white side stripe -> exposed knee -> white crew socks!
      const shortEndX = lerp(hx, kx, 0.72);
      const shortEndY = lerp(hy, ky, 0.72);
      drawTaperedSegment(ctx, hx, hy, shortEndX, shortEndY, 8.8, 7.6, '#18181b');
      const sockTopX = lerp(kx, ax, 0.48);
      const sockTopY = lerp(ky, ay, 0.48);
      drawTaperedSegment(ctx, kx, ky, sockTopX, sockTopY, 6.4, 5.8, p.skin);
      drawTaperedSegment(ctx, sockTopX, sockTopY, ax, ay, 6.0, 5.4, p.socksColor || '#f8fafc');
    } else if (isChara) {
      // Tailored shorts (Brown / Navy / Black Cargo with red trim) -> bare knee -> ankle socks!
      const shortEndX = lerp(hx, kx, 0.7);
      const shortEndY = lerp(hy, ky, 0.7);
      drawTaperedSegment(ctx, hx, hy, shortEndX, shortEndY, 8.6, 7.6, p.pants);
      if (params.skinId === 'storyfell') {
        ctx.strokeStyle = p.shoeAccent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(shortEndX, shortEndY, 6.2, 0, Math.PI);
        ctx.stroke();
      }
      const sockTopX = lerp(kx, ax, 0.56);
      const sockTopY = lerp(ky, ay, 0.56);
      drawTaperedSegment(ctx, kx, ky, sockTopX, sockTopY, 6.2, 5.6, p.skin);
      drawTaperedSegment(ctx, sockTopX, sockTopY, ax, ay, 6.0, 5.4, p.socksColor || '#f8fafc');
      if (params.skinId === 'storyfell') {
        // Combat boot shaft & red laces
        const bootTopX = lerp(sockTopX, ax, 0.35);
        const bootTopY = lerp(sockTopY, ay, 0.35);
        drawTaperedSegment(ctx, bootTopX, bootTopY, ax, ay, 6.5, 5.8, p.shoes);
        ctx.strokeStyle = p.shoeAccent;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(bootTopX, bootTopY + 2);
        ctx.lineTo(ax, ay - 2);
        ctx.stroke();
      }
    } else {
      drawTaperedSegment(ctx, kx, ky, ax, ay, kneeW, ankleW, shinCol);
      if (isShadow) {
        // Sleek outer crimson edge stripe running along both thigh and shin!
        const drawLegStripe = (x1: number, y1: number, x2: number, y2: number, offset: number) => {
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * offset;
          const ny = (dx / len) * offset;
          ctx.strokeStyle = shadowStripe;
          ctx.lineWidth = 2.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1 + nx, y1 + ny);
          ctx.lineTo(x2 + nx, y2 + ny);
          ctx.stroke();
          ctx.strokeStyle = shadowStripeHi;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(x1 + nx * 1.12, y1 + ny * 1.12);
          ctx.lineTo(x2 + nx * 1.12, y2 + ny * 1.12);
          ctx.stroke();
        };
        drawLegStripe(hx, hy, kx, ky, -3.1);
        drawLegStripe(kx, ky, ax, ay, -2.5);
      }
    }

    // Loid Phantom tall combat boots / Loid Commander gold-trimmed greaves / Sotaku Dawn armor / Betty tall brown boots
    if ((isLoid && params.skinId === 'phantom') || (isBetty && (params.skinId === 'default' || params.skinId === 'chara'))) {
      const bootTopX = lerp(kx, ax, 0.36);
      const bootTopY = lerp(ky, ay, 0.36);
      drawTaperedSegment(ctx, bootTopX, bootTopY, ax, ay, 6.8, 5.8, p.shoes);
      if (isBetty && params.skinId === 'default') {
        // Boot lace detail
        ctx.strokeStyle = '#3f2419';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(bootTopX, bootTopY + 3);
        ctx.lineTo(ax, ay - 3);
        ctx.stroke();
      }
    } else if (isLoid && params.skinId === 'commander') {
      const greaveX = lerp(kx, ax, 0.35);
      const greaveY = lerp(ky, ay, 0.35);
      drawTaperedSegment(ctx, greaveX, greaveY, ax, ay, 7.2, 6.0, p.shoes);
      ctx.strokeStyle = p.topTrim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(greaveX, greaveY);
      ctx.lineTo(ax, ay);
      ctx.stroke();
    } else if (isSotaku && params.skinId === 'shadow') {
      // Red thigh strap
      const strapX = lerp(hx, kx, 0.55);
      const strapY = lerp(hy, ky, 0.55);
      ctx.fillStyle = p.topSecondary;
      ctx.beginPath();
      ctx.arc(strapX, strapY, 6.8, 0, Math.PI * 2);
      ctx.fill();
      // Crimson shin guard
      const guardX = lerp(kx, ax, 0.3);
      const guardY = lerp(ky, ay, 0.3);
      drawTaperedSegment(ctx, guardX, guardY, ax, ay, 6.8, 5.8, '#991b1b');
      // Metallic knee pad
      ctx.fillStyle = '#71717a';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(kx + 2, ky, 5.8, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isTom && !isTomDemon && params.skinId === 'dragon_warrior') {
      // Sewn-on square slate-gray knee patch on baggy pants
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(kx - 5.5, ky - 5, 11, 10, 1.5);
      ctx.fill();
      ctx.stroke();
      // Tall royal-blue martial arts combat boot shaft with brown cross-laces
      const bootTopX = lerp(kx, ax, 0.34);
      const bootTopY = lerp(ky, ay, 0.34);
      drawTaperedSegment(ctx, bootTopX, bootTopY, ax, ay, 7.2, 6.2, '#1e429f');
      ctx.strokeStyle = '#8b5a2b';
      ctx.lineWidth = 1.7;
      for (let l = 0.42; l <= 0.86; l += 0.22) {
        const lx = lerp(kx, ax, l);
        const ly = lerp(ky, ay, l);
        ctx.beginPath();
        ctx.moveTo(lx - 4.5, ly - 1.5);
        ctx.lineTo(lx + 4.5, ly + 1.5);
        ctx.stroke();
      }
    }

    // Ground-aligned or trajectory-aligned sneaker/boot silhouette
    const shinAngle = ang1 + ang2;
    const nearFloor = (pose.grounded || pose.floorRestY !== undefined) && ay + 11 >= groundY;
    const footAngle = nearFloor
      ? 0
      : Math.max(-1.25, Math.min(0.65, -shinAngle * 0.72));

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(footAngle);
    if (isShadow) {
      // Iconic sculpted Air Shoes (identical across Default, Super Shadow, Shadic, Super Shadic!)
      // Tall black-and-red contoured ankle collar
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-9.5, -13, 18.5, 11.5, [4, 4, 2, 2]);
      ctx.fill();
      ctx.stroke();
      // Crimson top collar rim
      ctx.fillStyle = shadowStripe;
      ctx.beginPath();
      ctx.roundRect(-8.5, -12, 16.5, 4.6, 2);
      ctx.fill();
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Thick 3D Golden Ankle Inhibitor Ring
      const aRingGrad = ctx.createLinearGradient(-10, -7, 10, -7);
      aRingGrad.addColorStop(0, '#b45309');
      aRingGrad.addColorStop(0.28, '#fde047');
      aRingGrad.addColorStop(0.55, '#fef9c3');
      aRingGrad.addColorStop(0.82, '#eab308');
      aRingGrad.addColorStop(1, '#92400e');
      ctx.fillStyle = aRingGrad;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-10.2, -7.2, 20.4, 5.8, 2.9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(-2.5, -5.2, 3.8, 1.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Sculpted black heel housing curving behind white instep
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11.5, -2.5);
      ctx.lineTo(1.5, -2.5);
      ctx.lineTo(6.5, 6.5);
      ctx.lineTo(-11.5, 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp sloped white instep dome
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-3.5, -2.2);
      ctx.quadraticCurveTo(13, -3.6, 21.8, 4.2);
      ctx.lineTo(20.6, 7.6);
      ctx.lineTo(-3.5, 7.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle cool-grey cel shadow across bottom of white dome
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(-2.5, 4.2);
      ctx.lineTo(20.2, 4.2);
      ctx.lineTo(19.8, 6.8);
      ctx.lineTo(-2.5, 6.8);
      ctx.closePath();
      ctx.fill();

      // Bold crimson-red hover sole, chunky heel block & front toe guard
      ctx.fillStyle = shadowStripe;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12.2, 4.8);
      ctx.lineTo(-2.8, 4.8);
      ctx.lineTo(0.2, 6.4);
      ctx.lineTo(12.2, 6.4);
      ctx.lineTo(16.6, 2.2);
      ctx.lineTo(22.6, 2.8);
      ctx.lineTo(23.8, 9.6);
      ctx.lineTo(-11.6, 9.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glossy red top rim highlight along toe bumper
      ctx.strokeStyle = shadowStripeHi;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(16.8, 3.6);
      ctx.lineTo(21.6, 4.1);
      ctx.stroke();

      // Recessed circular metallic-gold hover-jet thruster nozzle at front toe!
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(19.2, 7.7, 3.6, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(19.4, 7.5, 1.9, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rear heel jet bar accent
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-8.8, 7.1, 4.5, 1.8);
    } else if (isExetior) {
      // Folded scrunched white Sonic sock above classic red/white/gold sneaker!
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(-9.2, -14.2, 18.4, 7.2, 3.6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-10.2, -8.2, 20.4, 7.2, 3.6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-8.6, -4.6, 17.2, 2.8);

      // Classic Sonic sneaker dome (crimson / darkened crimson in Dark Super Sonic)
      ctx.fillStyle = exShoe;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-10.5, -1.5);
      ctx.quadraticCurveTo(8, -4.5, 22.8, 5.2);
      ctx.lineTo(22.2, 8.6);
      ctx.lineTo(-10.5, 8.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White diagonal center strap across sneaker
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(2.5, -2.0);
      ctx.lineTo(9.8, -1.2);
      ctx.lineTo(13.2, 7.6);
      ctx.lineTo(5.6, 7.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Metallic gold buckle on outer strap
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(1.2, 0.2, 4.4, 4.8, 1.2);
      ctx.fill();
      ctx.stroke();

      // Thick warm tan-grey sole
      ctx.fillStyle = '#d6d3d1';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-11.2, 6.8, 34.4, 3.6, 1.6);
      ctx.fill();
      ctx.stroke();
    } else if (isEddPower) {
      ctx.fillStyle = eddPowerPrimary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.roundRect(-9, -6, 26, 14, [3, 6, 3, 3]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(7, 1, 10, 6.5, [2, 4, 2, 2]);
      ctx.fill();
    } else if (isTom && !isTomDemon && params.skinId === 'dragon_warrior') {
      // Royal-blue combat boot with thick warm tan sole & brown lacing accent
      ctx.fillStyle = '#1e429f';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.roundRect(-9, -4, 27, 12, [3, 6, 3, 3]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c9a672';
      ctx.fillRect(-8.5, 5.2, 26, 3.8);
    } else if (isRobert) {
      if (isRobertTrueForm) {
        // Abyssal glowing red vein stripe along lower leg / armored greave
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.lineTo(0, -4);
        ctx.stroke();
        ctx.fillStyle = params.skinId === 'tactical' ? '#4c1d45' : '#09090b';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-8, -4, 24, 11, [2, 6, 3, 2]);
        ctx.fill();
        ctx.stroke();
      } else if (params.skinId === 'among_us') {
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-9, -4, 26, 12, [3, 6, 3, 3]);
        ctx.fill();
        ctx.stroke();
      } else if (params.skinId === 'tactical') {
        ctx.fillStyle = '#1c1917';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-9, -4, 26, 12, [3, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#44403c';
        ctx.fillRect(-8, 4.8, 24, 3.5);
      } else {
        // Default: red/purple outer trouser stripe + black dress shoes
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-2, -26);
        ctx.lineTo(-2, -4);
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-8, -3, 25, 11, [2, 6, 3, 2]);
        ctx.fill();
        ctx.stroke();
      }
    } else if (isMitori) {
      if (isMitoriTrueForm) {
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.lineTo(0, -4);
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-8, -4, 24, 11, [2, 6, 3, 2]);
        ctx.fill();
        ctx.stroke();
      } else if (params.skinId === 'among_us') {
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-9, -4, 26, 12, [3, 6, 3, 3]);
        ctx.fill();
        ctx.stroke();
      } else if (params.skinId === 'tactical') {
        ctx.fillStyle = '#166534';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-9, -4, 26, 12, [3, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(-8, 4.8, 24, 3.5);
      } else {
        // Default: white sneakers w/ bright green sole & teal accent
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-8, -4, 25, 11, [3, 6, 3, 2]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(-8, 4.2, 25, 3.4);
      }
    } else if (isDillaw) {
      if (params.skinId === 'among_us') {
        // Bright yellow space boots with thick yellow-gold soles
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-9, -4, 26, 12, [3, 6, 3, 3]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(-9, 4.5, 26, 3.2);
      } else if (params.skinId === 'tactical') {
        // Yellow knee pad trim + black/yellow tactical combat boots
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-4, -28, 9, 8, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-9, -4, 26, 12, [3, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-8, 4.4, 24, 3.2);
        ctx.fillRect(-2, -1, 10, 2.2);
      } else {
        // Default: white crew socks w/ dark stripe + black lace-up boots w/ yellow star & orange-brown lug sole
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(-5.5, -18, 11, 14);
        ctx.strokeRect(-5.5, -18, 11, 14);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-5.5, -14, 11, 2.2);
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-8, -5, 25, 11, [3, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        // Orange-brown lug sole
        ctx.fillStyle = '#c2410c';
        ctx.fillRect(-8, 4.2, 25, 3.8);
        // Yellow star emblem on outer boot
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(1, 0, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (isPinku) {
      if (params.skinId === 'among_us') {
        // Pink knee guard + pink space boots w/ white toe caps & white straps
        ctx.fillStyle = '#f48fb1';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-4.5, -28, 9.5, 8, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f48fb1';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-9, -6, 26, 13, [3, 6, 3, 3]);
        ctx.fill();
        ctx.stroke();
        // White toe cap
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(7, -3, 10, 8, [2, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        // White straps
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-6, -12, 11, 3.2);
        ctx.fillRect(-4, -3.5, 9, 2.6);
        // Grey sole
        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(-9, 4.5, 26, 3.2);
      } else if (params.skinId === 'tactical') {
        // Dark grey knee pads + black lace-up tactical combat boots w/ dark pink detailing
        ctx.fillStyle = '#3f3f46';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-4.5, -29, 9.5, 9, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-9, -5, 26, 12, [3, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        // Dark pink boot straps & trim
        ctx.fillStyle = '#db2777';
        ctx.fillRect(-7, -10, 12, 2.8);
        ctx.fillRect(-3, -1, 12, 2.4);
        ctx.fillStyle = '#27272a';
        ctx.fillRect(-9, 4.4, 26, 3.4);
      } else {
        // Default: pink-and-white horizontal striped knee-high socks + white ankle socks inside pink double-strap sandals
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.3;
        ctx.fillRect(-5.8, -26, 11.6, 23);
        ctx.strokeRect(-5.8, -26, 11.6, 23);
        ctx.fillStyle = '#f9a8d4';
        for (const sy of [-25, -19, -13, -7]) {
          ctx.fillRect(-5.3, sy, 10.6, 3.4);
        }
        // White sock base visible inside sandals
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-8, -3, 24, 9, [2, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        // Pink sandal sole + double pink straps
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(-9, 3.2, 26, 4.2);
        ctx.strokeRect(-9, 3.2, 26, 4.2);
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(-2, -3.5, 4.2, 7.2);
        ctx.fillRect(6, -3.2, 4.2, 7);
        ctx.strokeRect(-2, -3.5, 4.2, 7.2);
        ctx.strokeRect(6, -3.2, 4.2, 7);
      }
    } else if (isTabi) {
      if (params.skinId === 'human') {
        // Human: black-and-taupe low-top sneakers
        ctx.fillStyle = '#1c1c20';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-9, -4, 26, 11, [3, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#5a4d47';
        ctx.fillRect(-2, -2.5, 11, 5.2);
        ctx.fillStyle = '#27272a';
        ctx.fillRect(-9, 4.5, 26, 3.0);
      } else {
        // Default: black laced combat/hiking boots w/ tan cuff, gold laces, yellow triangle emblem & reddish-brown lug soles
        ctx.fillStyle = '#1c1d22';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-9.5, -6, 27, 13, [3, 5, 2, 2]);
        ctx.fill();
        ctx.stroke();
        // Tan cuff trim
        ctx.fillStyle = '#cbb898';
        ctx.fillRect(-8, -9, 15, 3.4);
        // Golden-brown laces
        ctx.strokeStyle = '#b48a4a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(6, -3);
        ctx.moveTo(2, -2.5);
        ctx.lineTo(8, -0.5);
        ctx.stroke();
        // Yellow/orange triangle side emblem
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(-4, 2.5);
        ctx.lineTo(-0.5, -2.5);
        ctx.lineTo(3, 2.5);
        ctx.closePath();
        ctx.fill();
        // Dusty reddish-brown lug sole
        ctx.fillStyle = '#a6635b';
        ctx.fillRect(-9.5, 4.2, 27, 3.8);
      }
    } else if (isAgoti) {
      // Chunky red/black (or green/black for AnasXAgoti) sneakers w/ thick crisp white soles
      ctx.fillStyle = agotiHoodieMain;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.roundRect(-9.5, -5.5, 28, 12.2, [4, 6, 2, 2]);
      ctx.fill();
      ctx.stroke();
      // Black tongue / upper collar panel
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.roundRect(-7.5, -5.5, 13, 6.2, [3, 3, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(2, -5.0, 9.5, 3.8);
      // Thick crisp white/light-grey sole
      ctx.fillStyle = isAgotiGreen ? '#e5e7eb' : '#f4f4f5';
      ctx.fillRect(-9.8, 3.4, 28.6, 4.4);
      ctx.strokeRect(-9.8, 3.4, 28.6, 4.4);
    } else if (isCoverdp) {
      if (isCoverdpKaylen) {
        // Polished black loafers w/ subtle leather highlight & sleek low heel
        ctx.fillStyle = '#141518';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.roundRect(-8.5, -2.5, 25.5, 9.2, [3, 6, 2, 2]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#3f3f46';
        ctx.fillRect(-2.5, -1.5, 11.5, 2.0);
        ctx.fillStyle = '#27272a';
        ctx.fillRect(-8.5, 4.5, 25.5, 2.5);
      } else {
        // Lace-up black combat boots w/ chunky treaded sole & subtle lace eyelets
        ctx.fillStyle = '#1b1d22';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.85;
        ctx.beginPath();
        ctx.roundRect(-9.2, -10.5, 15.5, 10.5, 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-9.5, -4.5, 27.5, 10.5, [3, 6, 2, 2]);
        ctx.fill();
        ctx.stroke();
        // Laces
        ctx.strokeStyle = '#52525b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-4, -8.2);
        ctx.lineTo(3.5, -8.2);
        ctx.moveTo(-4, -5.2);
        ctx.lineTo(3.5, -5.2);
        ctx.moveTo(-1, -2.2);
        ctx.lineTo(6.5, -2.2);
        ctx.stroke();
        // Chunky treaded dark sole
        ctx.fillStyle = '#09090b';
        ctx.fillRect(-10.0, 3.8, 28.6, 4.2);
      }
    } else if (isBoyfriend) {
      // NeoJayden glowing cyan leg stripe detail on cargo pants
      if (params.skinId === 'neojayden') {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(0, -2);
        ctx.stroke();
      }
      // Boyfriend sneakers per exact reference skin
      const mainShoe =
        params.skinId === 'timeskip'
          ? '#1f2937'
          : params.skinId === 'ydc'
            ? '#1d4ed8'
            : params.skinId === 'pokeboy'
              ? '#18181b'
              : params.skinId === 'neojayden'
                ? '#f8fafc'
                : params.skinId === 'yacine'
                  ? '#7e22ce'
                  : '#dc2626';
      const soleCol =
        params.skinId === 'timeskip'
          ? '#f9a8d4'
          : params.skinId === 'pokeboy' || params.skinId === 'neojayden'
            ? '#22d3ee'
            : '#f8fafc';
      const collarCol =
        params.skinId === 'ydc'
          ? '#f97316'
          : params.skinId === 'pokeboy'
            ? '#7e22ce'
            : params.skinId === 'neojayden'
              ? '#111827'
              : '#f8fafc';
      ctx.fillStyle = mainShoe;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(-8, -4.5, 25, 12.5, [3, 6, 3, 3]);
      ctx.fill();
      ctx.stroke();
      // Toe/tongue accent
      ctx.fillStyle = collarCol;
      ctx.fillRect(6, -3.5, 8.5, 6.5);
      // Sole
      ctx.fillStyle = soleCol;
      ctx.fillRect(-7.5, 5, 24, 3.2);
    } else {
      ctx.fillStyle = p.shoes;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.roundRect(-8, -3, 25, 11, [3, 6, 3, 3]);
      ctx.fill();
      ctx.stroke();
      // Sole / Accent stripe
      ctx.fillStyle = p.shoeAccent;
      ctx.fillRect(-7, 4.5, 22, 3);
    }
    ctx.restore();
  };

  // 1. Sotaku's single ninja sword sheathed across back when not drawn
  if (isSotaku && !pose.swordDrawn) {
    ctx.save();
    ctx.translate(lerp(hipX, shoulderX, 0.78), lerp(hipY, shoulderY, 0.78));
    ctx.rotate(pose.torsoLean - 0.68);
    // Scabbard
    ctx.fillStyle = params.skinId === 'dawn' ? '#1b2747' : '#18181b';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-4.5, -36, 7, 94, 3);
    ctx.fill();
    ctx.stroke();
    // Scabbard tip cap
    ctx.fillStyle = p.swordHilt || '#eab308';
    ctx.fillRect(-4.5, 50, 7, 8);
    // Tsuba guard
    ctx.fillRect(-9.5, -38, 17, 4.5);
    // Tsuka hilt
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-3.5, -62, 5, 24);
    ctx.fillStyle = p.swordHilt || '#eab308';
    ctx.fillRect(-4, -64, 6, 4);
    // Crimson tassel on Default
    if (params.skinId === 'default') {
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-2, -62);
      ctx.quadraticCurveTo(-12, -52, -10 + sway * 0.4, -38);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 1b. Papyrus's billowing cape / tattered crimson cape (drawn behind back arm & torso)
  if (isPapyrus && params.skinId !== 'sans') {
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(pose.torsoLean * 0.45);
    ctx.fillStyle = p.topSecondary;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    if (params.skinId === 'underfell') {
      // Jagged tattered crimson Underfell cape
      ctx.moveTo(-8, -2);
      ctx.quadraticCurveTo(-36 + sway, 18, -46 + sway * 1.3, 68);
      ctx.lineTo(-34 + sway, 58);
      ctx.lineTo(-26 + sway * 0.7, 74);
      ctx.lineTo(-14, 60);
      ctx.lineTo(-4, 72);
      ctx.lineTo(4, 18);
    } else {
      // Smooth billowing orange-red scarf/cape
      ctx.moveTo(-8, -2);
      ctx.quadraticCurveTo(-38 + sway, 12, -52 + sway * 1.3, 44);
      ctx.quadraticCurveTo(-24 + sway * 0.6, 56, -4, 40);
      ctx.lineTo(4, 14);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 1b. Power Edd billowing cape behind body
  if (isEddPower) {
    ctx.save();
    ctx.translate(shoulderX, shoulderY - 2);
    ctx.rotate(pose.torsoLean * 0.45);
    ctx.fillStyle = eddPowerPrimary;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.quadraticCurveTo(-48 + sway * 1.4, 18, -58 + sway * 2.0, 68);
    ctx.quadraticCurveTo(-28 + sway, 80, -8, 62);
    ctx.lineTo(4, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle inner cape fold highlight
    ctx.strokeStyle = eddPowerLight;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.quadraticCurveTo(-36 + sway * 1.2, 28, -44 + sway * 1.6, 58);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Back arm & back leg
  drawArm(false);
  drawLeg(false);

  // 3. Long wavy back hair for Sotaku Default (drawn behind torso/head!)
  if (isSotaku && params.skinId === 'default') {
    ctx.save();
    const hairNeckX = shoulderX + Math.sin(pose.torsoLean) * 10;
    const hairNeckY = shoulderY - Math.cos(pose.torsoLean) * 10;
    ctx.translate(hairNeckX, hairNeckY);
    ctx.rotate(pose.torsoLean * 0.55 + pose.headTilt);
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -20);
    ctx.quadraticCurveTo(-28 + sway * 0.5, 6, -24 + sway, 46);
    ctx.quadraticCurveTo(-14 + sway * 0.6, 56, -4, 44);
    ctx.lineTo(4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 4. Front leg
  drawLeg(true);

  // 5. Lower garment skirts / coat-tails
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(pose.torsoLean);
  if (isLoid && params.skinId === 'commander') {
    // Split black & gold waist coat-tails
    ctx.fillStyle = p.topSecondary;
    ctx.strokeStyle = p.topTrim;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-15, -4);
    ctx.lineTo(-27 + sway * 0.4, 38);
    ctx.lineTo(-6, 31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(6, -4);
    ctx.lineTo(22 - sway * 0.3, 38);
    ctx.lineTo(2, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isLoid && params.skinId === 'phantom') {
    ctx.fillStyle = p.topPrimary;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-15, -4);
    ctx.lineTo(15, -4);
    ctx.lineTo(18, 22);
    ctx.lineTo(-18, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.topTrim;
    ctx.fillRect(-2, -4, 5, 26);
  } else if (isSotaku && params.skinId === 'dawn') {
    ctx.fillStyle = p.topPrimary;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(25, 25);
    ctx.lineTo(-25, 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // White ruffled hem
    ctx.fillStyle = '#f8fafc';
    for (let rx = -22; rx <= 18; rx += 8) {
      ctx.beginPath();
      ctx.arc(rx + 2, 25, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isBetty && params.skinId === 'default') {
    // Layered pink pleated ruffled skirt (matches Betty Default.jpeg!)
    ctx.fillStyle = p.skirtColor || '#db2777';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(14, -5);
    ctx.lineTo(24, 21);
    ctx.lineTo(-24, 21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Ruffle pleat lines
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 1.4;
    for (let px = -14; px <= 14; px += 7) {
      ctx.beginPath();
      ctx.moveTo(px * 0.65, -2);
      ctx.lineTo(px * 1.15, 20);
      ctx.stroke();
    }
  } else if (isPikaLoli && params.skinId === 'school') {
    // Classic pleated navy sailor skirt with white bottom stripes
    ctx.fillStyle = p.skirtColor || '#24304a';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(24, 21);
    ctx.lineTo(-24, 21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-22, 16.5);
    ctx.lineTo(22, 16.5);
    ctx.moveTo(-23, 19.2);
    ctx.lineTo(23, 19.2);
    ctx.stroke();
  } else if (isPikaLoli && params.skinId === 'default') {
    // Silver wallet chain curving across the black cargo pants hip
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([2.5, 1.8]);
    ctx.beginPath();
    ctx.moveTo(4, -2);
    ctx.quadraticCurveTo(13, 14, 16, 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (isGirlfriend && params.skinId === 'default') {
    // Classic red sleeveless mini dress lower skirt hem
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-13.5, -4);
    ctx.lineTo(13.5, -4);
    ctx.quadraticCurveTo(18, 12, 16, 20);
    ctx.quadraticCurveTo(0, 23, -16, 20);
    ctx.quadraticCurveTo(-18, 12, -13.5, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-14, 15.5);
    ctx.quadraticCurveTo(0, 18.5, 14, 15.5);
    ctx.stroke();
  } else if (isGirlfriend && (params.skinId === 'ydc_girl' || params.skinId === 'daria')) {
    // Fitted royal blue (YDC Girl) or orange (Daria) shorts waistband & hem
    ctx.fillStyle = params.skinId === 'ydc_girl' ? '#1d4ed8' : '#f97316';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-13.5, -4, 27, 15, 3);
    ctx.fill();
    ctx.stroke();
  } else if (isGirlfriend && params.skinId === 'jackson') {
    // Dark denim capri jeans waist trim
    ctx.fillStyle = '#1e3a5f';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-13.5, -4, 27, 7);
    ctx.strokeRect(-13.5, -4, 27, 7);
  } else if (isCoverdp && !isCoverdpKaylen) {
    // Open tattered dark charcoal long coat tails flaring on both sides of hips/thighs
    ctx.fillStyle = '#25272d';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.85;
    // Left tail
    ctx.beginPath();
    ctx.moveTo(-14.5, -3);
    ctx.lineTo(-4.5, -2);
    ctx.lineTo(-6.5, 29);
    ctx.lineTo(-10.5, 25);
    ctx.lineTo(-14.5, 32);
    ctx.lineTo(-18.5, 24);
    ctx.lineTo(-22.5 + sway * 0.25, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right tail
    ctx.beginPath();
    ctx.moveTo(4.5, -2);
    ctx.lineTo(14.5, -3);
    ctx.lineTo(22.5 - sway * 0.2, 28);
    ctx.lineTo(17.5, 24);
    ctx.lineTo(13.5, 32);
    ctx.lineTo(9.5, 25);
    ctx.lineTo(6.0, 29);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 6. Tapered Anatomical Torso & Skin-Specific Clothing Layers
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(pose.torsoLean);

  const shoulderHalf = isLoid ? 18 : isPapyrus ? 17 : 15;
  const waistHalf = isLoid ? 14 : 12;

  if (isShadow) {
    // Sleek athletic hedgehog V-torso + 2 sharp curved back spines + tail + fluffy white chest fur + Shadic peach belly
    ctx.fillStyle = shadowFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.2;
    // Small sharp hedgehog tail
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.quadraticCurveTo(-18, -3, -25, 2);
    ctx.quadraticCurveTo(-16, 6, -8, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Upper-back spine 2 (lower)
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.quadraticCurveTo(-22, -20, -27, -12);
    ctx.quadraticCurveTo(-16, -11, -9, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Upper-back spine 1 (upper)
    ctx.beginPath();
    ctx.moveTo(-9, -36);
    ctx.quadraticCurveTo(-24, -34, -31, -24);
    ctx.quadraticCurveTo(-18, -22, -9, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted athletic V-tapered torso
    ctx.beginPath();
    ctx.moveTo(-13.5, -torsoLen + 4);
    ctx.quadraticCurveTo(0, -torsoLen - 2, 13.5, -torsoLen + 4);
    ctx.lineTo(10.5, 0);
    ctx.quadraticCurveTo(0, 4, -10.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cel highlight along upper-front chest edge & shadow along back
    ctx.fillStyle = shadowFurDark;
    ctx.beginPath();
    ctx.moveTo(-13, -torsoLen + 6);
    ctx.lineTo(-5, -torsoLen + 6);
    ctx.lineTo(-6, 1);
    ctx.lineTo(-10, -1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shadowFurLight;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(6, -torsoLen + 14, 4.2, 11, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Warm golden-peach oval belly patch (Shadic & Super Shadic only!)
    if (shadowBelly) {
      ctx.fillStyle = shadowBelly;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(2.5, -16.5, 9.2, 14.5, 0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shadowMuzzleDark;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(0.5, -13, 6.2, 9.5, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Iconic fuller fluffy 6-point white chest fur tuft bursting under chin!
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-11.5, -torsoLen + 4);
    ctx.lineTo(-13.5, -torsoLen + 16);
    ctx.lineTo(-7.2, -torsoLen + 14);
    ctx.lineTo(-4.8, -torsoLen + 23);
    ctx.lineTo(0.2, -torsoLen + 17.5);
    ctx.lineTo(4.6, -torsoLen + 25.5);
    ctx.lineTo(7.4, -torsoLen + 16.5);
    ctx.lineTo(13.2, -torsoLen + 20.5);
    ctx.lineTo(11.8, -torsoLen + 11.5);
    ctx.lineTo(15.2, -torsoLen + 7.5);
    ctx.quadraticCurveTo(2, -torsoLen - 1, -11.5, -torsoLen + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Soft cool-grey cel shadow beneath chest fur tips
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(-12.2, -torsoLen + 14.5);
    ctx.lineTo(-7.2, -torsoLen + 13);
    ctx.lineTo(-4.8, -torsoLen + 21.5);
    ctx.lineTo(0.2, -torsoLen + 16);
    ctx.lineTo(4.6, -torsoLen + 23.5);
    ctx.lineTo(7.4, -torsoLen + 15);
    ctx.lineTo(11.8, -torsoLen + 18.8);
    ctx.lineTo(10.6, -torsoLen + 14.5);
    ctx.lineTo(4.4, -torsoLen + 18.2);
    ctx.lineTo(0.2, -torsoLen + 12.6);
    ctx.lineTo(-4.8, -torsoLen + 17.5);
    ctx.closePath();
    ctx.fill();
  } else if (isExetior) {
    // Classic Sonic-proportion V-torso, curved back spine, tail & peach/slate belly patch
    ctx.fillStyle = exFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.2;
    // Tail
    ctx.beginPath();
    ctx.moveTo(-7, -5);
    ctx.quadraticCurveTo(-18, -2, -24, 3);
    ctx.quadraticCurveTo(-15, 7, -7, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Back spine
    ctx.beginPath();
    ctx.moveTo(-9, -28);
    ctx.quadraticCurveTo(-22, -24, -27, -15);
    ctx.quadraticCurveTo(-16, -13, -8, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Torso
    ctx.beginPath();
    ctx.moveTo(-13, -torsoLen + 4);
    ctx.quadraticCurveTo(0, -torsoLen - 2, 13, -torsoLen + 4);
    ctx.lineTo(10.5, 0);
    ctx.quadraticCurveTo(0, 4, -10.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cel shade & highlight
    ctx.fillStyle = exFurDark;
    ctx.beginPath();
    ctx.moveTo(-12.5, -torsoLen + 6);
    ctx.lineTo(-5.5, -torsoLen + 6);
    ctx.lineTo(-6.2, 0.8);
    ctx.lineTo(-10, -0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = exFurLight;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(6.5, -torsoLen + 14, 3.8, 10, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Belly oval (peach for Default / Super Exetior / Sonic, cool slate-blue for Dark Super Sonic)
    ctx.fillStyle = exSkin;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(2.6, -17.5, 9.0, 14.2, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = exSkinDark;
    ctx.globalAlpha = 0.36;
    ctx.beginPath();
    ctx.ellipse(0.6, -14.2, 5.8, 9.2, 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (isPapyrus && params.skinId !== 'sans') {
    // Articulated skeletal spine vertebrae + hip pelvis + Battle Body chest armor!
    ctx.fillStyle = p.skin;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    for (let vy = -22; vy <= -6; vy += 6) {
      ctx.beginPath();
      ctx.roundRect(-4.5, vy, 9, 5, 2);
      ctx.fill();
      ctx.stroke();
    }

    // Pelvis / briefs / Underfell belt
    ctx.fillStyle = params.skinId === 'default' ? p.pants : '#18181b';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(-13, -6, 26, 14, 5);
    ctx.fill();
    ctx.stroke();
    if (params.skinId === 'default') {
      // Gold waist trim above blue briefs
      ctx.fillStyle = p.topTrim;
      ctx.fillRect(-13, -6, 26, 4.5);
    } else {
      // Underfell red belt + gold buckle
      ctx.fillStyle = p.beltOrStrap;
      ctx.fillRect(-13, -6, 26, 5);
      ctx.fillStyle = p.topTrim;
      ctx.fillRect(-3.5, -7, 7, 7);
    }

    // Rounded White Battle Body or Angular Spiked Black Underfell Chest Armor
    ctx.fillStyle = p.topPrimary;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-14, -22);
    ctx.lineTo(-shoulderHalf, -torsoLen);
    ctx.quadraticCurveTo(0, -torsoLen - 8, shoulderHalf, -torsoLen);
    ctx.lineTo(14, -22);
    if (params.skinId === 'underfell') {
      // Jagged red lower armor hem
      ctx.lineTo(6, -18);
      ctx.lineTo(0, -24);
      ctx.lineTo(-6, -18);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (params.skinId === 'default') {
      // Gold bottom rim of chest armor + orange-red neck scarf + red inverted triangle & dash crest
      ctx.fillStyle = p.topTrim;
      ctx.fillRect(-14, -25, 28, 4.5);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(2, -torsoLen + 14);
      ctx.lineTo(11, -torsoLen + 14);
      ctx.lineTo(6.5, -torsoLen + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(1, -torsoLen + 24, 5, 2.5);
      ctx.fillRect(7.5, -torsoLen + 24, 4, 2.5);
      // Coiled orange-red scarf around collar
      ctx.fillStyle = p.topSecondary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen + 2, 16, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Jagged crimson hem trim, gold winged emblem, and tattered red collar scarf
      ctx.strokeStyle = p.topSecondary;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.lineTo(-6, -18);
      ctx.lineTo(0, -24);
      ctx.lineTo(6, -18);
      ctx.lineTo(14, -22);
      ctx.stroke();
      ctx.fillStyle = p.topTrim;
      ctx.fillRect(1, -torsoLen + 15, 11, 5);
      ctx.fillStyle = p.topSecondary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen + 2, 16, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = p.topPrimary;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-waistHalf, 4);
    ctx.lineTo(-shoulderHalf, -torsoLen);
    ctx.quadraticCurveTo(0, -torsoLen - 8, shoulderHalf, -torsoLen);
    ctx.lineTo(waistHalf, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (isPapyrus && params.skinId === 'sans') {
    // Open Cobalt Blue Hoodie over white T-shirt with fluffy grey fur collar & drawstrings (matches Papyrus Sans skin!)
    ctx.fillStyle = p.topSecondary;
    ctx.fillRect(-6, -torsoLen - 1, 13, torsoLen + 3);
    ctx.fillStyle = p.hoodieFur || '#e2e8f0';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -torsoLen - 1, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -torsoLen + 5);
    ctx.lineTo(-6, 3);
    ctx.moveTo(7, -torsoLen + 5);
    ctx.lineTo(7, 3);
    ctx.stroke();
  } else if (isLoid && params.skinId === 'default') {
    // Draped hoodie collar around neck
    ctx.fillStyle = '#2d2f36';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -torsoLen - 2, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Kangaroo pocket
    ctx.fillStyle = p.topSecondary;
    ctx.beginPath();
    ctx.roundRect(-10, -22, 20, 15, 3);
    ctx.fill();
    ctx.stroke();
    // Drawstrings
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -torsoLen + 4);
    ctx.lineTo(-4, -torsoLen + 20);
    ctx.moveTo(4, -torsoLen + 4);
    ctx.lineTo(4, -torsoLen + 20);
    ctx.stroke();
    // Ribbed hem
    ctx.fillStyle = p.topSecondary;
    ctx.fillRect(-waistHalf, -2, waistHalf * 2, 6);
  } else if (isLoid && params.skinId === 'phantom') {
    // Gold center placket + collar
    ctx.fillStyle = p.topTrim;
    ctx.fillRect(-2.5, -torsoLen - 3, 5, torsoLen + 3);
    // Stand collar
    ctx.fillStyle = p.topPrimary;
    ctx.strokeStyle = p.topTrim;
    ctx.lineWidth = 1.8;
    ctx.fillRect(-10, -torsoLen - 8, 20, 7);
    ctx.strokeRect(-10, -torsoLen - 8, 20, 7);
    // Brown leather belt + silver buckle
    ctx.fillStyle = p.beltOrStrap;
    ctx.fillRect(-waistHalf, -12, waistHalf * 2, 7);
    ctx.fillStyle = '#e4e4e7';
    ctx.fillRect(-2, -13, 8, 9);
  } else if (isLoid && params.skinId === 'commander') {
    // Open black vest sides over crimson chest + gold trim & lapels
    ctx.fillStyle = p.topSecondary;
    ctx.fillRect(-shoulderHalf + 1, -torsoLen - 2, 12, torsoLen + 4);
    ctx.fillRect(shoulderHalf - 13, -torsoLen - 2, 12, torsoLen + 4);
    ctx.fillStyle = p.topTrim;
    ctx.fillRect(-6, -torsoLen - 1, 3, 30);
    ctx.fillRect(3, -torsoLen - 1, 3, 30);
    // Ornate gold phoenix belt
    ctx.fillStyle = p.topPrimary;
    ctx.fillRect(-waistHalf, -13, waistHalf * 2, 8);
    ctx.fillStyle = p.beltOrStrap;
    ctx.beginPath();
    ctx.ellipse(2, -9, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (isSotaku && params.skinId === 'default') {
    // Pink sweater collar/hood trim + black quilted puffer vest
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -torsoLen - 1, 13, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.topSecondary;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-13, -torsoLen, 26, torsoLen - 2, 4);
    ctx.fill();
    ctx.stroke();
    // Horizontal puffer quilting lines
    ctx.strokeStyle = '#333642';
    ctx.lineWidth = 1.4;
    for (let qy = -torsoLen + 12; qy < -6; qy += 11) {
      ctx.beginPath();
      ctx.moveTo(-12, qy);
      ctx.lineTo(12, qy);
      ctx.stroke();
    }
    // Center pink sweater stripe & zipper
    ctx.fillStyle = p.topPrimary;
    ctx.fillRect(-4, -torsoLen, 8, torsoLen - 2);
    // Brown crossbody sword strap
    ctx.strokeStyle = p.beltOrStrap;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, -torsoLen + 3);
    ctx.lineTo(12, -8);
    ctx.stroke();
  } else if (isSotaku && params.skinId === 'dawn') {
    // Denim overall chest + gold buttons + crescent moon pocket
    ctx.fillStyle = p.topSecondary;
    ctx.fillRect(-13, -torsoLen - 2, 26, 12);
    // Overall straps
    ctx.fillStyle = p.topPrimary;
    ctx.fillRect(-9, -torsoLen - 1, 5, 16);
    ctx.fillRect(4, -torsoLen - 1, 5, 16);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-6.5, -torsoLen + 11, 2.2, 0, Math.PI * 2);
    ctx.arc(6.5, -torsoLen + 11, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Crescent moon emblem
    ctx.fillStyle = p.topTrim;
    ctx.beginPath();
    ctx.arc(1, -24, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.topPrimary;
    ctx.beginPath();
    ctx.arc(3, -25, 4.2, 0, Math.PI * 2);
    ctx.fill();
    // Starry strap
    ctx.strokeStyle = p.beltOrStrap;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-12, -torsoLen + 3);
    ctx.lineTo(12, -8);
    ctx.stroke();
  } else if (isSotaku && params.skinId === 'shadow') {
    // Red upturned ninja collar + tactical harness & waist pouches
    ctx.fillStyle = p.topSecondary;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-13, -torsoLen - 8, 26, 10);
    ctx.strokeRect(-13, -torsoLen - 8, 26, 10);
    // Crimson jacket trim
    ctx.fillStyle = p.topSecondary;
    ctx.fillRect(2, -torsoLen + 4, 3, 28);
    // Crossbody strap & tactical pouches
    ctx.strokeStyle = p.beltOrStrap;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-12, -torsoLen + 3);
    ctx.lineTo(12, -8);
    ctx.stroke();
    ctx.fillStyle = '#52525b';
    ctx.fillRect(-waistHalf, -11, waistHalf * 2, 6);
    ctx.fillStyle = p.beltOrStrap;
    ctx.fillRect(-13, -12, 7, 9);
    ctx.fillRect(6, -12, 7, 9);
  } else if (isBetty) {
    if (params.skinId === 'default') {
      // Lavender turtleneck collar + vibrant pink lower sweater band
      ctx.fillStyle = p.topPrimary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-9, -torsoLen - 8, 18, 9);
      ctx.strokeRect(-9, -torsoLen - 8, 18, 9);
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-waistHalf - 1, -17, (waistHalf + 1) * 2, 19);
    } else if (params.skinId === 'chara') {
      // Bright yellow chest stripe across green sweater + gold heart locket
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-13, -torsoLen + 17, 26, 13);
      ctx.strokeStyle = p.beltOrStrap;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7, -torsoLen);
      ctx.lineTo(1, -torsoLen + 13);
      ctx.lineTo(8, -torsoLen);
      ctx.stroke();
      ctx.fillStyle = p.locket || '#facc15';
      ctx.beginPath();
      ctx.arc(1, -torsoLen + 14, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (params.skinId === 'sans') {
      // White center tee inside open blue zip hoodie + fluffy collar + gold heart locket
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-5.5, -torsoLen - 1, 12, torsoLen + 3);
      ctx.fillStyle = p.hoodieFur || '#e2e8f0';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen - 1, 15, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Zipper vertical line + gold locket
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen + 5);
      ctx.lineTo(-6, 3);
      ctx.moveTo(6.5, -torsoLen + 5);
      ctx.lineTo(6.5, 3);
      ctx.stroke();
      ctx.fillStyle = p.locket || '#facc15';
      ctx.beginPath();
      ctx.arc(1, -torsoLen + 12, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // True Form shadowy corruption fringe along outfit hem & torso edges
    if (isBettyTrueForm) {
      ctx.fillStyle = 'rgba(24, 9, 20, 0.44)';
      ctx.fillRect(-waistHalf - 1, -4, (waistHalf + 1) * 2, 8);
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-waistHalf, -torsoLen + 2, waistHalf * 2, torsoLen - 4);
    }
  } else if (isChara) {
    if (params.skinId === 'default') {
      // Green sweater with thick pale-yellow horizontal stripe & gold heart locket (matches Chara Default)
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-14, -torsoLen + 17, 28, 13);
      ctx.strokeStyle = p.beltOrStrap;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen);
      ctx.lineTo(1, -torsoLen + 12);
      ctx.lineTo(7, -torsoLen);
      ctx.stroke();
      ctx.fillStyle = p.locket || '#facc15';
      ctx.beginPath();
      ctx.arc(1, -torsoLen + 13, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (params.skinId === 'frisk') {
      // Sky-blue sweater with TWO purple/magenta horizontal stripes & gold heart locket (matches Chara Frisk)
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-14, -torsoLen + 14, 28, 7.5);
      ctx.fillRect(-13.5, -torsoLen + 26, 27, 7.5);
      ctx.strokeStyle = p.beltOrStrap;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen);
      ctx.lineTo(1, -torsoLen + 11);
      ctx.lineTo(7, -torsoLen);
      ctx.stroke();
      ctx.fillStyle = p.locket || '#facc15';
      ctx.beginPath();
      ctx.arc(1, -torsoLen + 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (params.skinId === 'storyfell') {
      // Red turtleneck sweater with dark-crimson stripe + open black jacket + fluffy fur collar + spiked choker + locket (matches Chara StoryFell)
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-6, -torsoLen - 1, 13, torsoLen + 3);
      ctx.fillStyle = p.topTrim;
      ctx.fillRect(-6, -torsoLen + 18, 13, 8);
      // Fluffy fur hood collar around shoulders
      ctx.fillStyle = p.hoodieFur || '#d6cbb9';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen - 1, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Spiked black choker collar
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-7.5, -torsoLen - 7, 15, 5);
      ctx.fillStyle = '#e4e4e7';
      ctx.beginPath();
      ctx.arc(-4, -torsoLen - 4.5, 1.3, 0, Math.PI * 2);
      ctx.arc(1, -torsoLen - 4.5, 1.3, 0, Math.PI * 2);
      ctx.arc(5.5, -torsoLen - 4.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
      // Gold heart locket + red jacket pocket trim
      ctx.fillStyle = p.locket || '#facc15';
      ctx.beginPath();
      ctx.arc(1, -torsoLen + 12, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p.beltOrStrap;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen + 5);
      ctx.lineTo(-6, 3);
      ctx.moveTo(7, -torsoLen + 5);
      ctx.lineTo(7, 3);
      ctx.stroke();
    }

    if (isCharaTrueForm) {
      // Determination crimson outline glow along clothes in True Determination
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-waistHalf, -torsoLen + 2, waistHalf * 2, torsoLen - 4);
    }
  } else if (isEdd) {
    if (isEddPower) {
      // Power Edd sleeveless suit torso + central circle & lightning emblem + utility belt
      ctx.fillStyle = isEddExeSkin ? '#27272a' : '#d4d4d8';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-waistHalf, 4);
      ctx.lineTo(-shoulderHalf, -torsoLen);
      ctx.quadraticCurveTo(0, -torsoLen - 6, shoulderHalf, -torsoLen);
      ctx.lineTo(waistHalf, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cape clasp collar
      ctx.fillStyle = eddPowerPrimary;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen + 1, 15, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Emblem circle
      ctx.fillStyle = eddPowerPrimary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(2, -torsoLen + 21, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Lightning bolt
      ctx.fillStyle = isEddExeSkin ? '#f8fafc' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(4, -torsoLen + 14);
      ctx.lineTo(-2, -torsoLen + 21);
      ctx.lineTo(2, -torsoLen + 21);
      ctx.lineTo(0, -torsoLen + 28);
      ctx.lineTo(6, -torsoLen + 20);
      ctx.lineTo(2, -torsoLen + 20);
      ctx.closePath();
      ctx.fill();
      // Shorts / utility belt
      ctx.fillStyle = eddPowerPrimary;
      ctx.fillRect(-waistHalf, -6, waistHalf * 2, 10);
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-waistHalf, -6, waistHalf * 2, 10);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-4, -5.5, 8, 7);
    } else if (params.skinId === 'default' || params.skinId === 'street_fighter') {
      // Draped hoodie collar, pocket, and drawstrings
      ctx.fillStyle = p.topTrim;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen - 1, 15, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.topPrimary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-9.5, -20, 19, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = p.beltOrStrap;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-4, -torsoLen + 5);
      ctx.lineTo(-4, -torsoLen + 18);
      ctx.moveTo(5, -torsoLen + 5);
      ctx.lineTo(5, -torsoLen + 18);
      ctx.stroke();
    } else {
      // Structured martial-arts / ring jacket trim & waist belt
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-4.5, -torsoLen + 1, 9, torsoLen - 4);
      ctx.fillStyle = p.topTrim;
      ctx.fillRect(-waistHalf, -6, waistHalf * 2, 6.5);
      ctx.strokeStyle = p.beltOrStrap;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-waistHalf, -3);
      ctx.lineTo(waistHalf, -3);
      ctx.stroke();
    }
  } else if (isTom) {
    if (isTomDemon) {
      // Demon Tom ripped sleeveless torso with purple demonic tears & energy veins
      ctx.fillStyle = p.topPrimary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-waistHalf, 4);
      ctx.lineTo(-shoulderHalf - 1, -torsoLen);
      ctx.quadraticCurveTo(0, -torsoLen - 6, shoulderHalf + 1, -torsoLen);
      ctx.lineTo(waistHalf, 4);
      ctx.lineTo(waistHalf - 4, 1);
      ctx.lineTo(0, 4);
      ctx.lineTo(-waistHalf + 4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ripped hood collar
      ctx.fillStyle = p.topTrim;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing purple tear revealing demon skin
      ctx.fillStyle = '#4c1d95';
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen + 14);
      ctx.lineTo(8, -torsoLen + 19);
      ctx.lineTo(4, -torsoLen + 25);
      ctx.lineTo(-8, -torsoLen + 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Torn jagged hem & waist belt/tear
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-waistHalf, -5, waistHalf * 2, 7);
    } else if (params.skinId === 'default') {
      // Tom blue hoodie collar, kangaroo pocket, inner charcoal tee, and dark drawstrings
      ctx.fillStyle = '#1f2329';
      ctx.fillRect(-5, -torsoLen + 1, 10, 10);
      ctx.fillStyle = p.topTrim;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen - 1, 15, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.topPrimary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-10, -20, 20, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-4, -torsoLen + 5);
      ctx.lineTo(-4, -torsoLen + 18);
      ctx.moveTo(5, -torsoLen + 5);
      ctx.lineTo(5, -torsoLen + 18);
      ctx.stroke();
    } else if (params.skinId === 'street_fighter') {
      // Black sleeveless martial arts gi with blue/white lapel trim & knotted black/blue belt
      ctx.strokeStyle = '#245aa3';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-7, -torsoLen + 1);
      ctx.lineTo(3, -10);
      ctx.moveTo(7, -torsoLen + 1);
      ctx.lineTo(-2, -10);
      ctx.stroke();
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-9, -torsoLen + 1);
      ctx.lineTo(1, -10);
      ctx.stroke();
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-waistHalf, -6, waistHalf * 2, 6.5);
      ctx.fillStyle = '#245aa3';
      ctx.fillRect(-4, -6, 8, 6.5);
      ctx.fillRect(-5, 0, 4, 11);
      ctx.fillRect(1, 0, 4, 10);
    } else if (params.skinId === 'dragon_warrior') {
      // Upgraded Dragon Warrior Tom: weathered slate-charcoal tattered gi, royal-blue sleeveless undershirt, thick frayed dark-blue waist sash with long dangling ends
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(-7.5, -torsoLen + 1, 15, torsoLen - 4);
      ctx.strokeStyle = '#3f4959';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-10, -torsoLen + 1);
      ctx.lineTo(3, -8);
      ctx.moveTo(10, -torsoLen + 1);
      ctx.lineTo(-3, -8);
      ctx.stroke();
      // Jagged tattered gi hem overhang
      ctx.fillStyle = '#3f4959';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-waistHalf - 2, -2);
      ctx.lineTo(-waistHalf + 3, 9);
      ctx.lineTo(-4, 4);
      ctx.lineTo(2, 11);
      ctx.lineTo(waistHalf - 3, 5);
      ctx.lineTo(waistHalf + 2, 10);
      ctx.lineTo(waistHalf + 2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Thick frayed dark-blue waist sash with long dangling tails
      ctx.fillStyle = '#1e3a8a';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-waistHalf - 1, -7.5, waistHalf * 2 + 2, 8);
      ctx.strokeRect(-waistHalf - 1, -7.5, waistHalf * 2 + 2, 8);
      ctx.beginPath();
      ctx.moveTo(-4, 0.5);
      ctx.lineTo(-9, 19);
      ctx.lineTo(-4, 17);
      ctx.lineTo(-1, 0.5);
      ctx.moveTo(2, 0.5);
      ctx.lineTo(7, 22);
      ctx.lineTo(12, 18);
      ctx.lineTo(6, 0.5);
      ctx.fill();
      ctx.stroke();
    } else if (params.skinId === 'exe') {
      // Dark tactical jacket with crimson lapels & metallic buckle belt
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-5, -torsoLen + 1, 10, torsoLen - 3);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-8, -torsoLen + 1);
      ctx.lineTo(-3, -2);
      ctx.moveTo(8, -torsoLen + 1);
      ctx.lineTo(3, -2);
      ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.fillRect(-waistHalf, -6, waistHalf * 2, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-4, -5.5, 8, 5);
    } else {
      // Champion: black/gold boxing jacket with gold trim & heavyweight championship belt
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-4.5, -torsoLen + 1, 9, torsoLen - 5);
      ctx.strokeStyle = '#ca9e3d';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-8, -torsoLen + 1);
      ctx.lineTo(-5, -4);
      ctx.moveTo(8, -torsoLen + 1);
      ctx.lineTo(5, -4);
      ctx.stroke();
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-waistHalf, -7, waistHalf * 2, 8);
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -3, 9.5, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (isMatt) {
    if (isMattDemon) {
      // Mirror Demon torso: dark obsidian-purple cracked armor with glowing magenta/crimson shard lines
      ctx.fillStyle = '#25113d';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.1;
      ctx.fillRect(-waistHalf, -torsoLen, waistHalf * 2, torsoLen + 2);
      ctx.strokeStyle = mattDemonLight;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-7, -torsoLen + 6);
      ctx.lineTo(2, -torsoLen + 22);
      ctx.lineTo(-4, -10);
      ctx.moveTo(8, -torsoLen + 10);
      ctx.lineTo(1, -torsoLen + 26);
      ctx.lineTo(6, -8);
      ctx.stroke();
      ctx.fillStyle = mattDemonCrimson;
      ctx.fillRect(-waistHalf, -5, waistHalf * 2, 6);
    } else if (params.skinId === 'default') {
      // Matt Default: green open trench/button jacket over purple hoodie
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-7.5, -torsoLen + 1, 15, torsoLen - 1);
      ctx.fillStyle = p.topPrimary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf - 1, -torsoLen);
      ctx.lineTo(-6, -torsoLen);
      ctx.lineTo(-6.5, 3);
      ctx.lineTo(-waistHalf - 2, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(shoulderHalf + 1, -torsoLen);
      ctx.lineTo(6, -torsoLen);
      ctx.lineTo(6.5, 3);
      ctx.lineTo(waistHalf + 2, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (params.skinId === 'street_fighter') {
      // Sleeveless green vest over purple hoodie + gold chest emblem + white waist tie
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-7.5, -torsoLen + 1, 15, torsoLen - 1);
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(6.5, -torsoLen + 15, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-waistHalf, -6, waistHalf * 2, 5.5);
      ctx.fillRect(-4, -0.5, 3.5, 9);
      ctx.fillRect(1, -0.5, 3.5, 10);
    } else if (params.skinId === 'dragon_warrior') {
      // Green sleeveless gi with purple/gold trim & dragon emblem + purple waist sash
      ctx.fillStyle = p.topSecondary;
      ctx.fillRect(-5, -torsoLen + 1, 10, torsoLen - 4);
      ctx.strokeStyle = '#6b3f96';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-8, -torsoLen + 1);
      ctx.lineTo(3, -8);
      ctx.moveTo(8, -torsoLen + 1);
      ctx.lineTo(-3, -8);
      ctx.stroke();
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-9.5, -torsoLen + 1);
      ctx.lineTo(1.5, -8);
      ctx.stroke();
      ctx.fillStyle = '#6b3f96';
      ctx.fillRect(-waistHalf - 1, -6.5, waistHalf * 2 + 2, 6.8);
      ctx.fillRect(-4, 0, 3.5, 13);
      ctx.fillRect(2, 0, 3.5, 11);
    } else if (params.skinId === 'exe') {
      // Dark distressed leather jacket w/ crimson stitching over dark purple hoodie
      ctx.fillStyle = '#2e2238';
      ctx.fillRect(-6, -torsoLen + 1, 12, torsoLen - 2);
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-8.5, -torsoLen + 2);
      ctx.lineTo(-4, -2);
      ctx.moveTo(8.5, -torsoLen + 2);
      ctx.lineTo(4, -2);
      ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-waistHalf, -5.5, waistHalf * 2, 5.5);
    } else {
      // Champion: green & gold boxing vest over purple tank + gold "MATT" belt
      ctx.fillStyle = '#6f3e9b';
      ctx.fillRect(-6.5, -torsoLen + 1, 13, torsoLen - 4);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-8, -torsoLen + 1);
      ctx.lineTo(-5, -5);
      ctx.moveTo(8, -torsoLen + 1);
      ctx.lineTo(5, -5);
      ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -3.5, 10, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (isTord) {
    if (isTordRedLeader) {
      // Red Leader military trench coat / armored gi variations matching all 5 reference portraits
      const coatColor =
        params.skinId === 'dragon_warrior'
          ? '#991b1b'
          : params.skinId === 'champion'
            ? '#232024'
            : '#282a2f';
      const innerColor = params.skinId === 'exe' ? '#b91c1c' : '#c62828';
      const trimCol =
        params.skinId === 'champion' || params.skinId === 'dragon_warrior' ? '#eab308' : '#dc2626';
      ctx.fillStyle = innerColor;
      ctx.fillRect(-waistHalf + 1, -torsoLen, (waistHalf - 1) * 2, torsoLen + 2);
      // Trench / armored coat lapels
      ctx.fillStyle = coatColor;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf - 2, -torsoLen);
      ctx.lineTo(-4, -torsoLen);
      ctx.lineTo(-7, 6);
      ctx.lineTo(-waistHalf - 4, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(shoulderHalf + 2, -torsoLen);
      ctx.lineTo(4, -torsoLen);
      ctx.lineTo(7, 6);
      ctx.lineTo(waistHalf + 4, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gold or crimson lapel trim + double-breasted buttons
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-5, -torsoLen);
      ctx.lineTo(-7, 6);
      ctx.moveTo(5, -torsoLen);
      ctx.lineTo(7, 6);
      ctx.stroke();
      // Red Leader waist belt & silver/gold buckle
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-waistHalf - 1, -6, waistHalf * 2 + 2, 6);
      ctx.fillStyle = params.skinId === 'champion' ? '#eab308' : '#94a3b8';
      ctx.fillRect(-4.5, -5.5, 9, 5);
      // Hanging trench coat tails
      ctx.fillStyle = coatColor;
      ctx.beginPath();
      ctx.moveTo(-waistHalf - 2, 0);
      ctx.lineTo(-waistHalf - 10, 26);
      ctx.lineTo(-waistHalf + 2, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Epaulets + chest badge
      ctx.fillStyle = trimCol;
      ctx.fillRect(-shoulderHalf - 3, -torsoLen - 2, 9, 4);
      ctx.fillRect(shoulderHalf - 6, -torsoLen - 2, 9, 4);
      if (params.skinId === 'champion') {
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(7, -torsoLen + 14, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (params.skinId === 'exe') {
        // Spiked crimson core chest plate
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(0, -torsoLen + 18, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (params.skinId === 'default') {
      // Classic red hoodie with gray undershirt V-collar, drawstrings & kangaroo pocket
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(-6, -torsoLen, 12, 8);
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(-waistHalf, -4, waistHalf * 2, 6);
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -torsoLen + 5);
      ctx.lineTo(-4.5, -torsoLen + 20);
      ctx.moveTo(4, -torsoLen + 5);
      ctx.lineTo(4.5, -torsoLen + 20);
      ctx.stroke();
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.3;
      ctx.strokeRect(-8, -14, 16, 9);
    } else if (params.skinId === 'street_fighter') {
      // Sleeveless red martial arts vest with black trim & tied red belt
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-8, -torsoLen);
      ctx.lineTo(7, -4);
      ctx.moveTo(8, -torsoLen);
      ctx.lineTo(-2, -torsoLen + 16);
      ctx.stroke();
      ctx.fillStyle = '#c62828';
      ctx.fillRect(-waistHalf, -6, waistHalf * 2, 5.5);
      ctx.fillRect(-4, -0.5, 3.5, 10);
      ctx.fillRect(1, -0.5, 3.5, 11);
    } else if (params.skinId === 'dragon_warrior') {
      // Red/gold dragon martial arts tunic & braided sash (NO holster/pistol displayed!)
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-8, -torsoLen + 1);
      ctx.lineTo(7, -4);
      ctx.moveTo(-shoulderHalf, -torsoLen + 1);
      ctx.lineTo(shoulderHalf, -torsoLen + 1);
      ctx.stroke();
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(-4, -torsoLen + 18, 4.5, 2.8, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-waistHalf, -6, waistHalf * 2, 5.5);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(-3.8, -5.8, 7.6, 5);
    } else if (params.skinId === 'exe') {
      // Dark tactical zip hoodie jacket with crimson stripes
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-4, -torsoLen, 8, torsoLen + 2);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf + 2, -torsoLen + 6);
      ctx.lineTo(-8, -6);
      ctx.moveTo(shoulderHalf - 2, -torsoLen + 6);
      ctx.lineTo(8, -6);
      ctx.stroke();
    } else if (params.skinId === 'champion') {
      // Ornate red/black/gold champion tunic with braided sash
      ctx.fillStyle = '#252427';
      ctx.fillRect(-6, -torsoLen, 12, torsoLen - 4);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-7, -torsoLen + 1);
      ctx.lineTo(-4.5, -5);
      ctx.moveTo(7, -torsoLen + 1);
      ctx.lineTo(4.5, -5);
      ctx.stroke();
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(-waistHalf, -6, waistHalf * 2, 6);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-4, -5.5, 8, 5);
    }
  } else if (isPikaLoli) {
    if (params.skinId === 'default') {
      // Bare midriff + black cropped hoodie + white drawstrings + crisp "PIKALOLI" chest stripe
      ctx.fillStyle = p.skin;
      ctx.fillRect(-waistHalf + 2, -10, (waistHalf - 2) * 2, 11);
      ctx.fillStyle = '#1b1b20';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen - 9, 4);
      ctx.fill();
      ctx.stroke();
      // White drawstrings
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, -torsoLen + 4);
      ctx.lineTo(-4.5, -torsoLen + 17);
      ctx.moveTo(4, -torsoLen + 4);
      ctx.lineTo(4.5, -torsoLen + 17);
      ctx.stroke();
      // Subtle white "PIKALOLI" chest bar mark
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-8, -torsoLen + 14, 16, 3.2);
    } else if (params.skinId === 'casual') {
      // Bare midriff + white/pink raglan crop hoodie w/ cute bunny badge + open soft-pink zip hoodie edges
      ctx.fillStyle = p.skin;
      ctx.fillRect(-waistHalf + 2, -10, (waistHalf - 2) * 2, 11);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-waistHalf + 1, -torsoLen, (waistHalf - 1) * 2, torsoLen - 9);
      ctx.strokeRect(-waistHalf + 1, -torsoLen, (waistHalf - 1) * 2, torsoLen - 9);
      // Tiny bunny icon on chest
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(0, -torsoLen + 16, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-2.8, -torsoLen + 9.5, 1.8, 5);
      ctx.fillRect(1.0, -torsoLen + 9.5, 1.8, 5);
      // Open soft-pink zip hoodie lapels
      ctx.fillStyle = '#f9a8d4';
      ctx.fillRect(-shoulderHalf, -torsoLen, 6.5, torsoLen - 2);
      ctx.fillRect(shoulderHalf - 6.5, -torsoLen, 6.5, torsoLen - 2);
    } else {
      // School: white sailor blouse + crisp navy sailor collar w/ white stripes + dark-red ribbon tie
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#24304a';
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf, -torsoLen);
      ctx.lineTo(shoulderHalf, -torsoLen);
      ctx.lineTo(9, -torsoLen + 14);
      ctx.lineTo(0, -torsoLen + 18);
      ctx.lineTo(-9, -torsoLen + 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf + 2, -torsoLen + 3.5);
      ctx.lineTo(0, -torsoLen + 14.5);
      ctx.lineTo(shoulderHalf - 2, -torsoLen + 3.5);
      ctx.stroke();
      // Dark-red ribbon tie
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(-4, -torsoLen + 13);
      ctx.lineTo(4, -torsoLen + 13);
      ctx.lineTo(2.5, -torsoLen + 23);
      ctx.lineTo(0, -torsoLen + 20);
      ctx.lineTo(-2.5, -torsoLen + 23);
      ctx.closePath();
      ctx.fill();
    }
  } else if (isGirlfriend) {
    if (params.skinId === 'dark_player') {
      // Bare shoulders + red off-shoulder long-sleeve top
      ctx.fillStyle = p.skin;
      ctx.fillRect(-shoulderHalf + 2, -torsoLen, (shoulderHalf - 2) * 2, 10);
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 0.5, -torsoLen + 7, (shoulderHalf - 0.5) * 2, torsoLen - 7, 3);
      ctx.fill();
      ctx.stroke();
    } else if (params.skinId === 'ydc_girl') {
      // Orange short-sleeve tee
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.skin;
      ctx.beginPath();
      ctx.arc(0, -torsoLen, 6.5, 0, Math.PI);
      ctx.fill();
    } else if (params.skinId === 'jackson') {
      // Hot magenta-pink short-sleeve shirt + large white/pink/lime bow at collar
      ctx.fillStyle = '#db2777';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen, 4);
      ctx.fill();
      ctx.stroke();
      // Large bow at collar
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-7, -torsoLen + 7, 6.2, 4.2, -0.2, 0, Math.PI * 2);
      ctx.ellipse(7, -torsoLen + 7, 6.2, 4.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hanging bow ribbons with pink/lime stripes
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-5, -torsoLen + 9.5, 3.6, 12);
      ctx.fillRect(1.4, -torsoLen + 9.5, 3.6, 12);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-5, -torsoLen + 14.5, 3.6, 2.5);
      ctx.fillRect(1.4, -torsoLen + 14.5, 3.6, 2.5);
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(-5, -torsoLen + 18, 3.6, 2.2);
      ctx.fillRect(1.4, -torsoLen + 18, 3.6, 2.2);
      // Pink knot center
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(0, -torsoLen + 7, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (params.skinId === 'daria') {
      // Bare chest/shoulders + red thin-strap sweetheart camisole tank top
      ctx.fillStyle = p.skin;
      ctx.fillRect(-shoulderHalf + 2, -torsoLen, (shoulderHalf - 2) * 2, 12);
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1.5, -torsoLen + 9, (shoulderHalf - 1.5) * 2, torsoLen - 9, 3);
      ctx.fill();
      ctx.stroke();
      // Thin straps
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-8, -torsoLen + 1);
      ctx.lineTo(-8, -torsoLen + 10);
      ctx.moveTo(8, -torsoLen + 1);
      ctx.lineTo(8, -torsoLen + 10);
      ctx.stroke();
    } else if (params.skinId === 'talia') {
      // Bright lime-neon green short-sleeve tee
      ctx.fillStyle = '#39e600';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.skin;
      ctx.beginPath();
      ctx.arc(0, -torsoLen, 6.2, 0, Math.PI);
      ctx.fill();
    } else {
      // Default: red sleeveless mini dress upper bodice
      ctx.fillStyle = p.skin;
      ctx.fillRect(-shoulderHalf + 2, -torsoLen, (shoulderHalf - 2) * 2, 10);
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen + 7, (shoulderHalf - 1) * 2, torsoLen - 7, 3);
      ctx.fill();
      ctx.stroke();
      // Sleeveless dress straps
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-8.5, -torsoLen + 1);
      ctx.lineTo(-8.5, -torsoLen + 9);
      ctx.moveTo(8.5, -torsoLen + 1);
      ctx.lineTo(8.5, -torsoLen + 9);
      ctx.stroke();
    }
  } else if (isRobert) {
    if (isRobertTrueForm) {
      // Torn purple coattails flowing behind hips in Default & Tactical True Form
      if (params.skinId !== 'among_us') {
        ctx.fillStyle = '#581c87';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-shoulderHalf, -4);
        ctx.lineTo(-shoulderHalf - 8, 24);
        ctx.lineTo(-4, 14);
        ctx.lineTo(shoulderHalf + 6, 24);
        ctx.lineTo(shoulderHalf, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (params.skinId === 'tactical') {
        // Dark purple/crimson spiked demonic armor chestplate with glowing red eye core
        ctx.fillStyle = '#3b1d45';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-shoulderHalf + 0.5, -torsoLen, (shoulderHalf - 0.5) * 2, torsoLen + 2, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.ellipse(2, -torsoLen + 18, 5.5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fecaca';
        ctx.beginPath();
        ctx.arc(2, -torsoLen + 18, 1.6, 0, Math.PI * 2);
        ctx.fill();
        // Tactical belt pouches
        ctx.fillStyle = '#57534e';
        ctx.fillRect(-12, -14, 24, 7);
      } else if (params.skinId === 'among_us') {
        // Torn crimson spacesuit exposing black abyssal glowing eye-core belly
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-shoulderHalf + 0.5, -torsoLen, (shoulderHalf - 0.5) * 2, torsoLen + 2, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.ellipse(2, -16, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.ellipse(2, -16, 4.2, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Default True Form: shredded red vest over abyssal torso w/ glowing red belly core eye
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.roundRect(-shoulderHalf + 0.5, -torsoLen, (shoulderHalf - 0.5) * 2, torsoLen + 2, 4);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-shoulderHalf + 1, -torsoLen, 9, torsoLen - 14);
        ctx.fillRect(shoulderHalf - 10, -torsoLen, 9, torsoLen - 14);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.ellipse(2, -14, 4.2, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fecaca';
        ctx.beginPath();
        ctx.arc(2, -14, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (params.skinId === 'among_us') {
      // Classic red spacesuit with silver collar ring & tiny crewmate chest patch
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 3, 5);
      ctx.fill();
      ctx.stroke();
      // Silver zipper line
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(2, -torsoLen + 4);
      ctx.lineTo(2, -2);
      ctx.stroke();
      // Tiny red crewmate chest patch w/ cyan visor
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.0;
      ctx.fillRect(6, -torsoLen + 14, 6, 8);
      ctx.strokeRect(6, -torsoLen + 14, 6, 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(8.5, -torsoLen + 15.5, 4, 3);
      // Silver neck ring
      ctx.fillStyle = '#e4e4e7';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-14, -torsoLen - 4, 28, 6);
      ctx.strokeRect(-14, -torsoLen - 4, 28, 6);
    } else if (params.skinId === 'tactical') {
      // Crimson tactical armor plate over dark vest w/ pouches & utility belt
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(-10, -torsoLen + 5, 22, 20);
      ctx.strokeRect(-10, -torsoLen + 5, 22, 20);
      // Utility belt & pouches
      ctx.fillStyle = '#57534e';
      ctx.fillRect(-shoulderHalf, -11, shoulderHalf * 2, 8);
      ctx.strokeRect(-shoulderHalf, -11, shoulderHalf * 2, 8);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(-11, -18, 7, 10);
      ctx.fillRect(6, -18, 7, 10);
    } else {
      // Default: dark charcoal shirt + solid red vest
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf + 2, -torsoLen);
      ctx.lineTo(shoulderHalf - 2, -torsoLen);
      ctx.lineTo(shoulderHalf - 1, -1);
      ctx.lineTo(-shoulderHalf + 1, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Two dark vest buttons
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(3, -torsoLen + 24, 1.8, 0, Math.PI * 2);
      ctx.arc(3, -torsoLen + 36, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isMitori) {
    if (isMitoriTrueForm) {
      if (params.skinId === 'tactical') {
        // Dark armored tactical vest w/ green neon seams & utility belt
        ctx.fillStyle = '#1f2937';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-shoulderHalf + 0.5, -torsoLen, (shoulderHalf - 0.5) * 2, torsoLen + 2, 4);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-8, -torsoLen + 8);
        ctx.lineTo(-4, -18);
        ctx.moveTo(8, -torsoLen + 8);
        ctx.lineTo(4, -18);
        ctx.stroke();
        ctx.fillStyle = '#57534e';
        ctx.fillRect(-shoulderHalf, -12, shoulderHalf * 2, 8);
      } else if (params.skinId === 'among_us') {
        // Tattered dark-grey/black spacesuit w/ silver collar ring, green crewmate patch & green neon cracks
        ctx.fillStyle = '#27272a';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-shoulderHalf + 0.5, -torsoLen, (shoulderHalf - 0.5) * 2, torsoLen + 2, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(6, -torsoLen + 14, 6, 8);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(8.5, -torsoLen + 15.5, 4, 3);
        ctx.fillStyle = '#a1a1aa';
        ctx.fillRect(-13, -torsoLen - 4, 26, 5);
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-8, -14);
        ctx.lineTo(0, -24);
        ctx.lineTo(8, -12);
        ctx.stroke();
      } else {
        // Default True Form: dark armored crop top/shorts w/ neon green seams & glowing core
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.roundRect(-shoulderHalf + 0.5, -torsoLen, (shoulderHalf - 0.5) * 2, torsoLen + 2, 4);
        ctx.fill();
        ctx.fillStyle = '#27272a';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-shoulderHalf + 1, -torsoLen, shoulderHalf * 2 - 2, 24);
        ctx.strokeRect(-shoulderHalf + 1, -torsoLen, shoulderHalf * 2 - 2, 24);
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.ellipse(2, -torsoLen + 26, 4.5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (params.skinId === 'among_us') {
      // Bright green spacesuit w/ silver collar ring, zipper & tiny green crewmate patch
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 3, 5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2, -torsoLen + 4);
      ctx.lineTo(2, -2);
      ctx.stroke();
      ctx.fillStyle = '#16a34a';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.0;
      ctx.fillRect(6, -torsoLen + 14, 6, 8);
      ctx.strokeRect(6, -torsoLen + 14, 6, 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(8.5, -torsoLen + 15.5, 4, 3);
      ctx.fillStyle = '#e4e4e7';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-14, -torsoLen - 4, 28, 6);
      ctx.strokeRect(-14, -torsoLen - 4, 28, 6);
    } else if (params.skinId === 'tactical') {
      // Dark green cropped tactical jacket over teal bodysuit & brown utility belt
      ctx.fillStyle = '#0f766e';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#166534';
      ctx.fillRect(-shoulderHalf + 1, -torsoLen, 9, 28);
      ctx.fillRect(shoulderHalf - 10, -torsoLen, 9, 28);
      ctx.fillStyle = '#57534e';
      ctx.fillRect(-shoulderHalf, -11, shoulderHalf * 2, 8);
      ctx.strokeRect(-shoulderHalf, -11, shoulderHalf * 2, 8);
    } else {
      // Default: lime-green top / teal lower zip jacket w/ dark ribbed hem
      ctx.fillStyle = '#0d9488';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-shoulderHalf + 1, -torsoLen + 1, shoulderHalf * 2 - 2, 18);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-shoulderHalf, -7, shoulderHalf * 2, 7);
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(2, -torsoLen + 2);
      ctx.lineTo(2, -7);
      ctx.stroke();
    }
  } else if (isDillaw) {
    // Dillaw keeps the EXACT same original outfit in both Normal & Full Power!
    if (params.skinId === 'among_us') {
      // Bright yellow spacesuit w/ silver collar ring, chest control box, mini yellow crewmate patch & breathing hose
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 3, 5);
      ctx.fill();
      ctx.stroke();
      // Shoulder harness straps
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-shoulderHalf + 3, -torsoLen + 2, 4, 24);
      ctx.fillRect(shoulderHalf - 7, -torsoLen + 2, 4, 24);
      // Yellow chest control box + tiny yellow crewmate patch
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.3;
      ctx.fillRect(-6, -torsoLen + 11, 16, 11);
      ctx.strokeRect(-6, -torsoLen + 11, 16, 11);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-4, -torsoLen + 13, 5, 7);
      ctx.strokeRect(-4, -torsoLen + 13, 5, 7);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(-1.5, -torsoLen + 14.5, 3, 2.5);
      // Breathing hose curving across lower torso
      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(6, -torsoLen + 28);
      ctx.quadraticCurveTo(13, -torsoLen + 38, 17, -14);
      ctx.stroke();
      // Belt buckles
      ctx.fillStyle = '#a1a1aa';
      ctx.fillRect(-shoulderHalf, -10, 6, 4);
      ctx.fillRect(shoulderHalf - 6, -10, 6, 4);
      // Silver collar ring
      ctx.fillStyle = '#e4e4e7';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-14, -torsoLen - 4, 28, 6);
      ctx.strokeRect(-14, -torsoLen - 4, 28, 6);
    } else if (params.skinId === 'tactical') {
      // Black-and-yellow cropped tactical jacket w/ yellow trim/shoulders/pouches/chevron over black undersuit & utility belt
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      // Cropped black tactical jacket panels
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-shoulderHalf + 1, -torsoLen, 9, 28);
      ctx.fillRect(shoulderHalf - 10, -torsoLen, 9, 28);
      // Yellow tactical shoulder armor & vertical zipper trim
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-shoulderHalf + 1, -torsoLen, 10, 6);
      ctx.fillRect(shoulderHalf - 11, -torsoLen, 10, 6);
      ctx.fillRect(-4, -torsoLen + 1, 2.2, 27);
      ctx.fillRect(6, -torsoLen + 1, 2.2, 27);
      // Yellow chevron patch on left chest
      ctx.fillStyle = '#facc15';
      ctx.fillRect(7, -torsoLen + 9, 6, 5);
      // Dark tactical chest pouches
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(-shoulderHalf + 2, -torsoLen + 13, 6, 8);
      ctx.fillRect(shoulderHalf - 8, -torsoLen + 16, 6, 8);
      // Yellow utility belt w/ dark pouches & silver buckle
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-shoulderHalf, -11, shoulderHalf * 2, 7);
      ctx.strokeRect(-shoulderHalf, -11, shoulderHalf * 2, 7);
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-shoulderHalf + 1, -12, 6, 9);
      ctx.fillRect(shoulderHalf - 7, -12, 6, 9);
      ctx.fillStyle = '#d4d4d8';
      ctx.fillRect(-2.5, -11, 5, 7);
    } else {
      // Default: open golden-yellow zip jacket (dark grey collar interior) over white collared button-up shirt
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      // White shirt collar & button dots
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(2, -torsoLen + 4);
      ctx.lineTo(2, 0);
      ctx.stroke();
      ctx.fillStyle = '#64748b';
      for (const by of [-torsoLen + 12, -torsoLen + 22, -torsoLen + 32]) {
        ctx.beginPath();
        ctx.arc(2, by, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Open golden-yellow jacket left & right front panels
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf - 1, -torsoLen, 11, torsoLen + 3, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(shoulderHalf - 9, -torsoLen, 10, torsoLen + 3, 3);
      ctx.fill();
      ctx.stroke();
      // Dark grey popped collar interior
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(-shoulderHalf + 1, -torsoLen - 4, 8, 6);
      ctx.fillRect(shoulderHalf - 9, -torsoLen - 4, 8, 6);
      // Metallic zipper line on right edge
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(shoulderHalf - 9, -torsoLen + 2);
      ctx.lineTo(shoulderHalf - 9, 2);
      ctx.stroke();
      // Ribbed bottom hem accent
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-shoulderHalf, -4, 10, 6);
      ctx.fillRect(shoulderHalf - 9, -4, 9, 6);
    }
  } else if (isPinku) {
    // Pinku keeps the EXACT same original outfit in both Normal & Yangire Activated!
    if (params.skinId === 'among_us') {
      // Pastel-pink spacesuit w/ silver collar ring, grey harness straps, twin breathing hoses & tiny pink crewmate chest patch
      ctx.fillStyle = '#f9a8c4';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 3, 5);
      ctx.fill();
      ctx.stroke();
      // Silver-grey harness straps
      ctx.fillStyle = '#52525b';
      ctx.fillRect(-shoulderHalf + 3, -torsoLen + 2, 3.6, 24);
      ctx.fillRect(shoulderHalf - 6.6, -torsoLen + 2, 3.6, 24);
      // Belt w/ silver buckle
      ctx.fillStyle = '#52525b';
      ctx.fillRect(-shoulderHalf, -11, shoulderHalf * 2, 5.5);
      ctx.strokeRect(-shoulderHalf, -11, shoulderHalf * 2, 5.5);
      ctx.fillStyle = '#d4d4d8';
      ctx.fillRect(-3, -11, 6, 5.5);
      // Tiny pink crewmate chest patch
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(4, -torsoLen + 11, 7, 9, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(6.5, -torsoLen + 13, 3.8, 2.8);
      // Twin dark grey breathing hoses curving to belt
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen + 26);
      ctx.quadraticCurveTo(-13, -torsoLen + 34, -14, -13);
      ctx.moveTo(6, -torsoLen + 26);
      ctx.quadraticCurveTo(13, -torsoLen + 34, 14, -13);
      ctx.stroke();
      // Silver collar ring
      ctx.fillStyle = '#e4e4e7';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-14, -torsoLen - 4, 28, 6);
      ctx.strokeRect(-14, -torsoLen - 4, 28, 6);
    } else if (params.skinId === 'tactical') {
      // Dark charcoal undersuit & fitted vest w/ pink trim + cropped short pink tactical jacket + slim utility belt
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf, -torsoLen, shoulderHalf * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      // Pink central vest trim & buckles
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-1.5, -torsoLen + 2, 2.6, 28);
      ctx.fillStyle = '#52525b';
      ctx.fillRect(-7, -torsoLen + 12, 14, 3.2);
      ctx.fillRect(-7, -torsoLen + 22, 14, 3.2);
      // Cropped pink tactical jacket left & right front panels
      ctx.fillStyle = '#ec7ca2';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf - 1, -torsoLen, 9.5, 29, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(shoulderHalf - 8.5, -torsoLen, 9.5, 29, 3);
      ctx.fill();
      ctx.stroke();
      // Black reinforced shoulders & raised collar
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-shoulderHalf, -torsoLen - 2, 9, 6);
      ctx.fillRect(shoulderHalf - 9, -torsoLen - 2, 9, 6);
      // Slim black utility belt w/ pouches & thigh strap buckle
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-shoulderHalf, -11, shoulderHalf * 2, 6.5);
      ctx.strokeRect(-shoulderHalf, -11, shoulderHalf * 2, 6.5);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(-shoulderHalf + 1, -12, 6, 8);
      ctx.fillRect(shoulderHalf - 7, -12, 6, 8);
      ctx.fillStyle = '#d4d4d8';
      ctx.fillRect(-2.5, -11, 5, 6.5);
    } else {
      // Default: cozy coral-pink ribbed turtleneck sweater w/ dark cord necklace & pink heart pendant + dark charcoal-slate shorts
      ctx.fillStyle = '#f2848f';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf - 0.5, -torsoLen, (shoulderHalf + 0.5) * 2, torsoLen - 4, 5);
      ctx.fill();
      ctx.stroke();
      // Ribbed turtleneck collar & bottom hem
      ctx.fillStyle = '#e76f7d';
      ctx.fillRect(-10, -torsoLen - 5, 20, 7);
      ctx.strokeRect(-10, -torsoLen - 5, 20, 7);
      ctx.fillRect(-shoulderHalf, -10, shoulderHalf * 2, 6);
      ctx.strokeRect(-shoulderHalf, -10, shoulderHalf * 2, 6);
      // Dark cord necklace + pink heart pendant
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen + 2);
      ctx.quadraticCurveTo(0, -torsoLen + 14, 6, -torsoLen + 2);
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(-1.8, -torsoLen + 13.5, 2.3, 0, Math.PI * 2);
      ctx.arc(1.8, -torsoLen + 13.5, 2.3, 0, Math.PI * 2);
      ctx.moveTo(-3.8, -torsoLen + 14.5);
      ctx.lineTo(0, -torsoLen + 19.2);
      ctx.lineTo(3.8, -torsoLen + 14.5);
      ctx.fill();
      ctx.stroke();
      // Dark charcoal-slate shorts waistband
      ctx.fillStyle = '#3f3f4e';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 0.5, -5, (shoulderHalf - 0.5) * 2, 13, 3);
      ctx.fill();
      ctx.stroke();
    }
  } else if (isTabi) {
    // Tabi retains the EXACT same outfit in both Normal Form & Ultimate Genocide!
    if (params.skinId === 'human') {
      // Black short-sleeve graphic tee with bold red howling wolf head & red distressed text over taupe-brown ribbed undershirt
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf - 0.5, -torsoLen, (shoulderHalf + 0.5) * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      // Taupe-brown ribbed undershirt collar & bottom hem
      ctx.fillStyle = '#7d6c64';
      ctx.fillRect(-9.5, -torsoLen - 2, 19, 4.5);
      ctx.strokeRect(-9.5, -torsoLen - 2, 19, 4.5);
      ctx.fillRect(-shoulderHalf, -5.5, shoulderHalf * 2, 5.2);
      ctx.strokeRect(-shoulderHalf, -5.5, shoulderHalf * 2, 5.2);
      // Red howling wolf head outline graphic
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen + 11);
      ctx.lineTo(-3, -torsoLen + 6);
      ctx.lineTo(1, -torsoLen + 10);
      ctx.lineTo(5, -torsoLen + 6);
      ctx.lineTo(7, -torsoLen + 14);
      ctx.lineTo(9, -torsoLen + 18);
      ctx.lineTo(3, -torsoLen + 22);
      ctx.lineTo(-5, -torsoLen + 21);
      ctx.lineTo(-8, -torsoLen + 16);
      ctx.closePath();
      ctx.stroke();
      // Distressed red lettering bar under wolf
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-7.5, -torsoLen + 26, 15, 2.8);
      ctx.fillRect(-5.5, -torsoLen + 30.2, 11, 2.0);
    } else {
      // Default: slate-navy yoke/hood & muted teal-blue zip-up hoodie w/ silver zipper, cool-grey blocky graphic & hood drawstrings
      ctx.fillStyle = '#425e73';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf - 1, -torsoLen, (shoulderHalf + 1) * 2, torsoLen + 3, 5);
      ctx.fill();
      ctx.stroke();
      // Dark slate-navy upper yoke & hood rim
      ctx.fillStyle = '#273244';
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf - 1, -torsoLen, (shoulderHalf + 1) * 2, 15, [5, 5, 1, 1]);
      ctx.fill();
      ctx.stroke();
      // Cool-grey blocky chest graphic emblem
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-8, -torsoLen + 16, 16, 7.5);
      ctx.fillStyle = '#425e73';
      ctx.fillRect(-2, -torsoLen + 18.5, 4, 5.2);
      // Silver center zipper
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(0, -torsoLen + 1);
      ctx.lineTo(0, -3);
      ctx.stroke();
      // Hood drawstrings
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4.5, -torsoLen + 2);
      ctx.lineTo(-5.5, -torsoLen + 13);
      ctx.moveTo(4.5, -torsoLen + 2);
      ctx.lineTo(5.5, -torsoLen + 13);
      ctx.stroke();
      // Dark ribbed waist hem
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(-shoulderHalf, -5, shoulderHalf * 2, 5.5);
      ctx.strokeRect(-shoulderHalf, -5, shoulderHalf * 2, 5.5);
      // Pitch-black void neck recess above hoodie collar
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen - 2, 11.5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isAgoti) {
    // AGOTI PULLOVER HOODIE (crimson red Default AGOTI / vibrant emerald green AnasXAgoti)
    // Black hood & collar trim, black drawstrings w/ metal aglets, white/light-grey kangaroo pocket trim, twin silver hip wallet chains!
    ctx.fillStyle = agotiHoodieMain;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(-shoulderHalf - 1, -torsoLen, (shoulderHalf + 1) * 2, torsoLen + 3, 5);
    ctx.fill();
    ctx.stroke();
    // Subtle dark hoodie fold shading along waist side
    ctx.fillStyle = agotiHoodieDark;
    ctx.fillRect(-shoulderHalf, -5.8, shoulderHalf * 2, 6.2);
    ctx.strokeRect(-shoulderHalf, -5.8, shoulderHalf * 2, 6.2);
    // Kangaroo pocket with crisp white/light-grey slanted side trims
    ctx.fillStyle = agotiHoodieDark;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10.5, -5.8);
    ctx.lineTo(-7.2, -18.5);
    ctx.lineTo(7.2, -18.5);
    ctx.lineTo(10.5, -5.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = agotiStripeCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-9.2, -6.2);
    ctx.lineTo(-6.6, -17.6);
    ctx.moveTo(9.2, -6.2);
    ctx.lineTo(6.6, -17.6);
    ctx.stroke();
    // Black hood draped around collar/shoulders & V-neck peek showing pale peach neck
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.roundRect(-shoulderHalf - 1.5, -torsoLen - 2, (shoulderHalf + 1.5) * 2, 12.5, [6, 6, 4, 4]);
    ctx.fill();
    ctx.stroke();
    // Pale peach neck V-notch
    ctx.fillStyle = p.skin;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5.8, -torsoLen - 1.5);
    ctx.lineTo(0, -torsoLen + 7.2);
    ctx.lineTo(5.8, -torsoLen - 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Black hoodie drawstrings w/ tiny silver metal aglets
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-4.8, -torsoLen + 4);
    ctx.lineTo(-5.2, -torsoLen + 20.5);
    ctx.moveTo(4.8, -torsoLen + 4);
    ctx.lineTo(5.2, -torsoLen + 20.5);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-6.0, -torsoLen + 19.8, 1.8, 3.0);
    ctx.fillRect(4.4, -torsoLen + 19.8, 1.8, 3.0);
    // Twin silver wallet chains curving down both outer hips of the loose black pants!
    ctx.save();
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(side * (shoulderHalf - 4.5), 0.5);
      ctx.quadraticCurveTo(side * (shoulderHalf + 4.5), 14.5, side * (shoulderHalf - 1.5), 22.0);
      ctx.stroke();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.1;
      ctx.setLineDash([3.6, 2.2]);
      ctx.beginPath();
      ctx.moveTo(side * (shoulderHalf - 4.5), 0.5);
      ctx.quadraticCurveTo(side * (shoulderHalf + 4.5), 14.5, side * (shoulderHalf - 1.5), 22.0);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  } else if (isCoverdp) {
    if (isCoverdpKaylen) {
      // Kaylen: matte charcoal-grey crew-neck t-shirt beneath a sharp tailored black blazer w/ notched lapels
      ctx.fillStyle = '#4b4e54';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      // Fair skin neck peek at crew collar
      ctx.fillStyle = p.skin;
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen + 0.5, 5.8, 3.6, 0, 0, Math.PI);
      ctx.fill();
      // Tailored black blazer left & right front panels
      ctx.fillStyle = '#1b1d21';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf - 1, -torsoLen);
      ctx.lineTo(-4.8, -torsoLen + 1.5);
      ctx.lineTo(-3.2, -torsoLen + 20);
      ctx.lineTo(-5.2, 2);
      ctx.lineTo(-shoulderHalf - 0.5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(shoulderHalf + 1, -torsoLen);
      ctx.lineTo(4.8, -torsoLen + 1.5);
      ctx.lineTo(3.2, -torsoLen + 20);
      ctx.lineTo(5.2, 2);
      ctx.lineTo(shoulderHalf + 0.5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Notched lapels
      ctx.fillStyle = '#25272d';
      ctx.beginPath();
      ctx.moveTo(-5.2, -torsoLen + 0.5);
      ctx.lineTo(-10.5, -torsoLen + 8.5);
      ctx.lineTo(-4.2, -torsoLen + 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(5.2, -torsoLen + 0.5);
      ctx.lineTo(10.5, -torsoLen + 8.5);
      ctx.lineTo(4.2, -torsoLen + 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle blazer buttons & chest pocket welt
      ctx.fillStyle = '#3f3f46';
      ctx.beginPath();
      ctx.arc(6.6, -12, 1.5, 0, Math.PI * 2);
      ctx.arc(6.6, -5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(7.5, -torsoLen + 13);
      ctx.lineTo(12.5, -torsoLen + 13);
      ctx.stroke();
    } else {
      // Default CoverDP: dark grey crew-neck undershirt, open dark charcoal coat w/ upturned collar, shoulder cape clasp & emerald piping!
      ctx.fillStyle = '#3f4248';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      // Fair skin neck peek at wide V/scoop neckline
      ctx.fillStyle = p.skin;
      ctx.beginPath();
      ctx.moveTo(-5.6, -torsoLen);
      ctx.lineTo(0, -torsoLen + 7.2);
      ctx.lineTo(5.6, -torsoLen);
      ctx.closePath();
      ctx.fill();
      // Dark charcoal open long coat front panels
      ctx.fillStyle = '#24262c';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf - 1.5, -torsoLen);
      ctx.lineTo(-5.2, -torsoLen + 2);
      ctx.lineTo(-6.2, 2.5);
      ctx.lineTo(-shoulderHalf - 1, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(shoulderHalf + 1.5, -torsoLen);
      ctx.lineTo(5.2, -torsoLen + 2);
      ctx.lineTo(6.2, 2.5);
      ctx.lineTo(shoulderHalf + 1, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lapels & upturned collar wings
      ctx.fillStyle = '#2e3138';
      ctx.beginPath();
      ctx.moveTo(-6, -torsoLen + 1);
      ctx.lineTo(-13, -torsoLen - 6);
      ctx.lineTo(-11, -torsoLen + 11);
      ctx.lineTo(-5, -torsoLen + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, -torsoLen + 1);
      ctx.lineTo(13, -torsoLen - 6);
      ctx.lineTo(11, -torsoLen + 11);
      ctx.lineTo(5, -torsoLen + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Black cape shoulder mantle with crisp neon emerald-green trim & chest clasp cord w/ twin silver studs!
      ctx.fillStyle = '#111216';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf - 3, -torsoLen + 2);
      ctx.quadraticCurveTo(-8, -torsoLen + 1, -5, -torsoLen + 8);
      ctx.lineTo(-shoulderHalf - 4, -torsoLen + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(shoulderHalf + 3, -torsoLen + 2);
      ctx.quadraticCurveTo(8, -torsoLen + 1, 5, -torsoLen + 8);
      ctx.lineTo(shoulderHalf + 4, -torsoLen + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Neon emerald-green piping along front cape edges
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-shoulderHalf - 3.5, -torsoLen + 10);
      ctx.lineTo(-7, -torsoLen + 7.5);
      ctx.moveTo(shoulderHalf + 3.5, -torsoLen + 10);
      ctx.lineTo(7, -torsoLen + 7.5);
      ctx.stroke();
      // Silver clasp buttons + dark cord across upper chest
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-7.2, -torsoLen + 7.5);
      ctx.quadraticCurveTo(0, -torsoLen + 10.5, 7.2, -torsoLen + 7.5);
      ctx.stroke();
      ctx.fillStyle = '#a1a1aa';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(-7.2, -torsoLen + 7.5, 2.1, 0, Math.PI * 2);
      ctx.arc(7.2, -torsoLen + 7.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Side coat buttons
      ctx.fillStyle = '#52525b';
      ctx.beginPath();
      ctx.arc(-8.5, -14, 1.3, 0, Math.PI * 2);
      ctx.arc(-8.5, -6, 1.3, 0, Math.PI * 2);
      ctx.arc(8.5, -14, 1.3, 0, Math.PI * 2);
      ctx.arc(8.5, -6, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isBoyfriend) {
    // Boyfriend chest outfit & emblem matching exact uploaded references
    if (params.skinId === 'pokeboy') {
      // Dark charcoal hoodie w/ cobalt-blue inner collar peek & drawstrings
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 0.5, -torsoLen, (shoulderHalf - 0.5) * 2, torsoLen + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(0, -torsoLen, 6.2, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -torsoLen + 6);
      ctx.lineTo(-4, -torsoLen + 19);
      ctx.moveTo(4, -torsoLen + 6);
      ctx.lineTo(4, -torsoLen + 19);
      ctx.stroke();
    } else if (params.skinId === 'neojayden') {
      // Black tee w/ glowing cyan X + royal-blue sleeveless cyber vest + cyan-trim + neck headphones + hip chain
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen + 1, 3);
      ctx.fill();
      ctx.stroke();
      // Royal-blue cyber vest panels on left & right
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(-shoulderHalf + 0.5, -torsoLen, 8.2, torsoLen);
      ctx.fillRect(shoulderHalf - 8.7, -torsoLen, 8.2, torsoLen);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-shoulderHalf + 0.5, -torsoLen, 8.2, torsoLen);
      ctx.strokeRect(shoulderHalf - 8.7, -torsoLen, 8.2, torsoLen);
      // Glowing cyan X on chest
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-5.5, -torsoLen + 13);
      ctx.lineTo(5.5, -torsoLen + 25);
      ctx.moveTo(5.5, -torsoLen + 13);
      ctx.lineTo(-5.5, -torsoLen + 25);
      ctx.stroke();
      // Headphones resting around neck (blue cups w/ cyan X)
      ctx.fillStyle = '#1d4ed8';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(-8.5, -torsoLen + 2.5, 5.2, 0, Math.PI * 2);
      ctx.arc(8.5, -torsoLen + 2.5, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-10.5, 0.5 - torsoLen);
      ctx.lineTo(-6.5, 4.5 - torsoLen);
      ctx.moveTo(6.5, 0.5 - torsoLen);
      ctx.lineTo(10.5, 4.5 - torsoLen);
      ctx.stroke();
      // Silver wallet hip chain drape
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(4, -2);
      ctx.quadraticCurveTo(10, 8, 13, 1);
      ctx.stroke();
    } else {
      // Tee (White / Charcoal-Black / Off-white Lavender)
      const teeCol =
        params.skinId === 'timeskip'
          ? '#27272a'
          : params.skinId === 'ydc'
            ? '#f3e8ff'
            : '#f8fafc';
      ctx.fillStyle = teeCol;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-shoulderHalf + 1, -torsoLen, (shoulderHalf - 1) * 2, torsoLen + 1, 3);
      ctx.fill();
      ctx.stroke();
      // Chest emblem: purple 5-point star (Yacine) or 🚫 emblem (red for Default/TimeSkip, orange for YDC)
      if (params.skinId === 'yacine') {
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const ang = -Math.PI * 0.5 + (i * Math.PI) / 5;
          const r = i % 2 === 0 ? 7.4 : 3.2;
          const sx = Math.cos(ang) * r;
          const sy = -torsoLen + 19 + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill();
      } else if (params.skinId !== 'timeskip') {
        const embCol = params.skinId === 'ydc' ? '#f97316' : '#ef4444';
        ctx.strokeStyle = embCol;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(0, -torsoLen + 19, 7.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5.2, -torsoLen + 13.8);
        ctx.lineTo(5.2, -torsoLen + 24.2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // 7. Expressive Anime Head, Face & Skin-Specific Hair (anchored along spine vector)
  ctx.save();
  const neckAnchorX = shoulderX + Math.sin(pose.torsoLean) * 10;
  const neckAnchorY = shoulderY - Math.cos(pose.torsoLean) * 10;
  ctx.translate(neckAnchorX, neckAnchorY);
  if (pose.glanceBack) {
    ctx.scale(-1, 1);
  }
  ctx.rotate(pose.torsoLean * 0.55 + pose.headTilt);

  // Neck (cervical spine for Papyrus)
  ctx.fillStyle = p.skin;
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 1.8;
  ctx.fillRect(-4.5, -4, 9, 14);
  if (isPapyrus) {
    ctx.strokeRect(-4.5, -4, 9, 14);
  }

  if (isShadow) {
    // Iconic Shadow / Super Shadow / Shadic / Super Shadic sculpted hedgehog head!
    ctx.save();
    ctx.scale(1.07, 1.07);
    const quillGlow = isShadowSuper ? '#facc15' : undefined;
    if (quillGlow) {
      ctx.shadowColor = quillGlow;
      ctx.shadowBlur = isShadic ? 16 : 11;
    }

    // Helper: cel-shaded sweeping quill with bold tapered crimson-red ridge stripe & crisp specular highlight!
    const drawSculptedQuill = (
      x1: number,
      y1: number,
      cx1: number,
      cy1: number,
      tx: number,
      ty: number,
      cx2: number,
      cy2: number,
      x2: number,
      y2: number,
      stripeScale = 1
    ) => {
      // Base quill fill
      ctx.fillStyle = shadowFur;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx1, cy1, tx, ty);
      ctx.quadraticCurveTo(cx2, cy2, x2, y2);
      ctx.closePath();
      ctx.fill();

      // Deep cel shadow along lower curve
      ctx.fillStyle = shadowFurDark;
      ctx.beginPath();
      ctx.moveTo(lerp(x1, x2, 0.55), lerp(y1, y2, 0.55));
      ctx.quadraticCurveTo(lerp(cx1, cx2, 0.65), lerp(cy1, cy2, 0.65), tx, ty);
      ctx.quadraticCurveTo(cx2, cy2, x2, y2);
      ctx.closePath();
      ctx.fill();

      // Crisp tapered crimson-red center stripe (filled shape, NOT a floating thin stroke!)
      const sx1 = lerp(x1, x2, 0.2);
      const sy1 = lerp(y1, y2, 0.2);
      const sx2 = lerp(x1, x2, 0.5 + 0.08 * stripeScale);
      const sy2 = lerp(y1, y2, 0.5 + 0.08 * stripeScale);
      const scx1 = lerp(cx1, cx2, 0.16);
      const scy1 = lerp(cy1, cy2, 0.16);
      const scx2 = lerp(cx1, cx2, 0.48 + 0.06 * stripeScale);
      const scy2 = lerp(cy1, cy2, 0.48 + 0.06 * stripeScale);
      ctx.fillStyle = shadowStripe;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.quadraticCurveTo(scx1, scy1, tx, ty);
      ctx.quadraticCurveTo(scx2, scy2, sx2, sy2);
      ctx.closePath();
      ctx.fill();

      // Thin bright crimson inner highlight along stripe ridge
      ctx.strokeStyle = shadowStripeHi;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lerp(sx1, sx2, 0.35), lerp(sy1, sy2, 0.35));
      ctx.quadraticCurveTo(lerp(scx1, scx2, 0.35), lerp(scy1, scy2, 0.35), lerp(scx1, tx, 0.8), lerp(scy1, ty, 0.8));
      ctx.stroke();

      // Glossy top-edge cel highlight streak
      ctx.strokeStyle = shadowFurLight;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(lerp(x1, cx1, 0.22), lerp(y1, cy1, 0.22) + 2.2);
      ctx.quadraticCurveTo(cx1, cy1 + 2.5, lerp(cx1, tx, 0.72), lerp(cy1, ty, 0.72) + 1.8);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Crisp black ink outline on top
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx1, cy1, tx, ty);
      ctx.quadraticCurveTo(cx2, cy2, x2, y2);
      ctx.stroke();
    };

    // 1. Far upper-back quill peeking behind far ear
    drawSculptedQuill(4, -33, -10, -56, -24, -60, -14, -40, -6, -28, 0.75);
    // 2. Massive sweeping top-rear quill curving high up and back
    drawSculptedQuill(-4, -34, -26, -61, -49, -56, -30, -34, -12, -22, 1.05);
    // 3. Mid-rear sweeping quill flaring sharply back
    drawSculptedQuill(-10, -28, -33, -40, -54, -30, -32, -16, -12, -13, 1.0);
    // 4. Lower-rear upturned quill sweeping cleanly outward & back
    drawSculptedQuill(-10, -17, -28, -19, -42, -5, -24, -2, -7, -6, 0.9);
    // 5. Lower cheek spike behind chin
    drawSculptedQuill(-4, -10, -15, -9, -22, -1, -11, 2, -2, -3, 0.6);

    ctx.shadowBlur = 0;

    // Back ear (far triangular ear peeking cleanly)
    ctx.fillStyle = shadowFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-10, -28);
    ctx.lineTo(-16, -48);
    ctx.lineTo(-1, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Cranium base blending cleanly into forehead crest
    ctx.fillStyle = shadowFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -19.5, 18.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 6. Iconic sweeping forehead crest quill arching up-back with bold crimson center stripe!
    ctx.fillStyle = shadowFur;
    ctx.beginPath();
    ctx.moveTo(12, -28);
    ctx.quadraticCurveTo(4, -46, -18, -50);
    ctx.quadraticCurveTo(-8, -37, -14, -26);
    ctx.quadraticCurveTo(-2, -33, 12, -28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shadowStripe;
    ctx.beginPath();
    ctx.moveTo(8, -28.5);
    ctx.quadraticCurveTo(0, -41.5, -17, -49.2);
    ctx.quadraticCurveTo(-4, -36.5, -4, -26.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = shadowFurLight;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(9, -31.5);
    ctx.quadraticCurveTo(1, -43, -12, -46.5);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(12, -28);
    ctx.quadraticCurveTo(4, -46, -18, -50);
    ctx.quadraticCurveTo(-8, -37, -14, -26);
    ctx.stroke();

    // Near triangular ear with warm peach inner ear
    ctx.fillStyle = shadowFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-1, -30);
    ctx.lineTo(5, -51);
    ctx.lineTo(13, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shadowMuzzle;
    ctx.beginPath();
    ctx.moveTo(2.4, -32.2);
    ctx.lineTo(5.6, -45.2);
    ctx.lineTo(10, -32.5);
    ctx.closePath();
    ctx.fill();

    // Bold signature crimson outer eyeliner corner framing eye mask!
    ctx.fillStyle = shadowStripe;
    ctx.beginPath();
    ctx.moveTo(-5.8, -25.2);
    ctx.quadraticCurveTo(5, -32.5, 16.5, -24.5);
    ctx.quadraticCurveTo(10.5, -28.2, -3.5, -19);
    ctx.closePath();
    ctx.fill();

    // Connected sleek rounded-oval white eye mask (dips in fierce V brow!)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-3.2, -26.8);
    ctx.quadraticCurveTo(8, -31.8, 17.6, -21.8);
    ctx.quadraticCurveTo(17.8, -12, 6, -11.4);
    ctx.quadraticCurveTo(-4.8, -12.6, -3.2, -26.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle cool-grey brow shadow inside top of eye mask
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-2.6, -26.0);
    ctx.quadraticCurveTo(8, -29.8, 16.8, -21.2);
    ctx.lineTo(15.2, -18.5);
    ctx.quadraticCurveTo(6.5, -24.8, -2.5, -22.2);
    ctx.closePath();
    ctx.fill();

    // Tall intense crimson iris + deep ruby rim + crisp black pupil + dual white catchlights!
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(9.6, -18.6, 3.8, 5.9, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(9.7, -18.5, 3.1, 5.0, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(10.5, -18.5, 1.45, 3.5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(11.0, -21.2, 1.25, 0, Math.PI * 2);
    ctx.arc(9.2, -16.2, 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Thick fierce furrowed brow line (dips sharply toward nose bridge!)
    ctx.fillStyle = shadowFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-4.8, -26.4);
    ctx.quadraticCurveTo(6.8, -25.4, 16.2, -20.0);
    ctx.lineTo(14.8, -24.2);
    ctx.quadraticCurveTo(5.8, -28.8, -3.5, -29.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted warm peach muzzle merging organically into cheek + glossy nose!
    ctx.fillStyle = shadowMuzzle;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-5.2, -13.5);
    ctx.quadraticCurveTo(6.5, -15.8, 19.2, -11.4);
    ctx.quadraticCurveTo(21.4, -7.2, 15.6, -4.6);
    ctx.quadraticCurveTo(4.0, -1.6, -5.8, -7.2);
    ctx.quadraticCurveTo(-7.2, -10.5, -5.2, -13.5);
    ctx.closePath();
    ctx.fill();
    // Subtle lower-muzzle peach cel shade
    ctx.fillStyle = shadowMuzzleDark;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.moveTo(-4.8, -6.8);
    ctx.quadraticCurveTo(6.5, -3.2, 15.6, -5.0);
    ctx.quadraticCurveTo(10.5, -2.0, -4.8, -5.8);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    // Re-ink muzzle outline cleanly
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-5.2, -13.5);
    ctx.quadraticCurveTo(6.5, -15.8, 19.2, -11.4);
    ctx.quadraticCurveTo(21.4, -7.2, 15.6, -4.6);
    ctx.quadraticCurveTo(4.0, -1.6, -5.8, -7.2);
    ctx.quadraticCurveTo(-7.2, -10.5, -5.2, -13.5);
    ctx.closePath();
    ctx.stroke();

    // Glossy black oval nose protruding cleanly at front of muzzle + shine dot
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(20.6, -12.6, 3.6, 2.4, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.ellipse(19.6, -13.3, 1.3, 0.65, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Expression: cold frown for Default/Super Shadow, fierce confident toothy smirk for Shadic/Super Shadic!
    if (isShadic) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(5.6, -7.6);
      ctx.quadraticCurveTo(11.8, -5.6, 15.8, -9.8);
      ctx.quadraticCurveTo(13.2, -4.2, 6.2, -5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(7.4, -6.4);
      ctx.lineTo(14.0, -7.4);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(5.4, -7.2);
      ctx.quadraticCurveTo(10.8, -9.8, 15.2, -7.6);
      ctx.stroke();
    }
    ctx.restore();
  } else if (isExetior) {
    // Exetior / Super Exetior / Sonic / Dark Super Sonic sculpted head!
    ctx.save();
    ctx.scale(1.09, 1.09);
    const superLift = isExetiorSuper ? -6 : 0;
    if (isSuperExetiorGold) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 14;
    } else if (isDarkSuperSonic) {
      ctx.shadowColor = '#7e22ce';
      ctx.shadowBlur = 12;
    }

    const drawExQuill = (
      x1: number,
      y1: number,
      cx1: number,
      cy1: number,
      tx: number,
      ty: number,
      cx2: number,
      cy2: number,
      x2: number,
      y2: number
    ) => {
      ctx.fillStyle = exFur;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx1, cy1, tx, ty);
      ctx.quadraticCurveTo(cx2, cy2, x2, y2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = exFurDark;
      ctx.beginPath();
      ctx.moveTo(lerp(x1, x2, 0.55), lerp(y1, y2, 0.55));
      ctx.quadraticCurveTo(lerp(cx1, cx2, 0.65), lerp(cy1, cy2, 0.65), tx, ty);
      ctx.quadraticCurveTo(cx2, cy2, x2, y2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = exFurLight;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.62;
      ctx.beginPath();
      ctx.moveTo(lerp(x1, cx1, 0.25), lerp(y1, cy1, 0.25) + 2);
      ctx.quadraticCurveTo(cx1, cy1 + 2.4, lerp(cx1, tx, 0.72), lerp(cy1, ty, 0.72) + 1.8);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx1, cy1, tx, ty);
      ctx.quadraticCurveTo(cx2, cy2, x2, y2);
      ctx.stroke();
    };

    // 3 iconic wide sweeping Sonic/Exetior rear quills (upturned when transformed!)
    drawExQuill(-3, -34, -26, -50 + superLift * 1.4, -48, -38 + superLift * 2.1, -28, -28 + superLift, -11, -21);
    drawExQuill(-9, -27, -33, -31 + superLift, -52, -16 + superLift * 1.6, -29, -11 + superLift * 0.6, -11, -12);
    drawExQuill(-9, -16, -27, -14 + superLift * 0.6, -40, 2 + superLift * 1.1, -22, 4 + superLift * 0.4, -6, -4);
    ctx.shadowBlur = 0;

    // Far ear
    ctx.fillStyle = exFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-10, -28);
    ctx.lineTo(-15, -47);
    ctx.lineTo(-1, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cranium base
    ctx.fillStyle = exFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -19.5, 19.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Near ear with peach / slate inner triangle
    ctx.fillStyle = exFur;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-1, -30);
    ctx.lineTo(6, -50);
    ctx.lineTo(13.5, -29);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = exSkin;
    ctx.beginPath();
    ctx.moveTo(2.4, -32);
    ctx.lineTo(6.2, -44.2);
    ctx.lineTo(10.5, -31.8);
    ctx.closePath();
    ctx.fill();

    // Eye Mask & Irises: 3 distinct looks matching the 4 reference images!
    if (isDarkSuperSonic) {
      // Dark Super Sonic: glowing solid white pupilless eyes + wispy white corner flares
      ctx.save();
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-3.4, -26.5);
      ctx.quadraticCurveTo(8, -32, 18.2, -21.2);
      ctx.quadraticCurveTo(18.0, -11.4, 5.8, -11.0);
      ctx.quadraticCurveTo(-5.0, -12.4, -3.4, -26.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Subtle fierce fur brow
      ctx.fillStyle = exFur;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-4.8, -26.8);
      ctx.quadraticCurveTo(6.8, -25.4, 16.2, -20.2);
      ctx.lineTo(14.8, -24.8);
      ctx.quadraticCurveTo(5.8, -29.2, -3.5, -29.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (isExetiorSonic) {
      // Sonic skin: classic bright-white connected eye mask + emerald-green vertical oval iris!
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-3.2, -26.8);
      ctx.quadraticCurveTo(8, -32.2, 17.8, -21.8);
      ctx.quadraticCurveTo(18.0, -11.8, 6.0, -11.2);
      ctx.quadraticCurveTo(-4.8, -12.4, -3.2, -26.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.ellipse(9.6, -18.5, 4.0, 6.2, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.ellipse(9.7, -18.4, 3.2, 5.2, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.ellipse(10.5, -18.4, 1.4, 3.5, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(11.0, -21.2, 1.3, 0, Math.PI * 2);
      ctx.arc(9.1, -16.0, 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Default Exetior & Super Exetior: iconic black sclera with wispy jagged spikes & glowing crimson oval iris!
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(-6.2, -25.6);
      ctx.lineTo(-10.5, -29.2);
      ctx.lineTo(-3.8, -27.8);
      ctx.quadraticCurveTo(7.8, -33.2, 18.0, -22.2);
      ctx.lineTo(20.4, -24.4);
      ctx.lineTo(17.8, -19.2);
      ctx.quadraticCurveTo(18.0, -11.4, 5.8, -11.0);
      ctx.quadraticCurveTo(-5.8, -12.0, -5.2, -21.6);
      ctx.lineTo(-9.2, -22.5);
      ctx.closePath();
      ctx.fill();
      // Subtle radial dark-red ambient glow behind crimson iris
      const eyeGlow = ctx.createRadialGradient(9.4, -18.6, 1.5, 9.4, -18.6, 9.6);
      eyeGlow.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
      eyeGlow.addColorStop(0.55, 'rgba(153, 27, 27, 0.42)');
      eyeGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(9.4, -18.6, 9.6, 0, Math.PI * 2);
      ctx.fill();
      // Glowing vertical crimson oval iris + inner ruby ring + white catchlight
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.ellipse(9.4, -18.6, 3.6, 6.2, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.ellipse(9.4, -18.6, 2.3, 4.4, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath();
      ctx.ellipse(9.5, -18.5, 1.15, 2.6, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(10.6, -21.8, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Peach / Slate-blue muzzle
    ctx.fillStyle = exSkin;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-5.2, -13.2);
    ctx.quadraticCurveTo(6.5, -15.6, 19.0, -11.4);
    ctx.quadraticCurveTo(21.2, -7.2, 15.6, -4.6);
    ctx.quadraticCurveTo(4.0, -1.6, -5.8, -7.2);
    ctx.quadraticCurveTo(-7.2, -10.4, -5.2, -13.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small black nose
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(19.8, -12.4, 3.2, 2.1, 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Calm slight confident smile (or fierce toothy smirk for Dark Super Sonic)
    if (isDarkSuperSonic) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(5.6, -7.6);
      ctx.quadraticCurveTo(11.8, -5.4, 15.8, -9.8);
      ctx.quadraticCurveTo(13.2, -4.2, 6.2, -5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(5.4, -8.2);
      ctx.quadraticCurveTo(10.8, -5.2, 15.6, -8.4);
      ctx.stroke();
    }
    ctx.restore();
  } else if (isPapyrus) {
    // Stylized Undertale Skull: rounded cranium + sculpted cheekbones + tall expressive jaw!
    ctx.fillStyle = p.skin;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, -22);
    ctx.quadraticCurveTo(0, -40, 15, -24);
    ctx.lineTo(16, -12);
    ctx.lineTo(12, -9);
    ctx.lineTo(11, 2);
    ctx.quadraticCurveTo(5, 4, -2, 2);
    ctx.lineTo(-4, -9);
    ctx.lineTo(-14, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall vertical dark eye sockets
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(2, -19, 3.3, 5.2, 0.08, 0, Math.PI * 2);
    ctx.ellipse(11, -19, 3.4, 5.2, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Glowing heroic cyan-white eye sparks in Great Papyrus Unleashed / Nyeh Laugh
    if (isPapyrusUnleashed || pose.expression === 'nyeh_laugh') {
      ctx.fillStyle = isPapyrusUnleashed ? '#38bdf8' : '#fef08a';
      ctx.shadowColor = isPapyrusUnleashed ? '#38bdf8' : '#facc15';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(2.4, -18.5, isPapyrusUnleashed ? 1.8 : 1.3, 0, Math.PI * 2);
      ctx.arc(11.3, -18.5, isPapyrusUnleashed ? 1.8 : 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Determined skeletal brow lines + Underfell scar
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-2, -26);
    ctx.lineTo(5, -24);
    ctx.moveTo(8, -24);
    ctx.lineTo(15, -26.5);
    ctx.stroke();
    if (params.skinId === 'underfell') {
      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(11, -28);
      ctx.lineTo(10, -10);
      ctx.stroke();
    }

    // Nasal cavity triangle
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(6.5, -15.5);
    ctx.lineTo(4.6, -11.5);
    ctx.lineTo(8.5, -11.5);
    ctx.closePath();
    ctx.fill();

    // Expressive skeletal teeth grin (widens open on NYEH HEH HEH laughs; UnderFell sports his signature gold tooth!)
    const mouthOpen = pose.expression === 'nyeh_laugh' || pose.expression === 'laugh';
    ctx.fillStyle = mouthOpen ? '#18181b' : '#ffffff';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-1.5, -8.5, 11.5, mouthOpen ? 7.8 : 4.5, 2);
    ctx.fill();
    ctx.stroke();
    if (mouthOpen) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-0.5, -8.2, 9.5, 2.2);
      ctx.fillRect(-0.5, -3.2, 9.5, 2.0);
      if (params.skinId === 'underfell') {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(4.8, -8.2, 2.4, 2.4);
      }
    } else {
      if (params.skinId === 'underfell') {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(4.0, -8.4, 3.0, 4.2);
      }
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.0;
      for (let tx = 1; tx <= 8; tx += 3) {
        ctx.beginPath();
        ctx.moveTo(tx, -8.5);
        ctx.lineTo(tx, -4.0);
        ctx.stroke();
      }
    }
  } else if (isTabi && params.skinId === 'default') {
    // DEFAULT TABI: Floating cream-beige goat skull over pitch-black void neck, ribbed tan ram horns, navy-charcoal cap!
    // Pitch-black void beneath skull
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(0, 1.5, 11.5, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Back ribbed curved ram horn
    ctx.fillStyle = '#a39072';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, -25);
    ctx.bezierCurveTo(-24, -44, -14, -56, -2, -48);
    ctx.bezierCurveTo(-9, -46, -15, -36, -6, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Floating cream-beige goat skull silhouette
    ctx.fillStyle = '#e7dcc8';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.quadraticCurveTo(2, -33, 15, -24);
    ctx.lineTo(22, -13);
    ctx.lineTo(19, -2);
    ctx.lineTo(13, -6);
    ctx.lineTo(10, 0);
    ctx.lineTo(5, -6);
    ctx.lineTo(0, -1);
    ctx.lineTo(-7, -7);
    ctx.lineTo(-13, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dark nasal slit
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(15.5, -10.5);
    ctx.lineTo(19.5, -8.5);
    ctx.lineTo(16.5, -6.5);
    ctx.closePath();
    ctx.fill();
    // Deep empty eye socket (completely BLACK & EMPTY in Ultimate Genocide; glowing yellow star-spark in Normal Form!)
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(6.5, -16.8, 5.4, 4.4, -0.18, 0, Math.PI * 2);
    ctx.fill();
    if (!tabiHollowEyes) {
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      const gx = 6.8;
      const gy = -16.8;
      ctx.moveTo(gx, gy - 5.8);
      ctx.lineTo(gx + 1.6, gy - 1.6);
      ctx.lineTo(gx + 5.8, gy);
      ctx.lineTo(gx + 1.6, gy + 1.6);
      ctx.lineTo(gx, gy + 5.8);
      ctx.lineTo(gx - 1.6, gy + 1.6);
      ctx.lineTo(gx - 5.8, gy);
      ctx.lineTo(gx - 1.6, gy - 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Dark navy-charcoal baseball cap on top of skull
    ctx.fillStyle = '#2a3342';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, -27, 15.5, Math.PI * 1.02, Math.PI * 1.98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cap brim
    ctx.fillStyle = '#1f2633';
    ctx.beginPath();
    ctx.moveTo(6, -27);
    ctx.quadraticCurveTo(22, -26, 26, -22);
    ctx.quadraticCurveTo(18, -21, 5, -23.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Front ribbed curved ram horn emerging beside cap
    ctx.fillStyle = '#cbb898';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-4, -26);
    ctx.bezierCurveTo(-10, -52, 8, -58, 18, -42);
    ctx.bezierCurveTo(8, -48, -2, -40, 2, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle horn ribbing
    ctx.strokeStyle = '#a39072';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5, -34);
    ctx.lineTo(1, -33);
    ctx.moveTo(-4, -41);
    ctx.lineTo(2, -39);
    ctx.moveTo(1, -46);
    ctx.lineTo(6, -43);
    ctx.stroke();
  } else if (isAgoti) {
    // AGOTI (Screen Demon): massive wild spiky jet-black/charcoal hair fanning backward/sideways,
    // dark black face mask silhouette, sleek angled glowing pure-white eyes & wide razor-sharp zigzag toothy grin!
    // Back wild spiky hair mass
    ctx.fillStyle = '#1e1f24';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-8, -32);
    ctx.lineTo(-14, -48);
    ctx.lineTo(-2, -41);
    ctx.lineTo(-24, -44);
    ctx.lineTo(-18, -30);
    ctx.lineTo(-34, -30);
    ctx.lineTo(-24, -18);
    ctx.lineTo(-38, -12);
    ctx.lineTo(-22, -5);
    ctx.lineTo(-30, 8);
    ctx.lineTo(-16, 4);
    ctx.lineTo(-18, 18);
    ctx.lineTo(-6, 8);
    ctx.lineTo(8, 2);
    ctx.lineTo(18, -6);
    ctx.lineTo(22, -22);
    ctx.lineTo(16, -38);
    ctx.lineTo(6, -46);
    ctx.lineTo(-2, -37);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle dark charcoal highlight ridge along upper hair spikes
    ctx.strokeStyle = '#363942';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-22, -28);
    ctx.lineTo(-10, -34);
    ctx.lineTo(4, -38);
    ctx.moveTo(-24, -14);
    ctx.lineTo(-10, -18);
    ctx.stroke();
    // Pitch-black Screen Demon face contour
    ctx.fillStyle = '#1b1d22';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-12, -20);
    ctx.quadraticCurveTo(2, -34, 17, -23);
    ctx.lineTo(18.5, -10);
    ctx.quadraticCurveTo(16, 2.5, 4.5, 3.8);
    ctx.quadraticCurveTo(-8.5, 2.5, -12.5, -8.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Wide razor-sharp zigzag toothy grin (opens wider on sinister/Void Unleashed!)
    const mouthOpen = isAgotiVoid || pose.expression === 'sinister' ? 1.18 : 1.0;
    ctx.fillStyle = '#09090b';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-6, -7.8);
    ctx.quadraticCurveTo(5, -5.0, 15.2, -9.8);
    ctx.quadraticCurveTo(11.5, -0.5 + mouthOpen * 2.5, 3.2, -0.2 + mouthOpen * 2.5);
    ctx.quadraticCurveTo(-4.0, -0.8 + mouthOpen * 1.4, -6, -7.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Razor-sharp pure-white zigzag teeth row
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-4.2, -6.8);
    ctx.lineTo(-1.8, -2.6);
    ctx.lineTo(0.8, -5.6);
    ctx.lineTo(3.4, -1.5);
    ctx.lineTo(6.2, -5.8);
    ctx.lineTo(9.0, -2.0);
    ctx.lineTo(11.6, -6.8);
    ctx.lineTo(13.8, -8.2);
    ctx.lineTo(12.2, -4.6);
    ctx.lineTo(8.8, -4.0);
    ctx.lineTo(3.5, -3.5);
    ctx.lineTo(-1.6, -4.4);
    ctx.closePath();
    ctx.fill();
    // Sleek angled glowing pure-white Screen Demon eyes (intensified glow during Void Unleashed!)
    ctx.save();
    if (isAgotiVoid) {
      ctx.shadowColor = agotiAccent;
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = '#ffffff';
    // Rear left eye
    ctx.beginPath();
    ctx.moveTo(-4.5, -20.5);
    ctx.lineTo(3.2, -16.8);
    ctx.quadraticCurveTo(-1.5, -13.2, -5.6, -17.0);
    ctx.closePath();
    ctx.fill();
    // Front right eye
    ctx.beginPath();
    ctx.moveTo(6.8, -16.8);
    ctx.lineTo(15.6, -21.2);
    ctx.quadraticCurveTo(14.8, -13.6, 7.6, -14.0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Side framing spiky hair locks overlapping right forehead & left temple
    ctx.fillStyle = '#1e1f24';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, -22);
    ctx.lineTo(-11, -1);
    ctx.lineTo(-7, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -26);
    ctx.lineTo(20, -14);
    ctx.lineTo(15.5, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Brief VHS horizontal slice glitch across Agoti's face during Void Unleashed
    if (isAgotiVoid) {
      const gx = Math.sin(params.timeSec * 36) * 5;
      ctx.fillStyle = agotiAccent;
      ctx.globalAlpha = 0.6;
      ctx.fillRect(-16 + gx, -17, 36, 2.2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-10 - gx * 0.7, -9, 26, 1.8);
      ctx.globalAlpha = 1;
    }
  } else {
  // CoverDP hair tufts / side wavy locks tucked behind the shared human jawline
  if (isCoverdp) {
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.8;
    if (isCoverdpKaylen) {
      ctx.beginPath();
      ctx.moveTo(-16, -24);
      ctx.quadraticCurveTo(-24, -8, -19, 8);
      ctx.quadraticCurveTo(-13, 3, -10, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-17, -18);
      ctx.lineTo(-22, -8);
      ctx.lineTo(-15, -10);
      ctx.lineTo(-17, -2);
      ctx.lineTo(-9, -6);
      ctx.lineTo(13, -8);
      ctx.lineTo(18, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Anime face / jawline silhouette (True Form Robert & Mitori use abyssal shadow black face!)
  ctx.fillStyle = isRobertTrueForm || isMitoriTrueForm ? '#09090b' : p.skin;
  ctx.strokeStyle = isRobertTrueForm ? '#9333ea' : isMitoriTrueForm ? '#22c55e' : '#09090b';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  if (isMatt) {
    // Classic Eddsworld Matt flat-bottomed square chin (matches reference silhouette)
    ctx.save();
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 4;
    ctx.beginPath();
    ctx.moveTo(-14.0, -22.0);
    ctx.quadraticCurveTo(0, -35.0, 16.0, -24.0);
    ctx.lineTo(17.0, -11.0);
    ctx.lineTo(15.0, 3.8);
    ctx.lineTo(-7.8, 3.8);
    ctx.lineTo(-10.8, -11.0);
    ctx.quadraticCurveTo(-13.8, -11.5, -14.0, -22.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.moveTo(-14, -22);
    ctx.quadraticCurveTo(0, -35, 16, -24);
    ctx.lineTo(17, -11);
    ctx.quadraticCurveTo(15, -2, 6, 1);
    ctx.quadraticCurveTo(-8, 0, -14, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Signature Chara rosy blush cheeks (or dark upper-face shadow in sinister/True Determination state)
  if (isChara) {
    ctx.fillStyle = 'rgba(244, 114, 132, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0.5, -7.2, 3.2, 1.8, 0, 0, Math.PI * 2);
    ctx.ellipse(13.2, -7.2, 3.0, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isCharaSinister) {
      ctx.fillStyle = 'rgba(9, 9, 11, 0.56)';
      ctx.beginPath();
      ctx.roundRect(-14, -24, 30, 15, 4);
      ctx.fill();
    }
  }

  // Soft blush cheeks on Kaylen skin (aligned to shared 3/4 human face)
  if (isCoverdpKaylen) {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0.6, -7.2, 2.8, 1.4, 0, 0, Math.PI * 2);
    ctx.ellipse(13.4, -7.2, 2.6, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive Anime Eyes (both near & far eye in 3/4 view, positioned cleanly below bangs)
  const expr = pose.expression;
  const coverdpGreenEyes = isCoverdp && (params.isTransformed || params.exeShieldActive);
  const irisCol =
    params.isTransformed || pose.forceExeEyes
      ? isSotaku
        ? '#facc15'
        : isBetty
          ? '#f43f8e'
          : isCoverdp
            ? '#4ade80'
            : '#ef4444'
      : isCharaSinister
        ? '#ef4444'
        : p.eyes;

  const drawAnimeEye = (
    ex: number,
    ey: number,
    rx: number,
    ry: number,
    browTilt: number,
    isWinkEye = false
  ) => {
    if (isWinkEye || (expr === 'laugh' && !isBetty)) {
      // Joyful laughing eye arc (^ ^) or playful wink
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ex, ey + 1.5, rx * 0.9, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ex - rx, ey - ry - 1.5);
      ctx.lineTo(ex + rx, ey - ry - 2.2);
      ctx.stroke();
      return;
    }

    const ryEff = expr === 'cold_confident' || expr === 'smirk' ? ry * 0.8 : ry;

    // Eye white (Tabi Ultimate Genocide: completely BLACK empty eyes — NO sclera, NO iris, NO pupil, NO specular!)
    ctx.fillStyle =
      tabiHollowEyes || isTom || isBettyTrueForm || isCharaSinister || pose.forceExeEyes
        ? '#09090b'
        : '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ryEff, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris (skipped completely for Tabi hollow empty black eyes & Normal Tom)
    if (!tabiHollowEyes && (!isTom || isTomDemon)) {
      const isTordExeCyberEye = isTordRedLeader && params.skinId === 'exe' && ex > 6;
      const effIris = isTomDemon
        ? '#a855f7'
        : isMattDemon
          ? '#e879f9'
          : isBfSuper
            ? '#22d3ee'
            : isBfDemon
              ? '#ef4444'
              : isBfElectricNeo
                ? '#22d3ee'
                : isTordExeCyberEye || pikaRedEyes || gfRedEyes || robertRedEyes
                  ? '#ef4444'
                  : mitoriGreenEyes || coverdpGreenEyes
                    ? '#4ade80'
                    : dillawGoldEyes
                      ? '#fde047'
                      : pinkuCrimsonEyes
                        ? '#ef4444'
                        : irisCol;
      ctx.fillStyle = effIris;
      if (
        params.isTransformed ||
        isCharaSinister ||
        pose.forceExeEyes ||
        isTordExeCyberEye ||
        pikaRedEyes ||
        gfRedEyes ||
        robertRedEyes ||
        mitoriGreenEyes ||
        coverdpGreenEyes ||
        dillawGoldEyes ||
        pinkuCrimsonEyes ||
        isBoyfriendTransformed
      ) {
        ctx.shadowColor = isTomDemon
          ? '#a855f7'
          : isMattDemon
            ? '#f43f5e'
            : isBfSuper || isBfElectricNeo
              ? '#22d3ee'
              : mitoriGreenEyes || coverdpGreenEyes
                ? '#22c55e'
                : dillawGoldEyes
                  ? '#facc15'
                  : isTordExeCyberEye || pikaRedEyes || gfRedEyes || robertRedEyes || pinkuCrimsonEyes || isBfDemon
                    ? '#ef4444'
                    : effIris;
        ctx.shadowBlur =
          isCharaSinister ||
          pose.forceExeEyes ||
          isTomDemon ||
          isMattDemon ||
          isTordExeCyberEye ||
          pikaRedEyes ||
          gfRedEyes ||
          robertRedEyes ||
          mitoriGreenEyes ||
          coverdpGreenEyes ||
          dillawGoldEyes ||
          pinkuCrimsonEyes ||
          isBoyfriendTransformed
            ? 15
            : 12;
      }
      ctx.beginPath();
      ctx.ellipse(
        ex + 0.5,
        ey + 0.2,
        rx * (isTomDemon || isMattDemon || isTordExeCyberEye || pikaRedEyes || gfRedEyes || isBfDemon ? 0.6 : 0.64),
        ryEff * (isTomDemon || isMattDemon || isTordExeCyberEye || pikaRedEyes || gfRedEyes || isBfDemon ? 0.64 : 0.82),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Pupil (skipped completely for Tabi hollow empty black eyes)
    if (!tabiHollowEyes) {
      if (isBettyTrueForm || pose.forceExeEyes) {
        ctx.fillStyle = pose.forceExeEyes ? '#ef4444' : '#09090b';
        ctx.beginPath();
        ctx.ellipse(ex + 0.6, ey + 0.2, rx * 0.28, ryEff * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (!params.isTransformed && !isCharaSinister) {
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.arc(ex + 0.7, ey + 0.4, rx * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Specular highlight (suppressed for Normal Tom & Tabi hollow empty black eyes)
    if (!isTom && !tabiHollowEyes) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - rx * 0.25, ey - ryEff * 0.34, 1.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (isTomDemon) {
      // Trailing purple flame flicker from Demon Tom's eyes
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ex - rx * 0.6, ey);
      ctx.quadraticCurveTo(
        ex - rx * 1.8,
        ey - 4 + Math.sin(params.timeSec * 16 + ex) * 2.5,
        ex - rx * 2.6,
        ey - 6
      );
      ctx.stroke();
    }

    // Crisp upper & lower lash contour
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ryEff, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    // Expressive eyebrow
    ctx.lineWidth = 1.8;
    const tilt =
      isBettyTrueForm || isCharaSinister || expr === 'sinister' || pose.forceExeEyes
        ? browTilt * 1.85
        : expr === 'playful_smile'
          ? browTilt * 0.4
          : browTilt;
    ctx.beginPath();
    ctx.moveTo(ex - rx, ey - ryEff - 2.0 + tilt);
    ctx.lineTo(ex + rx, ey - ryEff - 2.0 - tilt);
    ctx.stroke();
  };

  drawAnimeEye(2.2, -11.5, 3.6, 4.3, -0.6, false);
  drawAnimeEye(12.2, -11.5, 4.2, 4.5, 0.5, Boolean(pose.wink));

  // Subtle nose & expression-accurate mouth
  ctx.fillStyle = '#b9836b';
  ctx.beginPath();
  ctx.arc(8.2, -7.8, 0.85, 0, Math.PI * 2);
  ctx.fill();

  // Tord's signature cheek bandage (visible across all 5 skins and Red Leader)
  if (isTord) {
    ctx.save();
    ctx.translate(-3.5, -5.2);
    ctx.rotate(0.28);
    ctx.fillStyle = '#f5e6d3';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 0.9;
    ctx.fillRect(-4.2, -2, 8.4, 4);
    ctx.strokeRect(-4.2, -2, 8.4, 4);
    ctx.restore();
  }

  if (expr === 'cold_genocide') {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(5.6, -4.4);
    ctx.lineTo(13.2, -4.6);
    ctx.stroke();
  } else if (isRobertTrueForm) {
    // Glowing jagged toothy demonic grin matching True Form references
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0.5, -6.0);
    ctx.lineTo(3.2, -1.8);
    ctx.lineTo(5.8, -5.2);
    ctx.lineTo(8.5, -1.4);
    ctx.lineTo(11.2, -5.0);
    ctx.lineTo(13.8, -1.8);
    ctx.lineTo(16.2, -6.4);
    ctx.quadraticCurveTo(8.5, 1.4, 0.5, -6.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else if (isMitoriTrueForm) {
    // True Form Mitori glowing green diamond forehead gem & neon cheek marks
    ctx.fillStyle = '#4ade80';
    ctx.shadowColor = '#22c55e';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(8, -28);
    ctx.lineTo(11, -24);
    ctx.lineTo(8, -20);
    ctx.lineTo(5, -24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(3, -5);
    ctx.moveTo(12, -5);
    ctx.lineTo(16, -6);
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else if (isPinku && isPinkuYangire) {
    // Terrifying unnaturally wide Yangire smile!
    ctx.fillStyle = '#fff1f2';
    ctx.strokeStyle = '#9f1239';
    ctx.shadowColor = '#dc2626';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(1.8, -5.8);
    ctx.quadraticCurveTo(8.8, 1.8, 16.0, -6.4);
    ctx.quadraticCurveTo(8.8, -3.2, 1.8, -5.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else if (isBettyTrueForm || isCharaSinister || pose.disturbingSmile || expr === 'sinister' || (isBetty && expr === 'laugh')) {
    ctx.fillStyle = isCharaSinister ? '#09090b' : '#ffffff';
    ctx.strokeStyle = isCharaSinister ? '#dc2626' : '#09090b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(3.8, -5.2);
    ctx.quadraticCurveTo(9.0, expr === 'laugh' ? 1.2 : -0.4, 14.6, -5.8);
    ctx.quadraticCurveTo(9.2, -3.5, 3.8, -5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'playful_smile' || expr === 'laugh') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#8c5a4a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(5.2, -4.8);
    ctx.quadraticCurveTo(9.4, expr === 'laugh' ? 0.5 : -1.2, 13.6, -5.2);
    ctx.quadraticCurveTo(9.4, -3.8, 5.2, -4.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'smirk') {
    ctx.strokeStyle = '#8c5a4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(6.2, -4.2);
    ctx.quadraticCurveTo(10.2, -3.8, 13.5, -5.8);
    ctx.stroke();
  } else if (expr === 'cold_confident') {
    ctx.strokeStyle = '#8c5a4a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(6.4, -4.4);
    ctx.lineTo(12.2, -4.6);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#8c5a4a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(6.6, -4.2);
    ctx.quadraticCurveTo(9.2, isBetty || isChara ? -2.9 : -4.4, 12.0, -4.8);
    ctx.stroke();
  }

  // Psycho Boyfriend wrapped beige/taupe face mask/bandages covering mouth & nose!
  if (isBfPsycho) {
    ctx.fillStyle = '#9c8f82';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-2, -10.5, 19.5, 12.2, 3.5);
    ctx.fill();
    ctx.stroke();
    // Bandage wrap crease lines
    ctx.strokeStyle = '#5c5349';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-1, -6.2);
    ctx.lineTo(16.8, -4.8);
    ctx.moveTo(-0.5, -2.5);
    ctx.lineTo(16.5, -0.8);
    ctx.stroke();
  }

  // Skin-specific Hairstyles (bangs frame eyebrows without obscuring eyes)
  ctx.fillStyle = isBettyTrueForm ? '#3d1c2b' : p.hair;
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 2;

  if (isLoid && params.skinId === 'default') {
    // Medium-short layered bangs & soft crown (matches Loid Default portrait!)
    ctx.beginPath();
    ctx.moveTo(-17, -14);
    ctx.quadraticCurveTo(-20, -34, 2, -37);
    ctx.quadraticCurveTo(21, -34, 21, -18);
    ctx.lineTo(14, -22);
    ctx.lineTo(10, -18);
    ctx.lineTo(5, -24);
    ctx.lineTo(0, -18);
    ctx.lineTo(-5, -23);
    ctx.lineTo(-10, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isLoid && params.skinId === 'phantom') {
    // Windswept spiky jet-black hair (matches Loid Phantom portrait!)
    ctx.beginPath();
    ctx.moveTo(-18, -12);
    ctx.lineTo(-22, -26);
    ctx.lineTo(-13, -29);
    ctx.lineTo(-15, -40);
    ctx.lineTo(-4, -36);
    ctx.lineTo(4, -44);
    ctx.lineTo(10, -35);
    ctx.lineTo(22, -36);
    ctx.lineTo(17, -23);
    ctx.lineTo(22, -17);
    ctx.lineTo(12, -21);
    ctx.lineTo(5, -17);
    ctx.lineTo(-4, -22);
    ctx.lineTo(-10, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isLoid && params.skinId === 'commander') {
    // Wild taller spiky hair + crimson front streak (matches Loid Commander portrait!)
    ctx.beginPath();
    ctx.moveTo(-19, -12);
    ctx.lineTo(-24, -28);
    ctx.lineTo(-15, -31);
    ctx.lineTo(-17, -45);
    ctx.lineTo(-5, -39);
    ctx.lineTo(3, -49);
    ctx.lineTo(11, -37);
    ctx.lineTo(24, -39);
    ctx.lineTo(18, -25);
    ctx.lineTo(23, -17);
    ctx.lineTo(13, -21);
    ctx.lineTo(4, -17);
    ctx.lineTo(-5, -22);
    ctx.lineTo(-11, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Signature crimson lock
    ctx.fillStyle = p.hairHighlight || '#dc2626';
    ctx.beginPath();
    ctx.moveTo(5, -35);
    ctx.lineTo(9, -16);
    ctx.lineTo(4, -18);
    ctx.closePath();
    ctx.fill();
  } else if (isSotaku && params.skinId === 'default') {
    // Soft bangs + side lock framing face
    ctx.beginPath();
    ctx.moveTo(-16, -10);
    ctx.quadraticCurveTo(-18, -36, 2, -37);
    ctx.quadraticCurveTo(20, -34, 19, -18);
    ctx.lineTo(13, -22);
    ctx.lineTo(8, -18);
    ctx.lineTo(2, -22);
    ctx.lineTo(-4, -8);
    ctx.lineTo(-9, -5);
    ctx.lineTo(-12, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isSotaku && params.skinId === 'dawn') {
    // Chin-length cobalt-blue bob + bunny ears + starry bow (Sotaku Dawn!)
    ctx.beginPath();
    ctx.moveTo(-17, 2);
    ctx.quadraticCurveTo(-20, -34, 2, -37);
    ctx.quadraticCurveTo(20, -34, 19, -18);
    ctx.lineTo(13, -22);
    ctx.lineTo(6, -18);
    ctx.lineTo(-3, -21);
    ctx.lineTo(-6, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall light-blue bunny ears
    ctx.fillStyle = '#60a5fa';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-6, -49 + sway * 0.2, 5.5, 16, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, -49 - sway * 0.2, 5.5, 16, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Dark-navy starry bow with yellow center
    ctx.fillStyle = '#1b2747';
    ctx.beginPath();
    ctx.roundRect(-8, -38, 16, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2.5, -37, 5, 6);
  } else if (isSotaku && params.skinId === 'shadow') {
    // Short messy dark-brown hair + red ninja headband + red/black headphones (Sotaku Shadow!)
    ctx.beginPath();
    ctx.moveTo(-17, -10);
    ctx.lineTo(-20, -26);
    ctx.lineTo(-10, -36);
    ctx.lineTo(2, -38);
    ctx.lineTo(16, -34);
    ctx.lineTo(20, -18);
    ctx.lineTo(12, -22);
    ctx.lineTo(6, -18);
    ctx.lineTo(-3, -22);
    ctx.lineTo(-10, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Red headband
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-16, -29, 34, 6.5);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(6, -27.5, 6, 3.5);
    // Red/black headphones
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -18, 18, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-5, -14, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-5, -14, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (isBetty) {
    // Chin-length brown bob with signature bright dark-pink ombre tips (wilder & spikier in True Form!)
    if (isBettyTrueForm) {
      ctx.beginPath();
      ctx.moveTo(-18, 4);
      ctx.lineTo(-24, -18);
      ctx.lineTo(-15, -26);
      ctx.lineTo(-16, -41);
      ctx.lineTo(-3, -37);
      ctx.lineTo(5, -45);
      ctx.lineTo(13, -35);
      ctx.lineTo(22, -33);
      ctx.lineTo(18, -19);
      ctx.lineTo(12, -22);
      ctx.lineTo(5, -17);
      ctx.lineTo(-4, -22);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-17, 2);
      ctx.quadraticCurveTo(-20, -34, 2, -37);
      ctx.quadraticCurveTo(20, -34, 19, -18);
      ctx.lineTo(13, -22);
      ctx.lineTo(7, -18);
      ctx.lineTo(0, -22);
      ctx.lineTo(-6, -15);
      ctx.lineTo(-8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Signature bright pink ombre hair tips!
    ctx.fillStyle = p.hairTips || '#e11d74';
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.lineTo(-17, 4);
    ctx.lineTo(-7, 5);
    ctx.lineTo(-7, -6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-15, -18);
    ctx.lineTo(-14, -7);
    ctx.lineTo(-10, -9);
    ctx.closePath();
    ctx.fill();
  } else if (isChara) {
    // Classic chin-length chestnut-brown bob with parted fringe (matches Chara references!)
    ctx.beginPath();
    ctx.moveTo(-17, 1);
    ctx.quadraticCurveTo(-20, -34, 2, -37);
    ctx.quadraticCurveTo(20, -34, 19, -18);
    ctx.lineTo(13, -22);
    ctx.lineTo(7, -18);
    ctx.lineTo(1, -22);
    ctx.lineTo(-6, -15);
    ctx.lineTo(-8, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isEdd) {
    // Short spiky-tufted chestnut brown hair
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.moveTo(-17, -12);
    ctx.lineTo(-21, -25);
    ctx.lineTo(-14, -29);
    ctx.lineTo(-14, -39);
    ctx.lineTo(-4, -35);
    ctx.lineTo(4, -42);
    ctx.lineTo(11, -35);
    ctx.lineTo(20, -34);
    ctx.lineTo(17, -23);
    ctx.lineTo(21, -18);
    ctx.lineTo(12, -22);
    ctx.lineTo(6, -18);
    ctx.lineTo(-1, -22);
    ctx.lineTo(-7, -16);
    ctx.lineTo(-10, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Power Edd hero domino mask
    if (isEddPower) {
      ctx.fillStyle = eddPowerPrimary;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-3.5, -20.5, 22, 9.5, 4);
      ctx.fill();
      ctx.stroke();
      // Clean white/focused eye openings
      ctx.fillStyle = isEddExeSkin ? '#09090b' : '#ffffff';
      ctx.beginPath();
      ctx.ellipse(3.2, -15.8, 3.2, 2.3, 0, 0, Math.PI * 2);
      ctx.ellipse(12.2, -15.8, 3.2, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isEddExeSkin ? '#ef4444' : '#3f2818';
      ctx.beginPath();
      ctx.arc(3.8, -15.7, 1.5, 0, Math.PI * 2);
      ctx.arc(12.8, -15.7, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isTom) {
    // Tom's iconic tall spiky brown hair
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.moveTo(-17, -12);
    ctx.lineTo(-22, -26);
    ctx.lineTo(-14, -30);
    ctx.lineTo(-17, -44);
    ctx.lineTo(-6, -37);
    ctx.lineTo(0, -52);
    ctx.lineTo(9, -37);
    ctx.lineTo(18, -46);
    ctx.lineTo(16, -28);
    ctx.lineTo(22, -22);
    ctx.lineTo(12, -21);
    ctx.lineTo(4, -18);
    ctx.lineTo(-4, -22);
    ctx.lineTo(-10, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Headphones resting around neck in Normal Form
    if (!isTomDemon) {
      ctx.fillStyle = '#1f2937';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-4, 0.5, 5.2, 4.0, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.ellipse(-4, 0.5, 2.5, 1.9, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Demon Tom curved purple ribbed horns
      ctx.fillStyle = tomDemonSkin;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      // Back horn
      ctx.beginPath();
      ctx.moveTo(-9, -30);
      ctx.quadraticCurveTo(-24, -46, -15, -62);
      ctx.quadraticCurveTo(-11, -46, -2, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Front horn
      ctx.beginPath();
      ctx.moveTo(4, -31);
      ctx.quadraticCurveTo(20, -48, 13, -64);
      ctx.quadraticCurveTo(10, -46, 11, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle rib lines
      ctx.strokeStyle = tomDemonDark;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-13, -41);
      ctx.lineTo(-7, -39);
      ctx.moveTo(-15, -50);
      ctx.lineTo(-10, -48);
      ctx.moveTo(9, -41);
      ctx.lineTo(15, -39);
      ctx.moveTo(11, -50);
      ctx.lineTo(16, -48);
      ctx.stroke();
    }
  } else if (isMatt) {
    // Matt's bright spiky orange-ginger hair
    ctx.fillStyle = isMattDemon ? '#c2410c' : p.hair;
    ctx.beginPath();
    ctx.moveTo(-17, -11);
    ctx.lineTo(-22, -22);
    ctx.lineTo(-14, -27);
    ctx.lineTo(-19, -40);
    ctx.lineTo(-8, -36);
    ctx.lineTo(-2, -50);
    ctx.lineTo(7, -36);
    ctx.lineTo(15, -45);
    ctx.lineTo(17, -31);
    ctx.lineTo(24, -25);
    ctx.lineTo(14, -21);
    ctx.lineTo(7, -19);
    ctx.lineTo(-2, -22);
    ctx.lineTo(-10, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (isMattDemon) {
      // Mirror Demon floating shard crown halo
      ctx.fillStyle = '#e879f9';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.4;
      for (let h = -1; h <= 1; h++) {
        ctx.beginPath();
        ctx.moveTo(h * 11, -54 + Math.abs(h) * 5);
        ctx.lineTo(h * 11 + 4, -44 + Math.abs(h) * 5);
        ctx.lineTo(h * 11 - 4, -44 + Math.abs(h) * 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (isTord) {
    // Tord's iconic spiky caramel-brown hair with two distinctive sharp upward horn spikes
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-17, -10);
    ctx.lineTo(-22, -22);
    ctx.lineTo(-14, -27);
    ctx.lineTo(-16, -48); // left horn spike
    ctx.lineTo(-5, -34);
    ctx.lineTo(3, -36);
    ctx.lineTo(12, -52); // right horn spike
    ctx.lineTo(14, -31);
    ctx.lineTo(22, -25);
    ctx.lineTo(14, -20);
    ctx.lineTo(7, -19);
    ctx.lineTo(-2, -22);
    ctx.lineTo(-10, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isPikaLoli) {
    // PikaLoli signature magenta-pink hair styled in two high braided space buns + soft bangs & cheek wisps
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.8;
    // Left & right high braided space buns
    for (const bx of [-14, 12]) {
      ctx.beginPath();
      ctx.arc(bx, -31, 9.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Braided arc highlight inside each bun
      ctx.strokeStyle = p.hairHighlight || '#f472b6';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(bx, -31, 5.2, -0.8, 1.8);
      ctx.stroke();
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
    }
    // Main crown + soft forehead bangs + cheek-framing wisps
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.moveTo(-17, -6);
    ctx.quadraticCurveTo(-20, -25, -8, -32);
    ctx.quadraticCurveTo(2, -36, 14, -29);
    ctx.quadraticCurveTo(21, -22, 18, -8);
    ctx.lineTo(13, -15);
    ctx.lineTo(8, -11);
    ctx.lineTo(4, -18);
    ctx.lineTo(-1, -11);
    ctx.lineTo(-6, -18);
    ctx.lineTo(-12, -10);
    ctx.lineTo(-15, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isGirlfriend) {
    // Jackson bunny ears behind taller crown
    if (params.skinId === 'jackson') {
      ctx.fillStyle = '#6b21a8';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      // Rear ear
      ctx.beginPath();
      ctx.ellipse(-8, -52, 5.6, 16.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Front ear
      ctx.beginPath();
      ctx.ellipse(9, -52, 5.6, 16.5, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Subtle inner violet highlight
      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.ellipse(-8, -51, 2.4, 10, -0.2, 0, Math.PI * 2);
      ctx.ellipse(9, -51, 2.4, 10, 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    // Girlfriend tall voluminous wavy crown, signature ahoge tuft, sweeping bangs & flared cheek curls
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    // Outward-flaring left cheek wave
    ctx.quadraticCurveTo(-30, -8, -24, -18);
    ctx.quadraticCurveTo(-28, -32, -12, -41);
    // Tall fluffy upper crown rising into signature ahoge tuft
    ctx.quadraticCurveTo(-5, -45, -1, -43);
    ctx.quadraticCurveTo(3, -53, 12, -49);
    ctx.quadraticCurveTo(5, -45, 7, -41);
    ctx.quadraticCurveTo(18, -39, 23, -27);
    ctx.quadraticCurveTo(27, -18, 22, -9);
    ctx.lineTo(15, -18);
    ctx.lineTo(10, -11);
    ctx.lineTo(4, -22);
    ctx.lineTo(-2, -11);
    ctx.lineTo(-8, -20);
    ctx.lineTo(-14, -10);
    ctx.lineTo(-19, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Layered wavy crown highlight
    ctx.strokeStyle = p.hairHighlight || '#b5583c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -28, 13.5, -2.55, -0.85);
    ctx.stroke();
    // YDC Girl bright royal blue streaks in bangs
    if (params.skinId === 'ydc_girl') {
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(-5, -41);
      ctx.lineTo(2, -41);
      ctx.lineTo(0, -19);
      ctx.lineTo(-6, -24);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, -38);
      ctx.lineTo(14, -33);
      ctx.lineTo(12, -17);
      ctx.lineTo(7, -21);
      ctx.closePath();
      ctx.fill();
    }
    // Jackson headband + white/pink/lime striped bow sitting atop taller crown
    if (params.skinId === 'jackson') {
      ctx.strokeStyle = '#9333ea';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -25, 17, -2.45, -0.5);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(5, -38, 5.2, 3.3, 0.25, 0, Math.PI * 2);
      ctx.ellipse(14, -35, 5.2, 3.3, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(9.5, -36.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(12, -33, 2.5, 6);
    }
    // Demonic Awakening bold glossy jet-black curved horns (ALL 6 skins, inspired by uploaded references)
    if (isGirlfriendDemonic) {
      // Rear/left forehead horn curving up sharply from bangs
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -22);
      ctx.quadraticCurveTo(-13, -39, -6, -59);
      ctx.quadraticCurveTo(0, -44, 5, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Front/right forehead horn curving tall and inward slightly
      ctx.beginPath();
      ctx.moveTo(8, -22);
      ctx.quadraticCurveTo(21, -38, 17, -60);
      ctx.quadraticCurveTo(9, -42, 1, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glossy specular shine arcs along both horns
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-3.5, -28);
      ctx.quadraticCurveTo(-8.5, -40, -5.5, -52);
      ctx.moveTo(8.5, -28);
      ctx.quadraticCurveTo(15.5, -40, 15, -52);
      ctx.stroke();
    }
  } else if (isBoyfriend) {
    // Boyfriend SHORT spiky anime hair across ALL skins & forms (Demon Boyfriend keeps SHORT spiky hair — NO long hair!)
    const bfHairCol = isBfSuper
      ? '#fde047'
      : isBfPsycho
        ? '#ef4444'
        : isBfElectricNeo
          ? params.skinId === 'neojayden'
            ? '#22d3ee'
            : '#38bdf8'
          : p.hair;
    ctx.fillStyle = bfHairCol;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    if (isBfElectricNeo) {
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.moveTo(-17, -11);
    ctx.lineTo(-27, -21); // iconic large left spikes
    ctx.lineTo(-16, -24);
    ctx.lineTo(-25, -34);
    ctx.lineTo(-10, -32);
    ctx.lineTo(-4, -39);
    ctx.lineTo(6, -34);
    ctx.lineTo(16, -36);
    ctx.lineTo(18, -24);
    ctx.lineTo(24, -19);
    ctx.lineTo(14, -16);
    ctx.lineTo(6, -20);
    ctx.lineTo(-2, -16);
    ctx.lineTo(-10, -19);
    ctx.lineTo(-15, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Skin-specific front hair streak highlights
    if (params.skinId === 'ydc' && !isBfSuper) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.lineTo(-5, -36);
      ctx.lineTo(4, -25);
      ctx.lineTo(-6, -21);
      ctx.closePath();
      ctx.fill();
    } else if (params.skinId === 'neojayden' && !isBfElectricNeo) {
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(-24, -21);
      ctx.lineTo(-12, -29);
      ctx.lineTo(-8, -21);
      ctx.closePath();
      ctx.fill();
    }

    // Backwards cap (or beanie w/ aviator goggles for Pokeboy!)
    if (params.skinId === 'pokeboy') {
      // Black knit beanie
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(-1, -24, 17.5, Math.PI * 1.05, Math.PI * 2.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Beanie cuff band
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-19, -29, 36, 7);
      ctx.strokeRect(-19, -29, 36, 7);
      // Cyan-lens aviator goggles resting on beanie forehead
      for (const gx of [1, 11]) {
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.ellipse(gx, -30, 5.4, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.ellipse(gx, -30, 3.6, 2.7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const capMain =
        params.skinId === 'timeskip'
          ? '#8c7a6b'
          : params.skinId === 'ydc'
            ? '#f97316'
            : params.skinId === 'neojayden'
              ? '#111827'
              : params.skinId === 'yacine'
                ? '#4ade80'
                : '#dc2626';
      const capBrim =
        params.skinId === 'timeskip'
          ? '#5c4d41'
          : params.skinId === 'ydc'
            ? '#dc2626'
            : params.skinId === 'neojayden'
              ? '#22d3ee'
              : params.skinId === 'yacine'
                ? '#16a34a'
                : '#2563eb';
      // Backwards brim projecting off back of head
      ctx.fillStyle = capBrim;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.quadraticCurveTo(-18, -28, -9, -25);
      ctx.lineTo(-10, -21);
      ctx.quadraticCurveTo(-20, -19, -27, -21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cap dome
      ctx.fillStyle = capMain;
      ctx.beginPath();
      ctx.moveTo(-16, -25);
      ctx.quadraticCurveTo(-16, -45, 2, -45);
      ctx.quadraticCurveTo(17, -45, 16, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (params.skinId === 'neojayden') {
        // White center panel & side "J" badge on NeoJayden cap
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-5, -44);
        ctx.lineTo(7, -44);
        ctx.lineTo(8, -27);
        ctx.lineTo(-4, -27);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(-8, -32, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 6px sans-serif';
        ctx.fillText('J', -9.8, -30);
      }
    }

    // Demon Boyfriend glossy black curved demonic horns (ydc transformed ONLY)
    if (isBfDemon) {
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -36);
      ctx.quadraticCurveTo(-14, -52, -7, -68);
      ctx.quadraticCurveTo(0, -52, 5, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(7, -36);
      ctx.quadraticCurveTo(20, -51, 15, -67);
      ctx.quadraticCurveTo(9, -51, 1, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.52)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3, -42);
      ctx.quadraticCurveTo(-8.5, -52, -6, -61);
      ctx.moveTo(7.5, -42);
      ctx.quadraticCurveTo(14.5, -52, 13.5, -60);
      ctx.stroke();
    }
  } else if (isRobert) {
    // Robert fluffy spiky red hair with purple under-tips & iconic ahoge curl
    const hairGrad = ctx.createLinearGradient(0, -48, 0, -6);
    hairGrad.addColorStop(0, '#ef4444');
    hairGrad.addColorStop(0.72, '#dc2626');
    hairGrad.addColorStop(1, '#9333ea');
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(-26, -18);
    ctx.lineTo(-18, -26);
    ctx.lineTo(-22, -36);
    ctx.lineTo(-10, -35);
    ctx.lineTo(-2, -45);
    ctx.lineTo(8, -36);
    ctx.lineTo(18, -38);
    ctx.lineTo(20, -25);
    ctx.lineTo(25, -18);
    ctx.lineTo(15, -15);
    ctx.lineTo(6, -21);
    ctx.lineTo(-4, -18);
    ctx.lineTo(-12, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Iconic top ahoge curl (glowing & curved in True Form)
    ctx.fillStyle = isRobertTrueForm ? '#f87171' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-1, -43);
    ctx.quadraticCurveTo(-8, -58, 6, isRobertTrueForm ? -62 : -56);
    ctx.quadraticCurveTo(2, -49, 4, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tactical headset earpiece boom mic (Normal Tactical only)
    if (params.skinId === 'tactical' && !isRobertTrueForm) {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.quadraticCurveTo(-2, -4, 6, -5);
      ctx.stroke();
      ctx.fillStyle = '#27272a';
      ctx.beginPath();
      ctx.arc(-10, -14, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Among Us transparent glass dome helmet (Normal form ONLY — shattered/gone in True Form!)
    if (params.skinId === 'among_us' && !isRobertTrueForm) {
      ctx.save();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(2, -18, 24, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glass dome glossy glint
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-4, -22, 16, Math.PI * 1.1, Math.PI * 1.55);
      ctx.stroke();
      // Red side ear-disc on helmet
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-18, -16, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (isMitori) {
    // Half Transformed: glowing pink/magenta 4-point cross-star over cracked left eye socket!
    if (isMitoriHalfTransformed) {
      ctx.save();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.ellipse(12, -11.5, 5.2, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(12, -23);
      ctx.lineTo(14, -13.5);
      ctx.lineTo(23, -11.5);
      ctx.lineTo(14, -9.5);
      ctx.lineTo(12, 0);
      ctx.lineTo(10, -9.5);
      ctx.lineTo(1, -11.5);
      ctx.lineTo(10, -13.5);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
    }
    // Ponytail & hair (bright green -> teal tips in Normal/Half, dark green spiky in True Form)
    const hairGrad = ctx.createLinearGradient(0, -46, 0, -4);
    if (isMitoriTrueForm) {
      hairGrad.addColorStop(0, '#14532d');
      hairGrad.addColorStop(1, '#064e3b');
    } else {
      hairGrad.addColorStop(0, '#4ade80');
      hairGrad.addColorStop(0.68, '#22c55e');
      hairGrad.addColorStop(1, '#0d9488');
    }
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    // Fluffy ponytail behind head
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.quadraticCurveTo(-34, -38, -32, -10);
    ctx.quadraticCurveTo(-28, 2, -18, 4);
    ctx.quadraticCurveTo(-14, -10, -12, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Main crown & bangs
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(-22, -24);
    ctx.lineTo(-14, -36);
    ctx.lineTo(0, -42);
    ctx.lineTo(16, -34);
    ctx.lineTo(20, -20);
    ctx.lineTo(14, -16);
    ctx.lineTo(6, -22);
    ctx.lineTo(-4, -18);
    ctx.lineTo(-12, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Iconic top ahoge leaf tuft
    ctx.fillStyle = isMitoriTrueForm ? '#15803d' : '#4ade80';
    ctx.beginPath();
    ctx.moveTo(-2, -40);
    ctx.quadraticCurveTo(-8, -54, 6, -52);
    ctx.quadraticCurveTo(2, -46, 3, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Half Transformed curved dark red-brown horn
    if (isMitoriHalfTransformed) {
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-10, -34);
      ctx.quadraticCurveTo(-22, -62, -4, -68);
      ctx.quadraticCurveTo(-10, -52, -2, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // True Form mismatched twin horns (glowing white-green left + dark purple curved right)
    if (isMitoriTrueForm) {
      ctx.fillStyle = '#f0fdf4';
      ctx.strokeStyle = '#22c55e';
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-10, -32);
      ctx.quadraticCurveTo(-24, -60, -6, -68);
      ctx.quadraticCurveTo(-12, -52, -3, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#581c87';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(6, -34);
      ctx.quadraticCurveTo(22, -62, 10, -70);
      ctx.quadraticCurveTo(10, -52, 12, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Among Us transparent glass dome helmet (Normal & Half Transformed only — gone in True Form!)
    if (params.skinId === 'among_us' && !isMitoriTrueForm) {
      ctx.save();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(2, -18, 24, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isMitoriHalfTransformed) {
        // Glass dome crack lines in Half Transformed
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-8, -32);
        ctx.lineTo(0, -20);
        ctx.lineTo(-6, -12);
        ctx.stroke();
      }
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-18, -16, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (isDillaw) {
    // Golden-yellow tousled anime hair w/ ahoge curl (NO horns, identical in Normal & Full Power!)
    const dHair = ctx.createLinearGradient(0, -48, 0, -6);
    if (params.skinId === 'among_us') {
      dHair.addColorStop(0, '#fef08a');
      dHair.addColorStop(1, '#d97706');
    } else {
      dHair.addColorStop(0, '#fde047');
      dHair.addColorStop(0.55, '#facc15');
      dHair.addColorStop(1, '#d97706');
    }
    ctx.fillStyle = dHair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.85;
    // Main crown & tousled bangs
    ctx.beginPath();
    ctx.moveTo(-18, -12);
    ctx.lineTo(-22, -24);
    ctx.lineTo(-15, -36);
    ctx.lineTo(0, -43);
    ctx.lineTo(15, -36);
    ctx.lineTo(22, -22);
    ctx.lineTo(16, -16);
    ctx.lineTo(10, -23);
    ctx.lineTo(3, -16);
    ctx.lineTo(-4, -22);
    ctx.lineTo(-12, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Iconic top curved ahoge curl
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-1, -41);
    ctx.quadraticCurveTo(2, -57, 11, -52);
    ctx.quadraticCurveTo(4, -48, 4, -41);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Among Us translucent glass dome helmet (stays intact in Full Power!)
    if (params.skinId === 'among_us') {
      ctx.save();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(2, -18, 24, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-18, -16, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glass dome specular highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-2, -22, 16, -2.5, -1.6);
      ctx.stroke();
      ctx.restore();
    }
  } else if (isPinku) {
    // Rosy cheeks in Normal Form
    if (!isPinkuYangire) {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.34)';
      ctx.beginPath();
      ctx.ellipse(-1.5, -6.2, 3.4, 1.8, 0, 0, Math.PI * 2);
      ctx.ellipse(13.2, -6.2, 3.4, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pastel-pink wavy bob hair with coral-peach tips & iconic HEART-SHAPED ahoge curl (identical in Normal & Yangire!)
    const pkHair = ctx.createLinearGradient(0, -46, 0, -2);
    pkHair.addColorStop(0, '#fbcfe8');
    pkHair.addColorStop(0.55, '#f9a8d4');
    pkHair.addColorStop(1, '#fb928e');
    ctx.fillStyle = pkHair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.85;
    // Wavy bob silhouette framing cheeks
    ctx.beginPath();
    ctx.moveTo(-19, -2);
    ctx.quadraticCurveTo(-24, -18, -19, -32);
    ctx.quadraticCurveTo(-12, -43, 2, -42);
    ctx.quadraticCurveTo(16, -40, 22, -26);
    ctx.quadraticCurveTo(25, -14, 21, -2);
    ctx.lineTo(15, -8);
    ctx.lineTo(13, -20);
    ctx.lineTo(6, -15);
    ctx.lineTo(0, -21);
    ctx.lineTo(-6, -15);
    ctx.lineTo(-12, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Iconic heart-shaped ahoge curl on top of head!
    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -41);
    ctx.bezierCurveTo(-8, -54, -12, -44, -2, -40);
    ctx.moveTo(0, -41);
    ctx.bezierCurveTo(8, -54, 12, -44, 2, -40);
    ctx.stroke();
    ctx.strokeStyle = '#f9a8d4';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Among Us translucent sky-tinted glass dome helmet (stays intact in Yangire Activated!)
    if (params.skinId === 'among_us') {
      ctx.save();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(2, -18, 24, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pink side ear pod
      ctx.fillStyle = '#f48fb1';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-18, -16, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glass dome specular highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-2, -22, 16, -2.5, -1.6);
      ctx.stroke();
      ctx.restore();
    }
  } else if (isTabi) {
    // Human Tabi: spiky/tousled chestnut-brown hair w/ parted cheek-framing locks (identical in Normal & Ultimate Genocide!)
    ctx.fillStyle = '#7c5640';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-22, -16);
    ctx.lineTo(-17, -25);
    ctx.lineTo(-20, -35);
    ctx.lineTo(-9, -37);
    ctx.lineTo(-4, -46);
    ctx.lineTo(4, -39);
    ctx.lineTo(13, -45);
    ctx.lineTo(16, -34);
    ctx.lineTo(24, -30);
    ctx.lineTo(19, -20);
    ctx.lineTo(21, -8);
    ctx.lineTo(14, -14);
    ctx.lineTo(12, -23);
    ctx.lineTo(3, -18);
    ctx.lineTo(-4, -24);
    ctx.lineTo(-11, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle dark-brown depth highlight
    ctx.strokeStyle = '#5a3d2d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10, -24);
    ctx.lineTo(-4, -36);
    ctx.moveTo(8, -24);
    ctx.lineTo(12, -37);
    ctx.stroke();
  } else if (isCoverdp) {
    // CoverDP layered brown bangs framing the shared human eyes & eyebrows + Black Fedora
    // (Default: white rose + twin white feathers; Kaylen: plain black fedora w/ dark band)
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-16, -21);
    ctx.lineTo(-12, -14);
    ctx.lineTo(-7, -21);
    ctx.lineTo(-2, -15);
    ctx.lineTo(3, -21.5);
    ctx.lineTo(8, -16);
    ctx.lineTo(14, -22);
    ctx.lineTo(18, -16);
    ctx.lineTo(19, -25);
    ctx.quadraticCurveTo(2, -36, -16, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle hair highlight stroke
    ctx.strokeStyle = p.hairHighlight || '#8d5b3c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.quadraticCurveTo(3, -26, 13, -23);
    ctx.stroke();

    // Classic Black Fedora Hat aligned cleanly to the shared human head crown
    ctx.save();
    ctx.translate(1.5, -27);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#1b1d22';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 1.5, 29, 6.4, 0.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#23262d';
    ctx.beginPath();
    ctx.moveTo(-16.0, 1.5);
    ctx.lineTo(-13.0, -18.5);
    ctx.quadraticCurveTo(-5, -22, 0, -17.5);
    ctx.quadraticCurveTo(6, -22.5, 13.0, -18.0);
    ctx.lineTo(16.5, 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f1013';
    ctx.fillRect(-15.5, -4.8, 31.2, 5.2);
    ctx.strokeRect(-15.5, -4.8, 31.2, 5.2);

    if (!isCoverdpKaylen) {
      // Twin swept white feathers fanning out behind the white rose (Default CoverDP)
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(9, -5);
      ctx.quadraticCurveTo(18, -18, 28, -24);
      ctx.quadraticCurveTo(24, -10, 12, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(11, -3);
      ctx.quadraticCurveTo(22, -10, 30, -11);
      ctx.quadraticCurveTo(22, -2, 11, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sculpted white rose pinned on right crown above brim
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(8.5, -3.5, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(8.5, -3.5, 3.0, 0.3, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8.5, -3.5, 1.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (
      params.isTransformed &&
      !isIdentityAnim &&
      (mimicTargetId === 'tom' ||
        mimicTargetId === 'girlfriend' ||
        mimicTargetId === 'boyfriend' ||
        mimicTargetId === 'robert' ||
        mimicTargetId === 'mitori')
    ) {
      // Translucent emerald-green energy demon horns peeking above CoverDP's fedora
      ctx.save();
      ctx.fillStyle = 'rgba(74, 222, 128, 0.78)';
      ctx.strokeStyle = mimicGreenLight;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = mimicGreenPrimary;
      ctx.shadowBlur = 8;
      // Left horn
      ctx.beginPath();
      ctx.moveTo(-13, -15);
      ctx.quadraticCurveTo(-24, -27, -20, -39);
      ctx.quadraticCurveTo(-11, -28, -7, -17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right horn
      ctx.beginPath();
      ctx.moveTo(13, -15);
      ctx.quadraticCurveTo(24, -27, 20, -39);
      ctx.quadraticCurveTo(11, -28, 7, -17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();
    }
    ctx.restore();
  }
  }
  ctx.restore();

  // 8. Front Arm + Sotaku's Single Ninja Sword, Betty's Scythe, Chara's Knife, or Papyrus's Summoned Bone
  const armEnd = drawArm(true);

  if (wIsSotaku && pose.swordDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(pose.swordAngle ?? 0);
    // Tsuka hilt
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : '#18181b';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-16, -3, 18, 6);
    ctx.strokeRect(-16, -3, 18, 6);
    // Tsuba guard
    ctx.fillStyle = isMimicGreen ? mimicGreenBright : p.swordHilt || '#eab308';
    ctx.fillRect(0, -7.5, 4.5, 15);
    // Curved Ninja Katana Blade
    const bladeGrad = ctx.createLinearGradient(4, 0, 78, 0);
    bladeGrad.addColorStop(0, isMimicGreen ? mimicGreenPrimary : p.swordBlade || '#cbd5e1');
    bladeGrad.addColorStop(1, isMimicGreen ? mimicGreenLight : '#ffffff');
    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#0f172a';
    ctx.lineWidth = 1.6;
    if (isMimicGreen) {
      ctx.shadowColor = mimicGreenPrimary;
      ctx.shadowBlur = 10;
    }
    ctx.beginPath();
    ctx.moveTo(4, -3.5);
    ctx.quadraticCurveTo(42, -5, 78, -1.5);
    ctx.lineTo(72, 3);
    ctx.quadraticCurveTo(40, 2, 4, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 8b. Single Ninja Sword Aura when Sotaku swordGlow is active
  if (wIsSotaku && pose.swordDrawn && pose.swordGlow) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(pose.swordAngle ?? 0);
    ctx.strokeStyle = pose.swordGlow;
    ctx.shadowColor = pose.swordGlow;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(80, -1);
    ctx.stroke();
    ctx.restore();
  }

  // 8b. Tord's Temporary Tactical Pistol (ONLY during Point Blank, Tactical Shot, Supers 1/2 & Normal Ultimate)
  if (tordPistolDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : '#1f2937';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-4, -1, 7, 11);
    ctx.strokeRect(-4, -1, 7, 11);
    ctx.fillStyle = isMimicGreen ? mimicGreenPrimary : '#374151';
    ctx.fillRect(-4, -6, 22, 7);
    ctx.strokeRect(-4, -6, 22, 7);
    ctx.fillStyle = isMimicGreen ? mimicGreenLight : '#9ca3af';
    ctx.fillRect(-2, -5, 16, 2);
    ctx.restore();
  }

  // 8b-ia. Robert's Temporary Tactical Pistol (STRICTLY gated off during True Form and Idle/Walk/Block!)
  if (robertPistolDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : '#27272a';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.7;
    ctx.fillRect(-4, -1, 7, 12);
    ctx.strokeRect(-4, -1, 7, 12);
    ctx.fillStyle = isMimicGreen ? mimicGreenPrimary : '#3f3f46';
    ctx.fillRect(-5, -8, 24, 9);
    ctx.strokeRect(-5, -8, 24, 9);
    ctx.fillStyle = isMimicGreen ? mimicGreenLight : '#e11d48';
    ctx.fillRect(10, -8, 3, 9);
    ctx.fillStyle = isMimicGreen ? mimicGreenBright : '#71717a';
    ctx.fillRect(-3, -7, 12, 2);
    ctx.restore();
  }

  // 8b-ia2. Mitori's Tactical Combat Knife (STRICTLY gated off during True Form, Half Transformed, Idle/Walk/Block, non-knife strikes & settled select!)
  if (mitoriKnifeDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(-0.25);
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : '#44403c';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-5, -2, 10, 6);
    ctx.strokeRect(-5, -2, 10, 6);
    ctx.fillStyle = isMimicGreen ? mimicGreenOutline : '#27272a';
    ctx.fillRect(4, -6, 3, 14);
    ctx.fillStyle = isMimicGreen ? mimicGreenPrimary : '#cbd5e1';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(7, -3.5);
    ctx.lineTo(31, -3.5);
    ctx.lineTo(38, 0.5);
    ctx.quadraticCurveTo(22, 4.2, 7, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isMimicGreen ? mimicGreenLight : '#f8fafc';
    ctx.fillRect(9, -2.2, 19, 1.5);
    ctx.restore();
  }

  // 8b-ia3. Dillaw's Improvised Yellow-and-Steel Tactical Tool (STRICTLY gated to designated tool moves & Win 3!)
  if (dillawToolDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(-0.32);
    ctx.fillStyle = isMimicGreen ? mimicGreenBright : '#facc15';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-6, -2.8, 13, 5.6);
    ctx.strokeRect(-6, -2.8, 13, 5.6);
    ctx.fillStyle = isMimicGreen ? mimicGreenPrimary : '#d4d4d8';
    ctx.fillRect(7, -2.4, 21, 4.8);
    ctx.strokeRect(7, -2.4, 21, 4.8);
    ctx.fillStyle = isMimicGreen ? mimicGreenLight : '#e4e4e7';
    ctx.beginPath();
    ctx.arc(30, 0, 7.2, 0.45, Math.PI * 2 - 0.45);
    ctx.lineTo(28, -2.5);
    ctx.lineTo(28, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 8b-ia4. Pinku's Precision Combat Knife (pink grip + steel blade; strictly gated in Normal Form, held in Yangire Activated!)
  if (pinkuKnifeDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(isPinkuYangire ? -0.46 : -0.26);
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : isPinkuYangire ? '#be123c' : '#f472b6';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-5, -2.6, 12, 5.2);
    ctx.strokeRect(-5, -2.6, 12, 5.2);
    ctx.fillStyle = isMimicGreen ? mimicGreenOutline : '#18181b';
    ctx.fillRect(6.5, -5.8, 3.2, 11.6);
    ctx.fillStyle = isMimicGreen ? mimicGreenPrimary : isPinkuYangire ? '#fecdd3' : '#e4e4e7';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(9.7, -3.4);
    ctx.lineTo(31, -0.4);
    ctx.lineTo(24, 3.2);
    ctx.lineTo(9.7, 3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = isMimicGreen ? mimicGreenLight : '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(11, -1.6);
    ctx.lineTo(27, -0.2);
    ctx.stroke();
    ctx.restore();
  }

  // 8b-ia5. Tabi's Combat Knife (strictly gated in Normal Form; held in Ultimate Genocide & Win 3!)
  if (tabiKnifeDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(
      params.animState === 'victory' && params.victoryVariantId === 'tabi_v3'
        ? lerp(-0.34, 0.56, clamp01((params.stateProgress - 0.22) / 0.58))
        : isTabiGenocide
          ? -0.34
          : -0.24
    );
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : isTabiGenocide ? '#18181b' : '#334155';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-5, -2.6, 12, 5.2);
    ctx.strokeRect(-5, -2.6, 12, 5.2);
    ctx.fillStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.fillRect(6.5, -5.8, 3.2, 11.6);
    ctx.fillStyle = isMimicGreen ? mimicGreenPrimary : isTabiGenocide ? '#71717a' : '#e2e8f0';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(9.7, -3.5);
    ctx.lineTo(33, -0.4);
    ctx.lineTo(25, 3.3);
    ctx.lineTo(9.7, 3.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = isMimicGreen ? mimicGreenLight : isTabiGenocide ? '#a1a1aa' : '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(11, -1.6);
    ctx.lineTo(28, -0.2);
    ctx.stroke();
    ctx.restore();
  }

  // 8b-ib. Boyfriend Microphone (STRICTLY ONLY briefly during Sonic Boom & BF: Final Beat!)
  if (bfMicDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(-0.4);
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : '#18181b';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-3.5, -2, 6, 16);
    ctx.strokeRect(-3.5, -2, 6, 16);
    ctx.fillStyle = isMimicGreen ? mimicGreenPrimary : '#94a3b8';
    ctx.beginPath();
    ctx.arc(-0.5, -6, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = isMimicGreen ? mimicGreenLight : '#38bdf8';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-5, -6);
    ctx.lineTo(4, -6);
    ctx.stroke();
    ctx.restore();
  }

  // 8b-ic. Boyfriend Electric Guitar (STRICTLY ONLY Electric Neo transformed during EXE Specials & EXE Ultimate!)
  if (bfGuitarDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(-0.52);
    const gAccent = isMimicGreen ? mimicGreenBright : params.skinId === 'neojayden' ? '#22d3ee' : '#3b82f6';
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : '#1e293b';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.5;
    ctx.fillRect(10, -2.8, 34, 5.6);
    ctx.strokeRect(10, -2.8, 34, 5.6);
    ctx.fillStyle = gAccent;
    ctx.beginPath();
    ctx.moveTo(44, -4.5);
    ctx.lineTo(54, -7.5);
    ctx.lineTo(51, 5.5);
    ctx.lineTo(44, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isMimicGreen ? '#052e16' : '#0f172a';
    ctx.strokeStyle = gAccent;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(-4, -14);
    ctx.lineTo(14, -7);
    ctx.lineTo(14, 7);
    ctx.lineTo(-4, 14);
    ctx.lineTo(-18, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = isMimicGreen ? mimicGreenLight : '#e0f2fe';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(44, 0);
    ctx.stroke();
    ctx.restore();
  }

  // 8b-ii. PikaLoli's Yandere Activated Knife (STRICTLY ONLY during Yandere Activated transform or Win 3!)
  if (pikaKnifeDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(-0.35);
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : '#18181b';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : '#09090b';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-10, -2.5, 12, 5);
    ctx.strokeRect(-10, -2.5, 12, 5);
    const bladeGrad = ctx.createLinearGradient(2, 0, 36, 0);
    if (isMimicGreen) {
      bladeGrad.addColorStop(0, mimicGreenPrimary);
      bladeGrad.addColorStop(0.7, mimicGreenBright);
      bladeGrad.addColorStop(1, mimicGreenLight);
    } else {
      bladeGrad.addColorStop(0, '#e2e8f0');
      bladeGrad.addColorStop(0.7, '#f8fafc');
      bladeGrad.addColorStop(1, '#fda4af');
    }
    ctx.fillStyle = bladeGrad;
    ctx.shadowColor = isMimicGreen ? mimicGreenPrimary : '#e11d48';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(2, -3.2);
    ctx.lineTo(31, -3.2);
    ctx.quadraticCurveTo(38, -0.5, 36, 3.2);
    ctx.lineTo(2, 3.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // 8b-iii. Shadow's Glowing Faceted GREEN Chaos Emerald held directly in raised palm during Chaos Control!
  if (wIsShadow && (params.animState === 'special_back' || pose.choreoVfx === 'chaos_control')) {
    ctx.save();
    const emX = armEnd.ex + 4;
    const emY = armEnd.ey - 16 + Math.sin(params.timeSec * 8) * 2.2;
    // Green illumination wash over Shadow's white glove, arm & emerald
    const gGlow = ctx.createRadialGradient(emX, emY, 2, emX, emY + 4, 38);
    gGlow.addColorStop(0, 'rgba(134, 239, 172, 0.95)');
    gGlow.addColorStop(0.38, 'rgba(34, 197, 94, 0.62)');
    gGlow.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = gGlow;
    ctx.beginPath();
    ctx.arc(emX, emY, 38, 0, Math.PI * 2);
    ctx.fill();

    // Faceted GREEN Chaos Emerald polygon
    ctx.shadowColor = '#22c55e';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(emX, emY - 12);
    ctx.lineTo(emX + 10, emY - 3);
    ctx.lineTo(emX + 6.5, emY + 10);
    ctx.lineTo(emX - 6.5, emY + 10);
    ctx.lineTo(emX - 10, emY - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright crystal facets
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.beginPath();
    ctx.moveTo(emX, emY - 9);
    ctx.lineTo(emX + 4.5, emY - 2);
    ctx.lineTo(emX - 2, emY - 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // 8c. Betty Noire's Summonable Dark-Pink / Obsidian True Form Scythe
  if (wIsBetty && pose.scytheDrawn) {
    const sScale = (pose.scytheScale ?? 1) * (isBettyTrueForm ? 1.24 : 1);
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(pose.scytheAngle ?? 0);
    ctx.scale(sScale, sScale);
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : isBettyTrueForm ? '#140c18' : '#3b0726';
    ctx.strokeStyle = isMimicGreen ? mimicGreenBright : isBettyTrueForm ? '#ec4899' : '#09090b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-42, -3.2, 122, 6.4, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isMimicGreen ? mimicGreenPrimary : '#db2777';
    ctx.beginPath();
    ctx.arc(76, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    const scGrad = ctx.createLinearGradient(74, -8, 108, 48);
    if (isMimicGreen) {
      scGrad.addColorStop(0, mimicGreenDeep);
      scGrad.addColorStop(1, mimicGreenLight);
    } else {
      scGrad.addColorStop(0, isBettyTrueForm ? '#18181b' : '#db2777');
      scGrad.addColorStop(1, '#f9a8d4');
    }
    ctx.fillStyle = scGrad;
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : isBettyTrueForm ? '#f472b6' : '#831843';
    ctx.lineWidth = 2.2;
    if (pose.scytheGlow || isBettyTrueForm || isMimicGreen) {
      ctx.shadowColor = isMimicGreen ? mimicGreenPrimary : '#ec4899';
      ctx.shadowBlur = 16;
    }
    ctx.beginPath();
    ctx.moveTo(76, -6);
    ctx.quadraticCurveTo(106, 2, 92, 54);
    ctx.quadraticCurveTo(84, 24, 68, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = isMimicGreen ? mimicGreenBright : isBettyTrueForm ? '#ec4899' : '#f472b6';
    ctx.beginPath();
    ctx.moveTo(74, -5);
    ctx.lineTo(86, -22);
    ctx.lineTo(80, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 8d. Chara's Kitchen Knife -> Real Knife (in True Determination), always held in hand across all moves & states
  if (wIsChara) {
    const kScale = (pose.knifeScale ?? 1) * (isCharaTrueForm ? 1.28 : 1);
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(pose.knifeAngle ?? 0.45);
    ctx.scale(kScale, kScale);
    ctx.fillStyle = isMimicGreen ? mimicGreenDeep : isCharaTrueForm ? '#18181b' : p.swordHilt || '#5c3c2e';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : isCharaTrueForm ? '#dc2626' : '#09090b';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-13, -2.6, 15, 5.2);
    ctx.strokeRect(-13, -2.6, 15, 5.2);
    const knGrad = ctx.createLinearGradient(2, 0, 44, 0);
    if (isMimicGreen) {
      knGrad.addColorStop(0, mimicGreenPrimary);
      knGrad.addColorStop(0.6, mimicGreenBright);
      knGrad.addColorStop(1, mimicGreenLight);
    } else if (isCharaTrueForm) {
      knGrad.addColorStop(0, '#dc2626');
      knGrad.addColorStop(0.55, '#ef4444');
      knGrad.addColorStop(1, '#fecaca');
    } else {
      knGrad.addColorStop(0, '#cbd5e1');
      knGrad.addColorStop(1, '#ffffff');
    }
    ctx.fillStyle = knGrad;
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : isCharaTrueForm ? '#fef2f2' : '#0f172a';
    ctx.lineWidth = 1.7;
    if (pose.knifeGlow || isCharaTrueForm || isMimicGreen) {
      ctx.shadowColor = isMimicGreen ? mimicGreenPrimary : '#dc2626';
      ctx.shadowBlur = isCharaTrueForm ? 16 : 10;
    }
    ctx.beginPath();
    ctx.moveTo(2, -3.5);
    ctx.lineTo(36, -3.5);
    ctx.quadraticCurveTo(44, -1, 46, 2.2);
    ctx.quadraticCurveTo(28, 5.5, 2, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // 8e. Papyrus's Summoned Magic Bone (white -> glowing blue-and-white in Great Papyrus Unleashed)
  if (wIsPapyrus && pose.boneDrawn) {
    const bScale = (pose.boneScale ?? 1) * (isPapyrusUnleashed ? 1.18 : 1);
    ctx.save();
    ctx.translate(armEnd.ex, armEnd.ey);
    ctx.rotate(pose.boneAngle ?? -0.2);
    ctx.scale(bScale, bScale);
    const glowCol = isMimicGreen ? mimicGreenPrimary : pose.boneGlow || (isPapyrusUnleashed ? '#38bdf8' : undefined);
    if (glowCol) {
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = isPapyrusUnleashed ? 18 : 12;
    }
    ctx.fillStyle = isMimicGreen ? mimicGreenLight : isPapyrusUnleashed ? '#e0f2fe' : '#f8f5ec';
    ctx.strokeStyle = isMimicGreen ? mimicGreenOutline : isPapyrusUnleashed ? '#0284c7' : '#09090b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-24, -4, 52, 8, 3);
    ctx.fill();
    ctx.stroke();
    for (const bx of [-24, 28]) {
      for (const by of [-4.5, 4.5]) {
        ctx.beginPath();
        ctx.arc(bx, by, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // 8f. CoverDP's Small Investigator's Notebook (Intro, Select Preview, Win 1 "Case Closed", Win 3 "The Next Investigation")
  const coverdpNotebookDrawn =
    isCoverdp &&
    (params.selectPreviewMode
      ? !params.selectSettled && (params.selectProgress ?? 0) >= 0.24 && (params.selectProgress ?? 0) <= 0.72
      : params.animState === 'intro'
        ? params.stateProgress >= 0.2 && params.stateProgress <= 0.76
        : params.animState === 'victory'
          ? (params.victoryVariantId === 'coverdp_v1' ||
              !params.victoryVariantId ||
              (params.victoryVariantId === 'coverdp_v3' && params.stateProgress <= 0.62))
          : false);
  if (coverdpNotebookDrawn) {
    ctx.save();
    ctx.translate(armEnd.ex + 4, armEnd.ey - 2);
    ctx.rotate(-0.28);
    // Dark leather notebook cover
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-8, -11, 16, 22, 2);
    ctx.fill();
    ctx.stroke();
    // Crisp white lined page inset + emerald-green bookmark ribbon
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-5.5, -8.5, 11, 17);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.lineTo(4, -5);
    ctx.moveTo(-4, -1.5);
    ctx.lineTo(4, -1.5);
    ctx.moveTo(-4, 2);
    ctx.lineTo(3, 2);
    ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(2, -8.5, 2.2, 19);
    ctx.restore();
  }

  // 9. Slash / Attack Arc & Move-Specific Choreography VFX
  if (pose.slashArc) {
    ctx.save();
    ctx.translate(lerp(hipX, shoulderX, 0.86) + 14, lerp(hipY, shoulderY, 0.86) + 8);
    ctx.strokeStyle = pose.slashArc.color;
    ctx.shadowColor = pose.slashArc.glow;
    ctx.shadowBlur = 16;
    ctx.lineWidth = pose.slashArc.thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      pose.slashArc.radius,
      pose.slashArc.startAngle,
      pose.slashArc.endAngle,
      pose.slashArc.endAngle < pose.slashArc.startAngle
    );
    ctx.stroke();
    ctx.restore();
  }

  if (pose.secondaryArc) {
    ctx.save();
    ctx.translate(lerp(hipX, shoulderX, 0.86) + 14, lerp(hipY, shoulderY, 0.86) + 8);
    ctx.strokeStyle = pose.secondaryArc.color;
    ctx.shadowColor = pose.secondaryArc.glow;
    ctx.shadowBlur = 14;
    ctx.lineWidth = pose.secondaryArc.thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      pose.secondaryArc.radius,
      pose.secondaryArc.startAngle,
      pose.secondaryArc.endAngle,
      pose.secondaryArc.endAngle < pose.secondaryArc.startAngle
    );
    ctx.stroke();
    ctx.restore();
  }

  // 9b. Bespoke Per-Move Choreography Emblems & Trails (without obscuring characters)
  if (pose.choreoVfx) {
    const fxCx = armEnd.ex + 18;
    const fxCy = lerp(hipY, shoulderY, 0.68);
    ctx.save();
    switch (pose.choreoVfx) {
      case 'claw': {
        for (let ci = -1; ci <= 1; ci++) {
          ctx.strokeStyle = params.isExeVariant ? '#f43f5e' : '#ef4444';
          ctx.lineWidth = params.isExeVariant ? 4.5 : 3.4;
          ctx.beginPath();
          ctx.moveTo(fxCx - 16, fxCy - 24 + ci * 18);
          ctx.quadraticCurveTo(fxCx + 28, fxCy - 12 + ci * 18, fxCx + 66, fxCy + 10 + ci * 16);
          ctx.stroke();
        }
        break;
      }
      case 'abyss':
      case 'oblivion_pull': {
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fxCx + 18, fxCy, 28 + Math.sin(params.timeSec * 20) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(15, 10, 26, 0.72)';
        ctx.beginPath();
        ctx.arc(fxCx + 18, fxCy, 17, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'temporal_seal': {
        const ringX = armEnd.ex + 16;
        const ringY = armEnd.ey - 4;
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ringX, ringY, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ringX, ringY);
        ctx.lineTo(ringX + Math.cos(params.timeSec * 8) * 18, ringY + Math.sin(params.timeSec * 8) * 18);
        ctx.moveTo(ringX, ringY);
        ctx.lineTo(ringX + Math.cos(-params.timeSec * 3) * 12, ringY + Math.sin(-params.timeSec * 3) * 12);
        ctx.stroke();
        break;
      }
      case 'exe_shift': {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(hipX + 18, groundY - 4, 52, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'exe_crescent':
      case 'exe_fire_dash':
      case 'exe_frost': {
        const ringCol =
          pose.choreoVfx === 'exe_frost'
            ? '#38bdf8'
            : pose.choreoVfx === 'exe_fire_dash'
              ? '#fb923c'
              : '#fde047';
        ctx.strokeStyle = ringCol;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(hipX + 12, shoulderY + 12, 54, 16, -0.25, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'exe_light_mandala': {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(shoulderX + 6, shoulderY + 6, 46, 0, Math.PI * 2);
        ctx.stroke();
        for (let a = 0; a < 4; a++) {
          const ang = params.timeSec * 3 + (a * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(shoulderX + 6 - Math.cos(ang) * 48, shoulderY + 6 - Math.sin(ang) * 48);
          ctx.lineTo(shoulderX + 6 + Math.cos(ang) * 48, shoulderY + 6 + Math.sin(ang) * 48);
          ctx.stroke();
        }
        break;
      }
      case 'exe_temporal_afterimage': {
        ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
        ctx.beginPath();
        ctx.ellipse(hipX - 24, hipY - 12, 16, 48, 0.15, 0, Math.PI * 2);
        ctx.ellipse(hipX - 44, hipY - 4, 12, 42, 0.22, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'twin_ruin_burst': {
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(fxCx + 14, fxCy, 44, 0, Math.PI);
        ctx.stroke();
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(fxCx + 14, fxCy, 44, Math.PI, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'eternal_radiance':
      case 'divine_zero':
      case 'final_judgment':
      case 'loid_ultimate': {
        const col =
          pose.choreoVfx === 'final_judgment' || pose.choreoVfx === 'loid_ultimate'
            ? '#ef4444'
            : '#fde047';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.6;
        for (let l = 0; l < 3; l++) {
          const a = params.timeSec * 5 + l * 1.05;
          ctx.beginPath();
          ctx.moveTo(shoulderX - Math.cos(a) * 56, shoulderY - Math.sin(a) * 56);
          ctx.lineTo(shoulderX + Math.cos(a) * 74, shoulderY + Math.sin(a) * 74);
          ctx.stroke();
        }
        break;
      }
      case 'fear_claw': {
        for (let ci = -1; ci <= 1; ci++) {
          ctx.strokeStyle = '#ec4899';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(fxCx - 14, fxCy - 20 + ci * 15);
          ctx.quadraticCurveTo(fxCx + 26, fxCy - 8 + ci * 15, fxCx + 64, fxCy + 10 + ci * 14);
          ctx.stroke();
        }
        break;
      }
      case 'phantom_exec': {
        ctx.fillStyle = 'rgba(236, 72, 153, 0.25)';
        ctx.beginPath();
        ctx.ellipse(hipX - 28, hipY - 12, 18, 52, 0.25, 0, Math.PI * 2);
        ctx.ellipse(hipX - 50, hipY - 6, 13, 44, 0.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'rhabdophobia_ring': {
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(fxCx + 12, hipY - 22, 24, 58, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(fxCx + 18, hipY - 22, 18, 46, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'soul_harpoon': {
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(armEnd.ex, armEnd.ey);
        ctx.lineTo(armEnd.ex + 96, armEnd.ey - 4);
        ctx.stroke();
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.moveTo(armEnd.ex + 92, armEnd.ey - 12);
        ctx.lineTo(armEnd.ex + 114, armEnd.ey - 4);
        ctx.lineTo(armEnd.ex + 92, armEnd.ey + 4);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'fear_unleashed':
      case 'nightmare_requiem':
      case 'akumu_ultimate': {
        const blades = pose.choreoVfx === 'akumu_ultimate' ? 5 : 4;
        for (let bi = 0; bi < blades; bi++) {
          const ang = params.timeSec * 3.5 + (bi * Math.PI * 2) / blades;
          const bx = shoulderX + 26 + Math.cos(ang) * 48;
          const by = shoulderY + Math.sin(ang) * 48;
          ctx.fillStyle = bi % 2 === 0 ? '#ec4899' : '#18181b';
          ctx.strokeStyle = '#f9a8d4';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(bx, by - 14);
          ctx.lineTo(bx + 18, by);
          ctx.lineTo(bx, by + 14);
          ctx.lineTo(bx - 10, by);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'determination_slash':
      case 'blood_rush': {
        const streaks = pose.choreoVfx === 'blood_rush' ? 4 : 2;
        for (let si = 0; si < streaks; si++) {
          const oy = -26 + si * 18;
          ctx.strokeStyle = si % 2 === 0 ? '#ef4444' : '#ffffff';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(fxCx - 16, fxCy + oy);
          ctx.lineTo(fxCx + 68, fxCy + oy - 8);
          ctx.stroke();
        }
        break;
      }
      case 'crimson_counter': {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(hipX + 12, shoulderY + 6, 46, -1.2, 1.2);
        ctx.stroke();
        ctx.strokeStyle = '#fecaca';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(armEnd.ex - 12, armEnd.ey - 22);
        ctx.lineTo(armEnd.ex + 16, armEnd.ey + 18);
        ctx.stroke();
        break;
      }
      case 'determination_burst': {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.ellipse(hipX + 8, groundY - 4, 66, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let r = 0; r < 6; r++) {
          const a = params.timeSec * 4 + (r * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(hipX + 8, hipY - 12);
          ctx.lineTo(hipX + 8 + Math.cos(a) * 58, hipY - 12 + Math.sin(a) * 44);
          ctx.stroke();
        }
        break;
      }
      case 'exe_black_flame': {
        for (let ci = -1; ci <= 1; ci++) {
          ctx.strokeStyle = ci === 0 ? '#ef4444' : '#09090b';
          ctx.lineWidth = ci === 0 ? 5.5 : 4.2;
          ctx.beginPath();
          ctx.moveTo(fxCx - 18, fxCy - 24 + ci * 18);
          ctx.quadraticCurveTo(fxCx + 30, fxCy - 12 + ci * 18, fxCx + 70, fxCy + 10 + ci * 16);
          ctx.stroke();
        }
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(hipX + 8, hipY - 24, 52, 74, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'exe_infernal_pursuit': {
        ctx.fillStyle = 'rgba(15, 10, 14, 0.42)';
        ctx.beginPath();
        ctx.ellipse(hipX - 28, hipY - 14, 18, 46, 0.25, 0, Math.PI * 2);
        ctx.ellipse(hipX - 52, hipY - 8, 12, 38, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(hipX - 56, hipY - 22);
        ctx.lineTo(fxCx + 52, fxCy - 14);
        ctx.moveTo(hipX - 48, hipY + 8);
        ctx.lineTo(fxCx + 46, fxCy + 12);
        ctx.stroke();
        break;
      }
      case 'exe_abyssal_eruption': {
        ctx.fillStyle = 'rgba(9, 9, 11, 0.78)';
        ctx.beginPath();
        ctx.ellipse(fxCx + 18, groundY - 10, 56, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(fxCx + 18, groundY - 12, 68, 20, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let p = -1; p <= 1; p++) {
          ctx.fillStyle = p === 0 ? 'rgba(220, 38, 38, 0.55)' : 'rgba(15, 15, 20, 0.72)';
          ctx.beginPath();
          ctx.ellipse(fxCx + 18 + p * 22, fxCy - 18, 14, 52, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'exe_temporal_rupture': {
        const ringX = armEnd.ex + 16;
        const ringY = armEnd.ey - 4;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(ringX, ringY, 32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ringX - 38, ringY - 12);
        ctx.lineTo(ringX + 38, ringY + 12);
        ctx.moveTo(ringX + 26, ringY - 28);
        ctx.lineTo(ringX - 26, ringY + 28);
        ctx.stroke();
        break;
      }
      case 'exe_spectral_crescent':
      case 'exe_fear_devourer': {
        const count = pose.choreoVfx === 'exe_fear_devourer' ? 5 : 4;
        for (let bi = 0; bi < count; bi++) {
          const ang = params.timeSec * 3.8 + (bi * Math.PI * 2) / count;
          const bx = shoulderX + 26 + Math.cos(ang) * 44;
          const by = shoulderY + Math.sin(ang) * 44;
          ctx.fillStyle = bi % 2 === 0 ? '#ec4899' : '#09090b';
          ctx.strokeStyle = '#f9a8d4';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(bx, by - 14);
          ctx.lineTo(bx + 18, by);
          ctx.lineTo(bx, by + 14);
          ctx.lineTo(bx - 10, by);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'exe_crimson_wave': {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(fxCx + 12, fxCy - 18, 48, -1.8, 0.8);
        ctx.stroke();
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fxCx + 12, fxCy - 18, 38, -1.6, 0.7);
        ctx.stroke();
        break;
      }
      case 'erase_everything': {
        // Undertale-style giant crimson slash marks!
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(fxCx - 40, fxCy - 55);
        ctx.lineTo(fxCx + 85, fxCy + 55);
        ctx.moveTo(fxCx + 85, fxCy - 50);
        ctx.lineTo(fxCx - 40, fxCy + 50);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(fxCx - 35, fxCy - 50);
        ctx.lineTo(fxCx + 80, fxCy + 50);
        ctx.stroke();
        break;
      }
      case 'loid_energy_flicker': {
        for (let i = 0; i < 7; i++) {
          const ang = params.timeSec * 6.4 + i * 0.9;
          const rx = hipX + Math.cos(ang) * (24 + (i % 3) * 11);
          const ry = shoulderY + 12 + Math.sin(ang * 1.4) * 34;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(239, 68, 68, 0.72)' : 'rgba(9, 9, 11, 0.78)';
          ctx.beginPath();
          ctx.ellipse(rx, ry, 5, 13, ang * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'loid_temporal_hand': {
        const hx = armEnd.ex;
        const hy = armEnd.ey;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(hx, hy, 22 + Math.sin(params.timeSec * 12) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(hx, hy, 14, params.timeSec * 5, params.timeSec * 5 + Math.PI * 1.4);
        ctx.stroke();
        break;
      }
      case 'sotaku_light_aura': {
        const grad = ctx.createRadialGradient(hipX, hipY - 20, 8, hipX, hipY - 20, 82);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
        grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 20, 56, 86, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          const sx = hipX + Math.sin(params.timeSec * 3 + i * 1.1) * 34;
          const sy = groundY - ((params.timeSec * 65 + i * 24) % 140);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'betty_dark_magic': {
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 10, hipX, hipY - 24, 86);
        grad.addColorStop(0, 'rgba(236, 72, 153, 0.36)');
        grad.addColorStop(1, 'rgba(24, 9, 20, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 24, 62, 90, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(hipX, groundY - 4, 48, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'chara_determination': {
        const grad = ctx.createRadialGradient(hipX, hipY - 22, 8, hipX, hipY - 22, 78);
        grad.addColorStop(0, 'rgba(220, 38, 38, 0.38)');
        grad.addColorStop(1, 'rgba(127, 29, 29, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 22, 54, 82, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          const px = hipX + Math.cos(i * 1.1 + params.timeSec * 2.5) * 32;
          const py = groundY - ((params.timeSec * 70 + i * 22) % 135);
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#fecaca';
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'chara_genocide_aura': {
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 12, hipX, hipY - 24, 92);
        grad.addColorStop(0, 'rgba(15, 10, 12, 0.45)');
        grad.addColorStop(0.6, 'rgba(185, 28, 28, 0.34)');
        grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 24, 68, 96, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(hipX - 42, shoulderY - 12);
        ctx.lineTo(hipX + 46, shoulderY - 36);
        ctx.stroke();
        break;
      }
      case 'bone_barrage':
      case 'bonestorm_exe': {
        const isExeFx = pose.choreoVfx === 'bonestorm_exe';
        const boneCol = isExeFx ? '#38bdf8' : '#f8fafc';
        ctx.strokeStyle = isExeFx ? '#0284c7' : '#09090b';
        ctx.fillStyle = boneCol;
        ctx.lineWidth = 1.8;
        for (let bi = -1; bi <= 1; bi++) {
          const bx = fxCx + 28 + (bi === 0 ? 18 : 0);
          const by = fxCy + bi * 22;
          ctx.beginPath();
          ctx.roundRect(bx - 16, by - 3.5, 34, 7, 3);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'bone_trap':
      case 'royal_bone_prison_exe': {
        const isExeFx = pose.choreoVfx === 'royal_bone_prison_exe';
        const col = isExeFx ? '#38bdf8' : '#f8fafc';
        ctx.strokeStyle = isExeFx ? '#e0f2fe' : '#09090b';
        ctx.fillStyle = col;
        ctx.lineWidth = 1.8;
        for (let xi = 0; xi < 3; xi++) {
          const px = fxCx + 36 + xi * 18;
          ctx.beginPath();
          ctx.roundRect(px - 4, groundY - 82, 8, 82, 3);
          ctx.fill();
          ctx.stroke();
        }
        if (isExeFx) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(fxCx + 54, groundY - 42, 42, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case 'bone_eruption':
      case 'bone_apocalypse_exe': {
        const isExeFx = pose.choreoVfx === 'bone_apocalypse_exe';
        ctx.strokeStyle = isExeFx ? '#38bdf8' : '#fb923c';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(hipX + 8, groundY - 4, isExeFx ? 86 : 64, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isExeFx ? '#e0f2fe' : '#f8fafc';
        ctx.strokeStyle = isExeFx ? '#0284c7' : '#09090b';
        ctx.lineWidth = 1.8;
        for (const ox of [-52, -24, 24, 52]) {
          ctx.beginPath();
          ctx.roundRect(hipX + ox - 4, groundY - (isExeFx ? 78 : 58), 8, isExeFx ? 78 : 58, 3);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'bone_launcher': {
        ctx.fillStyle = params.isExeVariant ? '#e0f2fe' : '#f8fafc';
        ctx.strokeStyle = params.isExeVariant ? '#38bdf8' : '#09090b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(hipX + 26, shoulderY - 64, 12, 92, 4);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'papyrus_ultimate':
      case 'papyrus_exe_aura': {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(hipX + 18, shoulderY + 12, 58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        for (let b = 0; b < 4; b++) {
          const ang = params.timeSec * 4.5 + (b * Math.PI) / 2;
          const bx = hipX + 18 + Math.cos(ang) * 52;
          const by = shoulderY + 12 + Math.sin(ang) * 44;
          ctx.beginPath();
          ctx.roundRect(bx - 12, by - 3.5, 24, 7, 3);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'papyrus_summon_aura': {
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 10, hipX, hipY - 24, 86);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
        grad.addColorStop(0.6, 'rgba(251, 146, 60, 0.22)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 24, 62, 96, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'chaos_aura': {
        const col = isShadowSuper ? 'rgba(250, 204, 21, 0.42)' : 'rgba(220, 38, 38, 0.34)';
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 10, hipX, hipY - 24, 92);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 24, 64, 98, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'chaos_control': {
        ctx.strokeStyle = isShadowSuper ? '#facc15' : '#ffffff';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 24, 62 + Math.sin(params.timeSec * 16) * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 24, 46, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'chaos_blast': {
        const col = isShadowSuper ? 'rgba(250, 204, 21, 0.48)' : 'rgba(239, 68, 68, 0.45)';
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 14, hipX, hipY - 24, 118);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
        grad.addColorStop(0.55, col);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 24, 118, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'chaos_comet_breaker': {
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 18, hipX, hipY - 24, 136);
        grad.addColorStop(0, 'rgba(254, 249, 195, 0.78)');
        grad.addColorStop(0.5, 'rgba(250, 204, 21, 0.5)');
        grad.addColorStop(0.8, 'rgba(220, 38, 38, 0.42)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 24, 136, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'cosmic_aura': {
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 12, hipX, hipY - 24, 96);
        grad.addColorStop(0, 'rgba(192, 132, 252, 0.44)');
        grad.addColorStop(0.55, 'rgba(88, 28, 135, 0.34)');
        grad.addColorStop(1, 'rgba(9, 5, 18, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 24, 96, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'cosmic_blast': {
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 14, hipX, hipY - 24, 122);
        grad.addColorStop(0, 'rgba(233, 213, 255, 0.65)');
        grad.addColorStop(0.5, 'rgba(147, 51, 234, 0.48)');
        grad.addColorStop(0.85, 'rgba(24, 9, 44, 0.32)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 24, 122, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'cosmic_rift': {
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 26, 48 + Math.sin(params.timeSec * 14) * 5, 76, 0.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#1e0b36';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 26, 36, 58, -0.2, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'cosmic_eruption': {
        const grad = ctx.createRadialGradient(hipX, groundY - 20, 12, hipX, groundY - 20, 126);
        grad.addColorStop(0, 'rgba(216, 180, 254, 0.72)');
        grad.addColorStop(0.55, 'rgba(126, 34, 206, 0.46)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, groundY - 20, 126, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'cosmic_ultimate': {
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 20, hipX, hipY - 24, 148);
        grad.addColorStop(0, 'rgba(254, 249, 195, 0.78)');
        grad.addColorStop(0.45, 'rgba(192, 132, 252, 0.54)');
        grad.addColorStop(0.78, 'rgba(88, 28, 135, 0.46)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 24, 148, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'edd_energy_aura': {
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 12, hipX, hipY - 24, 98);
        grad.addColorStop(
          0,
          isEddExeSkin ? 'rgba(248, 113, 113, 0.48)' : 'rgba(134, 239, 172, 0.48)'
        );
        grad.addColorStop(
          0.55,
          isEddExeSkin ? 'rgba(185, 28, 28, 0.34)' : 'rgba(34, 197, 94, 0.34)'
        );
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 24, 68, 102, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'edd_cola_prop': {
        // Subtle metallic Cola can held calmly in Edd's front hand (Win 2)
        ctx.save();
        ctx.translate(armEnd.ex + 4, armEnd.ey - 2);
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-6, -11, 12, 20, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-6, -11, 12, 3.2);
        ctx.fillRect(-6, 6, 12, 3);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-4, -2, 8, 3);
        ctx.restore();
        break;
      }
      case 'select_edd_kickbox': {
        // Crisp restrained kinetic strike arc for Edd's Character Select preview
        ctx.strokeStyle = eddPowerLight;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(hipX + 18, shoulderY + 4, 46, -0.85, 0.55);
        ctx.stroke();
        break;
      }
      case 'tom_demon_aura': {
        // Restrained violet Demon Power hint for Tom Win 3 (purely cinematic)
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 12, hipX, hipY - 24, 96);
        grad.addColorStop(0, 'rgba(192, 132, 252, 0.44)');
        grad.addColorStop(0.55, 'rgba(126, 34, 206, 0.30)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 24, 68, 102, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'select_tom_boxing': {
        // Heavy disciplined boxing cross arc for Tom's Character Select preview
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.arc(hipX + 20, shoulderY + 4, 48, -0.78, 0.48);
        ctx.stroke();
        break;
      }
      case 'select_edd_cola_toss': {
        // Spinning airborne Cola can + restrained kickboxing strike arc (cosmetic prop only!)
        const p = Math.max(0, Math.min(1, params.selectProgress ?? 0.5));
        const arcT = Math.max(0, Math.min(1, (p - 0.34) / 0.36));
        const canX = hipX + 26 + arcT * 10;
        const canY = shoulderY - 12 - Math.sin(arcT * Math.PI) * 68;
        ctx.save();
        ctx.translate(canX, canY);
        ctx.rotate(arcT * Math.PI * 3.5);
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-6, -10, 12, 19, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-6, -10, 12, 3);
        ctx.fillRect(-6, 6, 12, 3);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-4, -2, 8, 3);
        ctx.restore();
        if (p > 0.48 && p < 0.7) {
          ctx.strokeStyle = eddPowerLight;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(hipX + 18, shoulderY + 4, 46, -0.85, 0.55);
          ctx.stroke();
        }
        break;
      }
      case 'select_matt_mirror': {
        // Small handheld mirror held calmly in Matt's front hand with specular glint
        ctx.save();
        ctx.translate(armEnd.ex + 8, armEnd.ey - 4);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-2, 7, 4, 10);
        ctx.strokeRect(-2, 7, 4, 10);
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8.5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.2, 8.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-3, -4);
        ctx.lineTo(3, 3);
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'matt_mirror_aura': {
        // Subtle crisp speed/glint arc during Matt's shadowboxing sequence
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(hipX + 20, shoulderY + 4, 48, -0.8, 0.55);
        ctx.stroke();
        break;
      }
      case 'matt_demon_aura': {
        // Restrained Mirror Demon aura hint for Matt Win 3 (purely cinematic)
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 12, hipX, hipY - 24, 96);
        grad.addColorStop(0, 'rgba(232, 121, 249, 0.44)');
        grad.addColorStop(0.55, 'rgba(126, 34, 206, 0.30)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 24, 68, 102, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'tord_red_leader_aura': {
        // Restrained crimson mechanical aura for Tord Win 3 (purely cosmetic)
        const grad = ctx.createRadialGradient(hipX, hipY - 24, 12, hipX, hipY - 24, 96);
        grad.addColorStop(0, 'rgba(220, 38, 38, 0.42)');
        grad.addColorStop(0.55, 'rgba(100, 116, 139, 0.24)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 24, 66, 100, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'tord_sambo_arc': {
        // Subtle crisp Combat Sambo motion arc during Tactical Readiness warm-up
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)';
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(hipX + 18, shoulderY + 4, 44, -0.75, 0.55);
        ctx.stroke();
        break;
      }
      case 'pikaloli_pixel_stars': {
        // Playful pink & cyan digital pixel stars (cosmetic only)
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 3.1 + (i * Math.PI * 2) / 6;
          const sx = hipX + Math.cos(ang) * 58;
          const sy = hipY - 38 + Math.sin(ang * 1.2) * 38;
          ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#22d3ee';
          ctx.fillRect(sx - 4, sy - 4, 8, 8);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
        }
        break;
      }
      case 'pikaloli_select_flash': {
        const grad = ctx.createRadialGradient(hipX, hipY - 30, 8, hipX, hipY - 30, 118);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        grad.addColorStop(0.5, 'rgba(34, 211, 238, 0.45)');
        grad.addColorStop(0.8, 'rgba(236, 72, 153, 0.35)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 30, 118, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'pikaloli_yandere_aura': {
        // Cosmetic crimson-pink pixel sparks for Win 3 (no blood/gore)
        const grad = ctx.createRadialGradient(hipX, hipY - 26, 12, hipX, hipY - 26, 98);
        grad.addColorStop(0, 'rgba(225, 29, 72, 0.42)');
        grad.addColorStop(0.55, 'rgba(236, 72, 153, 0.24)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 26, 66, 100, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 4.5 + i * 1.05;
          ctx.fillStyle = i % 2 === 0 ? '#e11d48' : '#22d3ee';
          ctx.fillRect(hipX + Math.cos(ang) * 58 - 3.5, hipY - 30 + Math.sin(ang) * 68 - 3.5, 7, 7);
        }
        break;
      }
      case 'girlfriend_speakers': {
        // Rendered grounded on groundY behind Girlfriend so the speakers never jump with her
        break;
      }
      case 'girlfriend_infernal_sparks': {
        // Crisp crimson & black diamond sparks (cosmetic normal-form accent)
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 2.8 + (i * Math.PI * 2) / 6;
          const sx = hipX + Math.cos(ang) * 56;
          const sy = hipY - 30 + Math.sin(ang * 1.3) * 44;
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#18181b';
          ctx.strokeStyle = i % 2 === 0 ? '#fca5a5' : '#dc2626';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 5);
          ctx.lineTo(sx + 4, sy);
          ctx.lineTo(sx, sy + 5);
          ctx.lineTo(sx - 4, sy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'girlfriend_demonic_aura': {
        // Cosmetic crimson-black Infernal Aura for Win 3 (Queen of Hell)
        const grad = ctx.createRadialGradient(hipX, hipY - 28, 14, hipX, hipY - 28, 108);
        grad.addColorStop(0, 'rgba(220, 38, 38, 0.48)');
        grad.addColorStop(0.55, 'rgba(127, 29, 29, 0.34)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 28, 70, 106, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 7; i++) {
          const ang = params.timeSec * 4.2 + i * 0.9;
          const sx = hipX + Math.cos(ang) * 62;
          const sy = hipY - 30 + Math.sin(ang) * 74;
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#09090b';
          ctx.fillRect(sx - 3.5, sy - 3.5, 7, 7);
        }
        break;
      }
      case 'boyfriend_sonic_sparks': {
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 3.1 + (i * Math.PI * 2) / 6;
          const sx = hipX + Math.cos(ang) * 54;
          const sy = hipY - 30 + Math.sin(ang * 1.4) * 42;
          ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#e0f2fe';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, -0.8, 0.8);
          ctx.stroke();
        }
        break;
      }
      case 'boyfriend_super_aura':
      case 'boyfriend_psycho_aura':
      case 'boyfriend_demon_aura':
      case 'boyfriend_electric_aura': {
        const col =
          pose.choreoVfx === 'boyfriend_super_aura'
            ? 'rgba(250, 204, 21, 0.44)'
            : pose.choreoVfx === 'boyfriend_psycho_aura' || pose.choreoVfx === 'boyfriend_demon_aura'
              ? 'rgba(239, 68, 68, 0.42)'
              : 'rgba(34, 211, 238, 0.44)';
        const grad = ctx.createRadialGradient(hipX, hipY - 28, 12, hipX, hipY - 28, 108);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 28, 70, 106, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'robert_red_blast_sparks': {
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 3.4 + (i * Math.PI * 2) / 6;
          const sx = hipX + Math.cos(ang) * 54;
          const sy = hipY - 30 + Math.sin(ang * 1.4) * 42;
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#9333ea';
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'robert_true_form_aura': {
        const grad = ctx.createRadialGradient(hipX, hipY - 28, 12, hipX, hipY - 28, 112);
        grad.addColorStop(0, 'rgba(220, 38, 38, 0.48)');
        grad.addColorStop(0.55, 'rgba(88, 28, 135, 0.28)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 28, 72, 108, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'mitori_green_blast_sparks': {
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 3.8 + (i * Math.PI * 2) / 6;
          const sx = hipX + Math.cos(ang) * 52;
          const sy = hipY - 30 + Math.sin(ang * 1.5) * 42;
          ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#0d9488';
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'mitori_true_form_aura': {
        const grad = ctx.createRadialGradient(hipX, hipY - 28, 12, hipX, hipY - 28, 112);
        grad.addColorStop(0, 'rgba(34, 197, 94, 0.46)');
        grad.addColorStop(0.55, 'rgba(88, 28, 135, 0.28)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 28, 72, 108, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'dillaw_electric_sparks': {
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 5.2 + (i * Math.PI * 2) / 6;
          const sx = hipX + Math.cos(ang) * 50;
          const sy = hipY - 30 + Math.sin(ang * 1.5) * 40;
          ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f59e0b';
          ctx.beginPath();
          ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'dillaw_full_power_aura': {
        const grad = ctx.createRadialGradient(hipX, hipY - 28, 12, hipX, hipY - 28, 114);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
        grad.addColorStop(0.55, 'rgba(250, 204, 21, 0.3)');
        grad.addColorStop(1, 'rgba(202, 138, 4, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 28, 74, 108, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        for (let i = 0; i < 4; i++) {
          const ang = params.timeSec * 9 + (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(hipX + Math.cos(ang) * 30, hipY - 30 + Math.sin(ang) * 42);
          ctx.lineTo(hipX + Math.cos(ang + 0.3) * 56, hipY - 30 + Math.sin(ang + 0.3) * 68);
          ctx.stroke();
        }
        break;
      }
      case 'pinku_sparks': {
        // Gentle drifting pastel sakura petals & subtle pink heart glint (no electric sparks!)
        for (let i = 0; i < 6; i++) {
          const cycle = (params.timeSec * 0.45 + i / 6) % 1;
          const sway = Math.sin(params.timeSec * 2.6 + i * 1.8) * 38;
          const sx = hipX + sway + (i % 2 === 0 ? -12 : 12);
          const sy = hipY + 34 - cycle * 124;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(params.timeSec * 2.2 + i * 1.3);
          ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#fce7f3';
          ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.88;
          ctx.beginPath();
          ctx.moveTo(0, -5);
          ctx.quadraticCurveTo(4.5, -0.5, 0, 5);
          ctx.quadraticCurveTo(-4.5, -0.5, 0, -5);
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'pinku_yangire_aura': {
        // Dark-rose shadow mist, sweeping curved crescent ribbons & crimson petals (no lightning!)
        const grad = ctx.createRadialGradient(hipX, hipY - 28, 12, hipX, hipY - 28, 112);
        grad.addColorStop(0, 'rgba(244, 63, 94, 0.38)');
        grad.addColorStop(0.55, 'rgba(159, 18, 57, 0.28)');
        grad.addColorStop(1, 'rgba(76, 5, 25, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 28, 72, 108, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.78)';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        for (let r = 0; r < 2; r++) {
          const rot = params.timeSec * (r === 0 ? 2.1 : -1.7) + r * Math.PI;
          ctx.beginPath();
          ctx.arc(hipX, hipY - 30, 52 + r * 14, rot, rot + 1.35);
          ctx.stroke();
        }
        for (let p = 0; p < 5; p++) {
          const ang = params.timeSec * 1.8 + (p * Math.PI * 2) / 5;
          const px = hipX + Math.cos(ang) * 58;
          const py = hipY - 30 + Math.sin(ang) * 70;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(ang + 0.8);
          ctx.fillStyle = p % 2 === 0 ? '#be123c' : '#fda4af';
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.quadraticCurveTo(4.8, 0, 0, 6);
          ctx.quadraticCurveTo(-4.8, 0, 0, -6);
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'tabi_dark_sparks': {
        // Heavy low-rising slate smoke wisps & brooding ash embers (no orbiting dots!)
        for (let s = 0; s < 4; s++) {
          const cycle = (params.timeSec * 0.4 + s / 4) % 1;
          const sx = hipX + ((s - 1.5) * 20) + Math.sin(params.timeSec * 1.6 + s * 2) * 8;
          const sy = hipY + 52 - cycle * 92;
          ctx.fillStyle = 'rgba(39, 39, 42, 0.36)';
          ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.72;
          ctx.beginPath();
          ctx.arc(sx, sy, 12 + cycle * 6, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let i = 0; i < 6; i++) {
          const cycle = (params.timeSec * 0.38 + i * 0.17) % 1;
          const sx = hipX + Math.sin(params.timeSec * 1.5 + i * 2.1) * 40;
          const sy = hipY + 46 - cycle * 118;
          ctx.fillStyle = i % 2 === 0 ? '#94a3b8' : '#475569';
          ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.84;
          ctx.fillRect(sx - 1.6, sy - 2.4, 3.2, 4.8);
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'tabi_genocide_aura': {
        // Billowing abyssal smoke plumes & sharp ash/void fracture streaks (no electric lightning!)
        const grad = ctx.createRadialGradient(hipX, hipY - 26, 12, hipX, hipY - 26, 118);
        grad.addColorStop(0, 'rgba(9, 9, 11, 0.68)');
        grad.addColorStop(0.55, 'rgba(24, 24, 27, 0.42)');
        grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 26, 76, 112, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let s = 0; s < 6; s++) {
          const cycle = (params.timeSec * 0.6 + s / 6) % 1;
          const sx = hipX + ((s % 3) - 1) * 28 + Math.sin(params.timeSec * 2 + s * 2) * 10;
          const sy = hipY + 48 - cycle * 140;
          ctx.fillStyle = s % 2 === 0 ? 'rgba(9, 9, 11, 0.56)' : 'rgba(63, 63, 70, 0.4)';
          ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.82;
          ctx.beginPath();
          ctx.arc(sx, sy, 16 + (s % 2) * 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.82;
        ctx.strokeStyle = '#71717a';
        ctx.lineWidth = 1.6;
        for (let e = 0; e < 5; e++) {
          const cycle = (params.timeSec * 0.72 + e * 0.21) % 1;
          const ex = hipX + Math.cos(e * 2.1 + 0.4) * 44;
          const ey = hipY + 44 - cycle * 142;
          ctx.beginPath();
          ctx.moveTo(ex, ey + 14);
          ctx.lineTo(ex + (e % 2 === 0 ? 4 : -4), ey);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'agoti_glitch_sparks': {
        // Subtle VHS static tear slices & floating digital pixel squares (crimson or emerald)
        for (let s = 0; s < 4; s++) {
          const sy = hipY - 52 + s * 28 + Math.sin(params.timeSec * 22 + s * 2.5) * 4;
          const shift = Math.sin(params.timeSec * 30 + s * 1.9) * 14;
          ctx.fillStyle = s % 2 === 0 ? agotiAccent : '#ffffff';
          ctx.globalAlpha = 0.64;
          ctx.fillRect(hipX - 24 + shift, sy, 48, 2.6);
        }
        for (let q = 0; q < 5; q++) {
          const cycle = (params.timeSec * 0.56 + q * 0.2) % 1;
          const qx = hipX + (q % 2 === 0 ? -1 : 1) * (26 + q * 5);
          const qy = hipY + 46 - cycle * 116;
          ctx.fillStyle = q % 2 === 0 ? '#09090b' : agotiAccent;
          ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.85;
          ctx.fillRect(qx - 3, qy - 3, 6, 6);
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'agoti_void_aura': {
        // Full Screen Demon Void field: dark distortion ellipse + intense VHS scanline slices + digital grid shards
        const grad = ctx.createRadialGradient(hipX, hipY - 26, 10, hipX, hipY - 26, 120);
        grad.addColorStop(0, isAgotiGreen ? 'rgba(30, 160, 85, 0.48)' : 'rgba(192, 43, 48, 0.5)');
        grad.addColorStop(0.55, 'rgba(9, 9, 11, 0.58)');
        grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(hipX, hipY - 26, 78, 114, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let s = 0; s < 7; s++) {
          const sy = hipY - 82 + s * 22 + Math.sin(params.timeSec * 32 + s * 2.1) * 5;
          const shift = Math.sin(params.timeSec * 42 + s * 2.7) * 20;
          ctx.fillStyle = s % 3 === 0 ? '#ffffff' : agotiAccent;
          ctx.globalAlpha = 0.78;
          ctx.fillRect(hipX - 38 + shift, sy, 76, 3.2);
        }
        for (let q = 0; q < 8; q++) {
          const cycle = (params.timeSec * 0.78 + q / 8) % 1;
          const qx = hipX + (q % 2 === 0 ? -1 : 1) * (32 + (q % 4) * 10);
          const qy = hipY + 52 - cycle * 150;
          ctx.fillStyle = q % 3 === 0 ? '#09090b' : agotiAccent;
          ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.92;
          ctx.fillRect(qx - 4, qy - 4, 8, 8);
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'select_loid_flame': {
        // Dark supernatural smoke + crimson flame + stopped-time ripple
        for (let i = 0; i < 6; i++) {
          const ang = params.timeSec * 1.6 + (i * Math.PI * 2) / 6;
          ctx.fillStyle = `rgba(24, 12, 16, ${0.32 + Math.sin(params.timeSec * 4 + i) * 0.1})`;
          ctx.beginPath();
          ctx.arc(hipX + 46 + Math.cos(ang) * 18, hipY - 46 + Math.sin(ang) * 20, 14, 0, Math.PI * 2);
          ctx.fill();
        }
        const grad = ctx.createRadialGradient(hipX + 46, hipY - 48, 3, hipX + 46, hipY - 48, 28);
        grad.addColorStop(0, 'rgba(254, 202, 202, 0.95)');
        grad.addColorStop(0.5, 'rgba(220, 38, 38, 0.72)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX + 46, hipY - 48, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 26, 78 + Math.sin(params.timeSec * 5) * 6, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'select_sotaku_fire_ice': {
        // Dual fire & ice orb swirling in hand
        const fGrad = ctx.createRadialGradient(hipX + 44, hipY - 46, 3, hipX + 44, hipY - 46, 26);
        fGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        fGrad.addColorStop(0.6, 'rgba(249, 115, 22, 0.65)');
        fGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(hipX + 38, hipY - 48, 24, 0, Math.PI * 2);
        ctx.fill();
        const iGrad = ctx.createRadialGradient(hipX + 52, hipY - 44, 3, hipX + 52, hipY - 44, 26);
        iGrad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
        iGrad.addColorStop(0.6, 'rgba(56, 189, 248, 0.65)');
        iGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = iGrad;
        ctx.beginPath();
        ctx.arc(hipX + 52, hipY - 44, 24, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'select_sotaku_flash': {
        const grad = ctx.createRadialGradient(hipX, hipY - 36, 10, hipX, hipY - 36, 128);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
        grad.addColorStop(0.55, 'rgba(186, 230, 253, 0.42)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 36, 128, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'select_betty_fear': {
        const grad = ctx.createRadialGradient(hipX, hipY - 26, 16, hipX, hipY - 26, 114);
        grad.addColorStop(0, 'rgba(236, 72, 153, 0.42)');
        grad.addColorStop(0.6, 'rgba(88, 28, 135, 0.34)');
        grad.addColorStop(1, 'rgba(9, 5, 14, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 26, 114, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 4; i++) {
          const sx = hipX + Math.sin(params.timeSec * 3.8 + i * 1.7) * 56;
          const sy = hipY - 32 + Math.cos(params.timeSec * 2.9 + i * 2.1) * 44;
          ctx.fillStyle = 'rgba(236, 72, 153, 0.45)';
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'select_chara_resolve': {
        const grad = ctx.createRadialGradient(hipX, hipY - 26, 12, hipX, hipY - 26, 98);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.48)');
        grad.addColorStop(0.65, 'rgba(127, 29, 29, 0.32)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 26, 98, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'select_papyrus_bones': {
        for (let b = 0; b < 5; b++) {
          const ang = params.timeSec * 2.4 + (b * Math.PI * 2) / 5;
          const bx = hipX + Math.cos(ang) * 72;
          const by = hipY - 40 + Math.sin(ang) * 34;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(ang + 0.6);
          ctx.fillStyle = b % 2 === 0 ? '#f8fafc' : '#bae6fd';
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(-11, -3.5, 22, 7, 3);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        break;
      }
      case 'select_shadow_chaos': {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 28, 68 + Math.sin(params.timeSec * 12) * 6, 0, Math.PI * 2);
        ctx.stroke();
        const grad = ctx.createRadialGradient(hipX, hipY - 28, 14, hipX, hipY - 28, 108);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.42)');
        grad.addColorStop(0.65, 'rgba(153, 27, 27, 0.24)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 28, 108, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'select_exetior_glitch': {
        const grad = ctx.createRadialGradient(hipX, hipY - 28, 16, hipX, hipY - 28, 118);
        grad.addColorStop(0, 'rgba(168, 85, 247, 0.48)');
        grad.addColorStop(0.55, 'rgba(220, 38, 38, 0.26)');
        grad.addColorStop(1, 'rgba(9, 5, 18, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hipX, hipY - 28, 118, 0, Math.PI * 2);
        ctx.fill();
        // Subtle horizontal EXE glitch bars
        ctx.fillStyle = 'rgba(192, 132, 252, 0.42)';
        for (let g = 0; g < 3; g++) {
          const gy = hipY - 72 + ((Math.floor(params.timeSec * 14) + g * 19) % 86);
          const gx = hipX - 42 + Math.sin(params.timeSec * 22 + g * 3) * 18;
          ctx.fillRect(gx, gy, 54, 2.5);
        }
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  // 10. Loid / Exetior / Edd / CoverDP Standard EXE Shield Dome
  const coverdpAnyShield =
    isCoverdp &&
    Boolean(
      params.exeShieldActive ||
        params.lightningShieldActive ||
        params.nightmareShieldActive ||
        params.genocideShieldActive ||
        params.greatShieldActive ||
        params.chaosShieldActive ||
        params.luminousBarrierActive
    );
  if (params.exeShieldActive || coverdpAnyShield) {
    ctx.save();
    const shieldGrad = ctx.createRadialGradient(hipX, hipY - 26, 20, hipX, hipY - 26, 88);
    if (isEdd) {
      shieldGrad.addColorStop(
        0,
        isEddExeSkin ? 'rgba(220, 38, 38, 0.10)' : 'rgba(34, 197, 94, 0.10)'
      );
      shieldGrad.addColorStop(
        0.74,
        isEddExeSkin ? 'rgba(220, 38, 38, 0.30)' : 'rgba(34, 197, 94, 0.30)'
      );
      shieldGrad.addColorStop(1, 'rgba(15, 23, 20, 0.72)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = isEddExeSkin ? '#ef4444' : '#22c55e';
    } else if (isPikaLoli) {
      // PikaLoli Crimson Pixel Shield (universal EXE Shield visual: crimson-pink digital aura + broken pixel lines)
      shieldGrad.addColorStop(0, 'rgba(225, 29, 72, 0.12)');
      shieldGrad.addColorStop(0.7, 'rgba(236, 72, 153, 0.28)');
      shieldGrad.addColorStop(1, 'rgba(136, 19, 55, 0.72)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 66, 94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Broken pixel lines around the shield rim
      for (let i = 0; i < 8; i++) {
        const ang = params.timeSec * 3.8 + (i * Math.PI * 2) / 8;
        const px = hipX + Math.cos(ang) * 68;
        const py = hipY - 26 + Math.sin(ang) * 94;
        ctx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#f472b6';
        ctx.fillRect(px - 6, py - 2.5, 12, 5);
      }
      ctx.restore();
      // Prevent falling through to default ellipse stroke
    } else if (isGirlfriend) {
      // Girlfriend Universal EXE Shield: Crimson & Black Infernal Aura + dark drifting particles
      shieldGrad.addColorStop(0, 'rgba(220, 38, 38, 0.14)');
      shieldGrad.addColorStop(0.68, 'rgba(127, 29, 29, 0.34)');
      shieldGrad.addColorStop(1, 'rgba(10, 4, 8, 0.82)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 66, 94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const ang = params.timeSec * 3.4 + (i * Math.PI * 2) / 8;
        const px = hipX + Math.cos(ang) * 68;
        const py = hipY - 26 + Math.sin(ang) * 94;
        ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#09090b';
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(px, py - 5);
        ctx.lineTo(px + 4, py);
        ctx.lineTo(px, py + 5);
        ctx.lineTo(px - 4, py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else if (isBoyfriend) {
      // Boyfriend Universal EXE Shield: form-adapted aura dome (normal = Sonic Blue)
      const sStroke = bfAccentHex;
      shieldGrad.addColorStop(
        0,
        isBfSuper
          ? 'rgba(250, 204, 21, 0.14)'
          : isBfPsycho || isBfDemon
            ? 'rgba(239, 68, 68, 0.14)'
            : isBfElectricNeo
              ? 'rgba(34, 211, 238, 0.14)'
              : 'rgba(56, 189, 248, 0.14)'
      );
      shieldGrad.addColorStop(
        0.7,
        isBfSuper
          ? 'rgba(250, 204, 21, 0.32)'
          : isBfPsycho || isBfDemon
            ? 'rgba(147, 51, 234, 0.32)'
            : isBfElectricNeo
              ? 'rgba(59, 130, 246, 0.32)'
              : 'rgba(2, 132, 199, 0.30)'
      );
      shieldGrad.addColorStop(1, 'rgba(9, 13, 24, 0.78)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = sStroke;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 66, 94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = params.timeSec * 3.6 + (i * Math.PI * 2) / 6;
        const px = hipX + Math.cos(ang) * 68;
        const py = hipY - 26 + Math.sin(ang) * 94;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, 3.8, -0.9, 0.9);
        ctx.stroke();
      }
      ctx.restore();
    } else if (isMitori) {
      // Mitori Universal EXE Shield: dark green aura dome matching True Form energy
      shieldGrad.addColorStop(0, 'rgba(34, 197, 94, 0.12)');
      shieldGrad.addColorStop(0.75, 'rgba(21, 128, 61, 0.34)');
      shieldGrad.addColorStop(1, 'rgba(9, 13, 24, 0.78)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = '#22c55e';
    } else if (isDillaw) {
      // Dillaw Universal EXE Shield: golden electrical aura dome
      shieldGrad.addColorStop(0, 'rgba(254, 240, 138, 0.18)');
      shieldGrad.addColorStop(0.75, 'rgba(250, 204, 21, 0.38)');
      shieldGrad.addColorStop(1, 'rgba(66, 32, 6, 0.72)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = '#facc15';
    } else if (isPinku) {
      // Pinku Universal EXE Shield: dark-rose shadow dome with sweeping silk arcs & floating crimson petals
      shieldGrad.addColorStop(0, 'rgba(244, 114, 182, 0.12)');
      shieldGrad.addColorStop(0.75, 'rgba(190, 24, 93, 0.36)');
      shieldGrad.addColorStop(1, 'rgba(76, 5, 25, 0.8)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 66, 94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = params.timeSec * 1.9 + (i * Math.PI * 2) / 6;
        const px = hipX + Math.cos(ang) * 68;
        const py = hipY - 26 + Math.sin(ang) * 94;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + 0.7);
        ctx.fillStyle = i % 2 === 0 ? '#fda4af' : '#be123c';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(4.8, 0, 0, 6);
        ctx.quadraticCurveTo(-4.8, 0, 0, -6);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (isTabi) {
      // Tabi Hollow Rage Shield: obsidian void dome with fractured dark-slate cracks & rising smoke wisps
      shieldGrad.addColorStop(0, 'rgba(39, 39, 42, 0.18)');
      shieldGrad.addColorStop(0.72, 'rgba(24, 24, 27, 0.48)');
      shieldGrad.addColorStop(1, 'rgba(9, 9, 11, 0.9)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 66, 94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 1.4;
      for (let c = 0; c < 4; c++) {
        const ang = params.timeSec * 0.4 + c * (Math.PI / 2) + 0.35;
        const rx = hipX + Math.cos(ang) * 66;
        const ry = hipY - 26 + Math.sin(ang) * 94;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(hipX + Math.cos(ang + 0.16) * 48, hipY - 26 + Math.sin(ang + 0.16) * 70);
        ctx.lineTo(hipX + Math.cos(ang - 0.1) * 34, hipY - 26 + Math.sin(ang - 0.1) * 48);
        ctx.stroke();
      }
      ctx.restore();
    } else if (isAgoti) {
      // Agoti Broken Reality Shield: dark digital Void barrier + VHS static rings & crimson/emerald digital fragment shards
      shieldGrad.addColorStop(0, 'rgba(9, 9, 11, 0.22)');
      shieldGrad.addColorStop(0.7, isAgotiGreen ? 'rgba(30, 160, 85, 0.42)' : 'rgba(192, 43, 48, 0.44)');
      shieldGrad.addColorStop(1, 'rgba(9, 9, 11, 0.88)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = agotiAccent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 68, 96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let s = 0; s < 6; s++) {
        const sy = hipY - 76 + s * 20;
        const shift = Math.sin(params.timeSec * 32 + s * 2.4) * 14;
        ctx.fillStyle = s % 2 === 0 ? agotiAccent : '#ffffff';
        ctx.globalAlpha = 0.68;
        ctx.fillRect(hipX - 46 + shift, sy, 92, 2.4);
      }
      ctx.globalAlpha = 0.9;
      for (let q = 0; q < 6; q++) {
        const ang = params.timeSec * 1.1 + (q * Math.PI) / 3;
        const rx = hipX + Math.cos(ang) * 68;
        const ry = hipY - 26 + Math.sin(ang) * 96;
        ctx.fillStyle = q % 2 === 0 ? '#09090b' : agotiAccent;
        ctx.fillRect(rx - 5, ry - 5, 10, 10);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(rx - 5, ry - 5, 10, 10);
      }
      ctx.restore();
    } else if (isCoverdp) {
      // Standard EXE Shield dome in green (always used by CoverDP regardless of mimicked target)
      shieldGrad.addColorStop(0, 'rgba(34, 197, 94, 0.08)');
      shieldGrad.addColorStop(0.75, 'rgba(34, 197, 94, 0.28)');
      shieldGrad.addColorStop(1, 'rgba(5, 46, 22, 0.72)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = '#22c55e';
    } else {
      shieldGrad.addColorStop(0, 'rgba(220, 38, 38, 0.08)');
      shieldGrad.addColorStop(0.75, 'rgba(220, 38, 38, 0.28)');
      shieldGrad.addColorStop(1, 'rgba(24, 24, 27, 0.72)');
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = '#ef4444';
    }
    if (!isPikaLoli && !isGirlfriend && !isBoyfriend && !isPinku && !isTabi && !isAgoti) {
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY - 26, 66, 94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // 10a-ii. Shadow's 7 Classic Chaos Emeralds 3D Orbiting Transformation Sequence!
  if (isShadow && params.animState === 'awakening') {
    const emeraldColors = [
      '#22c55e', // Green
      '#ef4444', // Red
      '#2563eb', // Blue
      '#22d3ee', // Cyan
      '#facc15', // Yellow
      '#9333ea', // Purple
      '#f8fafc', // White
    ];
    const prog = clamp01(params.stateProgress);
    const orbitR = prog < 0.72 ? lerp(40, 86, prog / 0.72) : lerp(86, 10, (prog - 0.72) / 0.28);
    const orbitRy = orbitR * 0.34;
    const centerY = hipY - 34;
    const spin = prog * Math.PI * 4.5 + params.timeSec * 3.0;
    const emeralds = emeraldColors
      .map((col, idx) => {
        const ang = spin + (idx * Math.PI * 2) / 7;
        const depth = Math.sin(ang); // -1 back .. +1 front
        return {
          col,
          x: hipX + Math.cos(ang) * orbitR,
          y: centerY + depth * orbitRy,
          scale: 0.78 + depth * 0.24,
          alpha: Math.min(1, prog * 5 + 0.25),
          depth,
        };
      })
      .sort((a, b) => a.depth - b.depth);

    ctx.save();
    for (const em of emeralds) {
      ctx.globalAlpha = em.alpha;
      ctx.fillStyle = em.col;
      ctx.shadowColor = em.col;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      const sz = 10 * em.scale;
      ctx.beginPath();
      ctx.moveTo(em.x, em.y - sz * 1.15);
      ctx.lineTo(em.x + sz * 0.9, em.y - sz * 0.25);
      ctx.lineTo(em.x + sz * 0.58, em.y + sz * 0.9);
      ctx.lineTo(em.x - sz * 0.58, em.y + sz * 0.9);
      ctx.lineTo(em.x - sz * 0.9, em.y - sz * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (prog >= 0.7) {
      const burstK = (prog - 0.7) / 0.3;
      const bGrad = ctx.createRadialGradient(hipX, centerY, 4, hipX, centerY, 42 + burstK * 92);
      bGrad.addColorStop(0, `rgba(254, 249, 195, ${0.95 * (1 - burstK * 0.4)})`);
      bGrad.addColorStop(0.5, `rgba(250, 204, 21, ${0.65 * (1 - burstK * 0.5)})`);
      bGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(hipX, centerY, 42 + burstK * 92, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 10b. Sotaku Lightning Shield Dome (crackling electric-cyan & gold arcs)
  if (!isCoverdp && params.lightningShieldActive) {
    ctx.save();
    const ltGrad = ctx.createRadialGradient(hipX, hipY - 26, 18, hipX, hipY - 26, 92);
    ltGrad.addColorStop(0, 'rgba(56, 189, 248, 0.06)');
    ltGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.25)');
    ltGrad.addColorStop(1, 'rgba(250, 204, 21, 0.56)');
    ctx.fillStyle = ltGrad;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 26, 68, 96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Jagged orbiting lightning bolts around the barrier rim
    for (let b = 0; b < 5; b++) {
      const a0 = params.timeSec * 4.4 + (b * Math.PI * 2) / 5;
      const aMid = a0 + 0.34;
      const aEnd = a0 + 0.68;
      const x0 = hipX + Math.cos(a0) * 68;
      const y0 = hipY - 26 + Math.sin(a0) * 96;
      const x1 = hipX + Math.cos(aMid) * 58;
      const y1 = hipY - 26 + Math.sin(aMid) * 84;
      const x2 = hipX + Math.cos(aEnd) * 70;
      const y2 = hipY - 26 + Math.sin(aEnd) * 98;
      ctx.strokeStyle = b % 2 === 0 ? '#fef08a' : '#7dd3fc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 10c. Betty Noire Nightmare Shield Dome (obsidian-pink fear barrier with orbiting sharp fear thorns)
  if (!isCoverdp && params.nightmareShieldActive) {
    ctx.save();
    const nmGrad = ctx.createRadialGradient(hipX, hipY - 26, 18, hipX, hipY - 26, 94);
    nmGrad.addColorStop(0, 'rgba(236, 72, 153, 0.08)');
    nmGrad.addColorStop(0.68, 'rgba(190, 24, 93, 0.30)');
    nmGrad.addColorStop(1, 'rgba(15, 10, 18, 0.78)');
    ctx.fillStyle = nmGrad;
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 26, 68, 96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner obsidian ring + orbiting jagged pink fear thorns
    ctx.strokeStyle = 'rgba(24, 9, 20, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 26, 60, 86, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 6; s++) {
      const ang = params.timeSec * 3.8 + (s * Math.PI * 2) / 6;
      const sx = hipX + Math.cos(ang) * 69;
      const sy = hipY - 26 + Math.sin(ang) * 97;
      const nx = Math.cos(ang);
      const ny = Math.sin(ang);
      ctx.fillStyle = s % 2 === 0 ? '#f472b6' : '#09090b';
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - ny * 5, sy + nx * 5);
      ctx.lineTo(sx + nx * 13, sy + ny * 13);
      ctx.lineTo(sx + ny * 5, sy - nx * 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 10d. Chara Genocide Shield Dome (obsidian-black & crimson Determination barrier with orbiting red slash shards)
  if (!isCoverdp && params.genocideShieldActive) {
    ctx.save();
    const gsGrad = ctx.createRadialGradient(hipX, hipY - 26, 18, hipX, hipY - 26, 94);
    gsGrad.addColorStop(0, 'rgba(220, 38, 38, 0.08)');
    gsGrad.addColorStop(0.68, 'rgba(185, 28, 28, 0.34)');
    gsGrad.addColorStop(1, 'rgba(9, 9, 11, 0.82)');
    ctx.fillStyle = gsGrad;
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 26, 68, 96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(254, 202, 202, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 26, 58, 84, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 6; s++) {
      const ang = params.timeSec * 4.2 + (s * Math.PI * 2) / 6;
      const sx = hipX + Math.cos(ang) * 69;
      const sy = hipY - 26 + Math.sin(ang) * 97;
      ctx.strokeStyle = s % 2 === 0 ? '#ef4444' : '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx - Math.sin(ang) * 8, sy + Math.cos(ang) * 8);
      ctx.lineTo(sx + Math.sin(ang) * 8, sy - Math.cos(ang) * 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 10e. Papyrus Great Shield Dome (golden-orange & bone-white barrier with orbiting protective bones)
  if (!isCoverdp && params.greatShieldActive) {
    ctx.save();
    const grGrad = ctx.createRadialGradient(hipX, hipY - 26, 18, hipX, hipY - 26, 94);
    grGrad.addColorStop(0, 'rgba(251, 146, 60, 0.10)');
    grGrad.addColorStop(0.68, 'rgba(234, 88, 12, 0.30)');
    grGrad.addColorStop(1, 'rgba(254, 240, 138, 0.65)');
    ctx.fillStyle = grGrad;
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 26, 68, 98, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 26, 59, 86, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 5; s++) {
      const ang = params.timeSec * 3.8 + (s * Math.PI * 2) / 5;
      const sx = hipX + Math.cos(ang) * 69;
      const sy = hipY - 26 + Math.sin(ang) * 98;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang + Math.PI / 2);
      ctx.fillStyle = '#f8f5ec';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-9, -3, 18, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // 10f. Shadow Chaos Shield Dome / Chaos Counter Aura
  if (!isCoverdp && (params.chaosShieldActive || params.chaosCounterActive)) {
    ctx.save();
    const isCnt = Boolean(params.chaosCounterActive && !params.chaosShieldActive);
    const chGrad = ctx.createRadialGradient(hipX, hipY - 24, 16, hipX, hipY - 24, 92);
    chGrad.addColorStop(0, isCnt ? 'rgba(250, 204, 21, 0.14)' : 'rgba(220, 38, 38, 0.12)');
    chGrad.addColorStop(0.7, isCnt ? 'rgba(250, 204, 21, 0.34)' : 'rgba(185, 28, 28, 0.34)');
    chGrad.addColorStop(1, isCnt ? 'rgba(255, 255, 255, 0.72)' : 'rgba(250, 204, 21, 0.65)');
    ctx.fillStyle = chGrad;
    ctx.strokeStyle = isCnt ? '#facc15' : '#ef4444';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 24, 64, 90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let s = 0; s < 4; s++) {
      const ang = params.timeSec * 5.2 + (s * Math.PI) / 2;
      const sx = hipX + Math.cos(ang) * 64;
      const sy = hipY - 24 + Math.sin(ang) * 88;
      ctx.fillStyle = isCnt ? '#fef08a' : '#facc15';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 11. Sotaku Luminous Barrier / Light Counter Aura
  if (!isCoverdp && (params.luminousBarrierActive || params.lightCounterActive)) {
    ctx.save();
    ctx.strokeStyle = params.lightCounterActive ? '#fef08a' : '#facc15';
    ctx.fillStyle = params.lightCounterActive
      ? 'rgba(254, 240, 138, 0.28)'
      : 'rgba(250, 204, 21, 0.18)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(hipX, hipY - 26, 68, 92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 11b. Temporal Lock Freeze Overlay (spinning violet-crimson clock seals + stasis aura)
  if (params.frozenType === 'temporal') {
    ctx.save();
    const lockY = hipY - 28;
    ctx.fillStyle = 'rgba(168, 85, 247, 0.24)';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(hipX, lockY, 54, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner rotating clock ring & hands
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(hipX, lockY, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hipX, lockY);
    ctx.lineTo(hipX + Math.cos(params.timeSec * 0.4) * 24, lockY + Math.sin(params.timeSec * 0.4) * 24);
    ctx.moveTo(hipX, lockY);
    ctx.lineTo(hipX, lockY - 20);
    ctx.stroke();
    ctx.restore();
  }

  // 11b-ii. Chaos Control Stasis Overlay (opponent remains fully colored, crisp monochrome clock-ring indicator)
  if (params.frozenType === 'chaos') {
    ctx.save();
    const lockY = hipY - 26;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(hipX, lockY, 56, 84, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(hipX, lockY, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 11c. Absolute Frost Freeze Overlay (translucent jagged ice crystals encasing defender)
  if (params.frozenType === 'frost') {
    ctx.save();
    const iceBottom = groundY + 4;
    const iceTop = shoulderY - 46;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hipX - 42, iceBottom);
    ctx.lineTo(hipX - 50, hipY - 12);
    ctx.lineTo(hipX - 30, iceTop + 14);
    ctx.lineTo(hipX + 2, iceTop - 10);
    ctx.lineTo(hipX + 36, iceTop + 16);
    ctx.lineTo(hipX + 52, hipY - 8);
    ctx.lineTo(hipX + 42, iceBottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Facet highlights
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(hipX - 28, iceBottom - 10);
    ctx.lineTo(hipX + 2, iceTop + 8);
    ctx.lineTo(hipX + 26, iceBottom - 18);
    ctx.stroke();
    ctx.restore();
  }

  // 12. Hit flash
  if (params.hitFlash) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}
