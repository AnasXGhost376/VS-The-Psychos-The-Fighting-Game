import { AUDIO_ASSETS } from '../data/assets';
import { settingsService } from './settingsService';

export type MusicTrackId =
  | 'mainMenu'
  | 'characterSelection'
  | 'trainingStage'
  | 'bloodTemple'
  | 'reflectionWorld'
  | 'abandonedCity'
  | 'theVoid'
  | 'none';

export type SfxId =
  | 'ui_move'
  | 'ui_confirm'
  | 'ui_back'
  | 'light_hit'
  | 'heavy_hit'
  | 'sword_slash'
  | 'knife_slash'
  | 'scythe_slash'
  | 'fear_magic'
  | 'determination_burst'
  | 'bone_summon'
  | 'chaos_spear'
  | 'chaos_control'
  | 'chaos_blast'
  | 'chaos_snap'
  | 'cosmic_sphere'
  | 'cosmic_wave'
  | 'cosmic_rift'
  | 'cosmic_eruption'
  | 'cosmic_blast'
  | 'block'
  | 'guard_break'
  | 'throw'
  | 'projectile_fire'
  | 'projectile_light'
  | 'ice_cast'
  | 'special'
  | 'super_flash'
  | 'awakening'
  | 'divine_zero'
  | 'exe_shield'
  | 'lightning_shield'
  | 'tag_switch'
  | 'counter_trigger'
  | 'ko';

class AudioService {
  private currentTrackId: MusicTrackId = 'none';
  private pendingTrackId: MusicTrackId = 'none';
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private unlocked = false;

  constructor() {
    settingsService.subscribe(() => {
      this.syncMusicVolume();
    });
    if (typeof window !== 'undefined') {
      const unlockHandler = () => {
        this.unlock();
      };
      window.addEventListener('pointerdown', unlockHandler, { passive: true });
      window.addEventListener('keydown', unlockHandler, { passive: true });
    }
  }

  unlock() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.pendingTrackId !== 'none' && this.pendingTrackId !== this.currentTrackId) {
      const track = this.pendingTrackId;
      this.pendingTrackId = 'none';
      this.playMusic(track);
    } else if (this.audioEl && this.audioEl.paused && this.currentTrackId !== 'none') {
      this.audioEl.play().catch(() => {});
    }
  }

  playMusic(trackId: MusicTrackId) {
    if (trackId === 'none') {
      this.stopMusic();
      return;
    }

    if (this.currentTrackId === trackId && this.audioEl) {
      if (this.audioEl.paused) {
        this.audioEl.play().catch(() => {
          this.pendingTrackId = trackId;
        });
      }
      this.syncMusicVolume();
      return;
    }

    const asset = AUDIO_ASSETS[trackId];
    if (!asset) {
      this.stopMusic();
      console.warn(`[AudioService] Missing music asset configuration for track: ${trackId}`);
      return;
    }

    this.stopMusic();
    this.currentTrackId = trackId;

    const audio = new Audio(asset.path);
    audio.loop = true;
    audio.preload = 'auto';
    audio.addEventListener('error', () => {
      console.warn(`[AudioService] Failed to load music asset: ${asset.path}`);
      if (this.audioEl === audio) {
        this.stopMusic();
      }
    });
    this.audioEl = audio;
    this.syncMusicVolume();

    audio.play().catch(() => {
      // Browser blocked autoplay prior to user interaction; will resume on unlock()
      this.pendingTrackId = trackId;
    });
  }

  stopMusic() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    this.currentTrackId = 'none';
    this.pendingTrackId = 'none';
  }

  syncMusicVolume() {
    if (!this.audioEl) return;
    const settings = settingsService.getSettings();
    const effective = settings.musicMuted ? 0 : Math.max(0, Math.min(1, settings.musicVolume));
    this.audioEl.volume = effective;
  }

  getCurrentTrackId(): MusicTrackId {
    return this.currentTrackId;
  }

  playSfx(id: SfxId) {
    const settings = settingsService.getSettings();
    if (settings.sfxMuted || settings.sfxVolume <= 0.01) return;
    if (!this.audioCtx) {
      if (!this.unlocked) return;
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }
    const ctx = this.audioCtx;
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const vol = settings.sfxVolume * 0.32;
    const now = ctx.currentTime;

    const tone = (
      freqStart: number,
      freqEnd: number,
      duration: number,
      type: OscillatorType = 'triangle',
      gainMult = 1,
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + delay + duration);
      gain.gain.setValueAtTime(vol * gainMult, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.01);
    };

    switch (id) {
      case 'ui_move':
        tone(520, 640, 0.05, 'sine', 0.35);
        break;
      case 'ui_confirm':
        tone(440, 880, 0.09, 'triangle', 0.55);
        tone(660, 1040, 0.11, 'sine', 0.4, 0.04);
        break;
      case 'ui_back':
        tone(460, 220, 0.09, 'triangle', 0.45);
        break;
      case 'light_hit':
        tone(220, 80, 0.09, 'square', 0.65);
        break;
      case 'heavy_hit':
        tone(170, 42, 0.18, 'sawtooth', 0.95);
        tone(310, 90, 0.12, 'square', 0.55);
        break;
      case 'sword_slash':
        tone(920, 260, 0.11, 'sawtooth', 0.45);
        break;
      case 'knife_slash':
        tone(1280, 420, 0.08, 'sawtooth', 0.52);
        tone(840, 260, 0.07, 'square', 0.3, 0.015);
        break;
      case 'scythe_slash':
        tone(560, 140, 0.16, 'sawtooth', 0.65);
        tone(820, 210, 0.12, 'triangle', 0.4, 0.02);
        break;
      case 'fear_magic':
        tone(420, 210, 0.22, 'sawtooth', 0.6);
        tone(760, 320, 0.24, 'sine', 0.45, 0.04);
        break;
      case 'determination_burst':
        tone(320, 120, 0.24, 'sawtooth', 0.72);
        tone(640, 980, 0.2, 'triangle', 0.5, 0.03);
        break;
      case 'bone_summon':
        tone(340, 760, 0.14, 'triangle', 0.65);
        tone(640, 290, 0.12, 'square', 0.35, 0.025);
        break;
      case 'chaos_spear':
        tone(1120, 420, 0.14, 'sawtooth', 0.6);
        tone(1680, 780, 0.1, 'sine', 0.45, 0.015);
        break;
      case 'chaos_control':
        tone(1480, 140, 0.38, 'sine', 0.85);
        tone(760, 88, 0.42, 'sawtooth', 0.55, 0.04);
        tone(2120, 420, 0.25, 'triangle', 0.4, 0.08);
        break;
      case 'chaos_blast':
        tone(260, 48, 0.34, 'sawtooth', 0.92);
        tone(680, 120, 0.26, 'square', 0.58, 0.03);
        break;
      case 'chaos_snap':
        tone(1320, 280, 0.09, 'triangle', 0.62);
        tone(560, 1420, 0.06, 'sine', 0.4, 0.015);
        break;
      case 'cosmic_sphere':
        tone(680, 220, 0.16, 'sawtooth', 0.56);
        tone(1020, 340, 0.14, 'sine', 0.42, 0.02);
        break;
      case 'cosmic_wave':
        tone(460, 110, 0.28, 'sawtooth', 0.72);
        tone(920, 260, 0.22, 'triangle', 0.48, 0.025);
        break;
      case 'cosmic_rift':
        tone(1180, 96, 0.34, 'sine', 0.68);
        tone(540, 72, 0.36, 'sawtooth', 0.52, 0.04);
        break;
      case 'cosmic_eruption':
        tone(180, 44, 0.3, 'sawtooth', 0.88);
        tone(420, 88, 0.24, 'square', 0.54, 0.03);
        break;
      case 'cosmic_blast':
        tone(220, 38, 0.38, 'sawtooth', 0.96);
        tone(620, 110, 0.3, 'triangle', 0.62, 0.03);
        tone(1240, 280, 0.22, 'sine', 0.42, 0.05);
        break;
      case 'block':
        tone(760, 520, 0.08, 'square', 0.45);
        break;
      case 'guard_break':
        tone(420, 75, 0.32, 'sawtooth', 0.95);
        tone(820, 140, 0.25, 'square', 0.65, 0.05);
        break;
      case 'throw':
        tone(280, 110, 0.16, 'triangle', 0.7);
        break;
      case 'projectile_fire':
        tone(340, 140, 0.22, 'sawtooth', 0.65);
        break;
      case 'projectile_light':
        tone(780, 420, 0.18, 'sine', 0.6);
        tone(1120, 680, 0.14, 'triangle', 0.45);
        break;
      case 'ice_cast':
        tone(1180, 1680, 0.16, 'sine', 0.5);
        tone(880, 1320, 0.18, 'triangle', 0.4, 0.04);
        break;
      case 'special':
        tone(380, 760, 0.18, 'sawtooth', 0.7);
        break;
      case 'super_flash':
        tone(240, 960, 0.28, 'sawtooth', 0.85);
        tone(480, 1280, 0.32, 'sine', 0.7, 0.06);
        break;
      case 'awakening':
        tone(300, 900, 0.35, 'triangle', 0.85);
        tone(450, 1350, 0.4, 'sine', 0.7, 0.08);
        break;
      case 'divine_zero':
        tone(960, 180, 0.45, 'sawtooth', 0.95);
        tone(1440, 360, 0.48, 'sine', 0.8, 0.05);
        break;
      case 'exe_shield':
        tone(520, 780, 0.2, 'sine', 0.65);
        break;
      case 'lightning_shield':
        tone(920, 1480, 0.14, 'sawtooth', 0.55);
        tone(1280, 640, 0.18, 'triangle', 0.5, 0.05);
        break;
      case 'tag_switch':
        tone(440, 660, 0.12, 'triangle', 0.55);
        break;
      case 'counter_trigger':
        tone(980, 1520, 0.16, 'sine', 0.85);
        break;
      case 'ko':
        tone(240, 45, 0.55, 'sawtooth', 1.0);
        tone(160, 35, 0.6, 'square', 0.8, 0.08);
        break;
    }
  }
}

export const audioService = new AudioService();
