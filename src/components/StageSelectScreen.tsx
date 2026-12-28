import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Play, Shuffle } from 'lucide-react';
import { getSkinAsset } from '../data/assets';
import { CHARACTERS } from '../data/characters';
import { getRandomStageId, getStageDefinition, STAGE_LIST } from '../data/stages';
import { audioService } from '../services/audioService';
import { FighterSelection, StageId } from '../types/game';

interface StageSelectScreenProps {
  modeTitle: string;
  modeBadge: string;
  side1Label: string;
  side2Label: string;
  p1Team: FighterSelection[];
  p2Team: FighterSelection[];
  confirmLabel?: string;
  confirmAccent?: 'red' | 'blue';
  onBack: () => void;
  onConfirm: (stageId: StageId) => void;
}

export function StagePreviewArtwork({ stageId, large = false }: { stageId: StageId; large?: boolean }) {
  const stage = getStageDefinition(stageId);

  if (stage.previewImage) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0a0102]">
        <img
          src={stage.previewImage}
          alt={stage.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-bottom"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/30"
        />
      </div>
    );
  }

  if (stageId === 'reflection_world') {
    return (
      <div
        className="relative w-full h-full overflow-hidden"
        style={{
          background: 'linear-gradient(to bottom, #07080d 0%, #151824 78%, #10131e 78%, #05060a 100%)',
        }}
      >
        {/* Subtle skewed doorway arches */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-[22%] flex justify-around items-end px-[8%]">
          {[
            { open: false, h: '48%' },
            { open: true, h: '42%' },
            { open: true, h: '58%' },
            { open: false, h: '44%' },
            { open: true, h: '48%' },
          ].map((a, i) => (
            <div
              key={i}
              className="rounded-t-full border border-indigo-200/25"
              style={{
                width: large ? '62px' : '18px',
                height: large ? (a.h === '58%' ? '160px' : '125px') : a.h === '58%' ? '42px' : '32px',
                backgroundColor: a.open ? '#040508' : '#181c28',
              }}
            />
          ))}
        </div>

        {/* Tilted crooked fluorescent strip & handless clock */}
        <div
          aria-hidden="true"
          className={`absolute left-1/2 -translate-x-1/2 ${large ? 'top-[13%] w-36 h-2' : 'top-[14%] w-12 h-0.5'} bg-indigo-100/75 rotate-[0.8deg] shadow-[0_0_24px_rgba(165,180,252,0.5)]`}
        />
        <div
          aria-hidden="true"
          className={`absolute left-1/2 -translate-x-1/2 rounded-full border-2 border-indigo-200/30 bg-[#0d0f18]/80 -rotate-6 ${
            large ? 'top-[26%] w-14 h-14' : 'top-[28%] w-5 h-5'
          }`}
        />

        {/* Mismatched glassy floor reflection */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[78%] bottom-0 border-t border-indigo-200/45 bg-gradient-to-b from-[#151828] to-[#05060a]"
        >
          <div className="absolute inset-x-[10%] top-0 bottom-0 flex justify-around opacity-45">
            {[true, false, false, true, false].map((refOpen, i) => (
              <div
                key={i}
                className="rounded-b-full border-x border-b border-indigo-200/25"
                style={{
                  width: large ? '58px' : '16px',
                  height: large ? '62px' : '16px',
                  backgroundColor: refOpen ? '#030407' : 'rgba(129,140,248,0.16)',
                }}
              />
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />
      </div>
    );
  }

  if (stageId === 'abandoned_city') {
    return (
      <div
        className="relative w-full h-full overflow-hidden"
        style={{
          background: 'linear-gradient(to bottom, #05070c 0%, #151e2c 78%, #212733 78%, #0d1016 100%)',
        }}
      >
        {/* Distant hazy moon glow */}
        <div
          aria-hidden="true"
          className={`absolute rounded-full bg-slate-200/35 blur-[2px] ${
            large ? 'right-[24%] top-[14%] w-12 h-12 shadow-[0_0_55px_rgba(186,210,235,0.45)]' : 'right-[22%] top-[14%] w-4 h-4 shadow-[0_0_18px_rgba(186,210,235,0.4)]'
          }`}
        />
        {/* Ruined buildings silhouette */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-[22%] flex items-end justify-between px-[3%] gap-1">
          {[56, 76, 48, 36, 62, 74, 54].map((hPct, i) => (
            <div
              key={i}
              className="flex-1 bg-[#121721] border-t border-x border-slate-500/20 relative overflow-hidden"
              style={{ height: `${hPct}%` }}
            >
              <div
                className="absolute inset-1.5 opacity-55"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #06080d 55%, transparent 55%), linear-gradient(to bottom, #06080d 55%, transparent 55%)',
                  backgroundSize: large ? '18px 18px' : '7px 7px',
                }}
              />
            </div>
          ))}
        </div>
        {/* Distant amber streetlamp cone */}
        <div
          aria-hidden="true"
          className="absolute bottom-[22%] right-[26%]"
          style={{
            width: large ? '72px' : '22px',
            height: large ? '145px' : '42px',
            background: 'linear-gradient(to bottom, rgba(251,191,36,0.28), rgba(217,119,6,0.03))',
            clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
          }}
        />
        {/* Empty asphalt street */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[78%] bottom-0 border-t-2 border-slate-400/40 bg-gradient-to-b from-[#232833] to-[#0d1016]"
        >
          <div
            className={`absolute left-[10%] right-[10%] top-[44%] flex justify-between ${large ? 'h-1.5' : 'h-0.5'}`}
          >
            {[0, 1, 2, 3, 4].map((d) => (
              <div key={d} className="w-[11%] h-full bg-amber-500/35" />
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />
      </div>
    );
  }

  // Training Stage crisp visual preview matching FightScene's actual geometry & palette
  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        background: 'linear-gradient(to bottom, #0b0e14 0%, #161b26 78%, #1c2331 78%, #0e121a 100%)',
      }}
    >
      {/* Distant vertical structural ribs */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[6%] bottom-[22%] flex justify-around opacity-85"
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`${large ? 'w-5' : 'w-2'} h-full bg-[#111622] flex justify-center`}>
            <div className={`${large ? 'w-2' : 'w-1'} h-3/4 my-auto bg-[#232d42]/60`} />
          </div>
        ))}
      </div>

      {/* Subtle dojo measurement grid */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 bottom-[22%] opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)',
          backgroundSize: large ? '42px 42px' : '18px 18px',
        }}
      />

      {/* Center dojo panel & concentric rings */}
      <div
        aria-hidden="true"
        className={`absolute left-1/2 top-[39%] -translate-x-1/2 -translate-y-1/2 border border-[#263147]/80 flex items-center justify-center ${
          large ? 'w-[34%] h-[42%]' : 'w-[36%] h-[40%]'
        }`}
      >
        <div
          className={`rounded-full border border-[#334155]/70 flex items-center justify-center ${
            large ? 'w-28 h-28' : 'w-10 h-10'
          }`}
        >
          <div
            className={`rounded-full border border-[#334155]/60 ${
              large ? 'w-18 h-18' : 'w-6 h-6'
            }`}
          />
        </div>
      </div>

      {/* Floor perspective grid & ground line */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[78%] bottom-0 border-t-2 border-slate-500/90"
        style={{
          background: 'linear-gradient(to bottom, #1c2331 0%, #0e121a 100%)',
          backgroundImage:
            'linear-gradient(to right, rgba(46,58,80,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(46,58,80,0.4) 1px, transparent 1px)',
          backgroundSize: large ? '44px 18px' : '18px 8px',
        }}
      >
        {/* P1 / Center / P2 floor markers */}
        <div className="absolute left-[36%] top-0 w-4 h-1 bg-blue-500/80" />
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-1 h-2.5 bg-amber-400/85" />
        <div className="absolute right-[36%] top-0 w-4 h-1 bg-red-500/80" />
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
      />
    </div>
  );
}

export function StageSelectScreen({
  modeTitle,
  modeBadge,
  side1Label,
  side2Label,
  p1Team,
  p2Team,
  confirmLabel = 'Confirm Stage',
  confirmAccent = 'red',
  onBack,
  onConfirm,
}: StageSelectScreenProps) {
  // Default to a randomly chosen registered Beta stage for every new eligible match
  const [selectedStageId, setSelectedStageId] = useState<StageId>(() => getRandomStageId());
  const [isRandomPick, setIsRandomPick] = useState(true);

  // Keep Character Selection.mp3 playing seamlessly without reset or pause
  useEffect(() => {
    audioService.playMusic('characterSelection');
  }, []);

  const activeStage = getStageDefinition(selectedStageId);

  const handleSelectStage = (stageId: StageId, fromRandom = false) => {
    audioService.playSfx('ui_move');
    setSelectedStageId(stageId);
    setIsRandomPick(fromRandom);
  };

  const handleRandomize = () => {
    const next = getRandomStageId();
    handleSelectStage(next, true);
  };

  const handleConfirm = () => {
    audioService.playSfx('ui_confirm');
    onConfirm(selectedStageId);
  };

  // Keyboard support: Arrows/A/D switch stages, Enter confirms, Escape returns to Character Select
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const idx = STAGE_LIST.findIndex((s) => s.id === selectedStageId);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        const next = STAGE_LIST[(idx + 1) % STAGE_LIST.length];
        handleSelectStage(next.id, false);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        const prev = STAGE_LIST[(idx - 1 + STAGE_LIST.length) % STAGE_LIST.length];
        handleSelectStage(prev.id, false);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        audioService.playSfx('ui_back');
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const renderTeamChip = (team: FighterSelection[], label: string, accent: 'blue' | 'red') => (
    <div
      className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#0d111a]/90 border ${
        accent === 'blue' ? 'border-blue-500/40' : 'border-red-500/40'
      }`}
    >
      <span
        className={`text-[10px] font-mono-tabular font-bold uppercase tracking-wider ${
          accent === 'blue' ? 'text-blue-400' : 'text-red-400'
        }`}
      >
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        {team.map((member, idx) => {
          const asset = getSkinAsset(member.characterId, member.skinId);
          return (
            <div
              key={`${label}-${idx}-${member.characterId}`}
              className="flex items-center gap-1.5 pr-1.5 rounded bg-black/50 border border-white/10"
            >
              <img
                src={asset.imagePath}
                alt={CHARACTERS[member.characterId].name}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-l object-cover object-top"
              />
              <span className="font-display text-xs font-bold text-white uppercase tracking-wide">
                {CHARACTERS[member.characterId].name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#05070b] text-zinc-100 flex flex-col overflow-hidden px-4 py-4 md:px-8 md:py-5">
      {/* Dark metallic atmosphere matching CharacterSelectScreen & MainMenu */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -left-48 -top-36 w-[560px] h-[560px] rounded-full blur-[150px] transition-colors duration-500"
          style={{
            backgroundColor:
              activeStage.id === 'blood_temple'
                ? 'rgba(185,28,28,0.26)'
                : activeStage.id === 'reflection_world'
                  ? 'rgba(79,70,229,0.22)'
                  : activeStage.id === 'abandoned_city'
                    ? 'rgba(71,85,105,0.22)'
                    : activeStage.id === 'the_void'
                      ? 'rgba(100,116,139,0.16)'
                      : 'rgba(29,78,216,0.2)',
          }}
        />
        <div
          className="absolute -right-48 -top-36 w-[560px] h-[560px] rounded-full blur-[150px] transition-colors duration-500"
          style={{
            backgroundColor:
              activeStage.id === 'blood_temple'
                ? 'rgba(127,29,29,0.28)'
                : activeStage.id === 'reflection_world'
                  ? 'rgba(67,56,202,0.18)'
                  : activeStage.id === 'abandoned_city'
                    ? 'rgba(51,65,85,0.2)'
                    : activeStage.id === 'the_void'
                      ? 'rgba(71,85,105,0.14)'
                      : 'rgba(220,38,38,0.16)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, #e4e4e7 0px, #e4e4e7 1px, transparent 1px, transparent 42px)',
          }}
        />
        <div className="absolute top-4 left-4 w-9 h-9 border-t-2 border-l-2 border-blue-500/45" />
        <div className="absolute top-4 right-4 w-9 h-9 border-t-2 border-r-2 border-red-500/45" />
        <div className="absolute bottom-4 left-4 w-9 h-9 border-b-2 border-l-2 border-zinc-400/25" />
        <div className="absolute bottom-4 right-4 w-9 h-9 border-b-2 border-r-2 border-zinc-400/25" />
      </div>

      {/* Top Header */}
      <header className="relative z-10 max-w-[1320px] w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-zinc-400/15">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('ui_back');
              onBack();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111520] hover:bg-[#1a2030] border border-zinc-400/20 text-xs font-semibold text-zinc-200 cursor-pointer whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono-tabular font-bold uppercase tracking-[0.2em] text-red-400">
                {modeBadge}
              </span>
              <span className="text-zinc-600 text-[10px]">·</span>
              <span className="text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-zinc-400">
                {modeTitle}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-wide text-white leading-none">
              SELECT STAGE
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111520] hover:bg-[#1c2336] border border-zinc-400/20 text-xs font-semibold text-zinc-200 cursor-pointer whitespace-nowrap transition-colors"
            title="Pick a random registered stage"
          >
            <Shuffle className="w-3.5 h-3.5 text-amber-400" />
            Random
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg font-display text-lg font-extrabold tracking-wider uppercase text-white border transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap ${
              confirmAccent === 'blue'
                ? 'bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-500 border-blue-300/45 shadow-[0_0_24px_rgba(37,99,235,0.3)]'
                : 'bg-gradient-to-r from-red-700 via-red-600 to-red-700 hover:from-red-600 hover:to-red-500 border-red-300/45 shadow-[0_0_24px_rgba(220,38,38,0.32)]'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            {confirmLabel}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-[1320px] w-full mx-auto flex-1 flex flex-col justify-center gap-5 py-5">
        {/* Intact Matchup Strip */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {renderTeamChip(p1Team, side1Label, 'blue')}
          <span className="font-display text-sm font-black tracking-[0.2em] text-zinc-500">
            VS
          </span>
          {renderTeamChip(p2Team, side2Label, 'red')}
        </div>

        {/* Featured Large Preview Banner */}
        <div
          className="relative w-full max-w-[960px] mx-auto aspect-[21/9] rounded-xl overflow-hidden border-2 transition-colors duration-300 shadow-[0_20px_60px_rgba(0,0,0,0.7)]"
          style={{
            borderColor: `${activeStage.accentHex}cc`,
            boxShadow: `0 0 38px ${activeStage.accentHex}30, 0 20px 60px rgba(0,0,0,0.7)`,
          }}
        >
          <StagePreviewArtwork stageId={activeStage.id} large />

          {/* Corner badge */}
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/75 border text-[10px] font-mono-tabular font-bold uppercase tracking-[0.16em] text-white"
              style={{ borderColor: `${activeStage.accentHex}90` }}
            >
              <Check className="w-3 h-3" style={{ color: activeStage.accentHex }} />
              {isRandomPick ? 'Selected (Random Default)' : 'Selected Stage'}
            </span>
          </div>

          {/* Stage Title Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-gradient-to-t from-black/95 via-black/65 to-transparent flex flex-col gap-1 pointer-events-none">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-wide text-white leading-none drop-shadow">
              {activeStage.name}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl">
              {activeStage.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] font-mono-tabular text-zinc-400 pt-0.5">
              <span>OST: {activeStage.musicLabel}</span>
              {activeStage.musicCredit && (
                <span className="text-zinc-500">· {activeStage.musicCredit}</span>
              )}
            </div>
          </div>
        </div>

        {/* Stage Roster Selector Cards */}
        <div className="w-full max-w-[1180px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {STAGE_LIST.map((stage) => {
            const isSelected = stage.id === selectedStageId;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleSelectStage(stage.id, false)}
                onDoubleClick={() => {
                  setSelectedStageId(stage.id);
                  setIsRandomPick(false);
                  audioService.playSfx('ui_confirm');
                  onConfirm(stage.id);
                }}
                className={`group relative rounded-xl overflow-hidden border-2 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isSelected
                    ? 'scale-[1.01] bg-[#121622]'
                    : 'border-zinc-700/70 bg-[#0b0e15] opacity-80 hover:opacity-100 hover:border-zinc-400/80'
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: stage.accentHex,
                        boxShadow: `0 0 26px ${stage.accentHex}45`,
                      }
                    : undefined
                }
              >
                <div className="relative aspect-[16/7] w-full overflow-hidden">
                  <StagePreviewArtwork stageId={stage.id} />
                  {isSelected && (
                    <div
                      className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/80 border text-[9px] font-mono-tabular font-bold uppercase tracking-wider text-white"
                      style={{ borderColor: stage.accentHex }}
                    >
                      <Check className="w-3 h-3" style={{ color: stage.accentHex }} />
                      Active
                    </div>
                  )}
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-display text-xl font-extrabold uppercase tracking-wide text-white leading-tight truncate">
                      {stage.name}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                      {stage.subtitle}
                    </div>
                  </div>
                  <div
                    className="w-2.5 h-8 rounded-sm shrink-0 transition-opacity"
                    style={{
                      backgroundColor: stage.accentHex,
                      opacity: isSelected ? 1 : 0.25,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </main>

      {/* Footer Strip */}
      <footer className="relative z-10 max-w-[1320px] w-full mx-auto pt-2.5 border-t border-zinc-400/15 flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono-tabular text-zinc-500">
        <span>Left / Right (or A / D): Switch Stage · Enter / Double-Click: Confirm · Esc: Back to Character Select</span>
        <span>Music: Character Selection.mp3</span>
      </footer>
    </div>
  );
}
