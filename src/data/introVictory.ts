import { SfxId } from '../services/audioService';
import { CharacterId, SkinId } from '../types/game';

export interface IntroCue {
  t: number; // 0..1 normalized intro progress
  sfx: SfxId;
  actor?: CharacterId;
}

export interface StandardIntroDef {
  id: string;
  characterId: CharacterId;
  durationSec: number;
  cues: IntroCue[];
  quote?: string;
  speakerName?: string;
  accentColor?: string;
}

export interface SpecialIntroDialogueStep {
  speaker: CharacterId;
  speakerName: string;
  accentColor: string;
  startT: number;
  endT: number;
  text: string;
}

export interface SpecialIntroDef {
  id: string;
  characters: [CharacterId, CharacterId];
  durationSec: number;
  dialogue: SpecialIntroDialogueStep[];
  cues: IntroCue[];
  skinCondition?: (skins: Partial<Record<CharacterId, SkinId>>) => boolean;
}

export interface VictoryAnimationDef {
  id: string;
  characterId: CharacterId;
  title: string;
  quote: string;
  durationSec: number;
  cues: IntroCue[];
}

export const STANDARD_INTROS: Record<CharacterId, StandardIntroDef> = {
  loid: {
    id: 'loid_std',
    characterId: 'loid',
    durationSec: 3.2,
    cues: [{ t: 0.5, sfx: 'special' }],
  },
  sotaku: {
    id: 'sotaku_std',
    characterId: 'sotaku',
    durationSec: 3.2,
    cues: [
      { t: 0.22, sfx: 'sword_slash' },
      { t: 0.54, sfx: 'projectile_light' },
    ],
  },
  betty: {
    id: 'betty_std',
    characterId: 'betty',
    durationSec: 3.4,
    cues: [
      { t: 0.08, sfx: 'fear_magic' },
      { t: 0.65, sfx: 'scythe_slash' },
    ],
  },
  chara: {
    id: 'chara_std',
    characterId: 'chara',
    durationSec: 3.4,
    cues: [{ t: 0.52, sfx: 'determination_burst' }],
  },
  papyrus: {
    id: 'papyrus_std',
    characterId: 'papyrus',
    durationSec: 3.4,
    cues: [
      { t: 0.2, sfx: 'bone_summon' },
      { t: 0.58, sfx: 'special' },
    ],
  },
  shadow: {
    id: 'shadow_std',
    characterId: 'shadow',
    durationSec: 3.4,
    quote: "I'm the Ultimate Life Form.",
    speakerName: 'Shadow',
    accentColor: '#ef4444',
    cues: [
      { t: 0.14, sfx: 'chaos_snap' },
      { t: 0.58, sfx: 'chaos_spear' },
    ],
  },
  exetior: {
    id: 'exetior_std',
    characterId: 'exetior',
    durationSec: 3.5,
    quote: 'Know your place.',
    speakerName: 'Exetior',
    accentColor: '#a855f7',
    cues: [
      { t: 0.18, sfx: 'cosmic_rift' },
      { t: 0.68, sfx: 'cosmic_sphere' },
    ],
  },
  edd: {
    id: 'edd_std',
    characterId: 'edd',
    durationSec: 3.3,
    cues: [
      { t: 0.34, sfx: 'ui_confirm' },
      { t: 0.72, sfx: 'light_hit' },
    ],
  },
  tom: {
    id: 'tom_std',
    characterId: 'tom',
    durationSec: 3.3,
    cues: [
      { t: 0.32, sfx: 'block' },
      { t: 0.72, sfx: 'heavy_hit' },
    ],
  },
  matt: {
    id: 'matt_std',
    characterId: 'matt',
    durationSec: 3.4,
    quote: 'Time to shine.',
    speakerName: 'Matt',
    accentColor: '#a855f7',
    cues: [
      { t: 0.28, sfx: 'ui_confirm' },
      { t: 0.72, sfx: 'light_hit' },
    ],
  },
  tord: {
    id: 'tord_std',
    characterId: 'tord',
    durationSec: 3.5,
    quote: "Let's get this over with.",
    speakerName: 'Tord',
    accentColor: '#dc2626',
    cues: [
      { t: 0.34, sfx: 'block' },
      { t: 0.68, sfx: 'ui_confirm' },
    ],
  },
  pikaloli: {
    id: 'pikaloli_std',
    characterId: 'pikaloli',
    durationSec: 3.3,
    quote: "Ready to play? Let's go!",
    speakerName: 'PikaLoli',
    accentColor: '#ec4899',
    cues: [
      { t: 0.24, sfx: 'ui_confirm' },
      { t: 0.66, sfx: 'light_hit' },
    ],
  },
  girlfriend: {
    id: 'girlfriend_std',
    characterId: 'girlfriend',
    durationSec: 3.6,
    quote: "Hope you're ready to have some fun!",
    speakerName: 'Girlfriend',
    accentColor: '#dc2626',
    cues: [
      { t: 0.28, sfx: 'ui_confirm' },
      { t: 0.62, sfx: 'projectile_fire' },
    ],
  },
  boyfriend: {
    id: 'boyfriend_std',
    characterId: 'boyfriend',
    durationSec: 3.4,
    quote: 'Beep! Boop!',
    speakerName: 'Boyfriend',
    accentColor: '#38bdf8',
    cues: [
      { t: 0.28, sfx: 'ui_confirm' },
      { t: 0.66, sfx: 'light_hit' },
    ],
  },
  robert: {
    id: 'robert_std',
    characterId: 'robert',
    durationSec: 3.6,
    quote: 'Keep your guard up.',
    speakerName: 'Robert',
    accentColor: '#ef4444',
    cues: [
      { t: 0.26, sfx: 'ui_confirm' },
      { t: 0.56, sfx: 'light_hit' },
    ],
  },
  mitori: {
    id: 'mitori_std',
    characterId: 'mitori',
    durationSec: 3.6,
    quote: 'Hehe... Ready to play?',
    speakerName: 'Mitori',
    accentColor: '#22c55e',
    cues: [
      { t: 0.24, sfx: 'ui_confirm' },
      { t: 0.56, sfx: 'light_hit' },
    ],
  },
  dillaw: {
    id: 'dillaw_std',
    characterId: 'dillaw',
    durationSec: 3.6,
    quote: 'Hey! Ready for a little match?',
    speakerName: 'Dillaw',
    accentColor: '#facc15',
    cues: [
      { t: 0.22, sfx: 'ui_confirm' },
      { t: 0.62, sfx: 'block' },
    ],
  },
  pinku: {
    id: 'pinku_std',
    characterId: 'pinku',
    durationSec: 3.5,
    quote: "Ready? Let's have some fun!",
    speakerName: 'Pinku',
    accentColor: '#f472b6',
    cues: [
      { t: 0.22, sfx: 'ui_confirm' },
      { t: 0.64, sfx: 'ui_confirm' },
    ],
  },
  tabi: {
    id: 'tabi_std',
    characterId: 'tabi',
    durationSec: 3.5,
    quote: "Let's get this over with.",
    speakerName: 'Tabi',
    accentColor: '#64748b',
    cues: [
      { t: 0.22, sfx: 'ui_confirm' },
      { t: 0.66, sfx: 'block' },
    ],
  },
  agoti: {
    id: 'agoti_std',
    characterId: 'agoti',
    durationSec: 3.5,
    quote: "Well, look who's trapped with me.",
    speakerName: 'Agoti',
    accentColor: '#c02b30',
    cues: [
      { t: 0.2, sfx: 'ui_confirm' },
      { t: 0.66, sfx: 'projectile_fire' },
    ],
  },
  coverdp: {
    id: 'coverdp_std',
    characterId: 'coverdp',
    durationSec: 3.5,
    quote: "Alright. Let's see what you've got.",
    speakerName: 'CoverDP',
    accentColor: '#22c55e',
    cues: [
      { t: 0.22, sfx: 'ui_confirm' },
      { t: 0.64, sfx: 'block' },
    ],
  },
};

export const PINKU_YANGIRE_INTRO: StandardIntroDef = {
  id: 'pinku_yangire_intro',
  characterId: 'pinku',
  durationSec: 3.8,
  quote: "You should've stayed away.",
  speakerName: 'Pinku',
  accentColor: '#dc2626',
  cues: [
    { t: 0.28, sfx: 'awakening' },
    { t: 0.68, sfx: 'knife_slash' },
  ],
};

export const TABI_GENOCIDE_INTRO: StandardIntroDef = {
  id: 'tabi_genocide_intro',
  characterId: 'tabi',
  durationSec: 3.8,
  quote: "You won't walk away this time.",
  speakerName: 'Tabi',
  accentColor: '#09090b',
  cues: [
    { t: 0.26, sfx: 'awakening' },
    { t: 0.68, sfx: 'knife_slash' },
  ],
};

export const AGOTI_VOID_INTRO: StandardIntroDef = {
  id: 'agoti_void_intro',
  characterId: 'agoti',
  durationSec: 3.8,
  quote: "Let's make this interesting.",
  speakerName: 'Agoti',
  accentColor: '#c02b30',
  cues: [
    { t: 0.24, sfx: 'awakening' },
    { t: 0.68, sfx: 'projectile_fire' },
  ],
};

export const SPECIAL_INTROS: SpecialIntroDef[] = [
  {
    id: 'loid_sotaku',
    characters: ['loid', 'sotaku'],
    durationSec: 5.8,
    dialogue: [
      {
        speaker: 'sotaku',
        speakerName: 'Sotaku',
        accentColor: '#facc15',
        startT: 0.14,
        endT: 0.41,
        text: "Come on, big brother! Don't disappoint me!",
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.41,
        endT: 0.62,
        text: "You're the one who asked for this.",
      },
      {
        speaker: 'sotaku',
        speakerName: 'Sotaku',
        accentColor: '#facc15',
        startT: 0.62,
        endT: 0.80,
        text: 'Then try to keep up!',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.80,
        endT: 0.94,
        text: 'Sure.',
      },
    ],
    cues: [
      { t: 0.18, sfx: 'sword_slash', actor: 'sotaku' },
      { t: 0.63, sfx: 'projectile_light', actor: 'sotaku' },
    ],
  },
  {
    id: 'betty_chara',
    characters: ['betty', 'chara'],
    durationSec: 6.0,
    dialogue: [
      {
        speaker: 'betty',
        speakerName: 'Betty Noire',
        accentColor: '#f472b6',
        startT: 0.14,
        endT: 0.40,
        text: 'Ready to lose, Chara?',
      },
      {
        speaker: 'chara',
        speakerName: 'Chara Dreemurr',
        accentColor: '#dc2626',
        startT: 0.40,
        endT: 0.60,
        text: 'Keep dreaming.',
      },
      {
        speaker: 'betty',
        speakerName: 'Betty Noire',
        accentColor: '#f472b6',
        startT: 0.60,
        endT: 0.79,
        text: 'Oh, I like that confidence!',
      },
      {
        speaker: 'chara',
        speakerName: 'Chara Dreemurr',
        accentColor: '#dc2626',
        startT: 0.79,
        endT: 0.94,
        text: "Let's see what you've got.",
      },
    ],
    cues: [
      { t: 0.06, sfx: 'fear_magic', actor: 'betty' },
      { t: 0.46, sfx: 'scythe_slash', actor: 'betty' },
      { t: 0.79, sfx: 'determination_burst', actor: 'chara' },
    ],
  },
  {
    id: 'papyrus_loid',
    characters: ['papyrus', 'loid'],
    durationSec: 5.8,
    dialogue: [
      {
        speaker: 'papyrus',
        speakerName: 'Papyrus',
        accentColor: '#fb923c',
        startT: 0.1,
        endT: 0.36,
        text: 'NYEH HEH HEH! THE GREAT PAPYRUS IS READY!',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.36,
        endT: 0.57,
        text: 'Try not to make too much noise.',
      },
      {
        speaker: 'papyrus',
        speakerName: 'Papyrus',
        accentColor: '#fb923c',
        startT: 0.57,
        endT: 0.79,
        text: 'NOISE IS THE SOUND OF GREATNESS!',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.79,
        endT: 0.95,
        text: 'Just start the fight.',
      },
    ],
    cues: [
      { t: 0.14, sfx: 'bone_summon', actor: 'papyrus' },
      { t: 0.62, sfx: 'special', actor: 'papyrus' },
    ],
  },
  {
    id: 'papyrus_sotaku',
    characters: ['papyrus', 'sotaku'],
    durationSec: 6.4,
    dialogue: [
      {
        speaker: 'papyrus',
        speakerName: 'Papyrus',
        accentColor: '#fb923c',
        startT: 0.08,
        endT: 0.31,
        text: 'NYEH HEH HEH! WITNESS THE GREAT PAPYRUS!',
      },
      {
        speaker: 'sotaku',
        speakerName: 'Sotaku',
        accentColor: '#facc15',
        startT: 0.31,
        endT: 0.49,
        text: "You're certainly enthusiastic.",
      },
      {
        speaker: 'papyrus',
        speakerName: 'Papyrus',
        accentColor: '#fb923c',
        startT: 0.49,
        endT: 0.7,
        text: 'ENTHUSIASM IS A REQUIREMENT FOR GREATNESS!',
      },
      {
        speaker: 'sotaku',
        speakerName: 'Sotaku',
        accentColor: '#facc15',
        startT: 0.7,
        endT: 0.85,
        text: "Then let's see that greatness in action.",
      },
      {
        speaker: 'papyrus',
        speakerName: 'Papyrus',
        accentColor: '#fb923c',
        startT: 0.85,
        endT: 0.97,
        text: 'PREPARE YOURSELF!',
      },
    ],
    cues: [
      { t: 0.12, sfx: 'bone_summon', actor: 'papyrus' },
      { t: 0.72, sfx: 'sword_slash', actor: 'sotaku' },
      { t: 0.86, sfx: 'special', actor: 'papyrus' },
    ],
  },
  {
    id: 'papyrus_betty',
    characters: ['papyrus', 'betty'],
    durationSec: 6.5,
    dialogue: [
      {
        speaker: 'papyrus',
        speakerName: 'Papyrus',
        accentColor: '#fb923c',
        startT: 0.08,
        endT: 0.32,
        text: 'NYEH HEH HEH! THE GREAT PAPYRUS SHALL DEFEAT YOU!',
      },
      {
        speaker: 'betty',
        speakerName: 'Betty Noire',
        accentColor: '#f472b6',
        startT: 0.32,
        endT: 0.49,
        text: "Oh? That's adorable.",
      },
      {
        speaker: 'papyrus',
        speakerName: 'Papyrus',
        accentColor: '#fb923c',
        startT: 0.49,
        endT: 0.7,
        text: 'ADORABLE? I AM A FORMIDABLE WARRIOR!',
      },
      {
        speaker: 'betty',
        speakerName: 'Betty Noire',
        accentColor: '#f472b6',
        startT: 0.7,
        endT: 0.85,
        text: 'Let\'s see how formidable you really are.',
      },
      {
        speaker: 'papyrus',
        speakerName: 'Papyrus',
        accentColor: '#fb923c',
        startT: 0.85,
        endT: 0.97,
        text: 'PREPARE TO BE AMAZED!',
      },
    ],
    cues: [
      { t: 0.12, sfx: 'bone_summon', actor: 'papyrus' },
      { t: 0.36, sfx: 'fear_magic', actor: 'betty' },
      { t: 0.86, sfx: 'special', actor: 'papyrus' },
    ],
  },
  {
    id: 'shadow_loid',
    characters: ['shadow', 'loid'],
    durationSec: 6.0,
    dialogue: [
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.1,
        endT: 0.35,
        text: "So you're the leader of the Psychos.",
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#dc2626',
        startT: 0.35,
        endT: 0.56,
        text: "And you're the Ultimate Life Form.",
      },
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.56,
        endT: 0.78,
        text: "Hmph. Let's see if you can back that up.",
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#dc2626',
        startT: 0.78,
        endT: 0.96,
        text: 'I was about to ask you the same thing.',
      },
    ],
    cues: [
      { t: 0.12, sfx: 'chaos_snap', actor: 'shadow' },
      { t: 0.62, sfx: 'chaos_spear', actor: 'shadow' },
    ],
  },
  {
    id: 'shadow_sotaku',
    characters: ['shadow', 'sotaku'],
    durationSec: 6.0,
    dialogue: [
      {
        speaker: 'sotaku',
        speakerName: 'Sotaku',
        accentColor: '#facc15',
        startT: 0.1,
        endT: 0.35,
        text: "You're pretty serious for a hedgehog.",
      },
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.35,
        endT: 0.58,
        text: "And you're pretty talkative for a ninja.",
      },
      {
        speaker: 'sotaku',
        speakerName: 'Sotaku',
        accentColor: '#facc15',
        startT: 0.58,
        endT: 0.8,
        text: "Heh. Let's see how fast you really are!",
      },
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.8,
        endT: 0.96,
        text: "Don't blink.",
      },
    ],
    cues: [
      { t: 0.16, sfx: 'sword_slash', actor: 'sotaku' },
      { t: 0.81, sfx: 'chaos_snap', actor: 'shadow' },
    ],
  },
  {
    id: 'shadow_betty',
    characters: ['shadow', 'betty'],
    durationSec: 7.2,
    dialogue: [
      {
        speaker: 'betty',
        speakerName: 'Betty Noire',
        accentColor: '#f472b6',
        startT: 0.08,
        endT: 0.25,
        text: 'Your Chaos Energy is fascinating.',
      },
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.25,
        endT: 0.42,
        text: 'Your magic has an unusual presence.',
      },
      {
        speaker: 'betty',
        speakerName: 'Betty Noire',
        accentColor: '#f472b6',
        startT: 0.42,
        endT: 0.6,
        text: 'Then how about we find out whose power is stronger?',
      },
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.6,
        endT: 0.76,
        text: 'Hmph. I was planning to do exactly that.',
      },
      {
        speaker: 'betty',
        speakerName: 'Betty Noire',
        accentColor: '#f472b6',
        startT: 0.76,
        endT: 0.9,
        text: "Excellent. Let's give them a proper demonstration!",
      },
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.9,
        endT: 0.98,
        text: "Don't hold back.",
      },
    ],
    cues: [
      { t: 0.1, sfx: 'fear_magic', actor: 'betty' },
      { t: 0.28, sfx: 'chaos_spear', actor: 'shadow' },
      { t: 0.88, sfx: 'chaos_snap', actor: 'shadow' },
    ],
  },
  {
    id: 'exetior_shadow',
    characters: ['exetior', 'shadow'],
    durationSec: 6.2,
    dialogue: [
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.08,
        endT: 0.36,
        text: "You're a demon who took Sonic's body?",
      },
      {
        speaker: 'exetior',
        speakerName: 'Exetior',
        accentColor: '#a855f7',
        startT: 0.36,
        endT: 0.78,
        text: "I'm the Highest who created Mobius, and I want to protect it.",
      },
      {
        speaker: 'shadow',
        speakerName: 'Shadow',
        accentColor: '#ef4444',
        startT: 0.78,
        endT: 0.96,
        text: 'Prove it.',
      },
    ],
    cues: [
      { t: 0.28, sfx: 'cosmic_rift', actor: 'exetior' },
      { t: 0.64, sfx: 'chaos_spear', actor: 'shadow' },
      { t: 0.8, sfx: 'cosmic_sphere', actor: 'exetior' },
    ],
  },
  {
    id: 'exetior_loid',
    characters: ['exetior', 'loid'],
    durationSec: 6.4,
    dialogue: [
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.08,
        endT: 0.35,
        text: 'Still keeping the whole universe on your shoulders, huh?',
      },
      {
        speaker: 'exetior',
        speakerName: 'Exetior',
        accentColor: '#a855f7',
        startT: 0.35,
        endT: 0.52,
        text: 'Someone has to.',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.52,
        endT: 0.78,
        text: "Good thing you don't have to do it alone.",
      },
      {
        speaker: 'exetior',
        speakerName: 'Exetior',
        accentColor: '#a855f7',
        startT: 0.78,
        endT: 0.97,
        text: "That's why I trust you, Loid.",
      },
    ],
    cues: [
      { t: 0.62, sfx: 'ui_confirm', actor: 'loid' },
      { t: 0.64, sfx: 'cosmic_sphere', actor: 'exetior' },
    ],
  },
  {
    id: 'edd_loid',
    characters: ['edd', 'loid'],
    durationSec: 6.4,
    dialogue: [
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.08,
        endT: 0.36,
        text: "Edd. I still haven't forgotten what you did for me.",
      },
      {
        speaker: 'edd',
        speakerName: 'Edd',
        accentColor: '#22c55e',
        startT: 0.36,
        endT: 0.60,
        text: "You don't owe me anything, Loid.",
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.60,
        endT: 0.80,
        text: "That's not how I see it. Let's make this a serious fight.",
      },
      {
        speaker: 'edd',
        speakerName: 'Edd',
        accentColor: '#22c55e',
        startT: 0.80,
        endT: 0.96,
        text: "Wouldn't expect anything less.",
      },
    ],
    cues: [
      { t: 0.34, sfx: 'ui_confirm', actor: 'loid' },
      { t: 0.78, sfx: 'light_hit', actor: 'edd' },
    ],
  },
  {
    id: 'tom_loid',
    characters: ['tom', 'loid'],
    durationSec: 5.6,
    dialogue: [
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.14,
        endT: 0.44,
        text: 'Tom.',
      },
      {
        speaker: 'tom',
        speakerName: 'Tom',
        accentColor: '#3b82f6',
        startT: 0.46,
        endT: 0.78,
        text: 'Loid.',
      },
    ],
    cues: [
      { t: 0.28, sfx: 'ui_confirm', actor: 'loid' },
      { t: 0.64, sfx: 'block', actor: 'tom' },
    ],
  },
  {
    id: 'tom_edd',
    characters: ['tom', 'edd'],
    durationSec: 5.8,
    dialogue: [
      {
        speaker: 'edd',
        speakerName: 'Edd',
        accentColor: '#22c55e',
        startT: 0.12,
        endT: 0.44,
        text: 'Ready to keep this serious, Tom?',
      },
      {
        speaker: 'tom',
        speakerName: 'Tom',
        accentColor: '#3b82f6',
        startT: 0.46,
        endT: 0.80,
        text: 'Always.',
      },
    ],
    cues: [
      { t: 0.36, sfx: 'light_hit', actor: 'edd' },
      { t: 0.72, sfx: 'block', actor: 'tom' },
    ],
  },
  {
    id: 'matt_edd',
    characters: ['matt', 'edd'],
    durationSec: 5.6,
    dialogue: [
      {
        speaker: 'matt',
        speakerName: 'Matt',
        accentColor: '#a855f7',
        startT: 0.12,
        endT: 0.46,
        text: 'Ready to get outpaced, Edd?',
      },
      {
        speaker: 'edd',
        speakerName: 'Edd',
        accentColor: '#22c55e',
        startT: 0.48,
        endT: 0.84,
        text: 'Keep dreaming, Matt.',
      },
    ],
    cues: [
      { t: 0.34, sfx: 'light_hit', actor: 'matt' },
      { t: 0.74, sfx: 'block', actor: 'edd' },
    ],
  },
  {
    id: 'matt_tom',
    characters: ['matt', 'tom'],
    durationSec: 5.6,
    dialogue: [
      {
        speaker: 'matt',
        speakerName: 'Matt',
        accentColor: '#a855f7',
        startT: 0.12,
        endT: 0.46,
        text: "Let's see if you can keep up.",
      },
      {
        speaker: 'tom',
        speakerName: 'Tom',
        accentColor: '#3b82f6',
        startT: 0.48,
        endT: 0.84,
        text: 'Try not to embarrass yourself.',
      },
    ],
    cues: [
      { t: 0.34, sfx: 'light_hit', actor: 'matt' },
      { t: 0.72, sfx: 'heavy_hit', actor: 'tom' },
    ],
  },
  {
    id: 'matt_loid',
    characters: ['matt', 'loid'],
    durationSec: 6.8,
    dialogue: [
      {
        speaker: 'matt',
        speakerName: 'Matt',
        accentColor: '#a855f7',
        startT: 0.08,
        endT: 0.34,
        text: 'Still carrying the whole world on your shoulders?',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.35,
        endT: 0.52,
        text: 'Someone has to.',
      },
      {
        speaker: 'matt',
        speakerName: 'Matt',
        accentColor: '#a855f7',
        startT: 0.53,
        endT: 0.78,
        text: "Good thing you don't have to do it alone.",
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.79,
        endT: 0.96,
        text: "That's why I trust you.",
      },
    ],
    cues: [
      { t: 0.52, sfx: 'block', actor: 'matt' },
      { t: 0.54, sfx: 'ui_confirm', actor: 'loid' },
    ],
  },
  {
    id: 'tord_edd',
    characters: ['tord', 'edd'],
    durationSec: 4.8,
    dialogue: [
      {
        speaker: 'edd',
        speakerName: 'Edd',
        accentColor: '#22c55e',
        startT: 0.14,
        endT: 0.48,
        text: 'Still playing soldier, Tord?',
      },
      {
        speaker: 'tord',
        speakerName: 'Tord',
        accentColor: '#dc2626',
        startT: 0.52,
        endT: 0.88,
        text: 'Still drinking cola, Edd?',
      },
    ],
    cues: [
      { t: 0.24, sfx: 'ui_confirm', actor: 'tord' },
      { t: 0.82, sfx: 'block', actor: 'edd' },
    ],
  },
  {
    id: 'tord_tom',
    characters: ['tord', 'tom'],
    durationSec: 5.0,
    dialogue: [
      {
        speaker: 'tom',
        speakerName: 'Tom',
        accentColor: '#3b82f6',
        startT: 0.14,
        endT: 0.42,
        text: "I don't trust you.",
      },
      {
        speaker: 'tord',
        speakerName: 'Tord',
        accentColor: '#dc2626',
        startT: 0.46,
        endT: 0.88,
        text: "Good. Don't let your guard down.",
      },
    ],
    cues: [
      { t: 0.16, sfx: 'block', actor: 'tom' },
      { t: 0.78, sfx: 'light_hit', actor: 'tom' },
    ],
  },
  {
    id: 'tord_matt',
    characters: ['tord', 'matt'],
    durationSec: 5.0,
    dialogue: [
      {
        speaker: 'matt',
        speakerName: 'Matt',
        accentColor: '#a855f7',
        startT: 0.14,
        endT: 0.48,
        text: 'Try not to damage my face.',
      },
      {
        speaker: 'tord',
        speakerName: 'Tord',
        accentColor: '#dc2626',
        startT: 0.52,
        endT: 0.88,
        text: 'Try not to give me a reason.',
      },
    ],
    cues: [
      { t: 0.18, sfx: 'ui_confirm', actor: 'matt' },
      { t: 0.82, sfx: 'block', actor: 'tord' },
    ],
  },
  {
    id: 'tord_loid',
    characters: ['tord', 'loid'],
    durationSec: 6.4,
    dialogue: [
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.08,
        endT: 0.34,
        text: 'You rely on weapons too much.',
      },
      {
        speaker: 'tord',
        speakerName: 'Tord',
        accentColor: '#dc2626',
        startT: 0.36,
        endT: 0.62,
        text: 'And you rely on power too much.',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.64,
        endT: 0.83,
        text: "Let's see who's right.",
      },
      {
        speaker: 'tord',
        speakerName: 'Tord',
        accentColor: '#dc2626',
        startT: 0.85,
        endT: 0.97,
        text: 'Gladly.',
      },
    ],
    cues: [
      { t: 0.34, sfx: 'block', actor: 'loid' },
      { t: 0.84, sfx: 'ui_confirm', actor: 'tord' },
    ],
  },
  {
    id: 'pikaloli_loid',
    characters: ['pikaloli', 'loid'],
    durationSec: 6.2,
    dialogue: [
      {
        speaker: 'pikaloli',
        speakerName: 'PikaLoli',
        accentColor: '#ec4899',
        startT: 0.08,
        endT: 0.32,
        text: '...Did we meet before?',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.34,
        endT: 0.60,
        text: 'Maybe in your original timeline.',
      },
      {
        speaker: 'pikaloli',
        speakerName: 'PikaLoli',
        accentColor: '#ec4899',
        startT: 0.62,
        endT: 0.74,
        text: 'What?',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.76,
        endT: 0.96,
        text: 'Let me show you what I mean.',
      },
    ],
    cues: [
      { t: 0.36, sfx: 'special', actor: 'loid' },
      { t: 0.78, sfx: 'ui_confirm', actor: 'loid' },
    ],
  },
  {
    id: 'girlfriend_exetior',
    characters: ['girlfriend', 'exetior'],
    durationSec: 7.4,
    dialogue: [
      {
        speaker: 'exetior',
        speakerName: 'Exetior',
        accentColor: '#a855f7',
        startT: 0.06,
        endT: 0.22,
        text: 'Look who do we have here.',
      },
      {
        speaker: 'girlfriend',
        speakerName: 'Girlfriend',
        accentColor: '#dc2626',
        startT: 0.24,
        endT: 0.42,
        text: "Another demon possessing Sonic's body?",
      },
      {
        speaker: 'exetior',
        speakerName: 'Exetior',
        accentColor: '#a855f7',
        startT: 0.44,
        endT: 0.64,
        text: "I'm an Arch demon of sharpness, demon of sharpness!",
      },
      {
        speaker: 'girlfriend',
        speakerName: 'Girlfriend',
        accentColor: '#dc2626',
        startT: 0.66,
        endT: 0.82,
        text: 'So you do know the Dearests origin.',
      },
      {
        speaker: 'exetior',
        speakerName: 'Exetior',
        accentColor: '#a855f7',
        startT: 0.84,
        endT: 0.98,
        text: "Let's see how 'Sharp' are they.",
      },
    ],
    cues: [
      { t: 0.46, sfx: 'cosmic_wave', actor: 'exetior' },
      { t: 0.84, sfx: 'projectile_fire', actor: 'exetior' },
    ],
  },
  {
    id: 'boyfriend_girlfriend',
    characters: ['boyfriend', 'girlfriend'],
    durationSec: 4.8,
    dialogue: [
      {
        speaker: 'girlfriend',
        speakerName: 'Girlfriend',
        accentColor: '#dc2626',
        startT: 0.08,
        endT: 0.36,
        text: 'Ready to make some noise?',
      },
      {
        speaker: 'boyfriend',
        speakerName: 'Boyfriend',
        accentColor: '#38bdf8',
        startT: 0.38,
        endT: 0.6,
        text: 'Beep!',
      },
      {
        speaker: 'girlfriend',
        speakerName: 'Girlfriend',
        accentColor: '#dc2626',
        startT: 0.62,
        endT: 0.92,
        text: "Then show me what you've got!",
      },
    ],
    cues: [
      { t: 0.42, sfx: 'ui_confirm', actor: 'boyfriend' },
      { t: 0.78, sfx: 'light_hit', actor: 'girlfriend' },
    ],
  },
  {
    id: 'robert_mitori',
    characters: ['robert', 'mitori'],
    durationSec: 6.4,
    dialogue: [
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.06,
        endT: 0.24,
        text: 'You still lack concentration, Robert.',
      },
      {
        speaker: 'robert',
        speakerName: 'Robert',
        accentColor: '#ef4444',
        startT: 0.24,
        endT: 0.42,
        text: 'Come on! You know I have the best aim ever!',
      },
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.42,
        endT: 0.60,
        text: "Yet you've lost focus multiple times.",
      },
      {
        speaker: 'robert',
        speakerName: 'Robert',
        accentColor: '#ef4444',
        startT: 0.60,
        endT: 0.78,
        text: "I'm no longer the same, Mitori!",
      },
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.78,
        endT: 0.96,
        text: 'Then come prove me wrong!',
      },
    ],
    cues: [
      { t: 0.20, sfx: 'light_hit', actor: 'mitori' },
      { t: 0.46, sfx: 'ui_confirm', actor: 'robert' },
    ],
  },
  {
    id: 'mitori_loid',
    characters: ['mitori', 'loid'],
    durationSec: 5.8,
    dialogue: [
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.08,
        endT: 0.30,
        text: "You know? I guess joining you wasn't a bad idea.",
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.30,
        endT: 0.52,
        text: 'Glad to hear that from you, Mitori.',
      },
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.52,
        endT: 0.76,
        text: "Don't go soft on me, boss. I want to warm up!",
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.76,
        endT: 0.95,
        text: "You got it! Let's do this!",
      },
    ],
    cues: [
      { t: 0.54, sfx: 'light_hit', actor: 'mitori' },
      { t: 0.78, sfx: 'ui_confirm', actor: 'loid' },
    ],
  },
  {
    id: 'robert_loid',
    characters: ['robert', 'loid'],
    durationSec: 5.2,
    dialogue: [
      {
        speaker: 'robert',
        speakerName: 'Robert',
        accentColor: '#ef4444',
        startT: 0.08,
        endT: 0.36,
        text: 'I owe you so much for freeing us, boss.',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.36,
        endT: 0.64,
        text: 'You owe me nothing but loyalty, Robert.',
      },
      {
        speaker: 'robert',
        speakerName: 'Robert',
        accentColor: '#ef4444',
        startT: 0.64,
        endT: 0.94,
        text: 'Then let me put my words into action!',
      },
    ],
    cues: [
      { t: 0.66, sfx: 'ui_confirm', actor: 'robert' },
    ],
  },
  {
    id: 'dillaw_robert',
    characters: ['dillaw', 'robert'],
    durationSec: 6.0,
    dialogue: [
      {
        speaker: 'dillaw',
        speakerName: 'Dillaw',
        accentColor: '#facc15',
        startT: 0.06,
        endT: 0.28,
        text: 'Never though I would work with the imposters.',
      },
      {
        speaker: 'robert',
        speakerName: 'Robert',
        accentColor: '#ef4444',
        startT: 0.28,
        endT: 0.50,
        text: 'Neither I thought I would work with humans.',
      },
      {
        speaker: 'dillaw',
        speakerName: 'Dillaw',
        accentColor: '#facc15',
        startT: 0.50,
        endT: 0.72,
        text: 'Well, I guess I need a sparing partner.',
      },
      {
        speaker: 'robert',
        speakerName: 'Robert',
        accentColor: '#ef4444',
        startT: 0.72,
        endT: 0.96,
        text: 'Count me in, Dillaw.',
      },
    ],
    cues: [
      { t: 0.26, sfx: 'ui_confirm', actor: 'dillaw' },
      { t: 0.74, sfx: 'ui_confirm', actor: 'robert' },
    ],
  },
  {
    id: 'dillaw_mitori',
    characters: ['dillaw', 'mitori'],
    durationSec: 6.0,
    dialogue: [
      {
        speaker: 'dillaw',
        speakerName: 'Dillaw',
        accentColor: '#facc15',
        startT: 0.06,
        endT: 0.28,
        text: 'You and Robert are together now, huh?',
      },
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.28,
        endT: 0.50,
        text: 'The boss helped in that, he is my fiancee now.',
      },
      {
        speaker: 'dillaw',
        speakerName: 'Dillaw',
        accentColor: '#facc15',
        startT: 0.50,
        endT: 0.72,
        text: 'Loid is really a great person.',
      },
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.72,
        endT: 0.96,
        text: "Let's make him proud then, shall we?",
      },
    ],
    cues: [
      { t: 0.26, sfx: 'ui_confirm', actor: 'dillaw' },
      { t: 0.74, sfx: 'light_hit', actor: 'mitori' },
    ],
  },
  {
    id: 'dillaw_loid',
    characters: ['dillaw', 'loid'],
    durationSec: 5.4,
    dialogue: [
      {
        speaker: 'dillaw',
        speakerName: 'Dillaw',
        accentColor: '#facc15',
        startT: 0.08,
        endT: 0.36,
        text: "Never thought that I'd find someone like you.",
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.36,
        endT: 0.64,
        text: 'Neither me, about sharing the same vision for the world.',
      },
      {
        speaker: 'dillaw',
        speakerName: 'Dillaw',
        accentColor: '#facc15',
        startT: 0.64,
        endT: 0.94,
        text: 'Glad we have a family and duty to fight for now.',
      },
    ],
    cues: [
      { t: 0.66, sfx: 'ui_confirm', actor: 'dillaw' },
    ],
  },
  {
    id: 'mitori_pinku',
    characters: ['mitori', 'pinku'],
    durationSec: 6.8,
    dialogue: [
      {
        speaker: 'pinku',
        speakerName: 'Pinku',
        accentColor: '#f472b6',
        startT: 0.05,
        endT: 0.24,
        text: 'With time, I learned that we are more than just killers.',
      },
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.24,
        endT: 0.42,
        text: 'I did too, after I met Loid.',
      },
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.42,
        endT: 0.60,
        text: 'With Black, I never would have changed.',
      },
      {
        speaker: 'pinku',
        speakerName: 'Pinku',
        accentColor: '#f472b6',
        startT: 0.60,
        endT: 0.78,
        text: 'I think Benjamin was another victim.',
      },
      {
        speaker: 'mitori',
        speakerName: 'Mitori',
        accentColor: '#22c55e',
        startT: 0.78,
        endT: 0.96,
        text: 'In the end, we all get to work together again.',
      },
    ],
    cues: [
      { t: 0.22, sfx: 'ui_confirm', actor: 'pinku' },
      { t: 0.80, sfx: 'ui_confirm', actor: 'mitori' },
    ],
  },
  {
    id: 'dillaw_pinku',
    characters: ['dillaw', 'pinku'],
    durationSec: 5.8,
    dialogue: [
      {
        speaker: 'dillaw',
        speakerName: 'Dillaw',
        accentColor: '#facc15',
        startT: 0.06,
        endT: 0.28,
        text: 'Yo! Pinku!',
      },
      {
        speaker: 'pinku',
        speakerName: 'Pinku',
        accentColor: '#f472b6',
        startT: 0.28,
        endT: 0.50,
        text: 'Oh? Hi, dear!',
      },
      {
        speaker: 'dillaw',
        speakerName: 'Dillaw',
        accentColor: '#facc15',
        startT: 0.50,
        endT: 0.73,
        text: 'You seem happy today. Wanna spar?',
      },
      {
        speaker: 'pinku',
        speakerName: 'Pinku',
        accentColor: '#f472b6',
        startT: 0.73,
        endT: 0.96,
        text: "Sure thing! Let's go!",
      },
    ],
    cues: [
      { t: 0.28, sfx: 'ui_confirm', actor: 'pinku' },
      { t: 0.74, sfx: 'ui_confirm', actor: 'dillaw' },
    ],
  },
  {
    id: 'loid_pinku',
    characters: ['loid', 'pinku'],
    durationSec: 6.0,
    dialogue: [
      {
        speaker: 'pinku',
        speakerName: 'Pinku',
        accentColor: '#f472b6',
        startT: 0.06,
        endT: 0.28,
        text: 'You have a golden heart, Loid.',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.28,
        endT: 0.50,
        text: "Me? I don't think so.",
      },
      {
        speaker: 'pinku',
        speakerName: 'Pinku',
        accentColor: '#f472b6',
        startT: 0.50,
        endT: 0.72,
        text: 'We all have dark pasts.',
      },
      {
        speaker: 'loid',
        speakerName: 'Loid',
        accentColor: '#ef4444',
        startT: 0.72,
        endT: 0.96,
        text: "And I haven't moved on yet.",
      },
    ],
    cues: [
      { t: 0.26, sfx: 'ui_confirm', actor: 'pinku' },
      { t: 0.74, sfx: 'ui_confirm', actor: 'loid' },
    ],
  },
  {
    id: 'tabi_boyfriend_default',
    characters: ['tabi', 'boyfriend'],
    skinCondition: (skins) => skins.boyfriend === 'default',
    durationSec: 6.0,
    dialogue: [
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.12,
        endT: 0.42,
        text: "Listen, kid. She's gonna use you and leave.",
      },
      {
        speaker: 'boyfriend',
        speakerName: 'Boyfriend',
        accentColor: '#38bdf8',
        startT: 0.42,
        endT: 0.74,
        text: 'Tabi, she left her father after seeing you like this.',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.74,
        endT: 0.96,
        text: "Don't trust her, blue boy.",
      },
    ],
    cues: [
      { t: 0.18, sfx: 'ui_confirm', actor: 'tabi' },
      { t: 0.56, sfx: 'block', actor: 'boyfriend' },
      { t: 0.82, sfx: 'ui_confirm', actor: 'tabi' },
    ],
  },
  {
    id: 'agoti_tabi_friends',
    characters: ['agoti', 'tabi'],
    durationSec: 6.4,
    dialogue: [
      {
        speaker: 'agoti',
        speakerName: 'Agoti',
        accentColor: '#c02b30',
        startT: 0.1,
        endT: 0.34,
        text: 'Hey, Tabi. Been a while.',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.34,
        endT: 0.58,
        text: 'Yeah. Good to see you, man.',
      },
      {
        speaker: 'agoti',
        speakerName: 'Agoti',
        accentColor: '#c02b30',
        startT: 0.58,
        endT: 0.8,
        text: 'Ready to kick some ass?',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.8,
        endT: 0.96,
        text: 'Always.',
      },
    ],
    cues: [
      { t: 0.14, sfx: 'ui_confirm', actor: 'agoti' },
      { t: 0.38, sfx: 'ui_confirm', actor: 'tabi' },
      { t: 0.62, sfx: 'block', actor: 'agoti' },
      { t: 0.84, sfx: 'ui_confirm', actor: 'tabi' },
    ],
  },
  {
    id: 'tabi_girlfriend_default',
    characters: ['tabi', 'girlfriend'],
    skinCondition: (skins) => skins.girlfriend === 'default',
    durationSec: 6.0,
    dialogue: [
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.12,
        endT: 0.44,
        text: "I won't kill you just because my boss wants you alive.",
      },
      {
        speaker: 'girlfriend',
        speakerName: 'Girlfriend',
        accentColor: '#dc2626',
        startT: 0.44,
        endT: 0.74,
        text: 'I have no right to say anything back.',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.74,
        endT: 0.96,
        text: 'At least you have a brain.',
      },
    ],
    cues: [
      { t: 0.18, sfx: 'ui_confirm', actor: 'tabi' },
      { t: 0.58, sfx: 'block', actor: 'girlfriend' },
      { t: 0.82, sfx: 'ui_confirm', actor: 'tabi' },
    ],
  },
  {
    id: 'tabi_boyfriend_timeskip',
    characters: ['tabi', 'boyfriend'],
    skinCondition: (skins) => skins.boyfriend === 'timeskip',
    durationSec: 8.6,
    dialogue: [
      {
        speaker: 'boyfriend',
        speakerName: 'Boyfriend',
        accentColor: '#38bdf8',
        startT: 0.08,
        endT: 0.25,
        text: 'That Dearest was always a headache.',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.25,
        endT: 0.42,
        text: 'You also have a past with that brat?',
      },
      {
        speaker: 'boyfriend',
        speakerName: 'Boyfriend',
        accentColor: '#38bdf8',
        startT: 0.42,
        endT: 0.60,
        text: 'Garcello suffered so much because of him.',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.60,
        endT: 0.78,
        text: 'The boss must have a terrible plan.',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.78,
        endT: 0.97,
        text: 'Gathering all of us so one day we will make him pay.',
      },
    ],
    cues: [
      { t: 0.12, sfx: 'ui_confirm', actor: 'boyfriend' },
      { t: 0.34, sfx: 'ui_confirm', actor: 'tabi' },
      { t: 0.50, sfx: 'block', actor: 'boyfriend' },
      { t: 0.70, sfx: 'ui_confirm', actor: 'tabi' },
    ],
  },
  {
    id: 'tabi_boyfriend_alt',
    characters: ['tabi', 'boyfriend'],
    skinCondition: (skins) =>
      Boolean(skins.boyfriend) &&
      skins.boyfriend !== 'default' &&
      skins.boyfriend !== 'timeskip',
    durationSec: 5.6,
    dialogue: [
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.12,
        endT: 0.42,
        text: "You're those brats' friends, huh?",
      },
      {
        speaker: 'boyfriend',
        speakerName: 'Boyfriend',
        accentColor: '#38bdf8',
        startT: 0.42,
        endT: 0.66,
        text: 'Beep Bap?',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.66,
        endT: 0.96,
        text: 'I have some personal problems with them.',
      },
    ],
    cues: [
      { t: 0.18, sfx: 'ui_confirm', actor: 'tabi' },
      { t: 0.52, sfx: 'ui_confirm', actor: 'boyfriend' },
      { t: 0.74, sfx: 'block', actor: 'tabi' },
    ],
  },
  {
    id: 'tabi_girlfriend_alt',
    characters: ['tabi', 'girlfriend'],
    skinCondition: (skins) =>
      Boolean(skins.girlfriend) && skins.girlfriend !== 'default',
    durationSec: 5.4,
    dialogue: [
      {
        speaker: 'girlfriend',
        speakerName: 'Girlfriend',
        accentColor: '#dc2626',
        startT: 0.14,
        endT: 0.38,
        text: 'Tabi?',
      },
      {
        speaker: 'tabi',
        speakerName: 'Tabi',
        accentColor: '#64748b',
        startT: 0.38,
        endT: 0.66,
        text: 'So you do know me.',
      },
      {
        speaker: 'girlfriend',
        speakerName: 'Girlfriend',
        accentColor: '#dc2626',
        startT: 0.66,
        endT: 0.95,
        text: 'Oh, hell no...',
      },
    ],
    cues: [
      { t: 0.2, sfx: 'ui_confirm', actor: 'girlfriend' },
      { t: 0.46, sfx: 'block', actor: 'tabi' },
      { t: 0.74, sfx: 'ui_confirm', actor: 'girlfriend' },
    ],
  },
];

// FUTURE CONTENT ONLY — Inactive in Demo; Shiro is NOT in the Demo roster.
export const FUTURE_SPECIAL_INTROS = [
  {
    id: 'shiro_pinku_future',
    characters: ['shiro', 'pinku'] as const,
    activeInDemo: false,
    dialogue: [
      { speaker: 'shiro', text: "Hope you haven't gone soft with that human." },
      { speaker: 'pinku', text: 'I have, but not entirely, Whitey.' },
      { speaker: 'shiro', text: 'Chuckles. "Show me that, then."' },
    ],
  },
] as const;

export function findSpecialIntro(
  c1: CharacterId,
  c2: CharacterId,
  s1?: SkinId,
  s2?: SkinId
): SpecialIntroDef | null {
  if (c1 === c2) return null;
  const skins: Partial<Record<CharacterId, SkinId>> = {};
  if (s1) skins[c1] = s1;
  if (s2) skins[c2] = s2;

  // CoverDP special intro priority handling (exact order & dynamic skin-name greeting)
  if (c1 === 'coverdp' || c2 === 'coverdp') {
    const opp: CharacterId = c1 === 'coverdp' ? c2 : c1;
    const coverdpSkin: SkinId = (c1 === 'coverdp' ? s1 : s2) ?? 'default';
    const oppSkin: SkinId = (c1 === 'coverdp' ? s2 : s1) ?? 'default';
    const coverdpDisplay = coverdpSkin === 'kaylen' ? 'Kaylen' : 'CoverDP';

    if (opp === 'loid') {
      return {
        id: 'coverdp_loid',
        characters: ['coverdp', 'loid'],
        durationSec: 5.4,
        dialogue: [
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.04, endT: 0.34, text: 'You are the psychos boss?' },
          { speaker: 'loid', speakerName: 'Loid', accentColor: '#ef4444', startT: 0.36, endT: 0.68, text: 'Another investigator wasting my time.' },
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.7, endT: 0.98, text: 'I will make it worthy, I promise.' },
        ],
        cues: [
          { t: 0.28, sfx: 'ui_confirm' },
          { t: 0.68, sfx: 'special' },
        ],
      };
    }

    if (opp === 'tabi') {
      return {
        id: 'coverdp_tabi',
        characters: ['coverdp', 'tabi'],
        durationSec: 5.4,
        dialogue: [
          { speaker: 'tabi', speakerName: 'Tabi', accentColor: '#5b7c99', startT: 0.04, endT: 0.34, text: 'Yet another friend of the two rats.' },
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.36, endT: 0.68, text: "I'm actually planning against Dearest." },
          { speaker: 'tabi', speakerName: 'Tabi', accentColor: '#5b7c99', startT: 0.7, endT: 0.98, text: 'Prove it to me, young investigator.' },
        ],
        cues: [
          { t: 0.3, sfx: 'block' },
          { t: 0.72, sfx: 'ui_confirm' },
        ],
      };
    }

    if (opp === 'boyfriend' && oppSkin === 'default') {
      return {
        id: 'coverdp_boyfriend_default',
        characters: ['coverdp', 'boyfriend'],
        durationSec: 5.8,
        dialogue: [
          { speaker: 'boyfriend', speakerName: 'Boyfriend', accentColor: '#38bdf8', startT: 0.04, endT: 0.26, text: 'Beep bop da?' },
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.28, endT: 0.5, text: "Yeah, I'm a fan." },
          { speaker: 'boyfriend', speakerName: 'Boyfriend', accentColor: '#38bdf8', startT: 0.52, endT: 0.74, text: 'Bap beep do?' },
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.76, endT: 0.98, text: 'I like to challenge huge names.' },
        ],
        cues: [
          { t: 0.22, sfx: 'ui_confirm' },
          { t: 0.74, sfx: 'block' },
        ],
      };
    }

    if (opp === 'boyfriend' && oppSkin === 'timeskip') {
      return {
        id: 'coverdp_boyfriend_timeskip',
        characters: ['coverdp', 'boyfriend'],
        durationSec: 6.0,
        dialogue: [
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.04, endT: 0.26, text: 'You look so much like Boyfriend.' },
          { speaker: 'boyfriend', speakerName: 'Boyfriend', accentColor: '#38bdf8', startT: 0.28, endT: 0.5, text: 'And my name is Boyfriend, too.' },
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.52, endT: 0.74, text: 'From another universe?' },
          { speaker: 'boyfriend', speakerName: 'Boyfriend', accentColor: '#38bdf8', startT: 0.76, endT: 0.98, text: 'No, but from another family.' },
        ],
        cues: [
          { t: 0.24, sfx: 'ui_confirm' },
          { t: 0.76, sfx: 'special' },
        ],
      };
    }

    if (opp === 'girlfriend' && oppSkin === 'default') {
      return {
        id: 'coverdp_girlfriend_default',
        characters: ['coverdp', 'girlfriend'],
        durationSec: 5.4,
        dialogue: [
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.04, endT: 0.34, text: "Here is the Dearest's daughter." },
          { speaker: 'girlfriend', speakerName: 'Girlfriend', accentColor: '#ef4444', startT: 0.36, endT: 0.66, text: 'And who are you? A fan?' },
          { speaker: 'coverdp', speakerName: coverdpDisplay, accentColor: '#22c55e', startT: 0.68, endT: 0.98, text: 'Something like that, but a challenging one.' },
        ],
        cues: [
          { t: 0.3, sfx: 'ui_confirm' },
          { t: 0.7, sfx: 'block' },
        ],
      };
    }

    if (opp === 'boyfriend' || opp === 'girlfriend') {
      const friendlySkinNames: Partial<Record<SkinId, string>> = {
        dark_player: 'Dark Player',
        ydc_girl: 'YDC Girl',
        jackson: 'Jackson',
        daria: 'Daria',
        talia: 'Talia',
        timeskip: 'TimeSkip',
        ydc: 'YDC',
        pokeboy: 'PokeBoy',
        neojayden: 'NeoJayden',
        yacine: 'Yacine',
      };
      const oppSkinLabel =
        friendlySkinNames[oppSkin] ??
        String(oppSkin)
          .split('_')
          .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
          .join(' ');
      const oppAccent = opp === 'girlfriend' ? '#ef4444' : '#38bdf8';
      const oppName = opp === 'girlfriend' ? 'Girlfriend' : 'Boyfriend';
      return {
        id: `coverdp_${opp}_friendly_${coverdpSkin}`,
        characters: ['coverdp', opp],
        durationSec: 5.5,
        dialogue: [
          {
            speaker: opp,
            speakerName: oppName,
            accentColor: oppAccent,
            startT: 0.04,
            endT: 0.34,
            text: `Oh, ${coverdpDisplay}! It has been a while!`,
          },
          {
            speaker: 'coverdp',
            speakerName: coverdpDisplay,
            accentColor: '#22c55e',
            startT: 0.36,
            endT: 0.68,
            text: `Hi, ${oppSkinLabel}! Wanna practice with me?`,
          },
          {
            speaker: opp,
            speakerName: oppName,
            accentColor: oppAccent,
            startT: 0.7,
            endT: 0.98,
            text: 'Oh, yeah! Bring it on!',
          },
        ],
        cues: [
          { t: 0.2, sfx: 'ui_confirm' },
          { t: 0.7, sfx: 'ui_confirm' },
        ],
      };
    }

    return null;
  }

  const pairMatches = SPECIAL_INTROS.filter(
    (entry) =>
      (entry.characters[0] === c1 && entry.characters[1] === c2) ||
      (entry.characters[0] === c2 && entry.characters[1] === c1)
  );

  // Strict priority: skin-specific special intros override generic intros.
  const skinMatch = pairMatches.find(
    (entry) => entry.skinCondition && entry.skinCondition(skins)
  );
  if (skinMatch) return skinMatch;

  return pairMatches.find((entry) => !entry.skinCondition) ?? null;
}

export const VICTORY_ANIMATIONS: Record<CharacterId, VictoryAnimationDef[]> = {
  loid: [
    {
      id: 'loid_v1',
      characterId: 'loid',
      title: 'Crimson Confidence',
      quote: 'Not even worth breaking a sweat.',
      durationSec: 2.9,
      cues: [],
    },
    {
      id: 'loid_v2',
      characterId: 'loid',
      title: 'Temporal Dominance',
      quote: 'Time bends to those who control it.',
      durationSec: 3.0,
      cues: [{ t: 0.22, sfx: 'special' }],
    },
    {
      id: 'loid_v3',
      characterId: 'loid',
      title: 'No Challenge',
      quote: 'Come back when you can keep up.',
      durationSec: 3.1,
      cues: [],
    },
  ],
  sotaku: [
    {
      id: 'sotaku_v1',
      characterId: 'sotaku',
      title: 'Radiant Blade',
      quote: 'Swift, clean, and decisive.',
      durationSec: 3.0,
      cues: [
        { t: 0.14, sfx: 'sword_slash' },
        { t: 0.62, sfx: 'block' },
      ],
    },
    {
      id: 'sotaku_v2',
      characterId: 'sotaku',
      title: 'Ninja Discipline',
      quote: 'Precision always overcomes chaos.',
      durationSec: 2.9,
      cues: [{ t: 0.25, sfx: 'projectile_light' }],
    },
    {
      id: 'sotaku_v3',
      characterId: 'sotaku',
      title: 'Perfect Precision',
      quote: 'That was a good match!',
      durationSec: 2.9,
      cues: [],
    },
  ],
  betty: [
    {
      id: 'betty_v1',
      characterId: 'betty',
      title: "Nightmare's Smile",
      quote: 'Heh... did you really think you stood a chance?',
      durationSec: 3.0,
      cues: [{ t: 0.18, sfx: 'fear_magic' }],
    },
    {
      id: 'betty_v2',
      characterId: 'betty',
      title: 'Fearful Victory',
      quote: 'Your fear is adorable.',
      durationSec: 3.0,
      cues: [{ t: 0.22, sfx: 'fear_magic' }],
    },
    {
      id: 'betty_v3',
      characterId: 'betty',
      title: 'Another Victim',
      quote: 'Now that was fun!',
      durationSec: 3.0,
      cues: [{ t: 0.18, sfx: 'scythe_slash' }],
    },
  ],
  chara: [
    {
      id: 'chara_v1',
      characterId: 'chara',
      title: 'The Smile',
      quote: 'Since when were you the one in control?',
      durationSec: 3.0,
      cues: [],
    },
    {
      id: 'chara_v2',
      characterId: 'chara',
      title: 'Determination',
      quote: 'Determination always claims the end.',
      durationSec: 3.1,
      cues: [{ t: 0.26, sfx: 'determination_burst' }],
    },
    {
      id: 'chara_v3',
      characterId: 'chara',
      title: 'Genocide',
      quote: 'Nothing left standing in my way.',
      durationSec: 3.1,
      cues: [{ t: 0.34, sfx: 'determination_burst' }],
    },
  ],
  papyrus: [
    {
      id: 'papyrus_v1',
      characterId: 'papyrus',
      title: 'The Great Victory!',
      quote: 'NYEH HEH HEH! TRULY A MAGNIFICENT VICTORY!',
      durationSec: 3.1,
      cues: [{ t: 0.18, sfx: 'special' }],
    },
    {
      id: 'papyrus_v2',
      characterId: 'papyrus',
      title: 'Royal Guard Material!',
      quote: "THAT'S THE TECHNIQUE OF FUTURE CAPTAIN PAPYRUS!",
      durationSec: 3.1,
      cues: [
        { t: 0.18, sfx: 'bone_summon' },
        { t: 0.6, sfx: 'block' },
      ],
    },
    {
      id: 'papyrus_v3',
      characterId: 'papyrus',
      title: 'NYEH HEH HEH HEH!',
      quote: 'NYEH HEH HEH HEH! NOBODY CAN STOP THE GREAT PAPYRUS!',
      durationSec: 3.2,
      cues: [
        { t: 0.15, sfx: 'bone_summon' },
        { t: 0.56, sfx: 'special' },
      ],
    },
  ],
  shadow: [
    {
      id: 'shadow_v1',
      characterId: 'shadow',
      title: 'Ultimate Life Form',
      quote: 'Predictable.',
      durationSec: 2.9,
      cues: [],
    },
    {
      id: 'shadow_v2',
      characterId: 'shadow',
      title: 'Chaos Control',
      quote: "You're not even close.",
      durationSec: 3.1,
      cues: [
        { t: 0.22, sfx: 'chaos_snap' },
        { t: 0.52, sfx: 'chaos_snap' },
      ],
    },
    {
      id: 'shadow_v3',
      characterId: 'shadow',
      title: 'Mission Complete',
      quote: 'Another pointless battle.',
      durationSec: 3.1,
      cues: [{ t: 0.2, sfx: 'chaos_spear' }],
    },
  ],
  exetior: [
    {
      id: 'exetior_v1',
      characterId: 'exetior',
      title: 'The Highest',
      quote: 'Pathetic.',
      durationSec: 2.9,
      cues: [],
    },
    {
      id: 'exetior_v2',
      characterId: 'exetior',
      title: 'Cosmic Power',
      quote: 'Was that all?',
      durationSec: 3.2,
      cues: [
        { t: 0.2, sfx: 'cosmic_sphere' },
        { t: 0.72, sfx: 'cosmic_rift' },
      ],
    },
    {
      id: 'exetior_v3',
      characterId: 'exetior',
      title: 'Cosmic Supremacy',
      quote: 'You were never a threat.',
      durationSec: 3.3,
      cues: [
        { t: 0.22, sfx: 'cosmic_sphere' },
        { t: 0.74, sfx: 'cosmic_rift' },
      ],
    },
  ],
  edd: [
    {
      id: 'edd_v1',
      characterId: 'edd',
      title: 'Kickboxing Victory',
      quote: 'Good footwork wins fights.',
      durationSec: 3.0,
      cues: [{ t: 0.22, sfx: 'light_hit' }],
    },
    {
      id: 'edd_v2',
      characterId: 'edd',
      title: 'Cola Champion',
      quote: 'Earned it.',
      durationSec: 3.1,
      cues: [{ t: 0.28, sfx: 'ui_confirm' }],
    },
    {
      id: 'edd_v3',
      characterId: 'edd',
      title: 'Power Edd Triumph',
      quote: "I'm not finished yet.",
      durationSec: 3.2,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.58, sfx: 'heavy_hit' },
      ],
    },
  ],
  tom: [
    {
      id: 'tom_v1',
      characterId: 'tom',
      title: 'Cold Victory',
      quote: 'Stay down.',
      durationSec: 3.0,
      cues: [{ t: 0.24, sfx: 'block' }],
    },
    {
      id: 'tom_v2',
      characterId: 'tom',
      title: 'Boxing Champion',
      quote: 'Discipline wins.',
      durationSec: 3.1,
      cues: [{ t: 0.42, sfx: 'heavy_hit' }],
    },
    {
      id: 'tom_v3',
      characterId: 'tom',
      title: 'Demon Power',
      quote: 'Enough.',
      durationSec: 3.2,
      cues: [
        { t: 0.18, sfx: 'awakening' },
        { t: 0.62, sfx: 'heavy_hit' },
      ],
    },
  ],
  matt: [
    {
      id: 'matt_v1',
      characterId: 'matt',
      title: 'Perfect Reflection',
      quote: 'Still looking flawless.',
      durationSec: 3.1,
      cues: [{ t: 0.28, sfx: 'ui_confirm' }],
    },
    {
      id: 'matt_v2',
      characterId: 'matt',
      title: 'Speed Champion',
      quote: 'Too fast to follow.',
      durationSec: 3.1,
      cues: [{ t: 0.38, sfx: 'light_hit' }],
    },
    {
      id: 'matt_v3',
      characterId: 'matt',
      title: "Mirror Demon's Dominance",
      quote: 'Shattered.',
      durationSec: 3.3,
      cues: [
        { t: 0.18, sfx: 'awakening' },
        { t: 0.6, sfx: 'heavy_hit' },
      ],
    },
  ],
  tord: [
    {
      id: 'tord_v1',
      characterId: 'tord',
      title: 'Tactical Victory',
      quote: 'Predictable.',
      durationSec: 3.1,
      cues: [{ t: 0.34, sfx: 'block' }],
    },
    {
      id: 'tord_v2',
      characterId: 'tord',
      title: 'Mission Complete',
      quote: 'Target neutralized.',
      durationSec: 3.1,
      cues: [{ t: 0.42, sfx: 'ui_confirm' }],
    },
    {
      id: 'tord_v3',
      characterId: 'tord',
      title: 'Red Leader Dominance',
      quote: 'You never stood a chance.',
      durationSec: 3.4,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.48, sfx: 'block' },
      ],
    },
  ],
  pikaloli: [
    {
      id: 'pikaloli_v1',
      characterId: 'pikaloli',
      title: 'Pixel Perfect',
      quote: 'Hehe! Too slow!',
      durationSec: 3.0,
      cues: [
        { t: 0.24, sfx: 'ui_confirm' },
        { t: 0.56, sfx: 'light_hit' },
      ],
    },
    {
      id: 'pikaloli_v2',
      characterId: 'pikaloli',
      title: 'Game Over?',
      quote: 'Wanna try again?',
      durationSec: 3.0,
      cues: [{ t: 0.36, sfx: 'ui_confirm' }],
    },
    {
      id: 'pikaloli_v3',
      characterId: 'pikaloli',
      title: "Yandere's Obsession",
      quote: "You can't get away from me.",
      durationSec: 3.4,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.52, sfx: 'knife_slash' },
      ],
    },
  ],
  girlfriend: [
    {
      id: 'girlfriend_v1',
      characterId: 'girlfriend',
      title: 'Still the Queen',
      quote: "Guess I'm still the queen!",
      durationSec: 3.1,
      cues: [{ t: 0.28, sfx: 'ui_confirm' }],
    },
    {
      id: 'girlfriend_v2',
      characterId: 'girlfriend',
      title: 'Infernal Diva',
      quote: 'Now THAT was a good performance!',
      durationSec: 3.2,
      cues: [
        { t: 0.24, sfx: 'projectile_fire' },
        { t: 0.64, sfx: 'ui_confirm' },
      ],
    },
    {
      id: 'girlfriend_v3',
      characterId: 'girlfriend',
      title: 'Queen of Hell',
      quote: "You should've known better.",
      durationSec: 3.5,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.54, sfx: 'projectile_fire' },
      ],
    },
  ],
  boyfriend: [
    {
      id: 'boyfriend_v1',
      characterId: 'boyfriend',
      title: 'Still Standing',
      quote: 'Beep! Boop!',
      durationSec: 3.1,
      cues: [{ t: 0.28, sfx: 'ui_confirm' }],
    },
    {
      id: 'boyfriend_v2',
      characterId: 'boyfriend',
      title: 'Beat Champion',
      quote: 'Bap!',
      durationSec: 3.2,
      cues: [
        { t: 0.24, sfx: 'light_hit' },
        { t: 0.58, sfx: 'projectile_fire' },
      ],
    },
    {
      id: 'boyfriend_v3',
      characterId: 'boyfriend',
      title: 'Transformed Victory',
      quote: 'BEEP!',
      durationSec: 3.5,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.54, sfx: 'projectile_fire' },
      ],
    },
  ],
  robert: [
    {
      id: 'robert_v1',
      characterId: 'robert',
      title: 'Still Suspicious',
      quote: "Should've seen that coming.",
      durationSec: 3.2,
      cues: [{ t: 0.26, sfx: 'ui_confirm' }],
    },
    {
      id: 'robert_v2',
      characterId: 'robert',
      title: 'Clean Kill',
      quote: 'Target eliminated.',
      durationSec: 3.3,
      cues: [
        { t: 0.28, sfx: 'ui_confirm' },
        { t: 0.6, sfx: 'light_hit' },
      ],
    },
    {
      id: 'robert_v3',
      characterId: 'robert',
      title: 'True Form Victory',
      quote: 'You never stood a chance.',
      durationSec: 3.6,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.56, sfx: 'projectile_fire' },
      ],
    },
  ],
  mitori: [
    {
      id: 'mitori_v1',
      characterId: 'mitori',
      title: 'Green Victory',
      quote: 'Easy! Too easy!',
      durationSec: 3.1,
      cues: [
        { t: 0.24, sfx: 'ui_confirm' },
        { t: 0.54, sfx: 'light_hit' },
      ],
    },
    {
      id: 'mitori_v2',
      characterId: 'mitori',
      title: 'Lights Down',
      quote: 'Did I scare you?',
      durationSec: 3.3,
      cues: [
        { t: 0.22, sfx: 'awakening' },
        { t: 0.58, sfx: 'light_hit' },
      ],
    },
    {
      id: 'mitori_v3',
      characterId: 'mitori',
      title: 'True Form Victory',
      quote: "You should've run away.",
      durationSec: 3.6,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.56, sfx: 'projectile_fire' },
      ],
    },
  ],
  dillaw: [
    {
      id: 'dillaw_v1',
      characterId: 'dillaw',
      title: 'Good Game!',
      quote: 'Good game! That was fun!',
      durationSec: 3.1,
      cues: [
        { t: 0.24, sfx: 'ui_confirm' },
        { t: 0.58, sfx: 'ui_confirm' },
      ],
    },
    {
      id: 'dillaw_v2',
      characterId: 'dillaw',
      title: 'Yellow Victory',
      quote: "Ha! I knew I'd win!",
      durationSec: 3.2,
      cues: [
        { t: 0.22, sfx: 'ui_confirm' },
        { t: 0.54, sfx: 'light_hit' },
      ],
    },
    {
      id: 'dillaw_v3',
      characterId: 'dillaw',
      title: 'Tactical Victory',
      quote: 'Never underestimate a crewmate.',
      durationSec: 3.5,
      cues: [
        { t: 0.20, sfx: 'block' },
        { t: 0.64, sfx: 'ui_confirm' },
      ],
    },
  ],
  pinku: [
    {
      id: 'pinku_v1',
      characterId: 'pinku',
      title: 'Sweet Victory',
      quote: "Good fight! Let's do it again sometime!",
      durationSec: 3.1,
      cues: [
        { t: 0.22, sfx: 'ui_confirm' },
        { t: 0.56, sfx: 'ui_confirm' },
      ],
    },
    {
      id: 'pinku_v2',
      characterId: 'pinku',
      title: 'A Better Life',
      quote: "I'm glad I found another way to live.",
      durationSec: 3.3,
      cues: [
        { t: 0.24, sfx: 'ui_confirm' },
        { t: 0.62, sfx: 'block' },
      ],
    },
    {
      id: 'pinku_v3',
      characterId: 'pinku',
      title: 'The Last Laugh',
      quote: 'Did you really think you could beat me?',
      durationSec: 3.6,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.56, sfx: 'projectile_fire' },
      ],
    },
    {
      id: 'pinku_v4',
      characterId: 'pinku',
      title: 'Still Me',
      quote: "Hehe! Don't worry. I'm still me.",
      durationSec: 3.5,
      cues: [
        { t: 0.18, sfx: 'awakening' },
        { t: 0.58, sfx: 'ui_confirm' },
      ],
    },
  ],
  tabi: [
    {
      id: 'tabi_v1',
      characterId: 'tabi',
      title: 'Still Angry',
      quote: 'This changes nothing.',
      durationSec: 3.1,
      cues: [
        { t: 0.22, sfx: 'block' },
        { t: 0.62, sfx: 'ui_confirm' },
      ],
    },
    {
      id: 'tabi_v2',
      characterId: 'tabi',
      title: 'No Regrets',
      quote: "I know exactly what I'm fighting for.",
      durationSec: 3.3,
      cues: [
        { t: 0.24, sfx: 'ui_confirm' },
        { t: 0.64, sfx: 'block' },
      ],
    },
    {
      id: 'tabi_v3',
      characterId: 'tabi',
      title: 'Hollow Stare',
      quote: 'Not enough.',
      durationSec: 3.6,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.58, sfx: 'knife_slash' },
      ],
    },
    {
      id: 'tabi_v4',
      characterId: 'tabi',
      title: 'Unfinished Vengeance',
      quote: "I'm not done with them.",
      durationSec: 3.5,
      cues: [
        { t: 0.18, sfx: 'awakening' },
        { t: 0.62, sfx: 'block' },
      ],
    },
  ],
  agoti: [
    {
      id: 'agoti_v1',
      characterId: 'agoti',
      title: 'Still Trapped',
      quote: "Guess you're staying here.",
      durationSec: 3.1,
      cues: [
        { t: 0.22, sfx: 'ui_confirm' },
        { t: 0.62, sfx: 'block' },
      ],
    },
    {
      id: 'agoti_v2',
      characterId: 'agoti',
      title: 'No Signal',
      quote: 'No signal. No escape.',
      durationSec: 3.3,
      cues: [
        { t: 0.18, sfx: 'projectile_fire' },
        { t: 0.64, sfx: 'ui_confirm' },
      ],
    },
    {
      id: 'agoti_v3',
      characterId: 'agoti',
      title: 'Void Dominance',
      quote: 'You never stood a chance.',
      durationSec: 3.6,
      cues: [
        { t: 0.16, sfx: 'awakening' },
        { t: 0.6, sfx: 'projectile_fire' },
      ],
    },
  ],
  coverdp: [
    {
      id: 'coverdp_v1',
      characterId: 'coverdp',
      title: 'Case Closed',
      quote: 'Case closed.',
      durationSec: 3.2,
      cues: [
        { t: 0.25, sfx: 'ui_confirm' },
        { t: 0.66, sfx: 'block' },
      ],
    },
    {
      id: 'coverdp_v2',
      characterId: 'coverdp',
      title: 'Worth The Challenge',
      quote: 'Now THAT was worth my time!',
      durationSec: 3.2,
      cues: [
        { t: 0.22, sfx: 'ui_confirm' },
        { t: 0.62, sfx: 'ui_confirm' },
      ],
    },
    {
      id: 'coverdp_v3',
      characterId: 'coverdp',
      title: 'The Next Investigation',
      quote: "Who's next on my list?",
      durationSec: 3.4,
      cues: [
        { t: 0.24, sfx: 'block' },
        { t: 0.68, sfx: 'ui_confirm' },
      ],
    },
  ],
};

export function pickRandomVictoryAnimation(
  characterId: CharacterId,
  rng: () => number = Math.random
): VictoryAnimationDef {
  const list = VICTORY_ANIMATIONS[characterId];
  const idx = Math.max(0, Math.min(list.length - 1, Math.floor(rng() * list.length)));
  return list[idx];
}
