import { SKIN_ASSETS } from '../data/assets';
import { CHARACTER_LIST } from '../data/characters';
import { calculateSurvivalNextHp } from '../engine/CombatEngine';
import { FighterSelection, MatchConfig, MatchFormat } from '../types/game';

const SURVIVAL_RECORDS_KEY = 'vs_the_psychos_survival_records_v1';

export interface SurvivalRecords {
  '1v1': number;
  tag2v2: number;
}

export function getSurvivalRecords(): SurvivalRecords {
  try {
    const raw = localStorage.getItem(SURVIVAL_RECORDS_KEY);
    if (!raw) return { '1v1': 0, tag2v2: 0 };
    const parsed = JSON.parse(raw) as Partial<SurvivalRecords>;
    return {
      '1v1': typeof parsed['1v1'] === 'number' ? parsed['1v1'] : 0,
      tag2v2: typeof parsed.tag2v2 === 'number' ? parsed.tag2v2 : 0,
    };
  } catch {
    return { '1v1': 0, tag2v2: 0 };
  }
}

export function updateSurvivalRecord(
  format: MatchFormat,
  victories: number
): { best: number; isNewRecord: boolean } {
  const current = getSurvivalRecords();
  const prevBest = current[format];
  const isNewRecord = victories > prevBest;
  const best = Math.max(prevBest, victories);
  if (isNewRecord) {
    try {
      localStorage.setItem(
        SURVIVAL_RECORDS_KEY,
        JSON.stringify({ ...current, [format]: best })
      );
    } catch {
      // ignore storage quota errors
    }
  }
  return { best, isNewRecord };
}

export function generateSurvivalOpponentTeam(
  format: MatchFormat,
  playerTeam: FighterSelection[]
): FighterSelection[] {
  const slots = format === '1v1' ? 1 : 2;
  const result: FighterSelection[] = [];

  for (let i = 0; i < slots; i++) {
    // Prefer distinct character for Tag 2v2 partner when possible
    const candidateChars =
      slots === 2 && i === 1 && CHARACTER_LIST.length > 1
        ? CHARACTER_LIST.filter((c) => c.id !== result[0].characterId)
        : CHARACTER_LIST;
    const chosenChar =
      candidateChars[Math.floor(Math.random() * candidateChars.length)].id;

    // Enforce Skin Exclusivity rule against opposing side (playerTeam)
    const availableSkins = SKIN_ASSETS[chosenChar].filter(
      (skin) =>
        !playerTeam.some(
          (p) => p.characterId === chosenChar && p.skinId === skin.id
        )
    );
    const chosenSkin =
      availableSkins.length > 0
        ? availableSkins[Math.floor(Math.random() * availableSkins.length)].id
        : SKIN_ASSETS[chosenChar][0].id;

    result.push({ characterId: chosenChar, skinId: chosenSkin });
  }

  return result;
}

export function createSurvivalMatchConfig(
  format: MatchFormat,
  playerTeam: FighterSelection[],
  battleNumber = 1,
  initialHp?: number[]
): MatchConfig {
  return {
    mode: 'survival',
    format,
    opponentType: 'cpu',
    p1Team: playerTeam,
    p2Team: generateSurvivalOpponentTeam(format, playerTeam),
    p1ControlledBy: 'human',
    p2ControlledBy: 'cpu',
    fixedDifficulty: 'psycho',
    fixedInfiniteTimer: true,
    fixedRoundsToWin: 1,
    p1InitialHp: initialHp,
    survivalBattleNumber: battleNumber,
  };
}

export function advanceSurvivalMatchConfig(
  prevConfig: MatchConfig,
  endingHp: number[],
  maxHpList: number[]
): MatchConfig {
  const nextHp = calculateSurvivalNextHp(endingHp, maxHpList);
  const nextBattle = (prevConfig.survivalBattleNumber ?? 1) + 1;
  return createSurvivalMatchConfig(
    prevConfig.format,
    prevConfig.p1Team,
    nextBattle,
    nextHp
  );
}
