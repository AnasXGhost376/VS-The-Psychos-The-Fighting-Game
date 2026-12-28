import { useEffect, useState } from 'react';
import { ArrowLeft, Cpu, Users } from 'lucide-react';
import { SKIN_ASSETS } from '../data/assets';
import { CHARACTER_LIST } from '../data/characters';
import { getRandomStageId } from '../data/stages';
import { audioService } from '../services/audioService';
import {
  CharacterId,
  FighterSelection,
  MatchConfig,
  MatchFormat,
  OpponentType,
  SkinId,
  StageId,
} from '../types/game';
import { CharacterSelectScreen } from './CharacterSelectScreen';
import { StageSelectScreen } from './StageSelectScreen';

interface VersusSetupProps {
  isQuickVersus?: boolean;
  onBack: () => void;
  onStartMatch: (config: MatchConfig) => void;
}

type VersusStep = 1 | 2 | 3 | 4;

export function VersusSetup({
  isQuickVersus = false,
  onBack,
  onStartMatch,
}: VersusSetupProps) {
  const [step, setStep] = useState<VersusStep>(1);
  const [format, setFormat] = useState<MatchFormat>('1v1');
  const [opponentType, setOpponentType] = useState<OpponentType>('cpu');

  const [p1Team, setP1Team] = useState<FighterSelection[]>([
    { characterId: 'loid', skinId: 'default' },
    { characterId: 'sotaku', skinId: 'default' },
  ]);
  const [p2Team, setP2Team] = useState<FighterSelection[]>([
    { characterId: 'sotaku', skinId: 'default' },
    { characterId: 'loid', skinId: 'phantom' },
  ]);

  // Play Character Selection music continuously across Character Select (3) and Stage Select (4)
  useEffect(() => {
    if (step === 3 || step === 4) {
      audioService.playMusic('characterSelection');
    } else {
      audioService.playMusic('mainMenu');
    }
  }, [step]);

  const teamSize = format === '1v1' ? 1 : 2;
  const activeP1 = p1Team.slice(0, teamSize);
  const activeP2 = p2Team.slice(0, teamSize);

  // Skin Exclusivity Rule (Section 6):
  // Opposing sides cannot use the same skin for the SAME character.
  // Different characters MAY use skins with the same skin name.
  const isSkinTakenByOpponent = (
    side: 1 | 2,
    charId: CharacterId,
    skinId: SkinId
  ): boolean => {
    const oppTeam = side === 1 ? activeP2 : activeP1;
    return oppTeam.some(
      (member) => member.characterId === charId && member.skinId === skinId
    );
  };

  const findFirstAvailableSkin = (
    side: 1 | 2,
    charId: CharacterId,
    preferred: SkinId
  ): SkinId => {
    const list = SKIN_ASSETS[charId];
    if (!isSkinTakenByOpponent(side, charId, preferred)) return preferred;
    const free = list.find((s) => !isSkinTakenByOpponent(side, charId, s.id));
    return free ? free.id : list[0].id;
  };

  const updateSlot = (
    side: 1 | 2,
    slotIdx: 0 | 1,
    nextChar: CharacterId,
    nextSkin?: SkinId
  ) => {
    audioService.playSfx('ui_move');
    const resolvedSkin = findFirstAvailableSkin(
      side,
      nextChar,
      nextSkin || SKIN_ASSETS[nextChar][0].id
    );
    if (side === 1) {
      setP1Team((prev) =>
        prev.map((m, i) =>
          i === slotIdx ? { characterId: nextChar, skinId: resolvedSkin } : m
        )
      );
    } else {
      setP2Team((prev) =>
        prev.map((m, i) =>
          i === slotIdx ? { characterId: nextChar, skinId: resolvedSkin } : m
        )
      );
    }
  };

  const randomizeSlot = (side: 1 | 2, slotIdx: 0 | 1) => {
    const ownTeam = side === 1 ? activeP1 : activeP2;
    const otherCharId =
      format === 'tag2v2' ? ownTeam[slotIdx === 0 ? 1 : 0]?.characterId : undefined;
    const candidateChars = otherCharId
      ? CHARACTER_LIST.filter((c) => c.id !== otherCharId)
      : CHARACTER_LIST;
    const pool = candidateChars.length > 0 ? candidateChars : CHARACTER_LIST;
    const randomChar = pool[Math.floor(Math.random() * pool.length)].id;
    const availableSkins = SKIN_ASSETS[randomChar].filter(
      (s) => !isSkinTakenByOpponent(side, randomChar, s.id)
    );
    const chosenSkin =
      availableSkins.length > 0
        ? availableSkins[Math.floor(Math.random() * availableSkins.length)].id
        : SKIN_ASSETS[randomChar][0].id;
    updateSlot(side, slotIdx, randomChar, chosenSkin);
  };

  // Ensure no opposing conflicts remain when switching between 1v1 and 2v2
  const hasAnyConflict = activeP1.some((m1) =>
    activeP2.some(
      (m2) => m1.characterId === m2.characterId && m1.skinId === m2.skinId
    )
  );

  const handleConfirmStep1 = (chosen: MatchFormat) => {
    audioService.playSfx('ui_confirm');
    setFormat(chosen);
    setStep(2);
  };

  const buildRandomTeam = (
    count: number,
    opposingTeam: FighterSelection[]
  ): FighterSelection[] => {
    const team: FighterSelection[] = [];
    for (let i = 0; i < count; i++) {
      // Prefer distinct teammates in Tag 2v2
      const usedOnOwnTeam = new Set(team.map((m) => m.characterId));
      const candidateChars = CHARACTER_LIST.filter((c) => !usedOnOwnTeam.has(c.id));
      const pool = candidateChars.length > 0 ? candidateChars : CHARACTER_LIST;
      const charId = pool[Math.floor(Math.random() * pool.length)].id;

      const availableSkins = SKIN_ASSETS[charId].filter(
        (s) =>
          !opposingTeam.some((opp) => opp.characterId === charId && opp.skinId === s.id)
      );
      const skinPool = availableSkins.length > 0 ? availableSkins : SKIN_ASSETS[charId];
      const skinId = skinPool[Math.floor(Math.random() * skinPool.length)].id;

      team.push({ characterId: charId, skinId });
    }
    return team;
  };

  const handleConfirmStep2 = (chosen: OpponentType) => {
    audioService.playSfx('ui_confirm');
    setOpponentType(chosen);
    if (isQuickVersus) {
      const count = format === '1v1' ? 1 : 2;
      const randomP1 = buildRandomTeam(count, []);
      const randomP2 = buildRandomTeam(count, randomP1);
      onStartMatch({
        mode: 'versus',
        format,
        opponentType: chosen,
        p1Team: randomP1,
        p2Team: randomP2,
        stageId: getRandomStageId(),
      });
      return;
    }
    // Re-sanitize P2 skins against P1 before entering Step 3
    setP2Team((prev) =>
      prev.map((m, idx) => {
        const oppCheck = p1Team.slice(0, format === '1v1' ? 1 : 2);
        const conflict = oppCheck.some(
          (p1m) => p1m.characterId === m.characterId && p1m.skinId === m.skinId
        );
        if (!conflict) return m;
        const alt = SKIN_ASSETS[m.characterId].find(
          (s) =>
            !oppCheck.some(
              (p1m) => p1m.characterId === m.characterId && p1m.skinId === s.id
            )
        );
        return {
          characterId: m.characterId,
          skinId: alt ? alt.id : SKIN_ASSETS[m.characterId][idx % SKIN_ASSETS[m.characterId].length].id,
        };
      })
    );
    setStep(3);
  };

  const handleProceedToStageSelect = () => {
    if (hasAnyConflict) return;
    audioService.playSfx('ui_confirm');
    setStep(4);
  };

  const handleConfirmStage = (stageId: StageId) => {
    if (hasAnyConflict) return;
    onStartMatch({
      mode: 'versus',
      format,
      opponentType,
      p1Team: activeP1,
      p2Team: activeP2,
      stageId,
    });
  };

  if (step === 3) {
    return (
      <CharacterSelectScreen
        modeTitle="VERSUS MODE"
        modeBadge={`Step 3 · ${format === '1v1' ? '1 on 1' : 'Tag 2 on 2'} · ${opponentType === 'cpu' ? 'Vs CPU' : 'Vs Local'}`}
        subtitle="Opposing sides cannot wear the same skin for the same character."
        format={format}
        side1Label="Player 1"
        side2Label={opponentType === 'cpu' ? 'CPU' : 'Player 2'}
        isLocalMultiplayer={opponentType === 'local'}
        startLabel="Select Stage"
        startAccent="red"
        p1Team={p1Team}
        p2Team={p2Team}
        onUpdateSlot={updateSlot}
        onRandomizeSlot={randomizeSlot}
        hasConflict={hasAnyConflict}
        onBack={() => {
          audioService.playSfx('ui_back');
          setStep(2);
        }}
        onStart={handleProceedToStageSelect}
      />
    );
  }

  if (step === 4) {
    return (
      <StageSelectScreen
        modeTitle="VERSUS MODE"
        modeBadge={`Stage Select · ${format === '1v1' ? '1 on 1' : 'Tag 2 on 2'} · ${opponentType === 'cpu' ? 'Vs CPU' : 'Vs Local'}`}
        side1Label="Player 1"
        side2Label={opponentType === 'cpu' ? 'CPU' : 'Player 2'}
        p1Team={activeP1}
        p2Team={activeP2}
        confirmLabel="Confirm & Fight"
        confirmAccent="red"
        onBack={() => setStep(3)}
        onConfirm={handleConfirmStage}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#090b10] text-zinc-100 flex flex-col px-6 py-8 md:px-14">
      {/* Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-6 pb-6 border-b border-white/10">
        <button
          onClick={() => {
            audioService.playSfx('ui_back');
            if (step === 1) onBack();
            else setStep((step - 1) as VersusStep);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121620] hover:bg-[#1a202e] border border-white/10 text-sm font-medium text-zinc-200 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 1 ? 'Main Menu' : 'Previous Step'}
        </button>

        <div className="font-display text-2xl font-extrabold tracking-wide text-white whitespace-nowrap shrink-0">
          {isQuickVersus ? 'QUICK VERSUS SETUP' : 'VERSUS MODE SETUP'}
        </div>

        <div className="text-xs font-mono-tabular text-zinc-400 whitespace-nowrap shrink-0">
          Step {step} of {isQuickVersus ? 2 : 3}
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto flex-1 flex flex-col justify-center py-8">
        {step === 1 && (
          <div className="max-w-3xl mx-auto w-full space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-red-400 uppercase tracking-widest">
                Step 1 · Match Format
              </p>
              <h2 className="font-display text-4xl font-extrabold text-white">
                Select Match Format
              </h2>
              <p className="text-sm text-zinc-400">
                {isQuickVersus
                  ? 'Random fighters and non-conflicting skins are chosen automatically after Step 2.'
                  : 'Format applies to both sides. Default First to 2 rounds (configurable in Options).'}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <button
                onClick={() => handleConfirmStep1('1v1')}
                className="text-left p-6 rounded-xl bg-[#121620] hover:bg-[#191f2d] border border-white/10 hover:border-red-500/60 transition-all cursor-pointer space-y-2"
              >
                <div className="font-display text-3xl font-extrabold text-white">
                  1 on 1
                </div>
                <p className="text-sm text-zinc-400">
                  Classic solo duel. One fighter per side with independent Energy, Guard, and Transformation gauges.
                </p>
              </button>
              <button
                onClick={() => handleConfirmStep1('tag2v2')}
                className="text-left p-6 rounded-xl bg-[#121620] hover:bg-[#191f2d] border border-white/10 hover:border-red-500/60 transition-all cursor-pointer space-y-2"
              >
                <div className="font-display text-3xl font-extrabold text-white">
                  Tag 2 on 2
                </div>
                <p className="text-sm text-zinc-400">
                  Two fighters per side. Switch freely, call Assists (1 Energy), Tag Guard (2 Energy), and Tag Combo (3 Energy).
                </p>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="max-w-3xl mx-auto w-full space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-red-400 uppercase tracking-widest">
                Step 2 · Opponent Type ({format === '1v1' ? '1 on 1' : 'Tag 2 on 2'})
              </p>
              <h2 className="font-display text-4xl font-extrabold text-white">
                Select Opponent Type
              </h2>
              <p className="text-sm text-zinc-400">
                {isQuickVersus
                  ? 'Pick your opponent to launch straight into the arena with random fighters on both sides.'
                  : 'Play against the CPU or challenge a second player locally on the same device.'}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <button
                onClick={() => handleConfirmStep2('cpu')}
                className="text-left p-6 rounded-xl bg-[#121620] hover:bg-[#191f2d] border border-white/10 hover:border-red-500/60 transition-all cursor-pointer space-y-3"
              >
                <Cpu className="w-7 h-7 text-red-400" />
                <div className="font-display text-3xl font-extrabold text-white">
                  Vs CPU
                </div>
                <p className="text-sm text-zinc-400">
                  Fight against reactive AI calibrated by the difficulty selected in Options.
                </p>
              </button>
              <button
                onClick={() => handleConfirmStep2('local')}
                className="text-left p-6 rounded-xl bg-[#121620] hover:bg-[#191f2d] border border-white/10 hover:border-red-500/60 transition-all cursor-pointer space-y-3"
              >
                <Users className="w-7 h-7 text-amber-400" />
                <div className="font-display text-3xl font-extrabold text-white">
                  Vs Local Player
                </div>
                <p className="text-sm text-zinc-400">
                  Two players on one device using independent P1 and P2 keyboard or gamepad controls.
                </p>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
