import { CPU_DIFFICULTY_PROFILES } from '../config/balanceConfig';
import { CpuDifficulty, CharacterId, DirectionInput } from '../types/game';
import { createEmptyInputFrame, PlayerInputFrame, resolveDirectionRelative } from './InputManager';

export interface CpuDecisionContext {
  selfX: number;
  selfY: number;
  selfHp: number;
  selfMaxHp: number;
  selfEnergy: number;
  selfGuard: number;
  selfTransformGauge: number;
  selfIsTransformed: boolean;
  selfCharacterId: CharacterId;
  selfFacing: 1 | -1;
  selfInComboChain: boolean;
  selfIsAttacking: boolean;
  selfSuperFollowUpReady: boolean;
  hasReservePartner: boolean;
  reserveAlive: boolean;
  targetX: number;
  targetY: number;
  targetIsAttacking: boolean;
  incomingProjectileDist: number | null;
  difficulty: CpuDifficulty;
}

export class CpuController {
  private cooldownFrames = 0;
  private holdBlockFrames = 0;
  private holdChargeFrames = 0;
  private strafeFrames = 0;
  private strafeDir: -1 | 0 | 1 = 0;

  reset() {
    this.cooldownFrames = 12;
    this.holdBlockFrames = 0;
    this.holdChargeFrames = 0;
    this.strafeFrames = 0;
    this.strafeDir = 0;
  }

  think(ctx: CpuDecisionContext): PlayerInputFrame {
    const frame = createEmptyInputFrame();
    const profile = CPU_DIFFICULTY_PROFILES[ctx.difficulty];
    const dist = Math.abs(ctx.targetX - ctx.selfX);
    const towardRight = ctx.targetX > ctx.selfX;

    // Maintain active block or charge holds
    if (this.holdBlockFrames > 0) {
      this.holdBlockFrames--;
      frame.held.block = true;
      // Loid EXE Shield, Sotaku Lightning Shield, Betty Nightmare Shield, & Chara Genocide Shield opportunistically when full guard & pressured
      if (
        ctx.selfGuard >= 100 &&
        ctx.targetIsAttacking &&
        Math.random() < profile.aggression * 0.45
      ) {
        frame.held.down = true;
      }
      frame.directionRelative = resolveDirectionRelative(
        frame.held.left,
        frame.held.right,
        frame.held.up,
        frame.held.down,
        ctx.selfFacing
      );
      return frame;
    }

    if (this.holdChargeFrames > 0) {
      this.holdChargeFrames--;
      if (dist > 260 && !ctx.targetIsAttacking && ctx.selfEnergy < 300) {
        frame.held.charge = true;
        return frame;
      } else {
        this.holdChargeFrames = 0;
      }
    }

    // Defensive reaction to incoming attack or projectile
    if (
      (ctx.targetIsAttacking && dist < 175) ||
      (ctx.incomingProjectileDist !== null && ctx.incomingProjectileDist < 195)
    ) {
      if (
        ctx.selfCharacterId === 'betty' &&
        ctx.incomingProjectileDist !== null &&
        ctx.incomingProjectileDist < 190 &&
        ctx.selfEnergy >= 200 &&
        Math.random() < 0.42
      ) {
        // Betty opportunistically intercepts enemy projectiles with Back+Special Rhabdophobia
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (
        ctx.selfCharacterId === 'chara' &&
        ctx.targetIsAttacking &&
        dist < 145 &&
        ctx.selfEnergy >= 100 &&
        Math.random() < 0.32 * profile.aggression
      ) {
        // Chara opportunistically baits close melee swings with Back+Special Crimson Counter
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (
        ctx.selfCharacterId === 'tom' &&
        ctx.targetIsAttacking &&
        dist < 150 &&
        ctx.selfEnergy >= 100 &&
        Math.random() < 0.36 * profile.aggression
      ) {
        // Tom uses Iron Guard Counter / Demon Reversal against close pressure
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (
        ctx.selfCharacterId === 'matt' &&
        ctx.targetIsAttacking &&
        dist < 155 &&
        ctx.selfEnergy >= 100 &&
        Math.random() < 0.38 * profile.aggression
      ) {
        // Matt uses Rapid Counter / Demon Reversal against close melee swings
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (Math.random() < profile.blockChance && ctx.selfGuard > 15) {
        this.holdBlockFrames = 12 + Math.floor(Math.random() * 10);
        frame.held.block = true;
        return frame;
      }
      if (
        ctx.incomingProjectileDist !== null &&
        ctx.incomingProjectileDist < 160 &&
        Math.random() < 0.35
      ) {
        frame.held.up = true;
        frame.justPressed.up = true;
        if (towardRight) frame.held.right = true;
        else frame.held.left = true;
        frame.directionRelative = 'up';
        return frame;
      }
    }

    // Super-to-Special follow-up execution
    if (ctx.selfSuperFollowUpReady && Math.random() < profile.specialChance + 0.25) {
      frame.justPressed.special = true;
      frame.held.special = true;
      if (towardRight) frame.held.right = true;
      else frame.held.left = true;
      frame.directionRelative = 'forward';
      return frame;
    }

    // Continue combo chain
    if (ctx.selfInComboChain && Math.random() < profile.comboContinueChance) {
      if (Math.random() < 0.72) {
        frame.justPressed.light = true;
        frame.held.light = true;
      } else {
        frame.justPressed.heavy = true;
        frame.held.heavy = true;
      }
      return frame;
    }

    // Activate EXE Awakening when ready
    if (
      ctx.selfTransformGauge >= 100 &&
      !ctx.selfIsTransformed &&
      !ctx.selfIsAttacking &&
      Math.random() < 0.08 * profile.aggression
    ) {
      frame.justPressed.transform = true;
      frame.held.transform = true;
      return frame;
    }

    // EXE Ultimate / Divine Zero / Akumu's Final Nightmare when transformed & mid-close range (0 Energy cost)
    if (
      ctx.selfIsTransformed &&
      dist < 195 &&
      ctx.selfTransformGauge < 40 &&
      Math.random() < 0.1 * profile.aggression
    ) {
      frame.justPressed.transform = true;
      frame.held.transform = true;
      return frame;
    }

    // Movement strafe
    if (this.strafeFrames > 0) {
      this.strafeFrames--;
      if (this.strafeDir === 1) frame.held.right = true;
      if (this.strafeDir === -1) frame.held.left = true;
    }

    if (this.cooldownFrames > 0) {
      this.cooldownFrames--;
      if (dist > 140 && Math.random() < 0.55) {
        if (towardRight) frame.held.right = true;
        else frame.held.left = true;
      }
      frame.directionRelative = resolveDirectionRelative(
        frame.held.left,
        frame.held.right,
        frame.held.up,
        frame.held.down,
        ctx.selfFacing
      );
      return frame;
    }

    this.cooldownFrames = profile.reactionFrames + Math.floor(Math.random() * 8);

    // Tag 2v2 decisions
    if (ctx.hasReservePartner && ctx.reserveAlive && Math.random() < profile.tagChance) {
      const hpRatio = ctx.selfHp / ctx.selfMaxHp;
      if (hpRatio < 0.35 && Math.random() < 0.65) {
        // Basic Tag switch
        frame.justPressed.tag = true;
        frame.held.tag = true;
        return frame;
      }
      if (ctx.selfEnergy >= 300 && dist < 170 && Math.random() < 0.45) {
        // Down + Tag = Tag Combo
        frame.held.down = true;
        frame.justPressed.tag = true;
        frame.held.tag = true;
        frame.directionRelative = 'down';
        return frame;
      }
      if (ctx.selfEnergy >= 200 && ctx.targetIsAttacking && Math.random() < 0.4) {
        // Back + Tag = Tag Guard
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.tag = true;
        frame.held.tag = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (ctx.selfEnergy >= 100 && dist < 240 && Math.random() < 0.5) {
        // Forward + Tag = Assist
        if (towardRight) frame.held.right = true;
        else frame.held.left = true;
        frame.justPressed.tag = true;
        frame.held.tag = true;
        frame.directionRelative = 'forward';
        return frame;
      }
    }

    const specialCost = 100;

    // Tom, Matt, Tord & PikaLoli anti-air rising launcher reactions
    if (
      (ctx.selfCharacterId === 'tom' ||
        ctx.selfCharacterId === 'matt' ||
        ctx.selfCharacterId === 'tord' ||
        ctx.selfCharacterId === 'pikaloli' ||
        ctx.selfCharacterId === 'girlfriend' ||
        ctx.selfCharacterId === 'boyfriend' ||
        ctx.selfCharacterId === 'robert' ||
        ctx.selfCharacterId === 'mitori' ||
        ctx.selfCharacterId === 'dillaw' ||
        ctx.selfCharacterId === 'pinku' ||
        ctx.selfCharacterId === 'tabi' ||
        ctx.selfCharacterId === 'agoti') &&
      ctx.selfEnergy >= specialCost &&
      ctx.targetY < ctx.selfY - 35 &&
      dist < 170 &&
      Math.random() < profile.specialChance + 0.22
    ) {
      frame.held.up = true;
      frame.justPressed.special = true;
      frame.held.special = true;
      frame.directionRelative = 'up';
      return frame;
    }

    // Tord tactical Combat Reversal vs close melee & controlled mid-range pistol punish
    if (ctx.selfCharacterId === 'tord' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 120 && Math.random() < profile.specialChance * 0.72) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 135 && dist < 290 && Math.random() < profile.specialChance * 0.42) {
        frame.held.down = Math.random() < 0.55;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = frame.held.down ? 'down' : 'neutral';
        return frame;
      }
    }

    // PikaLoli Twinkle Counter / Crimson Counter vs close melee & Pixel Trap space control
    if (ctx.selfCharacterId === 'pikaloli' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 118 && Math.random() < profile.specialChance * 0.7) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 150 && dist < 310 && Math.random() < profile.specialChance * 0.44) {
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'neutral';
        return frame;
      }
    }

    // Girlfriend Hell Counter / Hell Reversal vs close melee & Demon Flame space control
    if (ctx.selfCharacterId === 'girlfriend' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 120 && Math.random() < profile.specialChance * 0.72) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 148 && dist < 315 && Math.random() < profile.specialChance * 0.44) {
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'neutral';
        return frame;
      }
    }

    // Boyfriend Rhythm Counter / EXE Counter vs close melee & Sonic Boom spacing
    if (ctx.selfCharacterId === 'boyfriend' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 118 && Math.random() < profile.specialChance * 0.74) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 152 && dist < 325 && Math.random() < profile.specialChance * 0.46) {
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'neutral';
        return frame;
      }
    }

    // Robert Tactical Counter / True Form Counter vs close melee & mid-range Bullet / Crimson Blast pressure
    if (ctx.selfCharacterId === 'robert' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 120 && Math.random() < profile.specialChance * 0.72) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 145 && dist < 330 && Math.random() < profile.specialChance * 0.48) {
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'neutral';
        return frame;
      }
    }

    // Mitori Psycho Counter / True Form Counter vs close melee & aggressive rush/Green Blast pressure
    if (ctx.selfCharacterId === 'mitori' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 120 && Math.random() < profile.specialChance * 0.72) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 140 && dist < 310 && Math.random() < profile.specialChance * 0.48) {
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = Math.random() < 0.55 ? 'forward' : 'neutral';
        return frame;
      }
    }

    // Dillaw Tactical Counter / Golden Tactical Counter vs close melee & Tool Toss / Yellow Rush spacing
    if (ctx.selfCharacterId === 'dillaw' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 120 && Math.random() < profile.specialChance * 0.72) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 142 && dist < 315 && Math.random() < profile.specialChance * 0.46) {
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = Math.random() < 0.5 ? 'forward' : 'neutral';
        return frame;
      }
    }

    // Pinku Playful Counter / Yangire Counter vs close melee & Pink Rush / Pink Blade rushdown pressure
    if (ctx.selfCharacterId === 'pinku' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 118 && Math.random() < profile.specialChance * 0.74) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 136 && dist < 310 && Math.random() < profile.specialChance * 0.5) {
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = Math.random() < 0.56 ? 'forward' : 'neutral';
        return frame;
      }
    }

    // Tabi Bitter Counter / Genocide Counter vs close melee & aggressive rushdown / blade pressure
    if (ctx.selfCharacterId === 'tabi' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 118 && Math.random() < profile.specialChance * 0.78) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 132 && dist < 305 && Math.random() < profile.specialChance * 0.54) {
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = Math.random() < 0.62 ? 'forward' : 'neutral';
        return frame;
      }
    }

    // Agoti Frame Skip / Demon Counter vs close melee & Void Rush / Screen Blast / Void Distortion pressure
    if (ctx.selfCharacterId === 'agoti' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetIsAttacking && dist < 118 && Math.random() < profile.specialChance * 0.78) {
        if (towardRight) frame.held.left = true;
        else frame.held.right = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'back';
        return frame;
      }
      if (dist >= 134 && dist < 320 && Math.random() < profile.specialChance * 0.56) {
        const roll = Math.random();
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative =
          roll < 0.36 ? 'forward' : roll < 0.68 ? 'neutral' : 'down';
        return frame;
      }
    }

    // Papyrus anti-air & close-defense reactions (Bone Launcher vs aerial / Bone Eruption vs close rush)
    if (ctx.selfCharacterId === 'papyrus' && ctx.selfEnergy >= specialCost) {
      if (ctx.targetY < ctx.selfY - 35 && dist < 175 && Math.random() < profile.specialChance + 0.18) {
        frame.held.up = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'up';
        return frame;
      }
      if (ctx.targetIsAttacking && dist < 135 && Math.random() < profile.specialChance * 0.75) {
        frame.held.down = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'down';
        return frame;
      }
    }

    // Close range combat (< 130px)
    if (dist < 130) {
      const roll = Math.random();
      if (ctx.selfEnergy >= 200 && roll < profile.superChance * 0.48) {
        // Standardized costs: Supers 1 & 2 = 200E, Normal Ultimate = 300E
        if (ctx.selfEnergy >= 300 && Math.random() < 0.45) {
          if (towardRight) frame.held.left = true;
          else frame.held.right = true;
          frame.directionRelative = 'back';
        } else if (Math.random() < 0.5) {
          if (towardRight) frame.held.right = true;
          else frame.held.left = true;
          frame.directionRelative = 'forward';
        } else {
          frame.directionRelative = 'neutral';
        }
        frame.justPressed.super = true;
        frame.held.super = true;
        return frame;
      }

      if (dist < 82 && roll < 0.14) {
        // Throw
        if (towardRight) frame.held.right = true;
        else frame.held.left = true;
        frame.throwJustPressed = true;
        frame.directionRelative = 'forward';
        return frame;
      }

      if (ctx.selfEnergy >= specialCost && roll < profile.specialChance + 0.12) {
        const dirs: DirectionInput[] = ['neutral', 'forward', 'down', 'up'];
        const chosen = dirs[Math.floor(Math.random() * dirs.length)];
        if (chosen === 'forward') {
          if (towardRight) frame.held.right = true;
          else frame.held.left = true;
        } else if (chosen === 'down') {
          frame.held.down = true;
        } else if (chosen === 'up') {
          frame.held.up = true;
        }
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = chosen;
        return frame;
      }

      if (roll < 0.62) {
        frame.justPressed.light = true;
        frame.held.light = true;
      } else {
        frame.justPressed.heavy = true;
        frame.held.heavy = true;
      }
      return frame;
    }

    // Mid range (130..280px)
    if (dist < 280) {
      const roll = Math.random();
      if (ctx.selfCharacterId === 'papyrus' && ctx.selfEnergy >= specialCost && roll < profile.specialChance * 0.78) {
        const midDirs: DirectionInput[] = ['neutral', 'back', 'forward'];
        const chosen = midDirs[Math.floor(Math.random() * midDirs.length)];
        if (chosen === 'forward') {
          if (towardRight) frame.held.right = true;
          else frame.held.left = true;
        } else if (chosen === 'back') {
          if (towardRight) frame.held.left = true;
          else frame.held.right = true;
        }
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = chosen;
        return frame;
      }
      if (ctx.selfCharacterId === 'matt' && ctx.selfEnergy >= specialCost && roll < profile.specialChance * 0.85) {
        // Fast rushdown pressure: Flash Rush (forward), Phantom Rush (down), or Cyclone Backfist (neutral)
        const rushDirs: DirectionInput[] = ['forward', 'forward', 'down', 'neutral'];
        const chosen = rushDirs[Math.floor(Math.random() * rushDirs.length)];
        if (chosen === 'forward') {
          if (towardRight) frame.held.right = true;
          else frame.held.left = true;
        } else if (chosen === 'down') {
          frame.held.down = true;
        }
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = chosen;
        return frame;
      }
      if (ctx.selfEnergy >= specialCost && roll < profile.specialChance * 0.65) {
        if (towardRight) frame.held.right = true;
        else frame.held.left = true;
        frame.justPressed.special = true;
        frame.held.special = true;
        frame.directionRelative = 'forward';
        return frame;
      }
      if (roll < (ctx.selfCharacterId === 'papyrus' ? 0.34 : 0.25)) {
        frame.justPressed.projectile = true;
        frame.held.projectile = true;
        return frame;
      }
      // Advance (Papyrus prefers mid-range zoning spacing around ~170-210px)
      this.strafeFrames = ctx.selfCharacterId === 'papyrus' && dist < 175 ? 10 : 14;
      this.strafeDir = ctx.selfCharacterId === 'papyrus' && dist < 175 ? (towardRight ? -1 : 1) : (towardRight ? 1 : -1);
      if (this.strafeDir === 1) frame.held.right = true;
      else frame.held.left = true;
      frame.directionRelative = this.strafeDir === (towardRight ? 1 : -1) ? 'forward' : 'back';
      return frame;
    }

    // Long range (>= 280px)
    const longRoll = Math.random();
    if (ctx.selfEnergy < 240 && longRoll < profile.chargeChance) {
      this.holdChargeFrames = 32;
      frame.held.charge = true;
      return frame;
    }
    if (longRoll < 0.45) {
      frame.justPressed.projectile = true;
      frame.held.projectile = true;
      return frame;
    }
    this.strafeFrames = 18;
    this.strafeDir = towardRight ? 1 : -1;
    if (this.strafeDir === 1) frame.held.right = true;
    else frame.held.left = true;
    frame.directionRelative = 'forward';
    return frame;
  }
}
