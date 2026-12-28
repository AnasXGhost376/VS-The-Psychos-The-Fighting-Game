import { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { audioService } from '../services/audioService';
import {
  ACTION_LABELS,
  ACTION_ORDER,
  formatKeyCode,
  LAPTOP_P2_CONTROLS,
  settingsService,
} from '../services/settingsService';
import {
  ControlAction,
  CpuDifficulty,
  DoubleKoPolicy,
  GameSettings,
  RoundsToWinOption,
  RoundTimerOption,
  TimeoutPolicy,
} from '../types/game';

interface OptionsScreenProps {
  onBack: () => void;
}

export function OptionsScreen({ onBack }: OptionsScreenProps) {
  const [settings, setSettings] = useState<GameSettings>(() =>
    settingsService.getSettings()
  );
  const [listening, setListening] = useState<{
    player: 1 | 2;
    action: ControlAction;
  } | null>(null);
  const [gamepadConnected, setGamepadConnected] = useState<number>(0);

  useEffect(() => {
    audioService.playMusic('mainMenu');
    const unsub = settingsService.subscribe(setSettings);
    const checkPads = () => {
      if (navigator.getGamepads) {
        const count = Array.from(navigator.getGamepads()).filter(Boolean).length;
        setGamepadConnected(count);
      }
    };
    checkPads();
    window.addEventListener('gamepadconnected', checkPads);
    window.addEventListener('gamepaddisconnected', checkPads);
    return () => {
      unsub();
      window.removeEventListener('gamepadconnected', checkPads);
      window.removeEventListener('gamepaddisconnected', checkPads);
    };
  }, []);

  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setListening(null);
        return;
      }
      settingsService.updateSettings((prev) => ({
        ...prev,
        p1Controls:
          listening.player === 1
            ? { ...prev.p1Controls, [listening.action]: e.code }
            : prev.p1Controls,
        p2Controls:
          listening.player === 2
            ? { ...prev.p2Controls, [listening.action]: e.code }
            : prev.p2Controls,
      }));
      audioService.playSfx('ui_confirm');
      setListening(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [listening]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        settingsService.updateSettings((p) => ({ ...p, fullscreen: true }));
      } else {
        await document.exitFullscreen();
        settingsService.updateSettings((p) => ({ ...p, fullscreen: false }));
      }
    } catch {
      // Browser iframe may block fullscreen; keep state aligned with actual element
      settingsService.updateSettings((p) => ({
        ...p,
        fullscreen: Boolean(document.fullscreenElement),
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#090b10] text-zinc-100 px-6 py-8 md:px-14">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-6 pb-6 border-b border-white/10">
        <button
          onClick={() => {
            audioService.playSfx('ui_back');
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121620] hover:bg-[#1a202e] border border-white/10 text-sm font-medium text-zinc-200 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Main Menu
        </button>

        <h1 className="font-display text-2xl font-extrabold tracking-wide text-white whitespace-nowrap shrink-0">
          OPTIONS & CONFIGURATION
        </h1>

        <div className="text-xs text-zinc-400 whitespace-nowrap shrink-0">
          Saved Automatically
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto py-8 space-y-8">
        {/* Audio, Gameplay & Display */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Audio */}
          <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">Audio</h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Music Volume</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-xs text-zinc-400">
                    {Math.round(settings.musicVolume * 100)}%
                  </span>
                  <button
                    onClick={() =>
                      settingsService.updateSettings((p) => ({
                        ...p,
                        musicMuted: !p.musicMuted,
                      }))
                    }
                    className="p-1.5 rounded bg-[#1a202e] hover:bg-[#242c3f] cursor-pointer"
                    title={settings.musicMuted ? 'Unmute Music' : 'Mute Music'}
                  >
                    {settings.musicMuted ? (
                      <VolumeX className="w-4 h-4 text-red-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-zinc-200" />
                    )}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.musicVolume * 100)}
                onChange={(e) =>
                  settingsService.updateSettings((p) => ({
                    ...p,
                    musicVolume: Number(e.target.value) / 100,
                  }))
                }
                className="w-full accent-red-500 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Sound Effects Volume</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-xs text-zinc-400">
                    {Math.round(settings.sfxVolume * 100)}%
                  </span>
                  <button
                    onClick={() =>
                      settingsService.updateSettings((p) => ({
                        ...p,
                        sfxMuted: !p.sfxMuted,
                      }))
                    }
                    className="p-1.5 rounded bg-[#1a202e] hover:bg-[#242c3f] cursor-pointer"
                    title={settings.sfxMuted ? 'Unmute SFX' : 'Mute SFX'}
                  >
                    {settings.sfxMuted ? (
                      <VolumeX className="w-4 h-4 text-red-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-zinc-200" />
                    )}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.sfxVolume * 100)}
                onChange={(e) => {
                  settingsService.updateSettings((p) => ({
                    ...p,
                    sfxVolume: Number(e.target.value) / 100,
                  }));
                  audioService.playSfx('ui_move');
                }}
                className="w-full accent-red-500 cursor-pointer"
              />
            </div>

            <div className="pt-3 border-t border-white/10 space-y-1 text-[11px] text-zinc-400">
              <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-zinc-500">
                Music Credits
              </div>
              <div className="leading-relaxed">
                <span className="text-zinc-300">Snaps In The Dark</span> — Music by mumusi_c21 —{' '}
                <span className="text-indigo-300 break-all">
                  https://mumusi-c21.itch.io/snaps-in-the-dark
                </span>
              </div>
            </div>
          </div>

          {/* Gameplay */}
          <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Gameplay</h2>
            <div className="space-y-2">
              <label className="block text-sm text-zinc-300">CPU Difficulty</label>
              <div className="grid grid-cols-2 gap-2">
                {(['easy', 'normal', 'hard', 'psycho'] as CpuDifficulty[]).map(
                  (diff) => (
                    <button
                      key={diff}
                      onClick={() => {
                        audioService.playSfx('ui_confirm');
                        settingsService.updateSettings((p) => ({
                          ...p,
                          cpuDifficulty: diff,
                        }));
                      }}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        settings.cpuDifficulty === diff
                          ? 'bg-red-600 text-white'
                          : 'bg-[#1a202e] text-zinc-300 hover:bg-[#242c3f]'
                      }`}
                    >
                      {diff}
                    </button>
                  )
                )}
              </div>
            </div>
            <div className="text-xs text-zinc-400 pt-1">
              Connected Gamepads Detected:{' '}
              <span className="font-mono-tabular text-zinc-200">
                {gamepadConnected}
              </span>
            </div>
          </div>

          {/* Display */}
          <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Display</h2>
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-300">Fullscreen Mode</span>
              <button
                onClick={toggleFullscreen}
                className="px-4 py-2 rounded-lg bg-[#1a202e] hover:bg-[#252e42] border border-white/10 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {document.fullscreenElement ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              </button>
            </div>
            <div className="space-y-2">
              <label className="block text-sm text-zinc-300">
                Stage Render Scale
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['100%', '85%', '75%'] as const).map((scale) => (
                  <button
                    key={scale}
                    onClick={() =>
                      settingsService.updateSettings((p) => ({
                        ...p,
                        resolutionScale: scale,
                      }))
                    }
                    className={`px-3 py-2 rounded-lg text-xs font-mono-tabular font-semibold cursor-pointer ${
                      settings.resolutionScale === scale
                        ? 'bg-red-600 text-white'
                        : 'bg-[#1a202e] text-zinc-300 hover:bg-[#242c3f]'
                    }`}
                  >
                    {scale}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Configurable Unresolved Prototype Rules (Section 21) */}
        <section className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Provisional Match & Mechanic Policies
            </h2>
            <p className="text-xs text-zinc-400">
              Configurable behavior for open Phase 1 design rules pending final approval.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-semibold">
                Timeout Rule
              </label>
              <select
                value={settings.unresolvedRules.timeoutPolicy}
                onChange={(e) =>
                  settingsService.updateSettings((p) => ({
                    ...p,
                    unresolvedRules: {
                      ...p.unresolvedRules,
                      timeoutPolicy: e.target.value as TimeoutPolicy,
                    },
                  }))
                }
                className="w-full bg-[#1a202e] border border-white/10 rounded-lg px-3 py-2 text-zinc-200"
              >
                <option value="higher_hp_percentage">Higher HP % Wins</option>
                <option value="higher_raw_hp">Higher Raw HP Wins</option>
                <option value="draw_round">Draw Round</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-semibold">
                Simultaneous Defeat (Double K.O.)
              </label>
              <select
                value={settings.unresolvedRules.doubleKoPolicy}
                onChange={(e) =>
                  settingsService.updateSettings((p) => ({
                    ...p,
                    unresolvedRules: {
                      ...p.unresolvedRules,
                      doubleKoPolicy: e.target.value as DoubleKoPolicy,
                    },
                  }))
                }
                className="w-full bg-[#1a202e] border border-white/10 rounded-lg px-3 py-2 text-zinc-200"
              >
                <option value="draw_no_point">Draw (No Point)</option>
                <option value="both_gain_point">Both Gain 1 Point</option>
                <option value="replay_round">Replay Round</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-semibold">
                Rounds to Win
              </label>
              <select
                value={settings.unresolvedRules.roundsToWin}
                onChange={(e) =>
                  settingsService.updateSettings((p) => ({
                    ...p,
                    unresolvedRules: {
                      ...p.unresolvedRules,
                      roundsToWin: Number(e.target.value) as RoundsToWinOption,
                    },
                  }))
                }
                className="w-full bg-[#1a202e] border border-white/10 rounded-lg px-3 py-2 text-zinc-200"
              >
                <option value={1}>First to 1 Round</option>
                <option value={2}>First to 2 Rounds (Default)</option>
                <option value={3}>First to 3 Rounds</option>
                <option value={4}>First to 4 Rounds</option>
                <option value={5}>First to 5 Rounds</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-semibold">
                Round Time
              </label>
              <select
                value={String(settings.unresolvedRules.roundTimerSeconds)}
                onChange={(e) => {
                  const val = e.target.value;
                  settingsService.updateSettings((p) => ({
                    ...p,
                    unresolvedRules: {
                      ...p.unresolvedRules,
                      roundTimerSeconds:
                        val === 'infinite'
                          ? 'infinite'
                          : (Number(val) as RoundTimerOption),
                    },
                  }));
                }}
                className="w-full bg-[#1a202e] border border-white/10 rounded-lg px-3 py-2 text-zinc-200"
              >
                <option value="30">30 Seconds</option>
                <option value="60">60 Seconds</option>
                <option value="90">90 Seconds (Default)</option>
                <option value="99">99 Seconds</option>
                <option value="infinite">Infinite</option>
              </select>
            </div>
          </div>
        </section>

        {/* Independent P1 & P2 Key Remapping */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-white">
                Controls & Remapping
              </h2>
              <p className="text-xs text-zinc-400">
                Click any binding button, then press a new keyboard key (or Esc to cancel).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  settingsService.updateSettings((p) => ({
                    ...p,
                    p2Controls: { ...LAPTOP_P2_CONTROLS },
                  }));
                  audioService.playSfx('ui_confirm');
                }}
                className="px-3.5 py-2 rounded-lg bg-[#1a202e] hover:bg-[#242c3f] border border-white/10 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Laptop P2 Key Preset (No Numpad)
              </button>
              <button
                onClick={() => {
                  settingsService.resetControls('both');
                  audioService.playSfx('ui_confirm');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-xs font-semibold text-red-200 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All Controls
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {([1, 2] as const).map((playerNum) => {
              const map =
                playerNum === 1 ? settings.p1Controls : settings.p2Controls;
              return (
                <div
                  key={playerNum}
                  className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <h3
                      className={`font-display text-xl font-bold ${
                        playerNum === 1 ? 'text-blue-400' : 'text-red-400'
                      }`}
                    >
                      Player {playerNum} Keyboard Bindings
                    </h3>
                    <button
                      onClick={() => {
                        settingsService.resetControls(playerNum);
                        audioService.playSfx('ui_back');
                      }}
                      className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Reset P{playerNum}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ACTION_ORDER.map((action) => {
                      const isWaiting =
                        listening?.player === playerNum &&
                        listening?.action === action;
                      return (
                        <div
                          key={action}
                          className="flex items-center justify-between gap-2 bg-[#0d1017] px-3 py-2 rounded-lg border border-white/5"
                        >
                          <span className="text-xs text-zinc-300 truncate">
                            {ACTION_LABELS[action]}
                          </span>
                          <button
                            onClick={() => setListening({ player: playerNum, action })}
                            className={`px-2.5 py-1 rounded font-mono-tabular text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                              isWaiting
                                ? 'bg-amber-500 text-black'
                                : 'bg-[#1a202e] hover:bg-[#273044] text-zinc-100'
                            }`}
                          >
                            {isWaiting ? 'Press Key...' : formatKeyCode(map[action])}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
