import { AUDIO_ASSETS, BLOOD_TEMPLE_ASSET, THE_VOID_ASSET } from './assets';
import { MusicTrackId } from '../services/audioService';
import { StageId } from '../types/game';

export interface StageDefinition {
  id: StageId;
  name: string;
  subtitle: string;
  previewImage: string | null;
  musicTrackId: MusicTrackId;
  musicLabel: string;
  musicCredit?: string;
  accentHex: string;
}

export const STAGES: Record<StageId, StageDefinition> = {
  training: {
    id: 'training',
    name: 'Training Stage',
    subtitle: 'High-contrast combat dojo calibrated for clean frame readability.',
    previewImage: null,
    musicTrackId: 'trainingStage',
    musicLabel: AUDIO_ASSETS.trainingStage.label,
    accentHex: '#3b82f6',
  },
  blood_temple: {
    id: 'blood_temple',
    name: 'Blood Temple',
    subtitle: "The seat of Exetior's rule in the Nightmare Universe.",
    previewImage: BLOOD_TEMPLE_ASSET.imagePath,
    musicTrackId: 'bloodTemple',
    musicLabel: AUDIO_ASSETS.bloodTemple.label,
    accentHex: '#dc2626',
  },
  reflection_world: {
    id: 'reflection_world',
    name: 'Reflection World',
    subtitle: 'A warped, eerily silent mirror of reality where something feels wrong.',
    previewImage: null,
    musicTrackId: 'reflectionWorld',
    musicLabel: AUDIO_ASSETS.reflectionWorld.label,
    musicCredit: AUDIO_ASSETS.reflectionWorld.credit,
    accentHex: '#6366f1',
  },
  abandoned_city: {
    id: 'abandoned_city',
    name: 'Abandoned City',
    subtitle: 'Empty night streets, crumbling concrete, and quiet rain over a forgotten ruin.',
    previewImage: null,
    musicTrackId: 'abandonedCity',
    musicLabel: AUDIO_ASSETS.abandonedCity.label,
    accentHex: '#64748b',
  },
  the_void: {
    id: 'the_void',
    name: 'The Void',
    subtitle: 'Fractured grey stone amidst drifting void ink and a tilted arched tower.',
    previewImage: THE_VOID_ASSET.imagePath,
    musicTrackId: 'theVoid',
    musicLabel: AUDIO_ASSETS.theVoid.label,
    accentHex: '#64748b',
  },
};

export const STAGE_LIST: StageDefinition[] = [
  STAGES.training,
  STAGES.blood_temple,
  STAGES.reflection_world,
  STAGES.abandoned_city,
  STAGES.the_void,
];

export function getStageDefinition(stageId?: StageId): StageDefinition {
  if (stageId && STAGES[stageId]) return STAGES[stageId];
  return STAGES.training;
}

export function getRandomStageId(): StageId {
  const idx = Math.floor(Math.random() * STAGE_LIST.length);
  return STAGE_LIST[idx]?.id ?? 'training';
}
