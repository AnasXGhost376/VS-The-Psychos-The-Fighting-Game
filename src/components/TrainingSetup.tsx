import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { SKIN_ASSETS } from '../data/assets';
import { CHARACTER_LIST } from '../data/characters';
import { audioService } from '../services/audioService';
import {
  CharacterId,
  FighterSelection,
  MatchConfig,
  MatchFormat,
  SkinId,
  StageId,
} from '../types/game';
import { CharacterSelectScreen } from './CharacterSelectScreen';
import { StageSelectScreen } from './StageSelectScreen';

interface TrainingSetupProps {
  onBack: () => void;
  onStartTraining: (config: MatchConfig) => void;
}

export function TrainingSetup({ onBack, onStartTraining }: TrainingSetupProps) {
  const [format, setFormat] = useState<MatchFormat>('1v1');
  const [showStageSelect, setShowStageSelect] = useState(false);
  const [p1Team, setP1Team] = useState<FighterSelection[]>([
    { characterId: 'loid', skinId: 'default' },
    { characterId: 'sotaku', skinId: 'default' },
  ]);
  const [p2Team, setP2Team] = useState<FighterSelection[]>([
    { characterId: 'sotaku', skinId: 'default' },
    { characterId: 'loid', skinId: 'phantom' },
  ]);

  useEffect(() => {
    audioService.playMusic('characterSelection');
  }, []);

  const teamSize = format === '1v1' ? 1 : 2;
  const activeP1 = p1Team.slice(0, teamSize);
  const activeP2 = p2Team.slice(0, teamSize);

  const isTaken = (side: 1 | 2, charId: CharacterId, skinId: SkinId) => {
    const opp = side === 1 ? activeP2 : activeP1;
    return opp.some((m) => m.characterId === charId && m.skinId === skinId);
  };

  const setSlot = (
    side: 1 | 2,
    idx: 0 | 1,
    charId: CharacterId,
    skinId?: SkinId
  ) => {
    audioService.playSfx('ui_move');
    const desired = skinId || SKIN_ASSETS[charId][0].id;
    const finalSkin = isTaken(side, charId, desired)
      ? SKIN_ASSETS[charId].find((s) => !isTaken(side, charId, s.id))?.id || desired
      : desired;

    if (side === 1) {
      setP1Team((prev) =>
        prev.map((m, i) => (i === idx ? { characterId: charId, skinId: finalSkin } : m))
      );
    } else {
      setP2Team((prev) =>
        prev.map((m, i) => (i === idx ? { characterId: charId, skinId: finalSkin } : m))
      );
    }
  };

  const randomizeSlot = (side: 1 | 2, idx: 0 | 1) => {
    const ownTeam = side === 1 ? activeP1 : activeP2;
    const otherCharId =
      format === 'tag2v2' ? ownTeam[idx === 0 ? 1 : 0]?.characterId : undefined;
    const candidateChars = otherCharId
      ? CHARACTER_LIST.filter((c) => c.id !== otherCharId)
      : CHARACTER_LIST;
    const pool = candidateChars.length > 0 ? candidateChars : CHARACTER_LIST;
    const randomChar = pool[Math.floor(Math.random() * pool.length)].id;
    const availableSkins = SKIN_ASSETS[randomChar].filter(
      (s) => !isTaken(side, randomChar, s.id)
    );
    const chosenSkin =
      availableSkins.length > 0
        ? availableSkins[Math.floor(Math.random() * availableSkins.length)].id
        : SKIN_ASSETS[randomChar][0].id;
    setSlot(side, idx, randomChar, chosenSkin);
  };

  const hasAnyConflict = activeP1.some((m1) =>
    activeP2.some(
      (m2) => m1.characterId === m2.characterId && m1.skinId === m2.skinId
    )
  );

  if (showStageSelect) {
    return (
      <StageSelectScreen
        modeTitle="TRAINING MODE"
        modeBadge={`Stage Select · ${format === '1v1' ? '1v1 Practice' : 'Tag 2v2 Practice'}`}
        side1Label="Player 1"
        side2Label="Training Dummy"
        p1Team={activeP1}
        p2Team={activeP2}
        confirmLabel="Launch Training"
        confirmAccent="red"
        onBack={() => setShowStageSelect(false)}
        onConfirm={(stageId: StageId) => {
          onStartTraining({
            mode: 'training',
            format,
            opponentType: 'cpu',
            p1Team: activeP1,
            p2Team: activeP2,
            stageId,
          });
        }}
      />
    );
  }

  const launchPlayableTutorial = () => {
    // Always include 2 fighters per side so Tag 2v2 lessons are playable right away
    const ensureTwo = (team: FighterSelection[], fallback: FighterSelection[]) => {
      const first = team[0];
      const existingSecond = team[1];
      if (existingSecond && existingSecond.characterId !== first.characterId) {
        return [first, existingSecond];
      }
      const alt =
        fallback.find((f) => f.characterId !== first.characterId) ||
        CHARACTER_LIST.filter((c) => c.id !== first.characterId).map((c) => ({
          characterId: c.id,
          skinId: SKIN_ASSETS[c.id][0].id,
        }))[0];
      return [first, alt];
    };

    const tutP1 = ensureTwo(p1Team, p2Team);
    const tutP2Raw = ensureTwo(p2Team, p1Team);
    // Avoid identical character+skin conflicts across teams
    const tutP2 = tutP2Raw.map((m) => {
      const conflict = tutP1.some(
        (p) => p.characterId === m.characterId && p.skinId === m.skinId
      );
      if (!conflict) return m;
      const altSkin =
        SKIN_ASSETS[m.characterId].find(
          (s) => !tutP1.some((p) => p.characterId === m.characterId && p.skinId === s.id)
        )?.id || m.skinId;
      return { characterId: m.characterId, skinId: altSkin };
    });

    onStartTraining({
      mode: 'training',
      format: 'tag2v2',
      opponentType: 'cpu',
      p1Team: tutP1,
      p2Team: tutP2,
      stageId: 'training',
      isTutorial: true,
    });
  };

  return (
    <CharacterSelectScreen
      modeTitle="TRAINING MODE"
      modeBadge="Lab Setup"
      subtitle="1v1 or Tag 2v2 practice setup"
      headerExtraAction={
        <button
          type="button"
          onClick={() => {
            audioService.playSfx('ui_confirm');
            launchPlayableTutorial();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111520] hover:bg-[#1a2234] border border-blue-400/50 text-xs font-semibold text-blue-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5 text-blue-400" />
          Tutorial
        </button>
      }
      format={format}
      onFormatChange={setFormat}
      side1Label="Player 1"
      side2Label="Training Dummy"
      startLabel="Select Stage"
      startAccent="red"
      p1Team={p1Team}
      p2Team={p2Team}
      onUpdateSlot={setSlot}
      onRandomizeSlot={randomizeSlot}
      hasConflict={hasAnyConflict}
      onBack={() => {
        audioService.playSfx('ui_back');
        onBack();
      }}
      onStart={() => {
        if (hasAnyConflict) return;
        audioService.playSfx('ui_confirm');
        setShowStageSelect(true);
      }}
    />
  );
}
