import { useEffect, useState } from 'react';
import { ArrowLeft, Cpu, Eye } from 'lucide-react';
import { SKIN_ASSETS } from '../data/assets';
import { CHARACTER_LIST } from '../data/characters';
import { audioService } from '../services/audioService';
import { settingsService } from '../services/settingsService';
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

interface WatchSetupProps {
  onBack: () => void;
  onStartWatch: (config: MatchConfig) => void;
}

type WatchStep = 1 | 2 | 3;

export function WatchSetup({ onBack, onStartWatch }: WatchSetupProps) {
  const [step, setStep] = useState<WatchStep>(1);
  const [format, setFormat] = useState<MatchFormat>('1v1');
  const [p1Team, setP1Team] = useState<FighterSelection[]>([
    { characterId: 'loid', skinId: 'default' },
    { characterId: 'chara', skinId: 'default' },
  ]);
  const [p2Team, setP2Team] = useState<FighterSelection[]>([
    { characterId: 'sotaku', skinId: 'default' },
    { characterId: 'papyrus', skinId: 'underfell' },
  ]);

  const settings = settingsService.getSettings();

  useEffect(() => {
    if (step === 2 || step === 3) {
      audioService.playMusic('characterSelection');
    } else {
      audioService.playMusic('mainMenu');
    }
  }, [step]);

  const teamSize = format === '1v1' ? 1 : 2;
  const activeP1 = p1Team.slice(0, teamSize);
  const activeP2 = p2Team.slice(0, teamSize);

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

  const hasAnyConflict = activeP1.some((m1) =>
    activeP2.some(
      (m2) => m1.characterId === m2.characterId && m1.skinId === m2.skinId
    )
  );

  const handleConfirmFormat = (chosen: MatchFormat) => {
    audioService.playSfx('ui_confirm');
    setFormat(chosen);
    setP2Team((prev) =>
      prev.map((m, idx) => {
        const oppCheck = p1Team.slice(0, chosen === '1v1' ? 1 : 2);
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
    setStep(2);
  };

  const handleProceedToStageSelect = () => {
    if (hasAnyConflict) return;
    audioService.playSfx('ui_confirm');
    setStep(3);
  };

  const handleConfirmStage = (stageId: StageId) => {
    if (hasAnyConflict) return;
    onStartWatch({
      mode: 'watch',
      format,
      opponentType: 'cpu',
      p1Team: activeP1,
      p2Team: activeP2,
      p1ControlledBy: 'cpu',
      p2ControlledBy: 'cpu',
      fixedDifficulty: 'psycho',
      stageId,
    });
  };

  if (step === 2) {
    return (
      <CharacterSelectScreen
        modeTitle="WATCH MODE"
        modeBadge={`Step 2 · ${format === '1v1' ? '1 on 1 AI Duel' : 'Tag 2 on 2 AI Battle'}`}
        subtitle="Both sides use Psycho AI independently of Options Difficulty. Timer, rounds, and tiebreakers follow Options."
        format={format}
        side1Label="CPU 1 (Psycho)"
        side2Label="CPU 2 (Psycho)"
        startLabel="Select Stage"
        startAccent="blue"
        p1Team={p1Team}
        p2Team={p2Team}
        onUpdateSlot={updateSlot}
        onRandomizeSlot={randomizeSlot}
        hasConflict={hasAnyConflict}
        onBack={() => {
          audioService.playSfx('ui_back');
          setStep(1);
        }}
        onStart={handleProceedToStageSelect}
      />
    );
  }

  if (step === 3) {
    return (
      <StageSelectScreen
        modeTitle="WATCH MODE"
        modeBadge={`Stage Select · ${format === '1v1' ? '1 on 1 AI Duel' : 'Tag 2 on 2 AI Battle'}`}
        side1Label="CPU 1 (Psycho)"
        side2Label="CPU 2 (Psycho)"
        p1Team={activeP1}
        p2Team={activeP2}
        confirmLabel="Start AI Match"
        confirmAccent="blue"
        onBack={() => setStep(2)}
        onConfirm={handleConfirmStage}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#090b10] text-zinc-100 flex flex-col px-6 py-8 md:px-14">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-6 pb-6 border-b border-white/10">
        <button
          onClick={() => {
            audioService.playSfx('ui_back');
            if (step === 1) onBack();
            else setStep(1);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121620] hover:bg-[#1a202e] border border-white/10 text-sm font-medium text-zinc-200 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 1 ? 'Main Menu' : 'Previous Step'}
        </button>

        <div className="font-display text-2xl font-extrabold tracking-wide text-white whitespace-nowrap shrink-0">
          WATCH MODE SETUP
        </div>

        <div className="text-xs font-mono-tabular text-zinc-400 whitespace-nowrap shrink-0">
          Step {step} of 2
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto flex-1 flex flex-col justify-center py-8">
        {step === 1 && (
          <div className="max-w-3xl mx-auto w-full space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest">
                Step 1 · Spectator Match Format
              </p>
              <h2 className="font-display text-4xl font-extrabold text-white">
                Select Watch Mode Format
              </h2>
              <p className="text-sm text-zinc-400">
                Spectate full AI vs AI battles at Psycho Difficulty using standard Options match rules (timer, rounds, and policies).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <button
                onClick={() => handleConfirmFormat('1v1')}
                className="text-left p-6 rounded-xl bg-[#121620] hover:bg-[#191f2d] border border-white/10 hover:border-blue-500/60 transition-all cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="font-display text-3xl font-extrabold text-white">
                    1 on 1 AI Duel
                  </div>
                  <Cpu className="w-6 h-6 text-blue-400" />
                </div>
                <p className="text-sm text-zinc-400">
                  Watch two Psycho-level AI fighters battle solo across standard Versus rounds.
                </p>
              </button>

              <button
                onClick={() => handleConfirmFormat('tag2v2')}
                className="text-left p-6 rounded-xl bg-[#121620] hover:bg-[#191f2d] border border-white/10 hover:border-red-500/60 transition-all cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="font-display text-3xl font-extrabold text-white">
                    Tag 2 on 2 AI Battle
                  </div>
                  <Eye className="w-6 h-6 text-red-400" />
                </div>
                <p className="text-sm text-zinc-400">
                  Spectate full 2v2 AI Tag Team combat with Assists, Tag Guards, Tag Combos, and EXE Awakenings.
                </p>
              </button>
            </div>

            <div className="bg-[#121620] border border-white/10 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <div className="text-zinc-500">AI Difficulty (Both Sides)</div>
                <div className="font-mono-tabular font-bold text-red-400 mt-0.5">PSYCHO (Fixed)</div>
              </div>
              <div>
                <div className="text-zinc-500">Player Input</div>
                <div className="font-mono-tabular font-bold text-zinc-100 mt-0.5">Disabled During Match</div>
              </div>
              <div>
                <div className="text-zinc-500">Match Rules</div>
                <div className="font-mono-tabular font-bold text-blue-300 mt-0.5">
                  Options ({settings.unresolvedRules.timeoutPolicy === 'higher_hp_percentage' ? 'HP %' : settings.unresolvedRules.timeoutPolicy === 'higher_raw_hp' ? 'Raw HP' : 'Draw'})
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
