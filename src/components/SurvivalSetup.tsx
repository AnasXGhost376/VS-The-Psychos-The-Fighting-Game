import { useEffect, useState } from 'react';
import { ArrowLeft, Flame, Trophy } from 'lucide-react';
import { SKIN_ASSETS } from '../data/assets';
import { CHARACTER_LIST } from '../data/characters';
import { audioService } from '../services/audioService';
import { createSurvivalMatchConfig, getSurvivalRecords } from '../services/survivalService';
import {
  CharacterId,
  FighterSelection,
  MatchConfig,
  MatchFormat,
  SkinId,
} from '../types/game';
import { CharacterSelectScreen } from './CharacterSelectScreen';

interface SurvivalSetupProps {
  onBack: () => void;
  onStartSurvival: (config: MatchConfig) => void;
}

type SurvivalStep = 1 | 2;

export function SurvivalSetup({ onBack, onStartSurvival }: SurvivalSetupProps) {
  const [step, setStep] = useState<SurvivalStep>(1);
  const [format, setFormat] = useState<MatchFormat>('1v1');
  const [p1Team, setP1Team] = useState<FighterSelection[]>([
    { characterId: 'loid', skinId: 'default' },
    { characterId: 'sotaku', skinId: 'default' },
  ]);

  const records = getSurvivalRecords();

  useEffect(() => {
    if (step === 2) {
      audioService.playMusic('characterSelection');
    } else {
      audioService.playMusic('mainMenu');
    }
  }, [step]);

  const teamSize = format === '1v1' ? 1 : 2;
  const activeP1 = p1Team.slice(0, teamSize);

  const updateSlot = (slotIdx: 0 | 1, charId: CharacterId, skinId?: SkinId) => {
    audioService.playSfx('ui_move');
    const resolvedSkin = skinId || SKIN_ASSETS[charId][0].id;
    setP1Team((prev) =>
      prev.map((m, i) => (i === slotIdx ? { characterId: charId, skinId: resolvedSkin } : m))
    );
  };

  const randomizeSlot = (slotIdx: 0 | 1) => {
    const otherCharId =
      format === 'tag2v2' ? activeP1[slotIdx === 0 ? 1 : 0]?.characterId : undefined;
    const candidateChars = otherCharId
      ? CHARACTER_LIST.filter((c) => c.id !== otherCharId)
      : CHARACTER_LIST;
    const pool = candidateChars.length > 0 ? candidateChars : CHARACTER_LIST;
    const randomChar = pool[Math.floor(Math.random() * pool.length)].id;
    const skins = SKIN_ASSETS[randomChar];
    const randomSkin = skins[Math.floor(Math.random() * skins.length)].id;
    updateSlot(slotIdx, randomChar, randomSkin);
  };

  const handleConfirmFormat = (chosen: MatchFormat) => {
    audioService.playSfx('ui_confirm');
    setFormat(chosen);
    setStep(2);
  };

  const handleStart = () => {
    audioService.playSfx('ui_confirm');
    onStartSurvival(createSurvivalMatchConfig(format, activeP1, 1));
  };

  if (step === 2) {
    const rulesetPanel = (
      <div className="bg-[#0e121b]/95 border border-red-500/25 rounded-xl p-5 space-y-4 shadow-[0_0_40px_rgba(220,38,38,0.08)] h-full flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-red-400 font-display text-xl font-bold tracking-wide">
            <Flame className="w-5 h-5" />
            SURVIVAL RULESET
          </div>
          <div className="space-y-2.5 text-xs text-zinc-300 font-mono-tabular">
            <div className="flex justify-between py-2 border-b border-white/10">
              <span className="text-zinc-400">AI Difficulty</span>
              <span className="text-red-400 font-bold">PSYCHO (LOCKED)</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/10">
              <span className="text-zinc-400">Timer</span>
              <span className="text-zinc-100 font-bold">&infin; INFINITE</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/10">
              <span className="text-zinc-400">Rounds</span>
              <span className="text-zinc-100 font-bold">1 PER BATTLE</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/10">
              <span className="text-zinc-400">Post-Win Recovery</span>
              <span className="text-emerald-400 font-bold">+10% MAX HP</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-400">Personal Record</span>
              <span className="text-amber-300 font-bold">{records[format]} WINS</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed border-t border-white/10 pt-3">
          Opposing fighters are generated automatically each round while enforcing opposing skin exclusivity against your selected team.
        </p>
      </div>
    );

    return (
      <CharacterSelectScreen
        modeTitle="SURVIVAL MODE"
        modeBadge="Endurance Setup"
        subtitle="Psycho AI · Infinite Timer · 1 Round · +10% Max HP on Victory (isolated from Options)"
        format={format}
        side1Label="Player 1"
        singleSideMode
        side2CustomPanel={rulesetPanel}
        startLabel="Begin Survival Run"
        startAccent="red"
        p1Team={p1Team}
        p2Team={[]}
        onUpdateSlot={(_side, slotIdx, charId, skinId) => updateSlot(slotIdx, charId, skinId)}
        onRandomizeSlot={(_side, slotIdx) => randomizeSlot(slotIdx)}
        onBack={() => {
          audioService.playSfx('ui_back');
          setStep(1);
        }}
        onStart={handleStart}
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
          SURVIVAL MODE SETUP
        </div>

        <div className="text-xs font-mono-tabular text-zinc-400 whitespace-nowrap shrink-0">
          Step {step} of 2
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto flex-1 flex flex-col justify-center py-8">
        {step === 1 && (
          <div className="max-w-3xl mx-auto w-full space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-red-400 uppercase tracking-widest">
                Step 1 · Survival Format
              </p>
              <h2 className="font-display text-4xl font-extrabold text-white">
                Select Survival Format
              </h2>
              <p className="text-sm text-zinc-400">
                Face endless Psycho-difficulty opponents. Every victory restores 10% Max HP and carries remaining health into the next fight.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <button
                onClick={() => handleConfirmFormat('1v1')}
                className="text-left p-6 rounded-xl bg-[#121620] hover:bg-[#191f2d] border border-white/10 hover:border-red-500/60 transition-all cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="font-display text-3xl font-extrabold text-white">
                    1 on 1 Survival
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono-tabular text-amber-300">
                    <Trophy className="w-3.5 h-3.5" />
                    Best: {records['1v1']}
                  </span>
                </div>
                <p className="text-sm text-zinc-400">
                  Solo gauntlet against consecutive random challengers on Training Stage.
                </p>
              </button>

              <button
                onClick={() => handleConfirmFormat('tag2v2')}
                className="text-left p-6 rounded-xl bg-[#121620] hover:bg-[#191f2d] border border-white/10 hover:border-blue-500/60 transition-all cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="font-display text-3xl font-extrabold text-white">
                    Tag 2 on 2 Survival
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono-tabular text-amber-300">
                    <Trophy className="w-3.5 h-3.5" />
                    Best: {records.tag2v2}
                  </span>
                </div>
                <p className="text-sm text-zinc-400">
                  Tag-team endless run. Surviving teammates carry forward and recover 10% Max HP after each win.
                </p>
              </button>
            </div>

            <div className="bg-[#121620] border border-white/10 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <div className="text-zinc-500">AI Difficulty</div>
                <div className="font-mono-tabular font-bold text-red-400 mt-0.5">PSYCHO (Fixed)</div>
              </div>
              <div>
                <div className="text-zinc-500">Match Timer</div>
                <div className="font-mono-tabular font-bold text-zinc-100 mt-0.5">Infinite (Fixed)</div>
              </div>
              <div>
                <div className="text-zinc-500">Rounds per Match</div>
                <div className="font-mono-tabular font-bold text-zinc-100 mt-0.5">1 Round (Fixed)</div>
              </div>
              <div>
                <div className="text-zinc-500">Victory Recovery</div>
                <div className="font-mono-tabular font-bold text-emerald-400 mt-0.5">+10% Max HP</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
