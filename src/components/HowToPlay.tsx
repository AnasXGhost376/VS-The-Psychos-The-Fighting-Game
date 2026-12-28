import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { audioService } from '../services/audioService';
import {
  ACTION_LABELS,
  ACTION_ORDER,
  formatKeyCode,
  settingsService,
} from '../services/settingsService';
import { GameSettings } from '../types/game';

interface HowToPlayProps {
  onBack: () => void;
}

export function HowToPlay({ onBack }: HowToPlayProps) {
  const [settings, setSettings] = useState<GameSettings>(() =>
    settingsService.getSettings()
  );

  useEffect(() => {
    audioService.playMusic('mainMenu');
    return settingsService.subscribe(setSettings);
  }, []);

  const p1 = settings.p1Controls;
  const p2 = settings.p2Controls;
  const k = (code: string) => formatKeyCode(code);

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
          HOW TO PLAY
        </h1>

        <div className="text-xs text-zinc-400 whitespace-nowrap shrink-0">
          Live Configured Controls
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto py-8 space-y-10">
        {/* Live Configured Controls Table */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-white">
              01. Configured Controls (Player 1 & Player 2)
            </h2>
            <p className="text-sm text-zinc-400">
              All bindings below reflect your actual saved key configuration from Options. Gamepads are also supported automatically on ports 1 and 2.
            </p>
          </div>
          <div className="bg-[#121620] border border-white/10 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-zinc-400">
                    <th className="py-3 px-4 font-semibold">Action</th>
                    <th className="py-3 px-4 font-semibold text-blue-400">Player 1 Key</th>
                    <th className="py-3 px-4 font-semibold text-red-400">Player 2 Key</th>
                    <th className="py-3 px-4 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {ACTION_ORDER.map((action) => (
                    <tr key={action} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 px-4 font-medium text-zinc-200">
                        {ACTION_LABELS[action]}
                      </td>
                      <td className="py-2.5 px-4 font-mono-tabular text-blue-300">
                        {k(p1[action])}
                      </td>
                      <td className="py-2.5 px-4 font-mono-tabular text-red-300">
                        {k(p2[action])}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-zinc-400">
                        {action === 'light' && 'Repeated presses perform finite Light sequence ending in a Finisher'}
                        {action === 'heavy' && 'Repeated presses perform finite Heavy sequence ending in a Finisher'}
                        {action === 'block' && `Hold to guard; EXE / Lightning / Nightmare / Genocide / Great Shield = ${k(p1.down)} + ${k(p1.block)} at 100% Guard`}
                        {action === 'special' && 'Combine with Neutral, Forward, Back, Down, or Up (1 Energy / 100)'}
                        {action === 'super' && 'Neutral (Super 1 / 2E), Forward (Super 2 / 2E), Back (Ultimate / 3E)'}
                        {action === 'tag' && 'Tag 2v2: Neutral (Switch 0E), Fwd (Assist 1E), Back (Guard 2E), Down (Combo 3E)'}
                        {action === 'transform' && "Activate EXE Awakening at 100% Gauge; press again in Awakening for EXE Ultimate (uses remaining Transform Gauge, 0 Energy)"}
                        {action === 'charge' && 'Hold on ground to build Energy Meter up to 3 levels'}
                        {(action === 'left' || action === 'right' || action === 'up' || action === 'down' || action === 'projectile') && 'Standard directional movement / projectile'}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-white/[0.02]">
                    <td className="py-2.5 px-4 font-medium text-amber-300">
                      Throw
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-blue-300">
                      {k(p1.light)} + {k(p1.heavy)}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-red-300">
                      {k(p2.light)} + {k(p2.heavy)}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-zinc-400">
                      Press Light + Heavy together at close range to execute your character&apos;s Throw
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Core Combat Systems */}
        <section className="space-y-4">
          <h2 className="font-display text-3xl font-extrabold text-white">
            02. Core Combat & Meter Rules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-2">
              <div className="font-display text-xl font-bold text-white">
                Light, Heavy & Finishers
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Light ({k(p1.light)}) and Heavy ({k(p1.heavy)}) are independent buttons. Repeated presses advance through a finite multi-hit sequence ending in a Finisher. Sotaku, Betty Noire, Chara Dreemurr, and Papyrus perform a 10-hit Normal Combo and 5-hit Air Combo (Papyrus also performs a 10-hit Bone Devastation Heavy Combo).
              </p>
            </div>
            <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-2">
              <div className="font-display text-xl font-bold text-white">
                Energy Meter & Super Follow-up
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Maximum capacity is 3 levels (every fighter starts at 0 and Tag partners keep separate meters). If you hold at least 2 Energy levels before launching a Super and it lands, you may immediately trigger a Special follow-up that consumes all remaining Energy.
              </p>
            </div>
            <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-2">
              <div className="font-display text-xl font-bold text-white">
                Guard Gauge & Blocking
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Holding Block ({k(p1.block)}) defends against attacks at the cost of Guard Gauge. Guard Gauge automatically recharges when not blocking. Depleting Guard completely causes a temporary Guard Break.
              </p>
            </div>
            <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-2">
              <div className="font-display text-xl font-bold text-white">
                EXE Awakening (10s)
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Press {k(p1.transform)} at 100% Transformation Gauge. Cannot activate while hit; activation is protected; unlocks EXE-enhanced Specials (1 Energy / 100) with faster startup and lower recovery. Gauge drains over 10 seconds and resets between rounds.
              </p>
            </div>
            <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-2">
              <div className="font-display text-xl font-bold text-white">
                Tag 2 on 2 Actions
              </div>
              <ul className="text-sm text-zinc-400 space-y-1 font-mono-tabular">
                <li>{k(p1.tag)} · Basic Switch (0 Energy)</li>
                <li>Fwd + {k(p1.tag)} · Assist (1 Energy)</li>
                <li>Back + {k(p1.tag)} · Tag Guard (2 Energy)</li>
                <li>Down + {k(p1.tag)} · Tag Combo (3 Energy)</li>
              </ul>
            </div>
            <div className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-2">
              <div className="font-display text-xl font-bold text-white">
                Match Format Rules
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Versus Mode defaults to First to 2 rounds, 90 seconds per round, on Training Stage. Rounds to Win (1–5), Round Time (30/60/90/99/Infinite), Timeout, and Double-KO policies can be configured in Options.
              </p>
            </div>
          </div>
        </section>

        {/* Character Move Lists */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(['loid', 'sotaku', 'betty', 'chara', 'papyrus', 'shadow', 'exetior', 'edd', 'tom', 'matt', 'tord', 'pikaloli', 'girlfriend', 'boyfriend', 'robert', 'mitori', 'dillaw', 'pinku', 'tabi', 'agoti', 'coverdp'] as const).map((cid) => {
            const c = CHARACTERS[cid];
            const isBetty = cid === 'betty';
            const isChara = cid === 'chara';
            const isPapyrus = cid === 'papyrus';
            const isExetior = cid === 'exetior';
            const isEdd = cid === 'edd';
            const isTom = cid === 'tom';
            const isMatt = cid === 'matt';
            const isTord = cid === 'tord';
            const isPikaLoli = cid === 'pikaloli';
            const isGirlfriend = cid === 'girlfriend';
            const isBoyfriend = cid === 'boyfriend';
            const isRobert = cid === 'robert';
            const isMitori = cid === 'mitori';
            const isDillaw = cid === 'dillaw';
            const isPinku = cid === 'pinku';
            const isTabi = cid === 'tabi';
            const isAgoti = cid === 'agoti';
            return (
              <div
                key={cid}
                className="bg-[#121620] border border-white/10 rounded-xl p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div>
                    <div className="font-display text-3xl font-extrabold text-white">
                      {c.name} — {c.title}
                    </div>
                    <div
                      className={`text-xs ${
                        isBetty
                          ? 'text-pink-400'
                          : isChara
                            ? 'text-rose-400'
                            : isPapyrus
                              ? 'text-sky-400'
                              : isExetior
                                ? 'text-purple-400'
                                : isEdd
                                  ? 'text-emerald-400'
                                  : isTom
                                    ? 'text-blue-400'
                                    : isMatt
                                      ? 'text-purple-300'
                                      : isTord
                                        ? 'text-red-500'
                                        : isPikaLoli
                                          ? 'text-pink-400'
                                          : isGirlfriend
                                            ? 'text-red-500'
                                            : isBoyfriend
                                              ? 'text-sky-400'
                                              : isRobert
                                                ? 'text-red-500'
                                                : isMitori
                                                  ? 'text-emerald-400'
                                                  : isDillaw
                                                    ? 'text-yellow-400'
                                                    : isPinku
                                                      ? 'text-pink-400'
                                                      : isTabi
                                                        ? 'text-slate-300'
                                                        : isAgoti
                                                          ? 'text-red-500'
                                                          : 'text-red-400'
                      }`}
                    >
                      {c.fightingIdentity}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="font-semibold text-zinc-200">
                      Throw &amp; Projectile
                    </div>
                    <div className="text-zinc-400 text-xs space-y-1">
                      <div>
                        Throw ({k(p1.light)}+{k(p1.heavy)}): {c.forwardThrow.name}
                      </div>
                      <div>Projectile ({k(p1.projectile)}): {c.projectileMove.name}</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="font-semibold text-zinc-200">
                      5 Directional Specials (1 Energy / 100)
                    </div>
                    <div className="text-zinc-400 text-xs space-y-1">
                      <div>Neutral + {k(p1.special)}: {c.specials.neutral.name}</div>
                      <div>Forward + {k(p1.special)}: {c.specials.forward.name}</div>
                      <div>Back + {k(p1.special)}: {c.specials.back.name}</div>
                      <div>Down + {k(p1.special)}: {c.specials.down.name}</div>
                      <div>Up + {k(p1.special)}: {c.specials.up.name}</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="font-semibold text-zinc-200">
                      2 Supers (2E) &amp; Ultimate (3E)
                    </div>
                    <div className="text-zinc-400 text-xs space-y-1">
                      <div>
                        Super 1 (2E · Neutral + {k(p1.super)}): {c.supers[1].name}
                      </div>
                      <div>
                        Super 2 (2E · Forward + {k(p1.super)}): {c.supers[2].name}
                      </div>
                      <div>
                        Ultimate (3E · Back + {k(p1.super)}): {c.supers[3].name}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 text-xs text-amber-300/90 leading-relaxed">
                  {cid === 'loid'
                    ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity. Temporal Lock (Up + ${k(p1.special)}) freezes hit opponents in time for 5s. EXE Ultimate: press ${k(p1.transform)} during EXE Awakening once per transformation.`
                    : cid === 'sotaku'
                      ? `Lightning Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of electric attack immunity. Light Flash Counter (Down + ${k(p1.special)} initial counter window) & Divine Zero (press ${k(p1.transform)} during EXE Awakening once per transformation).`
                      : cid === 'betty'
                        ? `Nightmare Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity. Rhabdophobia (Back + ${k(p1.special)}) intercepts enemy projectiles for counter-energy. Soul Harpoon (Down + ${k(p1.special)}) pulls enemies close. True Form Awakening lasts 10s and unlocks Akumu's Final Nightmare (press ${k(p1.transform)} during Awakening; uses remaining Transform Gauge, 0 Energy).`
                        : cid === 'chara'
                          ? `Genocide Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity. Crimson Counter (Back + ${k(p1.special)}) counters direct melee hits with a brutal knife slash (does not counter throws or projectiles). True Determination Awakening lasts 10s, manifests the Real Knife, and unlocks Erase Everything (press ${k(p1.transform)} during Awakening; uses remaining Transform Gauge, 0 Energy).`
                          : cid === 'papyrus'
                            ? `Great Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity (also protects his Tag teammate briefly during Tag Guard). Features 10-hit Light Combo, 10-hit Heavy Bone Devastation Combo, and 5-hit Air Combo. Great Papyrus Unleashed lasts 10s with a blue-and-white bone aura and unlocks NYEH HEH HEH! THE UNSTOPPABLE PAPYRUS! (press ${k(p1.transform)} during Awakening; uses remaining Transform Gauge, 0 Energy).`
                            : cid === 'shadow'
                              ? `Chaos Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity. Chaos Control (Back + ${k(p1.special)}) turns the arena black & white while both fighters stay colored and freezes the opponent for 5.0 seconds. Super Shadow lasts 10s with golden Chaos visuals, EXE Chaos Counter (Back + ${k(p1.special)}), and unlocks Super Shadow: Chaos Comet Breaker (press ${k(p1.transform)} during Super Shadow; uses remaining Transform Gauge, 0 Energy).`
                              : cid === 'exetior'
                                ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity. Features 10-hit Light Combo, 10-hit Heavy Combo, 5-hit Air Combo, Cosmic Sphere (0E), Cosmic Execution Throw, and delayed collapsing Cosmic Rift (Back + ${k(p1.special)}). Super Exetior lasts 10s with upgraded Cosmic Specials and unlocks Super Exetior: The Highest Annihilation (press ${k(p1.transform)} during Super Exetior; uses remaining Transform Gauge, 0 Energy).`
                                : cid === 'edd'
                                  ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity. Features 10-hit Light Kickboxing Combo, 10-hit Heavy Impact Combo, 5-hit Air Combo, Cola Burst projectile (0E), Counter Impact / EXE Ki Reversal (Back + ${k(p1.special)}). Power Edd lasts 10s and unlocks Cola Dragon Breaker (press ${k(p1.transform)} during Power Edd; uses remaining Transform Gauge, 0 Energy).`
                                  : cid === 'tom'
                                    ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity. Features 10-hit Light Boxing Combo, 10-hit Heavy Street Brawling Combo, 5-hit Air Combo, Hellish Headbutt thrown headphones projectile (0E), and Iron Guard Counter / Demon Reversal (Back + ${k(p1.special)}; does not counter throws or unblockables). Demon Tom lasts 10s with upgraded Demon Specials (no EXE Supers) and unlocks Demon Apocalypse (press ${k(p1.transform)} during Demon Tom; uses remaining Transform Gauge, 0 Energy).`
                                    : cid === 'girlfriend'
                                      ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity with crimson-black infernal aura (allows attacking, does not trigger Demonic Awakening). Features 10-hit Light Infernal Rhythm Combo, 10-hit Heavy Hell's Empress Combo, 5-hit Air Demonic Rhythm Combo, Demon Flame projectile (0E), Devil's Reversal Throw, and Hell Counter / Hell Reversal (Back + ${k(p1.special)}). Demonic Awakening lasts 10s with upgraded EXE Specials (no EXE Supers) and unlocks Demonic Girlfriend: Hell's Final Encore (press ${k(p1.transform)} during Demonic Awakening; uses remaining Transform Gauge, 0 Energy).`
                                      : cid === 'boyfriend'
                                        ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity with form-adapted aura (allows attacking, does not trigger transformation). Features 10-hit Light Beatdown Rhythm Combo, 10-hit Heavy Offbeat Breaker Combo, 5-hit Air High Tempo Combo, Sonic Boom projectile (0E), Mic Drop Toss throw, and Rhythm Counter / EXE Counter (Back + ${k(p1.special)}). Four skin-mapped transformations (Super Boyfriend, Psycho Boyfriend, Demon Boyfriend, Electric Neo) last 10s with upgraded EXE Specials (no EXE Supers) and unlock Final Form Beatdown (press ${k(p1.transform)} while transformed; uses remaining Transform Gauge, 0 Energy).`
                                        : cid === 'robert'
                                          ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity (crimson demonic aura in True Form). Features 10-hit Light Redline Assault, 10-hit Heavy Impostor Execution, 5-hit Air Red Sky Assault, Bullet projectile (0E), Impostor Takedown throw, and Tactical Counter / True Form Counter (Back + ${k(p1.special)}). True Form lasts 10s, removes the pistol completely, replaces every ranged/weapon attack with Red Blast, grants upgraded EXE Specials (no EXE Supers), and unlocks Robert: TRUE FORM ANNIHILATION (press ${k(p1.transform)} during True Form; uses remaining Transform Gauge, 0 Energy).`
                                          : cid === 'mitori'
                                            ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity (dark green aura & wings in True Form). Features 10-hit Light Green Rush Assault, 10-hit Heavy Psychotic Green Execution, 5-hit Air Green Sky Assault, Green Blast projectile (0E), Green Imposter Takedown throw, and Psycho Counter / True Form Counter (Back + ${k(p1.special)}). Green Psycho Rampage (3E) briefly activates Half Transformed with no knife. True Form lasts 10s, removes the knife completely, uses claws/wings/tail/Green Blast with upgraded EXE Specials (no EXE Supers), and unlocks Mitori: TRUE FORM ANNIHILATION (press ${k(p1.transform)} during True Form; uses remaining Transform Gauge, 0 Energy).`
                                            : cid === 'dillaw'
                                              ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity with golden electrical aura. Features 10-hit Light Yellow Rush, 10-hit Heavy Tactical Breakdown, 5-hit Air Yellow Sky Assault, Tool Toss projectile (0E), Crew Takedown throw, and Tactical Counter / Golden Tactical Counter (Back + ${k(p1.special)}; direct melee non-unblockable hits only). Full Power lasts 10s, keeps Dillaw's original appearance surrounded by golden lightning aura with glowing golden eyes, upgrades all 5 Specials into EXE Specials (no EXE Supers), and unlocks Dillaw: Golden Crew's Final Judgment (press ${k(p1.transform)} during Full Power; uses remaining Transform Gauge, 0 Energy).`
                                              : cid === 'pinku'
                                                ? `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity with dark pink aura and crimson sparks. Features 10-hit Light Pink Rush, 10-hit Heavy Deadly Elegance, 5-hit Air Pink Sky Dance, Pink Blade projectile (0E), Pink Surprise throw, and Playful Counter / Yangire Counter (Back + ${k(p1.special)}; direct melee non-unblockable hits only). In Normal Form, the knife appears only during designated attacks. Yangire Activated lasts 10s, keeps Pinku's original appearance with glowing crimson eyes, wide smile, and visible knife, upgrades all 5 Specials into EXE Specials (no EXE Supers), and unlocks Pinku: Yangire's Final Smile (press ${k(p1.transform)} during Yangire Activated; uses remaining Transform Gauge, 0 Energy).`
                                                : cid === 'tabi'
                                                  ? `Hollow Rage Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity with dark energy and sparks. Features 10-hit Light Broken Rhythm, 10-hit Heavy No Forgiveness, 5-hit Air Falling Anger, Ex-Boyfriend's Blade projectile (0E), Broken Promise throw, and Bitter Counter / Genocide Counter (Back + ${k(p1.special)}; direct melee non-unblockable hits only). In Normal Form, the knife appears only during designated strikes. Ultimate Genocide lasts 10s, retains Tabi's base design with completely black empty eyes and visible knife, upgrades all 5 Specials into EXE Specials (no EXE Supers), and unlocks Ultimate Genocide: No Mercy (press ${k(p1.transform)} during Ultimate Genocide; uses remaining Transform Gauge, 0 Energy).`
                                                  : cid === 'agoti'
                                                    ? `Broken Reality Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity with dark VHS static and digital fragments (adapts to skin colorway). Features 10-hit Light Digital Breakdown, 10-hit Heavy Screen Meltdown, 5-hit Air Broken Frames, Screen Blast projectile (0E), Out of the Frame throw, and Frame Skip / Demon Counter (Back + ${k(p1.special)}; direct melee non-unblockable hits only). Void Unleashed lasts 10s with intensified glowing eyes and VHS static/Void fragmentation, upgrades all 5 Specials into EXE Specials including Void Distortion teleport-behind (no EXE Supers), and unlocks Screen Demon — Total Void (press ${k(p1.transform)} during Void Unleashed; uses remaining Transform Gauge, 0 Energy).`
                                                    : cid === 'coverdp'
                                                      ? `Adaptive Mimicry: At the start of every round, CoverDP randomly copies another playable character (excluding himself), inheriting their complete 10-hit Light/Heavy combos, 5-hit Air combo, Throw, Specials, Supers, Ultimate, Transformation, EXE abilities, and EXE Shield — displayed beneath his skin name in green as "Mimicking: <Name>". All copied weapons, items, and mimicry accents glow emerald green while preserving original hitboxes, timings, and rules. Skins: Default & Kaylen (visual-only).`
                                                      : `EXE Shield: Hold ${k(p1.down)} + ${k(p1.block)} at 100% Guard Gauge for 5 seconds of full attack immunity. Features 10-hit Light Quick Boxing Combo, 10-hit Heavy Power Impact Combo, 5-hit Air Combo, Matt's Mirror Toss projectile (0E), and Rapid Counter / Demon Reversal (Back + ${k(p1.special)}; does not counter throws or unblockables). Mirror Demon lasts 10s with upgraded Mirror Specials (no EXE Supers) and unlocks Mirror Apocalypse (press ${k(p1.transform)} during Mirror Demon; uses remaining Transform Gauge, 0 Energy).`}
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
