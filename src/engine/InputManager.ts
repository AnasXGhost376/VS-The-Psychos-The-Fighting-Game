import {
  ControlAction,
  DirectionInput,
  GamepadBindingMap,
  PlayerControlMap,
} from '../types/game';
import { settingsService } from '../services/settingsService';

export interface PlayerInputFrame {
  held: Record<ControlAction, boolean>;
  justPressed: Record<ControlAction, boolean>;
  throwJustPressed: boolean;
  directionRelative: DirectionInput;
}

const ACTIONS: ControlAction[] = [
  'left',
  'right',
  'up',
  'down',
  'light',
  'heavy',
  'special',
  'super',
  'block',
  'projectile',
  'charge',
  'tag',
  'transform',
];

export function createEmptyInputFrame(): PlayerInputFrame {
  const held = {} as Record<ControlAction, boolean>;
  const justPressed = {} as Record<ControlAction, boolean>;
  for (const a of ACTIONS) {
    held[a] = false;
    justPressed[a] = false;
  }
  return {
    held,
    justPressed,
    throwJustPressed: false,
    directionRelative: 'neutral',
  };
}

export class InputManager {
  private keysDown = new Set<string>();
  private prevHeld: Record<1 | 2, Record<ControlAction, boolean>> = {
    1: createEmptyInputFrame().held,
    2: createEmptyInputFrame().held,
  };
  private lightWindow: Record<1 | 2, number> = { 1: 0, 2: 0 };
  private heavyWindow: Record<1 | 2, number> = { 1: 0, 2: 0 };

  private onKeyDown = (e: KeyboardEvent) => {
    // Prevent arrow/space scrolling during combat
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
        e.code
      )
    ) {
      e.preventDefault();
    }
    this.keysDown.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keysDown.delete(e.code);
  };

  private onBlur = () => {
    this.keysDown.clear();
  };

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.keysDown.clear();
  }

  pollPlayer(playerIndex: 1 | 2, facing: 1 | -1): PlayerInputFrame {
    const settings = settingsService.getSettings();
    const keyMap: PlayerControlMap =
      playerIndex === 1 ? settings.p1Controls : settings.p2Controls;
    const padMap: GamepadBindingMap =
      playerIndex === 1 ? settings.p1Gamepad : settings.p2Gamepad;

    const pad = this.getGamepad(playerIndex - 1);
    const frame = createEmptyInputFrame();

    for (const action of ACTIONS) {
      const keyCode = keyMap[action];
      let pressed = keyCode ? this.keysDown.has(keyCode) : false;

      if (!pressed && pad) {
        pressed = this.isGamepadActionActive(pad, action, padMap);
      }

      frame.held[action] = pressed;
      frame.justPressed[action] = pressed && !this.prevHeld[playerIndex][action];
      this.prevHeld[playerIndex][action] = pressed;
    }

    // 4-frame buffer window for simultaneous Light + Heavy Throw input
    if (frame.justPressed.light) this.lightWindow[playerIndex] = 4;
    else if (this.lightWindow[playerIndex] > 0) this.lightWindow[playerIndex]--;

    if (frame.justPressed.heavy) this.heavyWindow[playerIndex] = 4;
    else if (this.heavyWindow[playerIndex] > 0) this.heavyWindow[playerIndex]--;

    if (
      (this.lightWindow[playerIndex] > 0 && frame.held.heavy) ||
      (this.heavyWindow[playerIndex] > 0 && frame.held.light)
    ) {
      frame.throwJustPressed = true;
      frame.justPressed.light = false;
      frame.justPressed.heavy = false;
      this.lightWindow[playerIndex] = 0;
      this.heavyWindow[playerIndex] = 0;
    }

    frame.directionRelative = resolveDirectionRelative(
      frame.held.left,
      frame.held.right,
      frame.held.up,
      frame.held.down,
      facing
    );

    return frame;
  }

  private getGamepad(index: number): Gamepad | null {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    return pads[index] || null;
  }

  private isGamepadActionActive(
    pad: Gamepad,
    action: ControlAction,
    map: GamepadBindingMap
  ): boolean {
    const axisX = pad.axes[0] ?? 0;
    const axisY = pad.axes[1] ?? 0;
    const btn = (idx: number) => Boolean(pad.buttons[idx]?.pressed);

    switch (action) {
      case 'left':
        return axisX < -0.45 || btn(14);
      case 'right':
        return axisX > 0.45 || btn(15);
      case 'up':
        return axisY < -0.55 || btn(12);
      case 'down':
        return axisY > 0.55 || btn(13);
      case 'light':
        return btn(map.light);
      case 'heavy':
        return btn(map.heavy);
      case 'special':
        return btn(map.special);
      case 'super':
        return btn(map.super);
      case 'block':
        return btn(map.block);
      case 'projectile':
        return btn(map.projectile);
      case 'charge':
        return btn(map.charge);
      case 'tag':
        return btn(map.tag);
      case 'transform':
        return btn(map.transform);
    }
  }
}

export function resolveDirectionRelative(
  left: boolean,
  right: boolean,
  up: boolean,
  down: boolean,
  facing: 1 | -1
): DirectionInput {
  if (down) return 'down';
  if (up) return 'up';
  const movingRight = right && !left;
  const movingLeft = left && !right;
  if (movingRight) return facing === 1 ? 'forward' : 'back';
  if (movingLeft) return facing === -1 ? 'forward' : 'back';
  return 'neutral';
}
