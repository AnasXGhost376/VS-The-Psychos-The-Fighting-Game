import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gamepad2,
  Layers,
  Play,
  Shield,
  Sparkles,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import { SKIN_ASSETS, getSkinAsset } from '../data/assets';
import { CHARACTERS, CHARACTER_LIST } from '../data/characters';
import { STAGE_LIST } from '../data/stages';
import { audioService } from '../services/audioService';
import {
  ACTION_LABELS,
  ACTION_ORDER,
  formatKeyCode,
  settingsService,
} from '../services/settingsService';
import { CharacterId, FighterSelection, GameSettings } from '../types/game';

interface TrainingTutorialProps {
  /** Defaults the Roster Move List tab to Player 1's currently selected fighter */
  p1Selection: FighterSelection;
  onClose: () => void;
  onGoToStageSelect: () => void;
}

type TutorialTabId =
  | 'basics'
  | 'combos'
  | 'energy'
  | 'defense'
  | 'transform'
  | 'tag'
  | 'modes'
  | 'roster';

interface TutorialTab {
  id: TutorialTabId;
  label: string;
  shortTitle: string;
  icon: typeof BookOpen;
}

const TUTORIAL_TABS: TutorialTab[] = [
  { id: 'basics', label: '01. Basics & Controls', shortTitle: 'Controls', icon: Gamepad2 },
  { id: 'combos', label: '02. Attacks & Combos', shortTitle: 'Combos', icon: Swords },
  { id: 'energy', label: '03. Energy & Supers', shortTitle: 'Energy', icon: Zap },
  { id: 'defense', label: '04. Defense & Shields', shortTitle: 'Defense', icon: Shield },
  { id: 'transform', label: '05. EXE Awakening', shortTitle: 'Awakening', icon: Sparkles },
  { id: 'tag', label: '06. Tag 2v2 System', shortTitle: 'Tag 2v2', icon: Users },
  { id: 'modes', label: '07. Modes, Stages & Lab', shortTitle: 'Modes & Stages', icon: Layers },
  { id: 'roster', label: '08. All 21 Fighters', shortTitle: 'Roster Guide', icon: Flame },
];

const CHARACTER_NOTES: Record<CharacterId, string> = {
  loid: 'EXE Shield (5s full immunity at 100% Guard). Temporal Lock (Up + Special) freezes hit opponents in time for 5s. EXE Ultimate unlocks during Awakening (press Transform again, 0E).',
  sotaku: 'Lightning Shield (5s immunity). 10-hit Light Combo & 5-hit Air Combo. Light Flash Counter (Down + Special initial window). Divine Zero unlocks during Awakening (0E).',
  betty: 'Nightmare Shield (5s immunity). Rhabdophobia (Back + Special) intercepts enemy projectiles for counter-energy. Soul Harpoon (Down + Special) pulls opponents in. True Form unlocks Akumu\'s Final Nightmare (0E).',
  chara: 'Genocide Shield (5s immunity). Crimson Counter (Back + Special) counters direct melee hits (not throws or projectiles). True Determination manifests the Real Knife and unlocks Erase Everything (0E).',
  papyrus: 'Great Shield (5s immunity, briefly shields Tag teammate on Tag Guard). 10-hit Light Combo, 10-hit Heavy Bone Devastation Combo, 5-hit Air Combo. Unleashed unlocks NYEH HEH HEH! THE UNSTOPPABLE PAPYRUS! (0E).',
  shadow: 'Chaos Shield (5s immunity). Chaos Control (Back + Special) turns the arena monochrome while freezing the opponent for 5s. Super Shadow adds EXE Chaos Counter and unlocks Chaos Comet Breaker (0E).',
  exetior: 'EXE Shield (5s immunity). 10-hit Light & Heavy Combos, Cosmic Sphere (0E), Cosmic Execution throw, and delayed collapsing Cosmic Rift (Back + Special). Super Exetior unlocks The Highest Annihilation (0E).',
  edd: 'EXE Shield (5s immunity). 10-hit Light Kickboxing & Heavy Impact Combos, Cola Burst projectile (0E), and Counter Impact / EXE Ki Reversal (Back + Special). Power Edd unlocks Cola Dragon Breaker (0E).',
  tom: 'EXE Shield (5s immunity). 10-hit Light Boxing & Heavy Street Brawling Combos, Hellish Headbutt projectile (0E), and Iron Guard Counter / Demon Reversal (Back + Special). Demon Tom unlocks Demon Apocalypse (0E).',
  matt: 'EXE Shield (5s immunity). 10-hit Quick Boxing & Heavy Power Impact Combos, Matt\'s Mirror Toss (0E), and Rapid Counter / Demon Reversal (Back + Special). Mirror Demon unlocks Mirror Apocalypse (0E).',
  tord: 'EXE Shield (5s immunity). Tactical ranged pistol pressure, precision counters, and mechanical Red Leader Awakening with upgraded EXE Specials and ultimate finisher (0E).',
  pikaloli: 'EXE Shield (5s immunity). Fast knife rushes, pixel traps/bursts, digital stars, and Yandere Activated corruption aura with upgraded EXE Specials and ultimate finisher (0E).',
  girlfriend: 'EXE Shield (5s immunity). 10-hit Infernal Rhythm & Hell\'s Empress Combos, Demon Flame (0E), Devil\'s Reversal throw, and Hell Counter (Back + Special). Demonic Awakening unlocks Hell\'s Final Encore (0E).',
  boyfriend: 'EXE Shield (5s immunity). 10-hit Beatdown & Offbeat Breaker Combos, Sonic Boom (0E), Mic Drop Toss throw, and Rhythm Counter (Back + Special). Four skin-mapped transformations (Super, Psycho, Demon, Electric Neo) unlock Final Form Beatdown (0E).',
  robert: 'EXE Shield (5s immunity). Pistol & Red Blast hybrid pressure, Impostor Takedown throw, and Tactical Counter (Back + Special). True Form removes the pistol, uses Red Blast + demon eye-slit wings, and unlocks TRUE FORM ANNIHILATION (0E).',
  mitori: 'EXE Shield (5s immunity). Green Rush & Psychotic Green Execution combos, Green Blast (0E), and Psycho Counter (Back + Special). Green Psycho Rampage (3E) briefly activates Half Transformed; True Form removes the knife and unlocks TRUE FORM ANNIHILATION (0E).',
  dillaw: 'EXE Shield (5s immunity). Yellow Rush & Tactical Breakdown combos, Tool Toss (0E), Crew Takedown throw, and Tactical Counter (Back + Special). Full Power unleashes golden lightning aura and unlocks Golden Crew\'s Final Judgment (0E).',
  pinku: 'EXE Shield (5s immunity). Pink Rush & Deadly Elegance combos, Pink Blade (0E), Pink Surprise throw, and Playful Counter (Back + Special). Yangire Activated brings crimson eyes, swirling ribbons/petals, and unlocks Yangire\'s Final Smile (0E).',
  tabi: 'Hollow Rage Shield (5s immunity). Broken Rhythm & No Forgiveness combos, Ex-Boyfriend\'s Blade (0E), Broken Promise throw, and Bitter Counter (Back + Special). Ultimate Genocide unleashes void smoke/fissures and unlocks No Mercy (0E).',
  agoti: 'Broken Reality Shield (5s immunity). Digital Breakdown & Screen Meltdown combos, Screen Blast (0E), Out of the Frame throw, and Frame Skip / Demon Counter (Back + Special). Void Unleashed adds VHS tear slices and Void Distortion teleport-behind, unlocking Screen Demon — Total Void (0E).',
  coverdp: 'Adaptive Mimicry: Every round, CoverDP randomly mimics another playable fighter (excluding himself), copying their full combos, throw, specials, supers, ultimate, and transformation. Always uses a green standard EXE Shield, tints copied weapons/effects green, and mimics the special shape of every transformation with his green energy. Skins: Default & Kaylen.',
};

const SHIELD_TABLE: { fighters: string; shield: string; note: string }[] = [
  { fighters: 'Loid, Exetior, Edd, Tom, Matt, Tord, PikaLoli, Girlfriend, Boyfriend, Robert, Mitori, Dillaw, Pinku, CoverDP', shield: 'EXE Shield', note: '5s full attack immunity (CoverDP always uses green standard EXE Shield)' },
  { fighters: 'Sotaku', shield: 'Lightning Shield', note: '5s electric attack immunity' },
  { fighters: 'Betty Noire', shield: 'Nightmare Shield', note: '5s full attack immunity' },
  { fighters: 'Chara Dreemurr', shield: 'Genocide Shield', note: '5s full attack immunity' },
  { fighters: 'Papyrus', shield: 'Great Shield', note: '5s full attack immunity; also shields Tag partner briefly during Tag Guard' },
  { fighters: 'Shadow', shield: 'Chaos Shield', note: '5s full attack immunity' },
  { fighters: 'Tabi', shield: 'Hollow Rage Shield', note: '5s dark-energy attack immunity' },
  { fighters: 'Agoti', shield: 'Broken Reality Shield', note: '5s VHS/void attack immunity (matches skin palette)' },
];

export function TrainingTutorial({
  p1Selection,
  onClose,
  onGoToStageSelect,
}: TrainingTutorialProps) {
  const [settings, setSettings] = useState<GameSettings>(() => settingsService.getSettings());
  const [activeTab, setActiveTab] = useState<TutorialTabId>('basics');
  const [selectedCharId, setSelectedCharId] = useState<CharacterId>(p1Selection.characterId);

  useEffect(() => {
    return settingsService.subscribe(setSettings);
  }, []);

  const currentIdx = TUTORIAL_TABS.findIndex((t) => t.id === activeTab);
  const goTab = (id: TutorialTabId) => {
    audioService.playSfx('ui_move');
    setActiveTab(id);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        audioService.playSfx('ui_back');
        onClose();
      } else if (e.code === 'ArrowRight' && e.shiftKey) {
        e.preventDefault();
        const next = TUTORIAL_TABS[(currentIdx + 1) % TUTORIAL_TABS.length];
        goTab(next.id);
      } else if (e.code === 'ArrowLeft' && e.shiftKey) {
        e.preventDefault();
        const prev = TUTORIAL_TABS[(currentIdx - 1 + TUTORIAL_TABS.length) % TUTORIAL_TABS.length];
        goTab(prev.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIdx, onClose]);

  const p1 = settings.p1Controls;
  const p2 = settings.p2Controls;
  const k = (code: string) => formatKeyCode(code);

  const selectedChar = CHARACTERS[selectedCharId];
  const selectedCharSkins = SKIN_ASSETS[selectedCharId];
  const selectedCharAsset = useMemo(
    () =>
      selectedCharId === p1Selection.characterId
        ? getSkinAsset(selectedCharId, p1Selection.skinId)
        : selectedCharSkins[0],
    [p1Selection.characterId, p1Selection.skinId, selectedCharId, selectedCharSkins]
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'basics':
        return (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-extrabold text-white">
                01. Game Basics &amp; Live Configured Controls
              </h2>
              <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
                VS The Psychos: The Fighting Game is a fast 2D fighter with 21 playable characters, 5 stages, finite combo chains, Energy &amp; Super meters, Guard &amp; Shields, 10-second EXE Awakening transformations, and Tag 2v2 combat. Every key below reflects your live saved controls from Options.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 space-y-1.5">
                <div className="font-display text-xl font-bold text-white">Match Flow</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Title Menu &rarr; Main Menu &rarr; Mode Setup &rarr; Character Select &rarr; Stage Select &rarr; Versus Screen &rarr; Character Intro &rarr; Fight.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 space-y-1.5">
                <div className="font-display text-xl font-bold text-white">Goal &amp; Winning Rounds</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Reduce the opponent&apos;s HP to 0 before the timer runs out, or hold the higher HP when time expires. Default Versus is First to 2 rounds (configurable in Options).
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 space-y-1.5">
                <div className="font-display text-xl font-bold text-white">Quick Shortcuts</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Press <span className="font-mono-tabular text-zinc-200">Esc</span> during any match to pause. Double-tap Left/Right to dash. Gamepads on ports 1 &amp; 2 work automatically.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0e121b] border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-zinc-400">
                      <th className="py-3 px-4 font-semibold">Action</th>
                      <th className="py-3 px-4 font-semibold text-blue-400">Player 1</th>
                      <th className="py-3 px-4 font-semibold text-red-400">Player 2</th>
                      <th className="py-3 px-4 font-semibold">How It Works</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {ACTION_ORDER.map((action) => (
                      <tr key={action} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 px-4 font-medium text-zinc-200 whitespace-nowrap">
                          {ACTION_LABELS[action]}
                        </td>
                        <td className="py-2.5 px-4 font-mono-tabular text-blue-300 whitespace-nowrap">
                          {k(p1[action])}
                        </td>
                        <td className="py-2.5 px-4 font-mono-tabular text-red-300 whitespace-nowrap">
                          {k(p2[action])}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-zinc-400">
                          {action === 'left' && 'Move left / hold back to retreat (double-tap to dash)'}
                          {action === 'right' && 'Move right / advance toward opponent (double-tap to dash)'}
                          {action === 'up' && 'Jump (combine with Light for Air Combo)'}
                          {action === 'down' && `Crouch / hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard for Shield`}
                          {action === 'light' && 'Repeated presses perform finite Light Combo ending in a Finisher'}
                          {action === 'heavy' && 'Repeated presses perform finite Heavy Combo ending in a Finisher'}
                          {action === 'projectile' && 'Ranged signature projectile (0 Energy cost)'}
                          {action === 'special' && 'Directional Special with Neutral / Fwd / Back / Down / Up (1 Energy)'}
                          {action === 'super' && 'Neutral = Super 1 (2E), Forward = Super 2 (2E), Back = Ultimate (3E)'}
                          {action === 'block' && 'Hold to guard attacks and reduce damage to small chip damage'}
                          {action === 'charge' && 'Hold on ground to fill Energy Meter up to 3 levels'}
                          {action === 'tag' && 'Tag 2v2: Neutral Switch (0E), Fwd Assist (1E), Back Guard (2E), Down Combo (3E)'}
                          {action === 'transform' && 'Activate EXE Awakening at 100% Gauge; press again in Awakening for EXE Ultimate (0E)'}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-white/[0.02]">
                      <td className="py-2.5 px-4 font-medium text-amber-300 whitespace-nowrap">
                        Throw
                      </td>
                      <td className="py-2.5 px-4 font-mono-tabular text-blue-300 whitespace-nowrap">
                        {k(p1.light)} + {k(p1.heavy)}
                      </td>
                      <td className="py-2.5 px-4 font-mono-tabular text-red-300 whitespace-nowrap">
                        {k(p2.light)} + {k(p2.heavy)}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-zinc-400">
                        Close-range unblockable grab against grounded standing opponents (cannot grab airborne or downed foes)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'combos':
        return (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-extrabold text-white">
                02. Attacks, Combos, Throws &amp; Knockdowns
              </h2>
              <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
                Every fighter uses independent Light and Heavy attack buttons with finite, deliberately timed combo routes. Pressing repeatedly buffers the next hit cleanly during active or recovery frames.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-2xl font-bold text-white">
                  Light &amp; Heavy Chains ({k(p1.light)} / {k(p1.heavy)})
                </div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Light attacks start fast and safely build Energy and Transformation Gauge. Heavy attacks hit harder, push farther, and often launch or knock down on the Finisher. Many fighters feature full <strong className="text-zinc-200">10-hit Light Combos</strong>, <strong className="text-zinc-200">10-hit Heavy Combos</strong>, and <strong className="text-zinc-200">5-hit Air Combos</strong>.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-2xl font-bold text-white">
                  Air Combos &amp; Finishers
                </div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Jump ({k(p1.up)}) and tap Light ({k(p1.light)}) to perform an aerial combo chain. Grounded and aerial Finishers launch or knock down the opponent, resetting neutral and giving you space to charge Energy or pressure their wakeup.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-2xl font-bold text-white">
                  Throws ({k(p1.light)} + {k(p1.heavy)})
                </div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Press Light and Heavy together at close range to break through blocking opponents. Throws only connect against grounded fighters who are not invulnerable or knocked down.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-2xl font-bold text-white">
                  Signature Projectile ({k(p1.projectile)})
                </div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Every character has a 0-Energy projectile for zoning and screen control. Opposing projectiles cancel each other out on contact with a spark burst.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-3">
              <div className="font-display text-2xl font-bold text-white">
                How Hitstun, Knockdown &amp; Wakeup Work
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-300 leading-relaxed">
                <div className="space-y-1">
                  <div className="font-semibold text-blue-300">Hitstop &amp; Hitstun</div>
                  <p className="text-zinc-400">
                    Clean hits freeze briefly (hitstop) for punchy impact, then keep the target in hitstun so you can link follow-up hits. Combo counter resets 1.6s after the last hit.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold text-amber-300">Knockdown Protection</div>
                  <p className="text-zinc-400">
                    While a character is knocked down and getting back up, they are completely protected from melee hits, throws, pulls, projectiles (which pass right over them), assists, and Cosmic Rifts.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold text-emerald-300">Standing Wakeup</div>
                  <p className="text-zinc-400">
                    Once the character finishes standing up, they receive a short wakeup invulnerability window before returning to normal neutral where hits land again.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'energy':
        return (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-extrabold text-white">
                03. Energy Meter, Specials, Supers &amp; Ultimates
              </h2>
              <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
                Energy powers every directional Special, Super, Ultimate, and Tag attack. Your meter holds up to 3 full levels (300 total points). Every fighter starts at 0 Energy each round, and Tag partners track independent meters.
              </p>
            </div>

            <div className="rounded-xl bg-[#0e121b] border border-white/10 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-zinc-400">
                    <th className="py-3 px-4 font-semibold">Move Type</th>
                    <th className="py-3 px-4 font-semibold">Input (P1)</th>
                    <th className="py-3 px-4 font-semibold">Energy Cost</th>
                    <th className="py-3 px-4 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs sm:text-sm">
                  <tr>
                    <td className="py-3 px-4 font-medium text-zinc-200">Signature Projectile</td>
                    <td className="py-3 px-4 font-mono-tabular text-blue-300">{k(p1.projectile)}</td>
                    <td className="py-3 px-4 font-mono-tabular text-emerald-300">0 Energy</td>
                    <td className="py-3 px-4 text-xs text-zinc-400">Clashes with enemy projectiles; safe neutral poke</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-zinc-200">5 Directional Specials</td>
                    <td className="py-3 px-4 font-mono-tabular text-blue-300">Neutral / Fwd / Back / Down / Up + {k(p1.special)}</td>
                    <td className="py-3 px-4 font-mono-tabular text-amber-300">1 Level (100)</td>
                    <td className="py-3 px-4 text-xs text-zinc-400">Upgraded automatically into EXE Specials during Awakening</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-zinc-200">Super 1</td>
                    <td className="py-3 px-4 font-mono-tabular text-blue-300">Neutral + {k(p1.super)}</td>
                    <td className="py-3 px-4 font-mono-tabular text-amber-300">2 Levels (200)</td>
                    <td className="py-3 px-4 text-xs text-zinc-400">High-damage cinematic attack with protected startup</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-zinc-200">Super 2</td>
                    <td className="py-3 px-4 font-mono-tabular text-blue-300">Forward + {k(p1.super)}</td>
                    <td className="py-3 px-4 font-mono-tabular text-amber-300">2 Levels (200)</td>
                    <td className="py-3 px-4 text-xs text-zinc-400">Alternative 2-bar Super for combos or pressure</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-zinc-200">Ultimate</td>
                    <td className="py-3 px-4 font-mono-tabular text-blue-300">Back + {k(p1.super)}</td>
                    <td className="py-3 px-4 font-mono-tabular text-red-400">3 Levels (300)</td>
                    <td className="py-3 px-4 text-xs text-zinc-400">Full-meter signature finisher</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-zinc-200">EXE Ultimate</td>
                    <td className="py-3 px-4 font-mono-tabular text-blue-300">{k(p1.transform)} while transformed</td>
                    <td className="py-3 px-4 font-mono-tabular text-emerald-300">0 Energy (Transform Gauge)</td>
                    <td className="py-3 px-4 text-xs text-zinc-400">Once per Awakening; drains remaining Transform Gauge</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-xl font-bold text-white">How to Build Energy</div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Hold <span className="font-mono-tabular text-zinc-200">{k(p1.charge)}</span> on the ground to charge manually at any safe moment. You also gain Energy passively by landing Light/Heavy strikes, blocking incoming attacks, or taking damage.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-xl font-bold text-white">Super-to-Special Follow-Up</div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  If you land an eligible Super while still holding Energy, a short follow-up window opens so you can immediately cancel into a Special that expends your remaining Energy for extra burst damage.
                </p>
              </div>
            </div>
          </div>
        );

      case 'defense':
        return (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-extrabold text-white">
                04. Blocking, Guard Gauge, Shields &amp; Counters
              </h2>
              <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
                Good defense creates huge comeback opportunities. Manage your Guard Gauge carefully so you never suffer a Guard Break, and save 100% Guard for your fighter&apos;s 5-second Shield when facing heavy pressure or Supers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-xl font-bold text-white">Blocking ({k(p1.block)})</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Hold Block to turn normal hits, specials, and projectiles into minor chip damage while draining Guard Gauge. Guard recharges automatically when you release Block.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-xl font-bold text-white">Guard Break</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  If your Guard Gauge hits 0 from blocking too many heavy strikes or Supers, you enter a temporary stunned Guard Break state where the opponent gets a clean punish.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="font-display text-xl font-bold text-white">
                  Counters ({k(p1.special)})
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Most fighters have a counter Special on Back + {k(p1.special)} (Down + {k(p1.special)} for Sotaku). Direct melee counters punish strikes automatically; Betty&apos;s Rhabdophobia intercepts enemy projectiles instead. Counters never trigger against throws or unblockable hits.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0e121b] border border-white/10 overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-xl font-bold text-white">
                  Character Shields — Hold {k(p1.down)} + {k(p1.block)} at 100% Guard Gauge
                </span>
                <span className="text-xs font-mono-tabular text-zinc-400">
                  Duration: 5.0 seconds
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-zinc-400">
                      <th className="py-2.5 px-4 font-semibold">Shield Name</th>
                      <th className="py-2.5 px-4 font-semibold">Fighters</th>
                      <th className="py-2.5 px-4 font-semibold">Effect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {SHIELD_TABLE.map((row) => (
                      <tr key={row.shield}>
                        <td className="py-2.5 px-4 font-semibold text-zinc-100 whitespace-nowrap">
                          {row.shield}
                        </td>
                        <td className="py-2.5 px-4 text-zinc-300 text-xs">
                          {row.fighters}
                        </td>
                        <td className="py-2.5 px-4 text-zinc-400 text-xs">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'transform':
        return (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-extrabold text-white">
                05. EXE Awakening &amp; Transformations
              </h2>
              <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
                Every character builds a Transformation Gauge (0–100%) by dealing damage, taking damage, and blocking. At 100%, press <span className="font-mono-tabular text-zinc-200">{k(p1.transform)}</span> while not stunned or downed to unleash their 10-second Awakened Form.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 space-y-1">
                <div className="text-xs font-mono-tabular text-zinc-400">Activation</div>
                <div className="font-display text-2xl font-bold text-white">100% Gauge</div>
                <p className="text-xs text-zinc-400">Protected startup frames so enemies cannot easily interrupt it.</p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 space-y-1">
                <div className="text-xs font-mono-tabular text-zinc-400">Duration</div>
                <div className="font-display text-2xl font-bold text-white">10 Seconds</div>
                <p className="text-xs text-zinc-400">Drains continuously over 10s and resets cleanly between rounds.</p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 space-y-1">
                <div className="text-xs font-mono-tabular text-zinc-400">Power Boost</div>
                <div className="font-display text-2xl font-bold text-white">EXE Specials</div>
                <p className="text-xs text-zinc-400">Faster startup, lower recovery, higher damage, and upgraded 1E Specials.</p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 space-y-1">
                <div className="text-xs font-mono-tabular text-zinc-400">Awakened Finisher</div>
                <div className="font-display text-2xl font-bold text-white">EXE Ultimate</div>
                <p className="text-xs text-zinc-400">Press {k(p1.transform)} again while transformed (0 Energy, uses remaining gauge).</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-3">
              <div className="font-display text-2xl font-bold text-white">
                Special Form Mechanics to Know
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-zinc-400 leading-relaxed">
                <p><strong className="text-zinc-200">Boyfriend (4 Forms):</strong> His skin determines his Awakening form — Super Boyfriend, Psycho Boyfriend, Demon Boyfriend, or Electric Neo.</p>
                <p><strong className="text-zinc-200">Robert &amp; Mitori (True Form):</strong> Both drop their base weapons (pistol / knife) completely during True Form and switch to Red/Green Blasts, claws, wings, and tail strikes.</p>
                <p><strong className="text-zinc-200">Shadow &amp; Exetior:</strong> Super Shadow pairs golden lightning with Chaos Control time-freeze; Super Exetior upgrades Cosmic Rifts &amp; Waves (Dark Super Sonic on Sonic skin).</p>
                <p><strong className="text-zinc-200">CoverDP (Adaptive Mimicry):</strong> Randomly copies another fighter every round and mimics the exact special shape of that fighter&apos;s transformation using his emerald-green energy.</p>
              </div>
            </div>
          </div>
        );

      case 'tag':
        return (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-extrabold text-white">
                06. Tag 2 on 2 Team Mechanics
              </h2>
              <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
                Available in Versus Mode, Quick Versus, Survival Mode, Training Mode, and Watch Mode. Pick two distinct fighters on your team — each partner tracks their own HP, Energy, Guard, and Transformation gauge independently.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-bold text-white">Basic Switch</span>
                  <span className="font-mono-tabular text-xs text-emerald-300">0 Energy</span>
                </div>
                <div className="font-mono-tabular text-xs text-blue-300">Neutral + {k(p1.tag)}</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Swap out your active fighter for your bench partner. The benched fighter slowly recovers HP over time until switched back in.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-bold text-white">Assist Call</span>
                  <span className="font-mono-tabular text-xs text-amber-300">1 Energy</span>
                </div>
                <div className="font-mono-tabular text-xs text-blue-300">Forward + {k(p1.tag)}</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Summon your partner momentarily to perform their signature Assist attack (such as bone barrages, Chaos Spears, or rush strikes) to extend combos or cover approach.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-bold text-white">Tag Guard</span>
                  <span className="font-mono-tabular text-xs text-amber-300">2 Energy</span>
                </div>
                <div className="font-mono-tabular text-xs text-blue-300">Back + {k(p1.tag)}</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Call your partner in defensively to shield your active fighter during intense pressure or oncoming Supers.
                </p>
              </div>
              <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-bold text-white">Tag Combo</span>
                  <span className="font-mono-tabular text-xs text-red-400">3 Energy</span>
                </div>
                <div className="font-mono-tabular text-xs text-blue-300">Down + {k(p1.tag)}</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Spend a full 3-bar meter to launch a coordinated team combo strike combining both fighters&apos; offense.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 text-xs text-zinc-400 leading-relaxed">
              <strong className="text-zinc-200">Skin Exclusivity Rule:</strong> Opposing teams cannot wear the exact same skin on the exact same character (mirror matches must pick different skins). Different characters may share skin names freely.
            </div>
          </div>
        );

      case 'modes':
        return (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-extrabold text-white">
                07. Game Modes, Stages &amp; Training Lab Panel
              </h2>
              <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
                Everything included in the Beta Edition — from competitive Versus and endless Survival to Mini-Games, Options, all 5 Stages, and Training Mode&apos;s live Lab panel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                { title: 'Versus Mode', desc: '1v1 or Tag 2v2 against CPU or a local second player. Choose characters, skins, and stage.' },
                { title: 'Quick Versus', desc: 'Header shortcut on Main Menu that picks random non-conflicting teams and a random stage right away.' },
                { title: 'Survival Mode', desc: 'Endless gauntlet at locked Psycho AI, Infinite Timer, 1 round per battle, and +10% Max HP recovery per win. Tracks best streak locally.' },
                { title: 'Training Mode', desc: 'Lab environment with Auto-Refill HP/Energy/Transform, Dummy Behavior (Stand, Crouch, Block All, CPU), and Hitbox viewer.' },
                { title: 'Watch Mode', desc: 'Spectate full AI vs AI battles at Psycho difficulty following your Options round and timer rules.' },
                { title: 'Mini-Games & Options', desc: 'Play 1P or 2P Snake & Tetris. Configure controls, audio, difficulty, rounds (1–5), timer (30–99 / Infinite), and tiebreaker policies in Options.' },
              ].map((m) => (
                <div key={m.title} className="rounded-xl bg-[#0e121b] border border-white/10 p-4 space-y-1">
                  <div className="font-display text-xl font-bold text-white">{m.title}</div>
                  <p className="text-zinc-400 leading-relaxed">{m.desc}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="font-display text-2xl font-bold text-white">
                All 5 Playable Stages
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {STAGE_LIST.map((stage) => (
                  <div
                    key={stage.id}
                    className="rounded-xl bg-[#0e121b] border border-white/10 p-3.5 space-y-1.5"
                    style={{ borderTopColor: stage.accentHex, borderTopWidth: '2px' }}
                  >
                    <div className="font-display text-lg font-extrabold text-white leading-tight">
                      {stage.name}
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-snug">{stage.subtitle}</p>
                    <div className="text-[10px] font-mono-tabular text-zinc-500 pt-1">
                      OST: {stage.musicLabel}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#0e121b] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="font-display text-xl font-bold text-white">
                  Ready to try these controls live?
                </div>
                <p className="text-xs text-zinc-400">
                  Inside the match, use the Lab panel to toggle Auto-Refill HP, Energy, Transform Gauge, Hitboxes, and Dummy Behavior.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioService.playSfx('ui_confirm');
                  onGoToStageSelect();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-lg font-bold tracking-wide cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                Pick Stage &amp; Practice
              </button>
            </div>
          </div>
        );

      case 'roster':
        return (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-extrabold text-white">
                08. All 21 Fighters — Complete Move List &amp; Mechanics
              </h2>
              <p className="text-sm text-zinc-400">
                Select any fighter below to inspect their skins, normal &amp; EXE Specials, Supers, Ultimate, Tag moves, and unique mechanics using your live P1 controls.
              </p>
            </div>

            {/* Portrait Selector Strip */}
            <div className="grid grid-cols-7 sm:grid-cols-11 lg:grid-cols-21 gap-1.5">
              {CHARACTER_LIST.map((ch) => {
                const thumb = SKIN_ASSETS[ch.id][0];
                const isActive = ch.id === selectedCharId;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      audioService.playSfx('ui_move');
                      setSelectedCharId(ch.id);
                    }}
                    title={ch.name}
                    className={`relative aspect-square rounded-md overflow-hidden border transition-all cursor-pointer ${
                      isActive
                        ? 'border-red-400 scale-[1.06] ring-1 ring-red-400'
                        : 'border-white/15 opacity-70 hover:opacity-100 hover:border-zinc-300'
                    }`}
                  >
                    <img
                      src={thumb.imagePath}
                      alt={ch.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>

            {/* Selected Fighter Full Breakdown */}
            <div className="rounded-xl bg-[#0e121b] border border-white/10 p-5 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
              <div className="space-y-3">
                <div className="aspect-[4/5] rounded-lg overflow-hidden border border-white/15 bg-[#080a0f]">
                  <img
                    src={selectedCharAsset.imagePath}
                    alt={selectedChar.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="space-y-1">
                  <div className="font-display text-3xl font-extrabold text-white leading-none">
                    {selectedChar.name}
                  </div>
                  <div className="text-xs text-zinc-400">{selectedChar.title}</div>
                  <div className="text-[11px] font-mono-tabular text-zinc-300 pt-1">
                    {selectedChar.role} · {selectedChar.maxHp} HP
                  </div>
                  <div className="text-[11px] text-zinc-500 pt-1">
                    Skins ({selectedCharSkins.length}): {selectedCharSkins.map((s) => s.label).join(' · ')}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1 pb-3 border-b border-white/10">
                  <div className="text-xs font-mono-tabular text-red-400 uppercase tracking-wider">
                    Fighting Identity
                  </div>
                  <div className="text-sm text-zinc-200">{selectedChar.fightingIdentity}</div>
                  <p className="text-xs text-amber-300/90 leading-relaxed pt-1">
                    {CHARACTER_NOTES[selectedCharId]}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="font-semibold text-zinc-200 text-sm">
                      Normal Specials (1 Energy)
                    </div>
                    <div className="space-y-1 text-zinc-400">
                      <div>Neutral + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.specials.neutral.name}</span></div>
                      <div>Forward + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.specials.forward.name}</span></div>
                      <div>Back + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.specials.back.name}</span></div>
                      <div>Down + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.specials.down.name}</span></div>
                      <div>Up + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.specials.up.name}</span></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-emerald-300 text-sm">
                      EXE Specials (Awakened · 1 Energy)
                    </div>
                    <div className="space-y-1 text-zinc-400">
                      <div>Neutral + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.exeSpecials.neutral.name}</span></div>
                      <div>Forward + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.exeSpecials.forward.name}</span></div>
                      <div>Back + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.exeSpecials.back.name}</span></div>
                      <div>Down + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.exeSpecials.down.name}</span></div>
                      <div>Up + {k(p1.special)}: <span className="text-zinc-200">{selectedChar.exeSpecials.up.name}</span></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-zinc-200 text-sm">
                      Throw, Projectile &amp; Tag
                    </div>
                    <div className="space-y-1 text-zinc-400">
                      <div>Throw ({k(p1.light)}+{k(p1.heavy)}): <span className="text-zinc-200">{selectedChar.forwardThrow.name}</span></div>
                      <div>Projectile ({k(p1.projectile)}, 0E): <span className="text-zinc-200">{selectedChar.projectileMove.name}</span></div>
                      <div>Assist (Fwd + {k(p1.tag)}, 1E): <span className="text-zinc-200">{selectedChar.assistMove.name}</span></div>
                      <div>Tag Combo (Down + {k(p1.tag)}, 3E): <span className="text-zinc-200">{selectedChar.tagComboMove.name}</span></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-zinc-200 text-sm">
                      Supers &amp; Ultimate
                    </div>
                    <div className="space-y-1 text-zinc-400">
                      <div>Super 1 (Neutral + {k(p1.super)}, 2E): <span className="text-zinc-200">{selectedChar.supers[1].name}</span></div>
                      <div>Super 2 (Forward + {k(p1.super)}, 2E): <span className="text-zinc-200">{selectedChar.supers[2].name}</span></div>
                      <div>Ultimate (Back + {k(p1.super)}, 3E): <span className="text-zinc-200">{selectedChar.supers[3].name}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#06080c] text-zinc-100 flex flex-col px-4 py-4 md:px-8 md:py-5">
      {/* Header */}
      <header className="max-w-[1380px] w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-zinc-400/15">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('ui_back');
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111520] hover:bg-[#1a2030] border border-zinc-400/20 text-xs font-semibold text-zinc-200 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Character Select
          </button>
          <div className="min-w-0">
            <div className="text-[10px] font-mono-tabular uppercase tracking-[0.2em] text-blue-400">
              Training Mode · Complete Guide
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-white leading-none">
              TUTORIAL
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            audioService.playSfx('ui_confirm');
            onGoToStageSelect();
          }}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 border border-red-300/40 font-display text-lg font-extrabold tracking-wider text-white cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <Play className="w-4 h-4 fill-current" />
          Select Stage
        </button>
      </header>

      {/* Body: Interactive Chapter Tabs + Content */}
      <main className="max-w-[1380px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-5 py-5">
        <nav aria-label="Tutorial Chapters" className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {TUTORIAL_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => goTab(tab.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-[#141a28] border-blue-400/60 text-white'
                    : 'bg-[#0b0e15] border-white/10 text-zinc-400 hover:text-zinc-100 hover:bg-[#111622]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <section className="flex flex-col justify-between gap-6 rounded-xl bg-[#0a0d14] border border-white/10 p-5 sm:p-6">
          <div>{renderTabContent()}</div>

          {/* Prev / Next Chapter Controls */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => goTab(TUTORIAL_TABS[currentIdx - 1].id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111520] hover:bg-[#1a2030] border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Lesson
            </button>

            <span className="text-xs font-mono-tabular text-zinc-500">
              Lesson {currentIdx + 1} of {TUTORIAL_TABS.length}
            </span>

            <button
              type="button"
              disabled={currentIdx === TUTORIAL_TABS.length - 1}
              onClick={() => goTab(TUTORIAL_TABS[currentIdx + 1].id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111520] hover:bg-[#1a2030] border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
            >
              Next Lesson
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <footer className="max-w-[1380px] w-full mx-auto pt-2.5 border-t border-zinc-400/15 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tabular text-zinc-500">
        <span>Esc: Back to Character Select · Shift + Left / Right: Switch Lesson</span>
        <span>All key labels match your saved Options controls</span>
      </footer>
    </div>
  );
}
