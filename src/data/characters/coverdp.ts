import { CharacterDefinition } from '../../types/game';
import { LOID_DEFINITION } from './loid';

/**
 * Base metadata & safe fallback definition for CoverDP.
 * At the start of every round, CombatEngine randomly selects another playable
 * character (excluding 'coverdp') and assigns that character's complete
 * CharacterDefinition as CoverDP's active moveset while preserving CoverDP's
 * own identity, skin, intro, win animations, and green mimicry visual theme.
 */
export const COVERDP_DEFINITION: CharacterDefinition = {
  ...LOID_DEFINITION,
  id: 'coverdp',
  name: 'CoverDP',
  title: 'The Adaptive Investigator',
  fightingIdentity:
    'Adaptive Mimicry · Randomized All-Rounder · Complete Moveset Mimic (Very High Difficulty)',
  role: 'Round-Based Random Mimic — Copies Another Fighter Every Round',
  specialMechanicsLabel:
    'Adaptive Mimicry: Randomly copies another playable character (excluding CoverDP) at the start of every round, inheriting their full 10-hit Light/Heavy combos, 5-hit Air combo, Throw, Specials, Supers, Ultimate, Transformation, EXE abilities, and EXE Shield — with green mimicry weapons & effects!',
};
