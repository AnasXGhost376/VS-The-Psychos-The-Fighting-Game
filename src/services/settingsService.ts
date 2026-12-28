import { DEFAULT_UNRESOLVED_RULES } from '../config/balanceConfig';
import {
  ControlAction,
  GamepadBindingMap,
  GameSettings,
  PlayerControlMap,
} from '../types/game';

const SETTINGS_STORAGE_KEY = 'vs_the_psychos_phase1_settings_v1';

export const DEFAULT_P1_CONTROLS: PlayerControlMap = {
  left: 'KeyA',
  right: 'KeyD',
  up: 'KeyW',
  down: 'KeyS',
  light: 'KeyU',
  heavy: 'KeyI',
  projectile: 'KeyO',
  special: 'KeyJ',
  super: 'KeyK',
  block: 'KeyL',
  charge: 'KeyH',
  tag: 'KeyN',
  transform: 'KeyM',
};

export const DEFAULT_P2_CONTROLS: PlayerControlMap = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
  light: 'Numpad1',
  heavy: 'Numpad2',
  projectile: 'Numpad3',
  special: 'Numpad4',
  super: 'Numpad5',
  block: 'Numpad6',
  charge: 'Numpad0',
  tag: 'Numpad7',
  transform: 'Numpad8',
};

export const LAPTOP_P2_CONTROLS: PlayerControlMap = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
  light: 'Comma',
  heavy: 'Period',
  projectile: 'Slash',
  special: 'Semicolon',
  super: 'Quote',
  block: 'BracketRight',
  charge: 'Backslash',
  tag: 'BracketLeft',
  transform: 'Minus',
};

export const DEFAULT_GAMEPAD_MAP: GamepadBindingMap = {
  light: 2, // X / Square
  heavy: 3, // Y / Triangle
  special: 0, // A / Cross
  super: 1, // B / Circle
  block: 4, // LB / L1
  projectile: 5, // RB / R1
  charge: 6, // LT / L2
  tag: 7, // RT / R2
  transform: 9, // Start / R3
};

export const ACTION_LABELS: Record<ControlAction, string> = {
  left: 'Move Left',
  right: 'Move Right',
  up: 'Jump',
  down: 'Crouch',
  light: 'Light Attack',
  heavy: 'Heavy Attack',
  projectile: 'Projectile',
  special: 'Special',
  super: 'Super',
  block: 'Block',
  charge: 'Charge Energy',
  tag: 'Tag (2v2)',
  transform: 'EXE Awakening / Divine Zero',
};

export const ACTION_ORDER: ControlAction[] = [
  'left',
  'right',
  'up',
  'down',
  'light',
  'heavy',
  'projectile',
  'special',
  'super',
  'block',
  'charge',
  'tag',
  'transform',
];

export function formatKeyCode(code: string): string {
  if (!code) return 'Unbound';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  const map: Record<string, string> = {
    ArrowLeft: '←',
    ArrowRight: '→',
    ArrowUp: '↑',
    ArrowDown: '↓',
    Space: 'Space',
    Comma: ',',
    Period: '.',
    Slash: '/',
    Semicolon: ';',
    Quote: "'",
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    Minus: '-',
    Equal: '=',
    ShiftLeft: 'L-Shift',
    ShiftRight: 'R-Shift',
    ControlLeft: 'L-Ctrl',
    ControlRight: 'R-Ctrl',
  };
  return map[code] || code;
}

export function getDefaultSettings(): GameSettings {
  return {
    p1Controls: { ...DEFAULT_P1_CONTROLS },
    p2Controls: { ...DEFAULT_P2_CONTROLS },
    p1Gamepad: { ...DEFAULT_GAMEPAD_MAP },
    p2Gamepad: { ...DEFAULT_GAMEPAD_MAP },
    musicVolume: 0.55,
    sfxVolume: 0.7,
    musicMuted: false,
    sfxMuted: false,
    cpuDifficulty: 'normal',
    fullscreen: false,
    resolutionScale: '100%',
    unresolvedRules: { ...DEFAULT_UNRESOLVED_RULES },
  };
}

class SettingsService {
  private settings: GameSettings;
  private listeners: Set<(s: GameSettings) => void> = new Set();

  constructor() {
    this.settings = this.load();
  }

  private load(): GameSettings {
    const defaults = getDefaultSettings();
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      const rawRules = (parsed.unresolvedRules || {}) as Record<string, unknown>;
      const validRounds = [1, 2, 3, 4, 5];
      const roundsToWin = validRounds.includes(Number(rawRules.roundsToWin))
        ? (Number(rawRules.roundsToWin) as 1 | 2 | 3 | 4 | 5)
        : defaults.unresolvedRules.roundsToWin;
      const validTimers = [30, 60, 90, 99, 'infinite'];
      const roundTimerSeconds = validTimers.includes(rawRules.roundTimerSeconds as number | string)
        ? (rawRules.roundTimerSeconds as 30 | 60 | 90 | 99 | 'infinite')
        : defaults.unresolvedRules.roundTimerSeconds;
      return {
        ...defaults,
        ...parsed,
        p1Controls: { ...defaults.p1Controls, ...(parsed.p1Controls || {}) },
        p2Controls: { ...defaults.p2Controls, ...(parsed.p2Controls || {}) },
        p1Gamepad: { ...defaults.p1Gamepad, ...(parsed.p1Gamepad || {}) },
        p2Gamepad: { ...defaults.p2Gamepad, ...(parsed.p2Gamepad || {}) },
        unresolvedRules: {
          timeoutPolicy:
            (rawRules.timeoutPolicy as GameSettings['unresolvedRules']['timeoutPolicy']) ||
            defaults.unresolvedRules.timeoutPolicy,
          doubleKoPolicy:
            (rawRules.doubleKoPolicy as GameSettings['unresolvedRules']['doubleKoPolicy']) ||
            defaults.unresolvedRules.doubleKoPolicy,
          roundsToWin,
          roundTimerSeconds,
        },
      };
    } catch {
      return defaults;
    }
  }

  getSettings(): GameSettings {
    return this.settings;
  }

  updateSettings(updater: (prev: GameSettings) => GameSettings): GameSettings {
    this.settings = updater(this.settings);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // ignore storage quota errors
    }
    this.listeners.forEach((cb) => cb(this.settings));
    return this.settings;
  }

  resetControls(player: 1 | 2 | 'both') {
    this.updateSettings((prev) => ({
      ...prev,
      p1Controls:
        player === 1 || player === 'both' ? { ...DEFAULT_P1_CONTROLS } : prev.p1Controls,
      p2Controls:
        player === 2 || player === 'both' ? { ...DEFAULT_P2_CONTROLS } : prev.p2Controls,
      p1Gamepad:
        player === 1 || player === 'both' ? { ...DEFAULT_GAMEPAD_MAP } : prev.p1Gamepad,
      p2Gamepad:
        player === 2 || player === 'both' ? { ...DEFAULT_GAMEPAD_MAP } : prev.p2Gamepad,
    }));
  }

  subscribe(cb: (s: GameSettings) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }
}

export const settingsService = new SettingsService();
