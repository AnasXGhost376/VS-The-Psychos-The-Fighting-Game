import Phaser from 'phaser';
import {
  AssistPartnerActor,
  CombatEffectEvent,
  CombatEngine,
  FighterEntity,
  STAGE_BOUNDS,
} from './CombatEngine';
import {
  FIGHTER_CANVAS_HEIGHT,
  FIGHTER_CANVAS_WIDTH,
  FIGHTER_ORIGIN_Y,
  renderFighterToContext,
} from './FighterRig';
import { createEmptyInputFrame, InputManager } from './InputManager';
import { PROVISIONAL_BALANCE_CONFIG } from '../config/balanceConfig';
import { BLOOD_TEMPLE_ASSET, THE_VOID_ASSET } from '../data/assets';
import { MatchConfig, MatchHudSnapshot, StageId, TrainingConfig } from '../types/game';

interface VisualBurst {
  type: CombatEffectEvent['type'];
  x: number;
  y: number;
  facing: 1 | -1;
  color: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  targetX?: number;
  targetY?: number;
}

export class FightScene extends Phaser.Scene {
  private engine!: CombatEngine;
  private inputManager = new InputManager();
  private onHudUpdate: (snap: MatchHudSnapshot) => void;
  private matchConfig: MatchConfig;

  private p1Tex!: Phaser.Textures.CanvasTexture;
  private p2Tex!: Phaser.Textures.CanvasTexture;
  private p1Sprite!: Phaser.GameObjects.Image;
  private p2Sprite!: Phaser.GameObjects.Image;

  private assistTexPool: Phaser.Textures.CanvasTexture[] = [];
  private assistSpritePool: Phaser.GameObjects.Image[] = [];

  private stageNormalObj!: Phaser.GameObjects.GameObject;
  private stageMonoObj!: Phaser.GameObjects.GameObject;
  private stageAmbientGraphics!: Phaser.GameObjects.Graphics;
  private stageId: StageId;
  private backdropDimGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private hitboxGraphics!: Phaser.GameObjects.Graphics;
  private activeBursts: VisualBurst[] = [];
  private floatingTexts: { text: Phaser.GameObjects.Text; vy: number; ttl: number }[] = [];

  private simTimeSec = 0;
  private hudEmitAccum = 0;
  private currentCamZoom = 1;
  private currentDimAlpha = 0;
  private timeStopFlashAlpha = 0;

  constructor(
    matchConfig: MatchConfig,
    onHudUpdate: (snap: MatchHudSnapshot) => void
  ) {
    super('FightScene');
    this.matchConfig = matchConfig;
    this.stageId = matchConfig.mode === 'survival' ? 'training' : matchConfig.stageId ?? 'training';
    this.onHudUpdate = onHudUpdate;
  }

  preload() {
    if (this.stageId === 'blood_temple' && !this.textures.exists('blood_temple_raw')) {
      this.load.image('blood_temple_raw', BLOOD_TEMPLE_ASSET.imagePath);
    }
    if (this.stageId === 'the_void' && !this.textures.exists('the_void_raw')) {
      this.load.image('the_void_raw', THE_VOID_ASSET.imagePath);
    }
  }

  create() {
    this.engine = new CombatEngine(this.matchConfig);
    this.inputManager.attach();

    if (this.stageId === 'blood_temple' && this.textures.exists('blood_temple_raw')) {
      this.buildBloodTempleStage();
    } else if (this.stageId === 'reflection_world') {
      this.buildReflectionWorldStage();
    } else if (this.stageId === 'abandoned_city') {
      this.buildAbandonedCityStage();
    } else if (this.stageId === 'the_void') {
      this.buildTheVoidStage();
    } else {
      this.buildTrainingStage();
    }

    this.stageAmbientGraphics = this.add.graphics().setDepth(1);

    // Create fighter canvas textures with generous headroom for Betty's scythe & wide slash arcs
    const texW = FIGHTER_CANVAS_WIDTH;
    const texH = FIGHTER_CANVAS_HEIGHT;
    const p1Key = 'fighter_p1_canvas';
    const p2Key = 'fighter_p2_canvas';
    if (this.textures.exists(p1Key)) this.textures.remove(p1Key);
    if (this.textures.exists(p2Key)) this.textures.remove(p2Key);

    this.p1Tex = this.textures.createCanvas(p1Key, texW, texH)!;
    this.p2Tex = this.textures.createCanvas(p2Key, texW, texH)!;

    this.p1Sprite = this.add
      .image(560, STAGE_BOUNDS.groundY, p1Key)
      .setOrigin(0.5, FIGHTER_ORIGIN_Y)
      .setDepth(20);
    this.p2Sprite = this.add
      .image(960, STAGE_BOUNDS.groundY, p2Key)
      .setOrigin(0.5, FIGHTER_ORIGIN_Y)
      .setDepth(20);

    // Assist actor pool (up to 2 simultaneous)
    this.assistTexPool = [];
    this.assistSpritePool = [];
    for (let i = 0; i < 2; i++) {
      const aKey = `fighter_assist_${i}`;
      if (this.textures.exists(aKey)) this.textures.remove(aKey);
      const tex = this.textures.createCanvas(aKey, texW, texH)!;
      const spr = this.add
        .image(0, STAGE_BOUNDS.groundY, aKey)
        .setOrigin(0.5, FIGHTER_ORIGIN_Y)
        .setDepth(18)
        .setVisible(false);
      this.assistTexPool.push(tex);
      this.assistSpritePool.push(spr);
    }

    this.backdropDimGraphics = this.add.graphics().setDepth(12);
    this.fxGraphics = this.add.graphics().setDepth(35);
    this.hitboxGraphics = this.add.graphics().setDepth(45);

    // Camera bounds & framing
    this.cameras.main.setBounds(0, 0, STAGE_BOUNDS.width, 720);
    this.cameras.main.centerOn(760, 360);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.inputManager.detach();
    });

    this.onHudUpdate(this.engine.getHudSnapshot());
  }

  private buildTrainingStage() {
    const normalG = this.add.graphics().setDepth(0);
    const monoG = this.add.graphics().setDepth(0).setVisible(false);
    this.drawStageGeometry(normalG, false);
    this.drawStageGeometry(monoG, true);
    this.stageNormalObj = normalG;
    this.stageMonoObj = monoG;
  }

  private buildBloodTempleStage() {
    const W = STAGE_BOUNDS.width; // 1520
    const H = 720;
    const groundY = STAGE_BOUNDS.groundY; // 565

    const normalKey = 'blood_temple_composed_normal';
    const monoKey = 'blood_temple_composed_mono';
    if (this.textures.exists(normalKey)) this.textures.remove(normalKey);
    if (this.textures.exists(monoKey)) this.textures.remove(monoKey);

    const rawTex = this.textures.get('blood_temple_raw');
    const srcImg = rawTex.getSourceImage() as HTMLImageElement | HTMLCanvasElement;
    const srcW = srcImg.width || 1536;
    const srcH = srcImg.height || 1144;

    // Measured exact top edge of the ornamental red diamond floor in image_8c692b7a.png
    const floorSrcY = Math.round(srcH * (835 / 1144));
    const floorSrcH = srcH - floorSrcY;
    const tileW = 768; // 0.5x scale preserves crisp 1:1 diamond aspect ratio across 1520x720
    const bgDestH = Math.round(floorSrcY * (tileW / srcW)); // ~417px
    const floorDestH = H - groundY; // 155px
    const topMirrorDestH = Math.max(0, groundY - bgDestH); // ~148px
    const topMirrorSrcH = Math.min(floorSrcY, Math.round(topMirrorDestH / (tileW / srcW)));

    const normalTex = this.textures.createCanvas(normalKey, W, H)!;
    const nCtx = normalTex.getContext();
    nCtx.imageSmoothingEnabled = true;
    nCtx.fillStyle = '#090102';
    nCtx.fillRect(0, 0, W, H);

    // Draw two horizontally-mirrored tiles meeting cleanly at center (W / 2 = 760)
    const drawHalf = (destX: number, mirrorX: boolean) => {
      nCtx.save();
      if (mirrorX) {
        nCtx.translate(destX + tileW, 0);
        nCtx.scale(-1, 1);
      } else {
        nCtx.translate(destX, 0);
      }

      // Upper wall extension (vertically mirrored top slice so seam is invisible)
      if (topMirrorDestH > 0 && topMirrorSrcH > 0) {
        nCtx.save();
        nCtx.translate(0, topMirrorDestH);
        nCtx.scale(1, -1);
        nCtx.drawImage(srcImg, 0, 0, srcW, topMirrorSrcH, 0, 0, tileW, topMirrorDestH);
        nCtx.restore();
      }

      // Main dark-red & black geometric background aligned right down to groundY
      nCtx.drawImage(
        srcImg,
        0,
        0,
        srcW,
        floorSrcY,
        0,
        groundY - bgDestH,
        tileW,
        bgDestH
      );

      // Ornamental red diamond floor starting exactly at groundY (565) down to 720
      nCtx.drawImage(
        srcImg,
        0,
        floorSrcY,
        srcW,
        floorSrcH,
        0,
        groundY,
        tileW,
        floorDestH
      );

      nCtx.restore();
    };

    const startX = Math.round(W / 2 - tileW); // -8 for exact symmetric crop
    drawHalf(startX, false);
    drawHalf(startX + tileW, true);

    // Subtle atmospheric contrast shaping for clear fighter silhouette readability
    const depthGrad = nCtx.createLinearGradient(0, 0, 0, groundY);
    depthGrad.addColorStop(0, 'rgba(6, 0, 2, 0.42)');
    depthGrad.addColorStop(0.6, 'rgba(18, 2, 4, 0.14)');
    depthGrad.addColorStop(1, 'rgba(60, 4, 8, 0.22)');
    nCtx.fillStyle = depthGrad;
    nCtx.fillRect(0, 0, W, groundY);

    // Crisp subtle crimson rim along fighting floor line for exact footing visibility
    nCtx.fillStyle = 'rgba(255, 190, 190, 0.22)';
    nCtx.fillRect(0, groundY, W, 2);

    // Dark side boundary wall framing matching stage bounds
    const leftWallW = STAGE_BOUNDS.minX - 42;
    const rightWallX = STAGE_BOUNDS.maxX + 42;
    nCtx.fillStyle = 'rgba(10, 1, 3, 0.72)';
    nCtx.fillRect(0, 0, leftWallW, H);
    nCtx.fillRect(rightWallX, 0, W - rightWallX, H);
    nCtx.fillStyle = 'rgba(185, 28, 28, 0.55)';
    nCtx.fillRect(leftWallW - 2, 0, 2, H);
    nCtx.fillRect(rightWallX, 0, 2, H);

    normalTex.refresh();

    // Generate monochrome twin for Shadow's Chaos Control freeze effect
    const monoTex = this.textures.createCanvas(monoKey, W, H)!;
    const mCtx = monoTex.getContext();
    mCtx.drawImage(normalTex.getSourceImage() as HTMLCanvasElement, 0, 0);
    const imgData = mCtx.getImageData(0, 0, W, H);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.min(255, Math.round((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) * 1.45 + 12));
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
    }
    mCtx.putImageData(imgData, 0, 0);
    monoTex.refresh();

    const normalImg = this.add.image(0, 0, normalKey).setOrigin(0, 0).setDepth(0);
    const monoImg = this.add.image(0, 0, monoKey).setOrigin(0, 0).setDepth(0).setVisible(false);
    this.stageNormalObj = normalImg;
    this.stageMonoObj = monoImg;
  }

  private finalizeProceduralStage(normalKey: string, monoKey: string, normalTex: Phaser.Textures.CanvasTexture) {
    const W = STAGE_BOUNDS.width;
    const H = 720;
    normalTex.refresh();

    if (this.textures.exists(monoKey)) this.textures.remove(monoKey);
    const monoTex = this.textures.createCanvas(monoKey, W, H)!;
    const mCtx = monoTex.getContext();
    mCtx.drawImage(normalTex.getSourceImage() as HTMLCanvasElement, 0, 0);
    const imgData = mCtx.getImageData(0, 0, W, H);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.min(255, Math.round((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) * 1.45 + 12));
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
    }
    mCtx.putImageData(imgData, 0, 0);
    monoTex.refresh();

    const normalImg = this.add.image(0, 0, normalKey).setOrigin(0, 0).setDepth(0);
    const monoImg = this.add.image(0, 0, monoKey).setOrigin(0, 0).setDepth(0).setVisible(false);
    this.stageNormalObj = normalImg;
    this.stageMonoObj = monoImg;
  }

  private buildReflectionWorldStage() {
    const W = STAGE_BOUNDS.width; // 1520
    const H = 720;
    const groundY = STAGE_BOUNDS.groundY; // 565
    const normalKey = 'reflection_world_normal';
    const monoKey = 'reflection_world_mono';
    if (this.textures.exists(normalKey)) this.textures.remove(normalKey);

    const tex = this.textures.createCanvas(normalKey, W, H)!;
    const ctx = tex.getContext();

    // Cold desaturated psychological-horror sky/ceiling gradient
    const wallGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    wallGrad.addColorStop(0, '#07080d');
    wallGrad.addColorStop(0.35, '#11131c');
    wallGrad.addColorStop(0.75, '#171a26');
    wallGrad.addColorStop(1, '#10121b');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, groundY);

    // Subtle vertical wallpaper/concrete seam stains & damp bands
    for (let x = 80; x < W; x += 68) {
      const skew = ((x % 136 === 0) ? 1 : -1) * 3;
      ctx.strokeStyle = 'rgba(130, 140, 178, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + skew, groundY);
      ctx.stroke();
    }

    // Distant corrupted corridor perspective converging slightly off-center (subtle unease)
    const vpX = W / 2 + 26;
    const vpY = 290;
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      const hw = 640 * (1 - t * 0.72);
      const hh = 265 * (1 - t * 0.7);
      const cx = W / 2 + (vpX - W / 2) * t;
      const cy = groundY - hh;
      const tilt = (i % 2 === 0 ? 1 : -1) * (1.5 + i * 0.9);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((tilt * Math.PI) / 180);
      ctx.strokeStyle = `rgba(148, 158, 198, ${0.14 - t * 0.08})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(-hw, -hh * 0.92, hw * 2, hh * 1.92);
      ctx.restore();
    }

    // Upper room arched doorways (deliberately asymmetrical widths)
    const arches = [
      { x: 255, w: 72, h: 215, open: false, glint: true },
      { x: 465, w: 66, h: 190, open: true, glint: false },
      { x: 752, w: 96, h: 245, open: true, glint: true },
      { x: 1055, w: 68, h: 196, open: false, glint: false },
      { x: 1268, w: 76, h: 210, open: true, glint: false },
    ];
    for (const a of arches) {
      const topY = groundY - a.h;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x - a.w / 2, groundY);
      ctx.lineTo(a.x - a.w / 2, topY + a.w / 2);
      ctx.arc(a.x, topY + a.w / 2, a.w / 2, Math.PI, 0);
      ctx.lineTo(a.x + a.w / 2, groundY);
      ctx.closePath();
      ctx.fillStyle = a.open ? '#040508' : '#181c28';
      ctx.fill();
      ctx.strokeStyle = 'rgba(165, 174, 210, 0.22)';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Subtle recessed interior moldings
      if (!a.open) {
        ctx.strokeStyle = 'rgba(120, 130, 165, 0.14)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(a.x - a.w * 0.34, topY + a.w * 0.65, a.w * 0.68, a.h - a.w * 0.85);
      } else {
        // Faint empty corridor shadow inside
        const inner = ctx.createLinearGradient(a.x, topY, a.x, groundY);
        inner.addColorStop(0, '#020204');
        inner.addColorStop(1, 'rgba(38, 42, 62, 0.35)');
        ctx.fillStyle = inner;
        ctx.fill();
        if (a.glint) {
          // Extremely subtle watchful light pinpoint (no face/jumpscare)
          ctx.fillStyle = 'rgba(205, 214, 255, 0.22)';
          ctx.beginPath();
          ctx.arc(a.x - 6, groundY - a.h * 0.56, 1.5, 0, Math.PI * 2);
          ctx.arc(a.x + 6, groundY - a.h * 0.56, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Crooked overhead pale fluorescent strips
    const tubes = [
      { x: 350, y: 112, w: 170, angle: -0.045, dim: 0.55 },
      { x: 760, y: 88, w: 230, angle: 0.012, dim: 0.85 },
      { x: 1170, y: 118, w: 165, angle: 0.055, dim: 0.48 },
    ];
    for (const tb of tubes) {
      ctx.save();
      ctx.translate(tb.x, tb.y);
      ctx.rotate(tb.angle);
      const cone = ctx.createLinearGradient(0, 0, 0, 320);
      cone.addColorStop(0, `rgba(182, 192, 232, ${0.13 * tb.dim})`);
      cone.addColorStop(1, 'rgba(182, 192, 232, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(-tb.w / 2, 0);
      ctx.lineTo(tb.w / 2, 0);
      ctx.lineTo(tb.w * 1.1, 320);
      ctx.lineTo(-tb.w * 1.1, 320);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = `rgba(218, 224, 245, ${0.72 * tb.dim})`;
      ctx.fillRect(-tb.w / 2, -4, tb.w, 8);
      ctx.fillStyle = '#0c0e14';
      ctx.fillRect(-tb.w / 2 - 4, -7, 8, 14);
      ctx.fillRect(tb.w / 2 - 4, -7, 8, 14);
      ctx.restore();
    }

    // Handless pale tilted clock ring high on the back wall (subtle surreal wrongness)
    ctx.save();
    ctx.translate(W / 2, 212);
    ctx.rotate(-0.08);
    ctx.strokeStyle = 'rgba(186, 194, 224, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(15, 17, 26, 0.8)';
    ctx.beginPath();
    ctx.arc(0, 0, 39, 0, Math.PI * 2);
    ctx.fill();
    for (let t = 0; t < 12; t++) {
      // Irregularly skipped ticks for subtle inconsistency
      if (t === 3 || t === 7 || t === 11) continue;
      const ang = (t / 12) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(196, 204, 232, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 30, Math.sin(ang) * 30);
      ctx.lineTo(Math.cos(ang) * 36, Math.sin(ang) * 36);
      ctx.stroke();
    }
    ctx.restore();

    // Suspended hairline vertical mirror threads framing edges
    ctx.strokeStyle = 'rgba(165, 178, 220, 0.1)';
    ctx.lineWidth = 1;
    for (const sx of [165, 198, 595, 922, 1320, 1358]) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + ((sx % 2 === 0) ? 2 : -2), groundY);
      ctx.stroke();
    }

    // Dark glassy mirrored floor (groundY -> H)
    const floorGrad = ctx.createLinearGradient(0, groundY, 0, H);
    floorGrad.addColorStop(0, '#141724');
    floorGrad.addColorStop(0.55, '#0b0d14');
    floorGrad.addColorStop(1, '#05060a');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, groundY, W, H - groundY);

    // Inverted reflection that DOES NOT quite match the upper room
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, groundY, W, H - groundY);
    ctx.clip();
    for (const a of arches) {
      // Flip open/closed state in the reflection!
      const reflectedOpen = !a.open;
      const rx = a.x + (a.x < W / 2 ? -6 : 6);
      const rh = a.h * 0.52;
      ctx.beginPath();
      ctx.moveTo(rx - a.w / 2, groundY);
      ctx.lineTo(rx - a.w / 2, groundY + rh - a.w * 0.35);
      ctx.arc(rx, groundY + rh - a.w * 0.35, a.w / 2, Math.PI, 0, true);
      ctx.lineTo(rx + a.w / 2, groundY);
      ctx.closePath();
      ctx.fillStyle = reflectedOpen ? 'rgba(5, 6, 10, 0.65)' : 'rgba(130, 142, 190, 0.12)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 158, 205, 0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Faint floor perspective grid & mirror hairline cracks
    ctx.strokeStyle = 'rgba(140, 152, 195, 0.14)';
    ctx.lineWidth = 1;
    for (let x = -120; x <= W + 120; x += 95) {
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(W / 2 + (x - W / 2) * 1.48, H);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(205, 214, 248, 0.22)';
    const cracks = [
      [[340, groundY + 12], [380, groundY + 46], [428, groundY + 64], [402, groundY + 112]],
      [[980, groundY + 6], [952, groundY + 42], [1005, groundY + 78], [978, groundY + 128]],
      [[736, groundY + 24], [768, groundY + 58], [748, groundY + 95]],
    ];
    for (const c of cracks) {
      ctx.beginPath();
      c.forEach(([cx, cy], idx) => (idx === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy)));
      ctx.stroke();
    }
    ctx.restore();

    // Crisp silver-indigo mirror edge at groundY for clean fighter footing
    ctx.fillStyle = 'rgba(182, 192, 232, 0.45)';
    ctx.fillRect(0, groundY, W, 2);

    // Side boundary walls matching STAGE_BOUNDS
    const leftWallW = STAGE_BOUNDS.minX - 42;
    const rightWallX = STAGE_BOUNDS.maxX + 42;
    ctx.fillStyle = 'rgba(6, 7, 12, 0.85)';
    ctx.fillRect(0, 0, leftWallW, H);
    ctx.fillRect(rightWallX, 0, W - rightWallX, H);
    ctx.fillStyle = 'rgba(129, 140, 248, 0.38)';
    ctx.fillRect(leftWallW - 2, 0, 2, H);
    ctx.fillRect(rightWallX, 0, 2, H);

    this.finalizeProceduralStage(normalKey, monoKey, tex);
  }

  private buildAbandonedCityStage() {
    const W = STAGE_BOUNDS.width; // 1520
    const H = 720;
    const groundY = STAGE_BOUNDS.groundY; // 565
    const normalKey = 'abandoned_city_normal';
    const monoKey = 'abandoned_city_mono';
    if (this.textures.exists(normalKey)) this.textures.remove(normalKey);

    const tex = this.textures.createCanvas(normalKey, W, H)!;
    const ctx = tex.getContext();

    // Overcast dark nighttime sky with dim hazy moon glow behind clouds
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#05070c');
    sky.addColorStop(0.45, '#0c121c');
    sky.addColorStop(0.82, '#17202e');
    sky.addColorStop(1, '#1e2736');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);

    // Soft distant moon haze veiled by night clouds
    const moonX = 1090;
    const moonY = 128;
    const moonHalo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 210);
    moonHalo.addColorStop(0, 'rgba(205, 220, 240, 0.26)');
    moonHalo.addColorStop(0.35, 'rgba(130, 152, 185, 0.11)');
    moonHalo.addColorStop(1, 'rgba(10, 14, 22, 0)');
    ctx.fillStyle = moonHalo;
    ctx.fillRect(moonX - 220, 0, 440, 360);
    ctx.fillStyle = 'rgba(218, 228, 242, 0.42)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
    ctx.fill();

    // Low storm cloud bands
    ctx.fillStyle = 'rgba(8, 12, 18, 0.55)';
    ctx.beginPath();
    ctx.ellipse(320, 118, 340, 38, 0, 0, Math.PI * 2);
    ctx.ellipse(980, 144, 380, 34, 0, 0, Math.PI * 2);
    ctx.ellipse(1220, 96, 260, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Far skyline silhouettes (fading into night fog)
    const farBldgs = [
      [40, 165, 110], [160, 235, 95], [275, 140, 120], [415, 200, 105],
      [540, 255, 88], [648, 180, 130], [798, 268, 96], [912, 175, 112],
      [1040, 225, 90], [1150, 152, 118], [1290, 215, 100], [1405, 168, 110],
    ];
    ctx.fillStyle = '#0f1622';
    for (const [bx, bh, bw] of farBldgs) {
      ctx.fillRect(bx, groundY - bh - 75, bw, bh + 75);
      // Slight rooftop notches/crumbling silhouettes
      ctx.fillStyle = '#0c121c';
      ctx.fillRect(bx + bw * 0.62, groundY - bh - 75, bw * 0.38, 18);
      ctx.fillStyle = '#0f1622';
      // Occasional roof antenna
      if (bh > 210) {
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.35, groundY - bh - 75);
        ctx.lineTo(bx + bw * 0.35, groundY - bh - 122);
        ctx.stroke();
      }
    }

    // Soft mid-distance night haze separating skyline from foreground blocks
    const fogGrad = ctx.createLinearGradient(0, 260, 0, groundY);
    fogGrad.addColorStop(0, 'rgba(30, 41, 59, 0)');
    fogGrad.addColorStop(1, 'rgba(28, 36, 48, 0.55)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 260, W, groundY - 260);

    // Mid-ground decayed concrete buildings & apartments with broken windows
    const midBldgs = [
      { x: 65, w: 225, h: 350, color: '#141923', ruined: true },
      { x: 315, w: 185, h: 280, color: '#181e29', ruined: false },
      { x: 545, w: 145, h: 215, color: '#121720', ruined: true },
      { x: 830, w: 190, h: 265, color: '#171d28', ruined: false },
      { x: 1060, w: 210, h: 365, color: '#141923', ruined: true },
      { x: 1295, w: 185, h: 295, color: '#181f2b', ruined: false },
    ];
    for (const b of midBldgs) {
      const topY = groundY - b.h;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, topY, b.w, b.h);
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, topY, b.w, b.h);

      // Damaged roofline notch & exposed rebar hints
      if (b.ruined) {
        ctx.fillStyle = '#0e141f';
        ctx.beginPath();
        ctx.moveTo(b.x + b.w * 0.58, topY);
        ctx.lineTo(b.x + b.w * 0.72, topY + 26);
        ctx.lineTo(b.x + b.w * 0.85, topY + 14);
        ctx.lineTo(b.x + b.w, topY + 34);
        ctx.lineTo(b.x + b.w, topY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)';
        ctx.lineWidth = 1.5;
        for (let rx = b.x + b.w * 0.62; rx < b.x + b.w * 0.94; rx += 14) {
          ctx.beginPath();
          ctx.moveTo(rx, topY + 18);
          ctx.lineTo(rx + ((rx % 2 === 0) ? 4 : -3), topY - 12);
          ctx.stroke();
        }
      }

      // Rows of dark, broken, or boarded windows
      const cols = Math.max(3, Math.floor((b.w - 30) / 38));
      const rows = Math.max(4, Math.floor((b.h - 70) / 42));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = b.x + 20 + c * 36;
          const wy = topY + 26 + r * 40;
          const seed = (b.x + r * 17 + c * 31) % 11;
          ctx.fillStyle = '#07090e';
          ctx.fillRect(wx, wy, 20, 26);
          if (seed === 2 || seed === 7) {
            // Cracked glass edge highlight
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(wx, wy);
            ctx.lineTo(wx + 12, wy + 16);
            ctx.lineTo(wx + 20, wy + 8);
            ctx.stroke();
          } else if (seed === 4) {
            // Boarded planks
            ctx.fillStyle = '#29221d';
            ctx.fillRect(wx - 1, wy + 6, 22, 5);
            ctx.fillRect(wx - 1, wy + 16, 22, 5);
          } else if (seed === 9 && r > 1) {
            // Rare tiny distant dying amber emergency light inside
            ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
            ctx.fillRect(wx + 2, wy + 2, 16, 22);
          }
        }
      }

      // Vertical weather stain / crack line
      ctx.strokeStyle = 'rgba(15, 20, 28, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x + b.w * 0.28, topY + 8);
      ctx.lineTo(b.x + b.w * 0.31, topY + 75);
      ctx.lineTo(b.x + b.w * 0.26, topY + 145);
      ctx.stroke();
    }

    // Distant rusted chain-link fence & concrete jersey barriers behind street
    ctx.fillStyle = '#212630';
    for (const bx of [190, 420, 660, 880, 1110, 1340]) {
      ctx.fillRect(bx, groundY - 26, 76, 26);
      ctx.fillStyle = '#2e3543';
      ctx.fillRect(bx, groundY - 26, 76, 4);
      ctx.fillStyle = '#212630';
    }
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 68);
    ctx.lineTo(W, groundY - 68);
    ctx.stroke();
    for (let fx = 40; fx < W; fx += 92) {
      ctx.beginPath();
      ctx.moveTo(fx, groundY - 68);
      ctx.lineTo(fx, groundY);
      ctx.stroke();
    }

    // Tilted streetlight poles behind the fighting lane (dim warm amber glow)
    const lamps = [
      { x: 410, tilt: -0.055, on: false },
      { x: 1095, tilt: 0.032, on: true },
    ];
    for (const lamp of lamps) {
      ctx.save();
      ctx.translate(lamp.x, groundY);
      ctx.rotate(lamp.tilt);
      ctx.fillStyle = '#1f2530';
      ctx.fillRect(-5, -268, 10, 268);
      ctx.fillRect(-5, -268, 52, 8);
      ctx.fillStyle = '#2f3747';
      ctx.fillRect(36, -260, 20, 10);
      if (lamp.on) {
        const glow = ctx.createRadialGradient(46, -248, 4, 46, -155, 195);
        glow.addColorStop(0, 'rgba(251, 191, 36, 0.26)');
        glow.addColorStop(0.5, 'rgba(217, 119, 6, 0.09)');
        glow.addColorStop(1, 'rgba(217, 119, 6, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.moveTo(32, -248);
        ctx.lineTo(60, -248);
        ctx.lineTo(155, 0);
        ctx.lineTo(-65, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
        ctx.fillRect(38, -252, 16, 4);
      }
      ctx.restore();
    }

    // Empty cracked asphalt street floor (groundY -> H)
    const roadGrad = ctx.createLinearGradient(0, groundY, 0, H);
    roadGrad.addColorStop(0, '#232833');
    roadGrad.addColorStop(0.14, '#181c24');
    roadGrad.addColorStop(1, '#0d1016');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY, W, H - groundY);

    // Concrete curb edge right along groundY for crisp footing readability
    ctx.fillStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.fillRect(0, groundY, W, 3);
    ctx.fillStyle = '#2b3240';
    ctx.fillRect(0, groundY + 3, W, 14);

    // Faded cracked yellow dashed road markings
    ctx.fillStyle = 'rgba(194, 152, 54, 0.34)';
    for (let rx = 80; rx < W; rx += 170) {
      ctx.fillRect(rx, groundY + 62, 92, 9);
    }

    // Subtle concrete debris & scattered street rubble near far edges
    const rubble = [
      [165, groundY - 4, 22, 12], [202, groundY - 2, 14, 8], [295, groundY + 18, 16, 7],
      [1215, groundY + 20, 20, 8], [1315, groundY - 5, 24, 11], [1350, groundY - 3, 12, 7],
    ];
    for (const [rx, ry, rw, rh] of rubble) {
      ctx.fillStyle = '#333b4a';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.fillStyle = '#475266';
      ctx.fillRect(rx, ry, rw, 2);
    }

    // Side boundary walls matching STAGE_BOUNDS
    const leftWallW = STAGE_BOUNDS.minX - 42;
    const rightWallX = STAGE_BOUNDS.maxX + 42;
    ctx.fillStyle = 'rgba(8, 10, 15, 0.85)';
    ctx.fillRect(0, 0, leftWallW, H);
    ctx.fillRect(rightWallX, 0, W - rightWallX, H);
    ctx.fillStyle = 'rgba(100, 116, 139, 0.45)';
    ctx.fillRect(leftWallW - 2, 0, 2, H);
    ctx.fillRect(rightWallX, 0, 2, H);

    this.finalizeProceduralStage(normalKey, monoKey, tex);
  }

  private buildTheVoidStage() {
    const W = STAGE_BOUNDS.width; // 1520
    const H = 720;
    const groundY = STAGE_BOUNDS.groundY; // 565
    const normalKey = 'the_void_normal';
    const monoKey = 'the_void_mono';
    if (this.textures.exists(normalKey)) this.textures.remove(normalKey);

    const tex = this.textures.createCanvas(normalKey, W, H)!;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = true;

    // Paint clean reference base: bright white sky upper area, deep void ink speckles left/horizon
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    if (this.textures.exists('the_void_raw')) {
      const rawTex = this.textures.get('the_void_raw');
      const srcImg = rawTex.getSourceImage() as HTMLImageElement | HTMLCanvasElement;
      const srcW = srcImg.width || 516;
      const srcH = srcImg.height || 387;

      // Exact top edge of the flat cracked grey stone fighting platform in images_e22e7b4e.jpeg
      const floorSrcY = Math.round(srcH * 0.755);
      const floorSrcH = srcH - floorSrcY;

      // Draw sky + drifting void ink + floating rock + tilted arched tower spanning cleanly to groundY
      ctx.drawImage(srcImg, 0, 0, srcW, floorSrcY, 0, 0, W, groundY + 4);
      // Draw cracked grey stone floor aligned flush with groundY (565) down to bottom (720)
      ctx.drawImage(srcImg, 0, floorSrcY, srcW, floorSrcH, 0, groundY, W, H - groundY);

      // Subtle atmospheric depth veil over the white/speckled backdrop so bright fighters stay crisp & readable
      const readabilityGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      readabilityGrad.addColorStop(0, 'rgba(18, 22, 38, 0.08)');
      readabilityGrad.addColorStop(0.65, 'rgba(18, 22, 38, 0.05)');
      readabilityGrad.addColorStop(1, 'rgba(15, 18, 30, 0.16)');
      ctx.fillStyle = readabilityGrad;
      ctx.fillRect(0, 0, W, groundY);
    } else {
      // Fallback matching reference palette if image fails to load
      ctx.fillStyle = '#d8dce8';
      ctx.fillRect(0, 0, W, groundY);
      ctx.fillStyle = '#7c818a';
      ctx.fillRect(0, groundY, W, H - groundY);
    }

    // Subtle crisp slate rim along fighting platform edge for exact footing readability
    ctx.fillStyle = 'rgba(30, 36, 54, 0.42)';
    ctx.fillRect(0, groundY, W, 2);

    // Subtle dark-slate side wall frames matching STAGE_BOUNDS
    const leftWallW = STAGE_BOUNDS.minX - 42;
    const rightWallX = STAGE_BOUNDS.maxX + 42;
    ctx.fillStyle = 'rgba(18, 22, 38, 0.5)';
    ctx.fillRect(0, 0, leftWallW, H);
    ctx.fillRect(rightWallX, 0, W - rightWallX, H);
    ctx.fillStyle = 'rgba(116, 130, 178, 0.5)';
    ctx.fillRect(leftWallW - 2, 0, 2, H);
    ctx.fillRect(rightWallX, 0, 2, H);

    this.finalizeProceduralStage(normalKey, monoKey, tex);
  }

  private updateStageAmbient(chaosMono: boolean) {
    const g = this.stageAmbientGraphics;
    g.clear();
    const W = STAGE_BOUNDS.width;
    const groundY = STAGE_BOUNDS.groundY;
    const t = this.simTimeSec;

    if (this.stageId === 'reflection_world') {
      // Slow breathing shifts in the overhead light pools (background only, no jumpscares)
      const pulseA = 0.045 + Math.sin(t * 0.72) * 0.025;
      const pulseB = 0.035 + Math.sin(t * 0.43 + 1.9) * 0.02;
      g.fillStyle(chaosMono ? 0xd4d4d8 : 0xb4beeb, pulseA);
      g.fillRect(625, 92, 270, groundY - 92);
      g.fillStyle(chaosMono ? 0xa1a1aa : 0x818cf8, pulseB);
      g.fillRect(265, 118, 170, groundY - 118);

      // Gentle horizontal shimmer ripples across the mirrored floor
      for (let i = 0; i < 6; i++) {
        const y = groundY + 18 + i * 22 + Math.sin(t * 0.9 + i * 1.4) * 3;
        const x = ((t * (18 + i * 5) + i * 260) % (W + 220)) - 110;
        g.fillStyle(chaosMono ? 0xe5e5e5 : 0xc7d2fe, 0.08 - i * 0.008);
        g.fillRect(x, y, 130 + i * 18, 2);
      }

      // Faint drifting shadow veil near the distant arches
      const driftX = W / 2 + Math.sin(t * 0.28) * 160;
      g.fillStyle(0x05060b, 0.14);
      g.fillEllipse(driftX, groundY - 95, 290, 170);
    } else if (this.stageId === 'abandoned_city') {
      // Subtle diagonal nighttime rain (low alpha, background only)
      g.lineStyle(1, chaosMono ? 0xd4d4d8 : 0x94a3b8, 0.16);
      for (let i = 0; i < 42; i++) {
        const speed = 310 + (i % 5) * 42;
        const x = ((i * 97 + t * 55) % (W + 120)) - 60;
        const y = ((i * 61 + t * speed) % (groundY + 140)) - 20;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 7, y + 22);
        g.strokePath();
      }

      // Faint slow drifting street fog wisps
      for (let i = 0; i < 3; i++) {
        const fx = ((t * (10 + i * 4) + i * 520) % (W + 460)) - 230;
        g.fillStyle(chaosMono ? 0xa3a3a3 : 0x64748b, 0.06);
        g.fillEllipse(fx, groundY - 34 - i * 18, 380, 56);
      }

      // Very gentle slow dimming flicker on the distant amber streetlamp
      const flicker = 0.055 + Math.sin(t * 3.1) * 0.015 + Math.sin(t * 7.7) * 0.01;
      g.fillStyle(chaosMono ? 0xe5e5e5 : 0xfbbf24, Math.max(0.02, flicker));
      g.fillTriangle(1134, 316, 1230, groundY, 1020, groundY);
    } else if (this.stageId === 'the_void') {
      // Gentle drifting black-indigo void speckles matching the reference image atmosphere
      for (let i = 0; i < 28; i++) {
        const vx = ((i * 53 + t * (12 + (i % 4) * 5)) % (W * 0.72));
        const vy = ((i * 39 + Math.sin(t * 0.7 + i) * 18 + 30) % (groundY - 12));
        const vr = 2 + (i % 4) * 1.4;
        g.fillStyle(chaosMono ? 0x171717 : 0x11152a, 0.22 + (i % 3) * 0.08);
        g.fillCircle(vx, vy, vr);
      }
    }
  }

  private drawStageGeometry(g: Phaser.GameObjects.Graphics, mono: boolean) {
    const W = STAGE_BOUNDS.width;
    const groundY = STAGE_BOUNDS.groundY;

    // 1. Clean high-contrast Training Facility Sky / Backdrop (crisp B&W when Chaos Control is active!)
    g.fillGradientStyle(
      mono ? 0x0f0f0f : 0x0b0e14,
      mono ? 0x0f0f0f : 0x0b0e14,
      mono ? 0x2a2a2a : 0x161b26,
      mono ? 0x2a2a2a : 0x161b26,
      1
    );
    g.fillRect(0, 0, W, groundY);

    // Distant architectural structural ribs & skylights
    const ribColor = mono ? 0x1d1d1d : 0x111622;
    const stripColor = mono ? 0x4b4b4b : 0x232d42;
    g.fillStyle(ribColor, 0.9);
    for (let x = 80; x < W; x += 220) {
      g.fillRect(x, 40, 44, groundY - 40);
      g.fillStyle(stripColor, 0.55);
      g.fillRect(x + 14, 70, 16, groundY - 120);
      g.fillStyle(ribColor, 0.9);
    }

    // Center dojo emblem & measurement wall panel
    g.lineStyle(2, mono ? 0x525252 : 0x263147, 0.7);
    g.strokeRect(W / 2 - 220, 120, 440, 250);
    g.lineStyle(1, mono ? 0x737373 : 0x334155, 0.45);
    g.strokeCircle(W / 2, 245, 86);
    g.strokeCircle(W / 2, 245, 58);

    // Subtle distance tick lines along back wall
    g.lineStyle(1, mono ? 0x404040 : 0x1e293b, 0.65);
    for (let x = 0; x <= W; x += 80) {
      g.beginPath();
      g.moveTo(x, 40);
      g.lineTo(x, groundY);
      g.strokePath();
    }
    for (let y = 120; y < groundY; y += 80) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.strokePath();
    }

    // 2. Wide, Flat, Unobstructed Fighting Floor
    g.fillGradientStyle(
      mono ? 0x383838 : 0x1c2331,
      mono ? 0x383838 : 0x1c2331,
      mono ? 0x141414 : 0x0e121a,
      mono ? 0x141414 : 0x0e121a,
      1
    );
    g.fillRect(0, groundY, W, 720 - groundY);

    // Perspective floor grid lines
    g.lineStyle(1, mono ? 0x5a5a5a : 0x2e3a50, 0.55);
    for (let x = 40; x < W; x += 80) {
      g.beginPath();
      g.moveTo(x, groundY);
      g.lineTo(x + (x - W / 2) * 0.28, 720);
      g.strokePath();
    }
    for (let fy = groundY + 32; fy < 720; fy += 38) {
      g.beginPath();
      g.moveTo(0, fy);
      g.lineTo(W, fy);
      g.strokePath();
    }

    // 3. Clear Ground Line
    g.lineStyle(4, mono ? 0xa3a3a3 : 0x64748b, 0.95);
    g.beginPath();
    g.moveTo(0, groundY);
    g.lineTo(W, groundY);
    g.strokePath();

    // Subtle center & starting position floor markers (grayscale when Chaos Control is active!)
    g.fillStyle(mono ? 0xd4d4d4 : 0xeab308, 0.75);
    g.fillRect(W / 2 - 2, groundY - 2, 4, 16);
    g.fillStyle(mono ? 0x8a8a8a : 0x3b82f6, 0.7);
    g.fillRect(560 - 18, groundY - 2, 36, 4);
    g.fillStyle(mono ? 0x666666 : 0xef4444, 0.7);
    g.fillRect(960 - 18, groundY - 2, 36, 4);

    // Stage boundary markers (left/right walls)
    g.fillStyle(mono ? 0x525252 : 0x334155, 0.8);
    g.fillRect(0, 0, STAGE_BOUNDS.minX - 42, 720);
    g.fillRect(STAGE_BOUNDS.maxX + 42, 0, W - (STAGE_BOUNDS.maxX + 42), 720);
  }

  update(_time: number, deltaMs: number) {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.simTimeSec += dt;

    const f1 = this.engine.getActive(1);
    const f2 = this.engine.getActive(2);
    const p1Input =
      this.matchConfig.p1ControlledBy === 'cpu'
        ? createEmptyInputFrame()
        : this.inputManager.pollPlayer(1, f1.facing);
    const p2Input =
      this.matchConfig.p2ControlledBy === 'cpu' ||
      (this.matchConfig.mode !== 'training' && this.matchConfig.opponentType === 'cpu')
        ? createEmptyInputFrame()
        : this.inputManager.pollPlayer(2, f2.facing);

    this.engine.step(dt, p1Input, p2Input);

    // Re-fetch active fighters in case Tag Switch occurred
    const active1 = this.engine.getActive(1);
    const active2 = this.engine.getActive(2);

    // Chaos Control: entire active stage turns monochrome B&W while BOTH fighters stay fully colored!
    const chaosMono = this.engine.chaosControlRemainingSec > 0;
    (this.stageNormalObj as unknown as { setVisible: (v: boolean) => void }).setVisible(!chaosMono);
    (this.stageMonoObj as unknown as { setVisible: (v: boolean) => void }).setVisible(chaosMono);
    this.updateStageAmbient(chaosMono);

    this.renderFighterSprite(active1, this.p1Tex, this.p1Sprite);
    this.renderFighterSprite(active2, this.p2Tex, this.p2Sprite);
    this.renderAssistActors(this.engine.assistActors);

    this.consumeEffects();
    this.renderProjectilesAndEffects(dt);
    this.renderTrainingHitboxes(active1, active2);
    this.updateCamera(active1, active2);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.032) {
      this.hudEmitAccum = 0;
      this.onHudUpdate(this.engine.getHudSnapshot());
    }
  }

  private renderFighterSprite(
    f: FighterEntity,
    tex: Phaser.Textures.CanvasTexture,
    sprite: Phaser.GameObjects.Image
  ) {
    const ctx = tex.getContext();
    const progress =
      f.stateTotalFrames > 0 ? Math.min(1, f.stateFrame / f.stateTotalFrames) : 0;

    renderFighterToContext(ctx, FIGHTER_CANVAS_WIDTH, FIGHTER_CANVAS_HEIGHT, {
      characterId: f.identityId,
      skinId: f.skinId,
      mimickedCharacterId: f.identityId === 'coverdp' ? f.mimickedCharacterId : null,
      mimicGreenTint: f.identityId === 'coverdp',
      animState: f.animState,
      stateProgress: progress,
      timeSec: this.simTimeSec,
      isTransformed: f.isTransformed,
      exeShieldActive: f.exeShieldRemainingSec > 0,
      lightningShieldActive: f.lightningShieldRemainingSec > 0,
      nightmareShieldActive: f.nightmareShieldRemainingSec > 0,
      genocideShieldActive: f.genocideShieldRemainingSec > 0,
      greatShieldActive: f.greatShieldRemainingSec > 0,
      chaosShieldActive: f.chaosShieldRemainingSec > 0,
      chaosCounterActive: f.chaosCounterFrames > 0,
      luminousBarrierActive: f.luminousBarrierSec > 0,
      lightCounterActive: f.lightCounterFrames > 0,
      hitFlash: f.hitFlashFrames > 0,
      facing: f.facing,
      moveId: f.currentMove?.id,
      isExeVariant: Boolean(
        f.currentMove?.isExeVariant ||
          (f.isTransformed && (f.currentMove?.energyCost ?? 0) >= 100)
      ),
      frozenType:
        f.chaosFreezeSec > 0 ||
        (this.engine.chaosControlRemainingSec > 0 &&
          this.engine.chaosControlCasterSide !== f.side)
          ? 'chaos'
          : f.temporalLockSec > 0
            ? 'temporal'
            : f.frostFreezeSec > 0
              ? 'frost'
              : null,
      prevAnimState: f.prevAnimState,
      blendAlpha: f.animBlendFrames > 0 ? 1 - f.animBlendFrames / 6 : 1,
      introVariantId: f.introVariantId,
      victoryVariantId: f.victoryVariantId,
    });
    tex.refresh();

    sprite.setPosition(f.x, f.y);
    sprite.setFlipX(f.facing === -1);
  }

  private renderAssistActors(actors: AssistPartnerActor[]) {
    for (let i = 0; i < this.assistSpritePool.length; i++) {
      const spr = this.assistSpritePool[i];
      const tex = this.assistTexPool[i];
      const actor = actors[i];
      if (!actor) {
        spr.setVisible(false);
        continue;
      }
      spr.setVisible(true);
      const ctx = tex.getContext();
      renderFighterToContext(ctx, FIGHTER_CANVAS_WIDTH, FIGHTER_CANVAS_HEIGHT, {
        characterId: actor.identityId ?? actor.characterId,
        skinId: actor.skinId,
        mimickedCharacterId:
          actor.identityId === 'coverdp' ? (actor.mimickedCharacterId ?? actor.characterId) : null,
        mimicGreenTint: actor.identityId === 'coverdp',
        animState: actor.animState,
        stateProgress: Math.min(1, actor.elapsedFrames / Math.max(1, actor.totalFrames)),
        timeSec: this.simTimeSec,
        isTransformed: false,
        exeShieldActive:
          actor.exeShieldActive &&
          (actor.characterId === 'loid' ||
            actor.characterId === 'exetior' ||
            actor.characterId === 'tom' ||
            actor.characterId === 'matt' ||
            actor.characterId === 'tord' ||
            actor.characterId === 'pikaloli' ||
            actor.characterId === 'girlfriend' ||
            actor.characterId === 'boyfriend' ||
            actor.characterId === 'robert' ||
            actor.characterId === 'mitori' ||
            actor.characterId === 'dillaw' ||
            actor.characterId === 'pinku' ||
            actor.characterId === 'tabi' ||
            actor.characterId === 'agoti'),
        lightningShieldActive: false,
        nightmareShieldActive: false,
        genocideShieldActive: actor.exeShieldActive && actor.characterId === 'chara',
        greatShieldActive: actor.greatShieldActive,
        chaosShieldActive: actor.chaosShieldActive,
        luminousBarrierActive: actor.luminousBarrierActive,
        lightCounterActive: false,
        hitFlash: false,
        facing: actor.facing,
      });
      tex.refresh();
      spr.setPosition(actor.x, actor.y);
      spr.setFlipX(actor.facing === -1);
    }
  }

  private consumeEffects() {
    while (this.engine.pendingEffects.length > 0) {
      const ev = this.engine.pendingEffects.shift()!;
      this.spawnEffectVisual(ev);
    }
  }

  private spawnEffectVisual(ev: CombatEffectEvent) {
    const colorNum = Phaser.Display.Color.HexStringToColor(ev.color).color;
    const isLarge =
      ev.type === 'super_flash' ||
      ev.type === 'awakening_burst' ||
      ev.type === 'divine_zero_burst' ||
      ev.type === 'loid_ultimate_burst' ||
      ev.type === 'twin_element_ruin' ||
      ev.type === 'exe_detonation' ||
      ev.type === 'time_stop_flash' ||
      ev.type === 'rhabdophobia_wave' ||
      ev.type === 'nightmare_blades' ||
      ev.type === 'akumu_nightmare' ||
      ev.type === 'determination_burst_fx' ||
      ev.type === 'erase_everything_slash' ||
      ev.type === 'bone_prison_fx' ||
      ev.type === 'bone_apocalypse_fx' ||
      ev.type === 'great_papyrus_ultimate_fx' ||
      ev.type === 'chaos_control_wave' ||
      ev.type === 'chaos_comet_breaker_fx' ||
      ev.type === 'cosmic_rift_fx' ||
      ev.type === 'cosmic_eruption_fx' ||
      ev.type === 'cosmic_ultimate_fx' ||
      ev.type === 'dragon_shockwave_fx' ||
      ev.type === 'cola_dragon_beam' ||
      ev.type === 'demon_burst_fx' ||
      ev.type === 'demon_shockwave_fx' ||
      ev.type === 'demon_apocalypse_fx' ||
      ev.type === 'mirror_shatter_fx' ||
      ev.type === 'mirror_apocalypse_fx' ||
      ev.type === 'red_leader_fx' ||
      ev.type === 'red_leader_ultimate_fx' ||
      ev.type === 'pixel_burst_fx' ||
      ev.type === 'digital_star_fx' ||
      ev.type === 'yandere_slash_fx' ||
      ev.type === 'yandere_ultimate_fx' ||
      ev.type === 'infernal_burst_fx' ||
      ev.type === 'demonic_ultimate_fx' ||
      ev.type === 'sonic_burst_fx' ||
      ev.type === 'boyfriend_ultimate_fx' ||
      ev.type === 'red_blast_fx' ||
      ev.type === 'robert_ultimate_fx' ||
      ev.type === 'green_blast_fx' ||
      ev.type === 'mitori_ultimate_fx' ||
      ev.type === 'golden_electric_fx' ||
      ev.type === 'dillaw_ultimate_fx' ||
      ev.type === 'yangire_fx' ||
      ev.type === 'pinku_ultimate_fx' ||
      ev.type === 'genocide_fx' ||
      ev.type === 'tabi_ultimate_fx' ||
      ev.type === 'void_glitch_fx' ||
      ev.type === 'agoti_ultimate_fx' ||
      ev.type === 'shadow_emerald_dispersal';

    if (ev.type === 'time_stop_flash') {
      this.timeStopFlashAlpha = 0.42;
    }

    this.activeBursts.push({
      type: ev.type,
      x: ev.x,
      y: ev.y,
      facing: ev.facing,
      color: colorNum,
      radius: isLarge ? 26 : 12,
      maxRadius:
        ev.type === 'divine_zero_burst' ||
        ev.type === 'loid_ultimate_burst' ||
        ev.type === 'akumu_nightmare' ||
        ev.type === 'erase_everything_slash' ||
        ev.type === 'great_papyrus_ultimate_fx' ||
        ev.type === 'chaos_comet_breaker_fx' ||
        ev.type === 'cosmic_ultimate_fx' ||
        ev.type === 'cola_dragon_beam' ||
        ev.type === 'demon_apocalypse_fx' ||
        ev.type === 'mirror_apocalypse_fx' ||
        ev.type === 'red_leader_ultimate_fx' ||
        ev.type === 'yandere_ultimate_fx' ||
        ev.type === 'demonic_ultimate_fx' ||
        ev.type === 'boyfriend_ultimate_fx' ||
        ev.type === 'robert_ultimate_fx' ||
        ev.type === 'mitori_ultimate_fx' ||
        ev.type === 'dillaw_ultimate_fx' ||
        ev.type === 'pinku_ultimate_fx' ||
        ev.type === 'tabi_ultimate_fx' ||
        ev.type === 'agoti_ultimate_fx'
          ? 250
          : ev.type === 'chaos_control_wave' || ev.type === 'shadow_emerald_dispersal'
            ? 320
            : isLarge
              ? 152
              : ev.type === 'fear_burst' ||
                  ev.type === 'harpoon_tether' ||
                  ev.type === 'determination_slash_wave' ||
                  ev.type === 'bone_trap_fx' ||
                  ev.type === 'bone_eruption_fx' ||
                  ev.type === 'chaos_blast_fx' ||
                  ev.type === 'cosmic_blast_fx' ||
                  ev.type === 'dragon_shockwave_fx' ||
                  ev.type === 'demon_burst_fx' ||
                  ev.type === 'demon_shockwave_fx' ||
                  ev.type === 'mirror_shatter_fx' ||
                  ev.type === 'red_leader_fx' ||
                  ev.type === 'pixel_burst_fx' ||
                  ev.type === 'digital_star_fx' ||
                  ev.type === 'yandere_slash_fx' ||
                  ev.type === 'infernal_burst_fx' ||
                  ev.type === 'infernal_afterimage_fx' ||
                  ev.type === 'sonic_burst_fx' ||
                  ev.type === 'sonic_afterimage_fx'
                ? 112
                : ev.type === 'tactical_muzzle_fx'
                  ? 56
                  : 74,
      alpha: 0.96,
      targetX: ev.targetX,
      targetY: ev.targetY,
    });

    if (ev.label) {
      const txt = this.add
        .text(ev.x, ev.y - 38, ev.label, {
          fontFamily: 'Barlow Condensed, sans-serif',
          fontSize: '26px',
          fontStyle: 'bold',
          color: ev.color,
          stroke: '#09090b',
          strokeThickness: 5,
        })
        .setOrigin(0.5)
        .setDepth(50);
      this.floatingTexts.push({ text: txt, vy: -38, ttl: 0.95 });
    }
  }

  private renderProjectilesAndEffects(dt: number) {
    const g = this.fxGraphics;
    g.clear();

    // Projectiles
    for (const p of this.engine.projectiles) {
      if (p.isMimicGreen) {
        // Subtle green mimicry aura ring around CoverDP's copied projectiles
        g.fillStyle(0x22c55e, 0.28);
        g.fillCircle(p.x, p.y, Math.max(18, p.radius * 1.45));
        g.lineStyle(2, 0x4ade80, 0.72);
        g.strokeCircle(p.x, p.y, Math.max(14, p.radius * 1.15));
      }
      if (p.characterId === 'loid') {
        g.fillStyle(0x18181b, 0.9);
        g.fillEllipse(p.x - Math.sign(p.vx) * 14, p.y, 64, 28);
        g.fillStyle(0xdc2626, 0.92);
        g.fillEllipse(p.x, p.y - 4, 46, 30);
        g.fillStyle(0xfca5a5, 0.95);
        g.fillCircle(p.x + Math.sign(p.vx) * 8, p.y - 4, 12);
      } else if (p.characterId === 'betty') {
        const dir = Math.sign(p.vx) || 1;
        // Shadow trail + dark pink fear orb (with jagged Akumu teeth aura when isAkumuOrb)
        g.fillStyle(0x09090b, 0.92);
        g.fillEllipse(p.x - dir * 16, p.y, p.isAkumuOrb ? 74 : 58, p.isAkumuOrb ? 38 : 26);
        g.fillStyle(0xbe185d, 0.85);
        g.fillCircle(p.x, p.y, p.isAkumuOrb ? 26 : 20);
        g.lineStyle(3, 0xf43f5e, 0.95);
        g.strokeCircle(p.x, p.y, p.isAkumuOrb ? 28 : 22);
        g.fillStyle(0xfda4af, 0.96);
        g.fillCircle(p.x + dir * 6, p.y - 2, p.isAkumuOrb ? 11 : 8);
        if (p.isAkumuOrb) {
          g.lineStyle(2.5, 0xf472b6, 0.95);
          for (let i = -2; i <= 2; i++) {
            const ang = i * 0.45;
            g.beginPath();
            g.moveTo(p.x, p.y);
            g.lineTo(p.x - dir * Math.cos(ang) * 34, p.y + Math.sin(ang) * 30);
            g.strokePath();
          }
        }
      } else if (p.characterId === 'chara') {
        const dir = Math.sign(p.vx) || 1;
        // Horizontal Crimson Determination Energy Wave + Dark Shadow Core
        g.fillStyle(0x09090b, 0.85);
        g.fillEllipse(p.x - dir * 16, p.y, 64, 24);
        g.lineStyle(9, 0xdc2626, 0.82);
        g.beginPath();
        g.arc(
          p.x - dir * 10,
          p.y,
          p.radius + 8,
          dir === 1 ? -1.15 : Math.PI - 1.15,
          dir === 1 ? 1.15 : Math.PI + 1.15
        );
        g.strokePath();
        g.lineStyle(4, 0xfef2f2, 0.96);
        g.beginPath();
        g.arc(
          p.x - dir * 6,
          p.y,
          p.radius + 4,
          dir === 1 ? -1.0 : Math.PI - 1.0,
          dir === 1 ? 1.0 : Math.PI + 1.0
        );
        g.strokePath();
      } else if (p.characterId === 'papyrus' || p.isBone) {
        const dir = Math.sign(p.vx) || 1;
        const spin = this.simTimeSec * 14 * dir;
        const scale = p.isGiantBone ? 1.85 : 1.05;
        const halfLen = 20 * scale;
        const cos = Math.cos(spin);
        const sin = Math.sin(spin);
        const x1 = p.x - cos * halfLen;
        const y1 = p.y - sin * halfLen;
        const x2 = p.x + cos * halfLen;
        const y2 = p.y + sin * halfLen;
        const px = -sin;
        const py = cos;
        const knobOff = 4.5 * scale;
        const knobR = 5.2 * scale;

        if (p.isBlueBone) {
          g.fillStyle(0x38bdf8, 0.34);
          g.fillCircle(p.x, p.y, p.radius + 8);
          g.lineStyle(12 * scale, 0x38bdf8, 0.72);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.strokePath();
        } else {
          g.fillStyle(0xe2e8f0, 0.22);
          g.fillEllipse(p.x - dir * 10, p.y, 44 * scale, 18 * scale);
        }

        // Crisp dark outline + bone shaft + symmetric double knobs
        g.lineStyle(8.5 * scale, 0x0f172a, 0.95);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
        g.lineStyle(5.2 * scale, p.isBlueBone ? 0xe0f2fe : 0xf8fafc, 0.99);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();

        const knobColor = p.isBlueBone ? 0xbae6fd : 0xf8fafc;
        [
          [x1 + px * knobOff, y1 + py * knobOff],
          [x1 - px * knobOff, y1 - py * knobOff],
          [x2 + px * knobOff, y2 + py * knobOff],
          [x2 - px * knobOff, y2 - py * knobOff],
        ].forEach(([kx, ky]) => {
          g.fillStyle(0x0f172a, 0.95);
          g.fillCircle(kx, ky, knobR + 1.5);
          g.fillStyle(knobColor, 1);
          g.fillCircle(kx, ky, knobR);
        });
      } else if (p.characterId === 'shadow' || p.isChaosSpear) {
        const dir = Math.sign(p.vx) || 1;
        const isGold = Boolean(p.isSuperChaosSpear);
        const outer = isGold ? 0xfacc15 : 0xef4444;
        const core = isGold ? 0xfefce8 : 0xfecaca;
        // High-speed streaking Chaos Spear bolt
        g.fillStyle(outer, 0.28);
        g.fillEllipse(p.x - dir * 24, p.y, 76, 20);
        g.fillStyle(outer, 0.95);
        g.beginPath();
        g.moveTo(p.x + dir * 32, p.y);
        g.lineTo(p.x - dir * 18, p.y - 11);
        g.lineTo(p.x - dir * 8, p.y);
        g.lineTo(p.x - dir * 18, p.y + 11);
        g.closePath();
        g.fillPath();
        g.fillStyle(core, 0.98);
        g.beginPath();
        g.moveTo(p.x + dir * 26, p.y);
        g.lineTo(p.x - dir * 12, p.y - 5);
        g.lineTo(p.x - dir * 12, p.y + 5);
        g.closePath();
        g.fillPath();
      } else if (p.isCosmicWave) {
        const dir = Math.sign(p.vx) || 1;
        const isExe = Boolean(p.isExeCosmicWave);
        const h = isExe ? 72 : 48;
        const w = isExe ? 128 : 88;
        // Dark purple & black Cosmic Energy beam/wave
        g.fillStyle(0x090414, 0.72);
        g.fillEllipse(p.x - dir * 18, p.y, w * 1.15, h * 1.12);
        g.fillStyle(isExe ? 0xc026d3 : 0x7c3aed, 0.85);
        g.fillEllipse(p.x - dir * 6, p.y, w, h * 0.82);
        g.fillStyle(0x140826, 0.94);
        g.fillEllipse(p.x + dir * 4, p.y, w * 0.56, h * 0.44);
        g.lineStyle(isExe ? 5 : 3.5, isExe ? 0xf0abfc : 0xc084fc, 0.95);
        g.beginPath();
        g.arc(
          p.x - dir * 14,
          p.y,
          h * 0.62,
          dir === 1 ? -1.15 : Math.PI - 1.15,
          dir === 1 ? 1.15 : Math.PI + 1.15
        );
        g.strokePath();
      } else if (p.isCosmicSphere || p.characterId === 'exetior') {
        // Dark purple & black Cosmic Sphere orb with crackling rim!
        g.fillStyle(0x7c3aed, 0.34);
        g.fillCircle(p.x, p.y, p.radius * 1.48);
        g.fillStyle(0x0b0418, 0.96);
        g.fillCircle(p.x, p.y, p.radius * 0.95);
        g.lineStyle(4, 0xa855f7, 0.95);
        g.strokeCircle(p.x, p.y, p.radius * 0.98);
        g.lineStyle(2, 0xe879f9, 0.9);
        g.strokeCircle(p.x, p.y, p.radius * 0.62);
        g.fillStyle(0xf5d0fe, 0.72);
        g.fillCircle(p.x + 5, p.y - 5, p.radius * 0.24);
      } else if (p.isColaCan || p.isColaCannon || p.characterId === 'edd') {
        const dir = Math.sign(p.vx) || 1;
        const isCannon = Boolean(p.isColaCannon);
        const owner = this.engine.getActive(p.ownerSide);
        const isExeSkin = owner.characterId === 'edd' && owner.skinId === 'exe';
        const auraColor = isExeSkin ? 0xdc2626 : 0x22c55e;
        const rimColor = isExeSkin ? 0xfca5a5 : 0x86efac;
        const w = isCannon ? 62 : 34;
        const h = isCannon ? 40 : 20;
        // Energy aura trail
        g.fillStyle(auraColor, isCannon ? 0.42 : 0.32);
        g.fillEllipse(p.x - dir * (isCannon ? 22 : 10), p.y, w * 1.75, h * 1.65);
        g.lineStyle(isCannon ? 4 : 2.5, rimColor, 0.9);
        g.strokeEllipse(p.x - dir * 8, p.y, w * 1.35, h * 1.25);
        // Horizontal Cola can silhouette
        g.fillStyle(isCannon ? 0xb91c1c : 0xdc2626, 0.98);
        g.fillRoundedRect(p.x - w * 0.5, p.y - h * 0.5, w, h, 4);
        // Silver metallic caps
        g.fillStyle(0xe2e8f0, 0.98);
        g.fillRect(p.x - w * 0.5, p.y - h * 0.5, 5, h);
        g.fillRect(p.x + w * 0.5 - 5, p.y - h * 0.5, 5, h);
        // Crisp center stripe
        g.fillStyle(0xf8fafc, 0.92);
        g.fillRect(p.x - w * 0.28, p.y - 2, w * 0.56, 4);
        if (isCannon) {
          g.lineStyle(3, 0xffffff, 0.9);
          g.beginPath();
          g.arc(
            p.x + dir * 10,
            p.y,
            h * 0.72,
            dir === 1 ? -1.0 : Math.PI - 1.0,
            dir === 1 ? 1.0 : Math.PI + 1.0
          );
          g.strokePath();
        }
      } else if (p.isRedBlast) {
        const dir = Math.sign(p.vx) || 1;
        const r = Math.max(14, p.radius * 0.92);
        const pulse = Math.sin(this.time.now * 0.02) * 2.4;
        // True Form demonic Red Blast: dark crimson trail + glowing red core + jagged eye-spark
        g.fillStyle(0x180408, 0.6);
        g.fillEllipse(p.x - dir * 18, p.y, r * 2.8, r * 1.48);
        g.fillStyle(0xb91c1c, 0.56);
        g.fillEllipse(p.x - dir * 10, p.y, r * 2.0, r * 1.15);
        g.fillStyle(0x09090b, 0.92);
        g.fillCircle(p.x, p.y, r * 0.8 + pulse * 0.2);
        g.fillStyle(0xef4444, 0.95);
        g.fillCircle(p.x, p.y, r * 0.62);
        g.fillStyle(0xfecaca, 0.96);
        g.fillCircle(p.x + dir * 2, p.y, r * 0.26);
        g.lineStyle(2.2, 0xf87171, 0.88);
        g.strokeCircle(p.x, p.y, r * 0.92 + pulse * 0.25);
      } else if (p.isGreenBlast) {
        const dir = Math.sign(p.vx) || 1;
        const owner = this.engine.getActive(p.ownerSide);
        const isTf = owner.characterId === 'mitori' && owner.isTransformed;
        const r = Math.max(14, p.radius * 0.92);
        const pulse = Math.sin(this.time.now * 0.02) * 2.4;
        // Green Blast: dark emerald trail + neon green core (enhanced in True Form)
        g.fillStyle(isTf ? 0x052e16 : 0x064e3b, 0.62);
        g.fillEllipse(p.x - dir * 18, p.y, r * 2.8, r * 1.48);
        g.fillStyle(isTf ? 0x15803d : 0x16a34a, 0.56);
        g.fillEllipse(p.x - dir * 10, p.y, r * 2.0, r * 1.15);
        g.fillStyle(isTf ? 0x020604 : 0x052e16, 0.92);
        g.fillCircle(p.x, p.y, r * 0.8 + pulse * 0.2);
        g.fillStyle(0x4ade80, 0.96);
        g.fillCircle(p.x, p.y, r * 0.6);
        g.fillStyle(0xdcfce7, 0.96);
        g.fillCircle(p.x + dir * 2, p.y, r * 0.26);
        g.lineStyle(2.4, isTf ? 0x86efac : 0x22c55e, 0.9);
        g.strokeCircle(p.x, p.y, r * 0.94 + pulse * 0.25);
      } else if (p.isYellowTool) {
        const dir = Math.sign(p.vx) || 1;
        const owner = this.engine.getActive(p.ownerSide);
        const isFullPower = owner.characterId === 'dillaw' && owner.isTransformed;
        const spin = this.simTimeSec * 16 * dir;
        const cos = Math.cos(spin);
        const sin = Math.sin(spin);
        const hx1 = p.x - cos * 19;
        const hy1 = p.y - sin * 19;
        const hx2 = p.x + cos * 19;
        const hy2 = p.y + sin * 19;
        // Golden electrical halo in Full Power; clean subtle yellow motion trail in normal form
        if (isFullPower) {
          g.fillStyle(0xfacc15, 0.34);
          g.fillCircle(p.x, p.y, p.radius * 1.38);
          g.lineStyle(2.6, 0xfef08a, 0.95);
          for (let i = 0; i < 4; i++) {
            const ang = this.simTimeSec * 14 + (i * Math.PI) / 2;
            g.beginPath();
            g.moveTo(p.x + Math.cos(ang) * 10, p.y + Math.sin(ang) * 10);
            g.lineTo(p.x + Math.cos(ang + 0.35) * 20, p.y + Math.sin(ang + 0.35) * 20);
            g.lineTo(p.x + Math.cos(ang + 0.08) * 30, p.y + Math.sin(ang + 0.08) * 30);
            g.strokePath();
          }
        } else {
          g.fillStyle(0xfacc15, 0.22);
          g.fillEllipse(p.x - dir * 12, p.y, 44, 18);
        }
        // Improvised tactical steel-and-yellow wrench tool
        g.lineStyle(9.5, 0x09090b, 0.95);
        g.beginPath();
        g.moveTo(hx1, hy1);
        g.lineTo(hx2, hy2);
        g.strokePath();
        g.lineStyle(5.5, 0xd4d4d8, 1);
        g.beginPath();
        g.moveTo(hx1, hy1);
        g.lineTo(hx2, hy2);
        g.strokePath();
        // Yellow tactical grip sleeve
        g.lineStyle(6.8, isFullPower ? 0xfde047 : 0xfacc15, 1);
        g.beginPath();
        g.moveTo(hx1, hy1);
        g.lineTo(p.x - cos * 3, p.y - sin * 3);
        g.strokePath();
        // Wrench jaw head
        g.fillStyle(0x09090b, 0.96);
        g.fillCircle(hx2, hy2, 9.5);
        g.fillStyle(isFullPower ? 0xfef08a : 0xe4e4e7, 1);
        g.fillCircle(hx2, hy2, 7.2);
        g.fillStyle(0x09090b, 1);
        g.fillCircle(hx2 + cos * 4, hy2 + sin * 4, 3.6);
      } else if (p.isPinkBlade) {
        const dir = Math.sign(p.vx) || 1;
        const owner = this.engine.getActive(p.ownerSide);
        const isYangire = owner.characterId === 'pinku' && owner.isTransformed;
        const spin = this.simTimeSec * 19 * dir;
        const cos = Math.cos(spin);
        const sin = Math.sin(spin);
        const hx1 = p.x - cos * 18;
        const hy1 = p.y - sin * 18;
        const tipX = p.x + cos * 22;
        const tipY = p.y + sin * 22;
        const perpX = -sin;
        const perpY = cos;
        // Energy trail: swirling crimson shadow ribbon & rose petals in Yangire Activated, soft pastel-pink petal trail in Normal Form
        if (isYangire) {
          g.fillStyle(0x881337, 0.42);
          g.fillEllipse(p.x - dir * 18, p.y, 64, 20);
          g.fillStyle(0xbe123c, 0.3);
          g.fillEllipse(p.x - dir * 32, p.y, 44, 12);
          // Smooth wavy crimson ribbon trailing behind blade (no lightning!)
          g.lineStyle(3.2, 0xfb7185, 0.88);
          g.beginPath();
          for (let s = 0; s <= 5; s++) {
            const rx = p.x - dir * (s * 11);
            const ry = p.y + Math.sin(this.simTimeSec * 14 + s * 1.1) * (4 + s * 1.2);
            if (s === 0) g.moveTo(rx, ry);
            else g.lineTo(rx, ry);
          }
          g.strokePath();
          // Trailing crimson petals
          for (let i = 0; i < 3; i++) {
            const px = p.x - dir * (14 + i * 16);
            const py = p.y + Math.sin(this.simTimeSec * 11 + i * 2.2) * 11;
            g.fillStyle(i === 0 ? 0xfecdd3 : 0xf43f5e, 0.92);
            g.fillEllipse(px, py, 9, 4.5);
          }
        } else {
          g.fillStyle(0xf472b6, 0.28);
          g.fillEllipse(p.x - dir * 12, p.y, 44, 14);
          g.fillStyle(0xfce7f3, 0.7);
          g.fillEllipse(p.x - dir * 24, p.y + Math.sin(this.simTimeSec * 12) * 5, 7, 3.5);
        }
        // Spinning combat knife: pink tactical handle + guard + gleaming steel blade
        g.lineStyle(7.2, 0x09090b, 0.96);
        g.beginPath();
        g.moveTo(hx1, hy1);
        g.lineTo(p.x - cos * 1, p.y - sin * 1);
        g.strokePath();
        g.lineStyle(4.8, isYangire ? 0xbe123c : 0xf472b6, 1);
        g.beginPath();
        g.moveTo(hx1, hy1);
        g.lineTo(p.x - cos * 1, p.y - sin * 1);
        g.strokePath();
        // Steel crossguard
        g.lineStyle(3.6, 0x18181b, 1);
        g.beginPath();
        g.moveTo(p.x - cos * 1 - perpX * 6.5, p.y - sin * 1 - perpY * 6.5);
        g.lineTo(p.x - cos * 1 + perpX * 6.5, p.y - sin * 1 + perpY * 6.5);
        g.strokePath();
        // Steel blade polygon
        g.fillStyle(isYangire ? 0xfecdd3 : 0xe4e4e7, 1);
        g.lineStyle(2, 0x09090b, 0.95);
        g.beginPath();
        g.moveTo(p.x - cos * 1 - perpX * 3.8, p.y - sin * 1 - perpY * 3.8);
        g.lineTo(tipX, tipY);
        g.lineTo(p.x - cos * 1 + perpX * 3.8, p.y - sin * 1 + perpY * 3.8);
        g.closePath();
        g.fillPath();
        g.strokePath();
      } else if (p.isTabiBlade) {
        const dir = Math.sign(p.vx) || 1;
        const owner = this.engine.getActive(p.ownerSide);
        const isGenocide = owner.characterId === 'tabi' && owner.isTransformed;
        const spin = this.simTimeSec * 20 * dir;
        const cos = Math.cos(spin);
        const sin = Math.sin(spin);
        const hx1 = p.x - cos * 18;
        const hy1 = p.y - sin * 18;
        const tipX = p.x + cos * 22;
        const tipY = p.y + sin * 22;
        const perpX = -sin;
        const perpY = cos;
        if (isGenocide) {
          // Billowing void-black smoke trail & flying ash embers in Ultimate Genocide (no lightning!)
          for (let s = 0; s < 4; s++) {
            const sx = p.x - dir * (8 + s * 14);
            const sy = p.y + Math.sin(this.simTimeSec * 10 + s * 1.7) * 5;
            const sr = 14 - s * 2;
            g.fillStyle(s % 2 === 0 ? 0x09090b : 0x27272a, 0.62 - s * 0.1);
            g.fillCircle(sx, sy, sr);
          }
          for (let e = 0; e < 3; e++) {
            const ex = p.x - dir * (16 + e * 14);
            const ey = p.y + Math.cos(this.simTimeSec * 13 + e * 2.1) * 12;
            g.fillStyle(e === 0 ? 0xe4e4e7 : 0x71717a, 0.85);
            g.fillRect(ex - 2, ey - 2, 4, 4);
          }
        } else {
          // Clean brooding smoke-slate streak in Normal Form
          g.fillStyle(0x475569, 0.3);
          g.fillEllipse(p.x - dir * 14, p.y, 48, 13);
          g.fillStyle(0x94a3b8, 0.45);
          g.fillRect(p.x - dir * 26, p.y - 1.5, 16, 3);
        }
        // Dark tactical handle
        g.lineStyle(7.2, 0x09090b, 0.98);
        g.beginPath();
        g.moveTo(hx1, hy1);
        g.lineTo(p.x - cos * 1, p.y - sin * 1);
        g.strokePath();
        g.lineStyle(4.4, isGenocide ? 0x18181b : 0x334155, 1);
        g.beginPath();
        g.moveTo(hx1, hy1);
        g.lineTo(p.x - cos * 1, p.y - sin * 1);
        g.strokePath();
        // Crossguard
        g.lineStyle(3.6, 0x18181b, 1);
        g.beginPath();
        g.moveTo(p.x - cos * 1 - perpX * 6.5, p.y - sin * 1 - perpY * 6.5);
        g.lineTo(p.x - cos * 1 + perpX * 6.5, p.y - sin * 1 + perpY * 6.5);
        g.strokePath();
        // Steel blade
        g.fillStyle(isGenocide ? 0x71717a : 0xe2e8f0, 1);
        g.lineStyle(2, 0x09090b, 0.96);
        g.beginPath();
        g.moveTo(p.x - cos * 1 - perpX * 3.8, p.y - sin * 1 - perpY * 3.8);
        g.lineTo(tipX, tipY);
        g.lineTo(p.x - cos * 1 + perpX * 3.8, p.y - sin * 1 + perpY * 3.8);
        g.closePath();
        g.fillPath();
        g.strokePath();
      } else if (p.isVoidBlast) {
        // Screen Blast / Broken Screen: digital Void energy orb & VHS tear slices (crimson for default, emerald for AnasXAgoti)
        const dir = Math.sign(p.vx) || 1;
        const owner = this.engine.getActive(p.ownerSide);
        const isGreen = owner.characterId === 'agoti' && owner.skinId === 'anasxagoti';
        const isExe = owner.characterId === 'agoti' && owner.isTransformed;
        const accent = isGreen ? 0x1ea055 : 0xc02b30;
        const bright = isGreen ? 0x4ade80 : 0xf87171;
        const rad = isExe ? 20 : 14;
        // Trailing VHS scanline tear bars
        for (let s = 0; s < (isExe ? 5 : 3); s++) {
          const sy = p.y + Math.sin(this.simTimeSec * 28 + s * 2.1) * (rad * 0.9);
          const sw = (isExe ? 46 : 32) - s * 5;
          g.fillStyle(s % 2 === 0 ? accent : 0xffffff, 0.72 - s * 0.1);
          g.fillRect(p.x - dir * (14 + s * 11) - (dir > 0 ? sw : 0), sy - 2, sw, 4);
        }
        // Dark Void core framed by crisp colored ring & floating glitch pixel squares
        g.fillStyle(accent, 0.34);
        g.fillEllipse(p.x - dir * 8, p.y, rad * 3.4, rad * 2.2);
        g.fillStyle(0x09090b, 0.96);
        g.fillCircle(p.x, p.y, rad);
        g.lineStyle(3.2, accent, 1);
        g.strokeCircle(p.x, p.y, rad);
        g.lineStyle(1.8, 0xffffff, 0.95);
        g.strokeCircle(p.x + dir * 2, p.y - 1, rad * 0.62);
        for (let q = 0; q < (isExe ? 6 : 3); q++) {
          const qx = p.x - dir * (10 + q * 8) + Math.sin(this.simTimeSec * 36 + q) * 4;
          const qy = p.y + Math.cos(this.simTimeSec * 24 + q * 2.3) * (rad * 1.1);
          g.fillStyle(q % 2 === 0 ? bright : 0x09090b, 0.9);
          g.fillRect(qx - 3, qy - 3, 6, 6);
        }
      } else if (p.isPistolBullet) {
        const dir = Math.sign(p.vx) || 1;
        // Fast grounded tactical pistol tracer (no glowing magic orb)
        g.fillStyle(0xfef08a, 0.45);
        g.fillRect(dir === 1 ? p.x - 32 : p.x + 6, p.y - 2, 26, 4);
        g.fillStyle(0xfbbf24, 0.98);
        g.fillEllipse(p.x, p.y, 14, 5.5);
        g.fillStyle(0xffffff, 0.95);
        g.fillEllipse(p.x + dir * 2, p.y, 7, 2.5);
      } else if (p.isTacticalPulse || p.characterId === 'tord') {
        const dir = Math.sign(p.vx) || 1;
        const owner = this.engine.getActive(p.ownerSide);
        const isRL = owner.characterId === 'tord' && owner.isTransformed;
        const r = Math.max(12, p.radius * 0.78);
        // Non-pistol tactical Combat Sambo kinetic shock pulse
        g.fillStyle(isRL ? 0xdc2626 : 0xef4444, 0.3);
        g.fillEllipse(p.x - dir * 10, p.y, r * 2.5, r * 1.1);
        g.lineStyle(4, isRL ? 0xf87171 : 0xfca5a5, 0.95);
        g.beginPath();
        g.arc(
          p.x - dir * 4,
          p.y,
          r * 0.85,
          dir === 1 ? -1.0 : Math.PI - 1.0,
          dir === 1 ? 1.0 : Math.PI + 1.0
        );
        g.strokePath();
        g.lineStyle(2.5, 0xffffff, 0.9);
        g.beginPath();
        g.arc(
          p.x + dir * 4,
          p.y,
          r * 0.52,
          dir === 1 ? -0.9 : Math.PI - 0.9,
          dir === 1 ? 0.9 : Math.PI + 0.9
        );
        g.strokePath();
      } else if (p.isPixelTrap || p.characterId === 'pikaloli') {
        const dir = Math.sign(p.vx) || 1;
        const r = Math.max(12, p.radius * 0.78);
        // Pink-blue Digital Energy Pixel Trap projectile
        g.fillStyle(0x22d3ee, 0.28);
        g.fillEllipse(p.x - dir * 10, p.y, r * 2.5, r * 1.25);
        g.fillStyle(0xec4899, 0.78);
        g.fillRect(p.x - r * 0.52, p.y - r * 0.52, r * 1.04, r * 1.04);
        g.fillStyle(0x22d3ee, 0.9);
        g.fillRect(p.x - r * 0.28, p.y - r * 0.28, r * 0.56, r * 0.56);
        g.fillStyle(0xffffff, 0.95);
        g.fillRect(p.x - 3, p.y - 3, 6, 6);
        // Orbiting pixel bits
        const t = this.time.now * 0.015;
        g.fillStyle(0xf472b6, 0.92);
        g.fillRect(p.x + Math.cos(t) * r * 0.95 - 3, p.y + Math.sin(t) * r * 0.95 - 3, 6, 6);
        g.fillStyle(0x38bdf8, 0.92);
        g.fillRect(p.x + Math.cos(t + Math.PI) * r * 0.95 - 3, p.y + Math.sin(t + Math.PI) * r * 0.95 - 3, 6, 6);
      } else if (p.isDemonFlame || p.characterId === 'girlfriend') {
        const dir = Math.sign(p.vx) || 1;
        const r = Math.max(13, p.radius * 0.85);
        const pulse = Math.sin(this.time.now * 0.018) * 2.5;
        // Dark crimson-black trailing flame plume
        g.fillStyle(0x180508, 0.56);
        g.fillEllipse(p.x - dir * 18, p.y, r * 2.7, r * 1.45);
        g.fillStyle(0x991b1b, 0.52);
        g.fillEllipse(p.x - dir * 12, p.y, r * 2.1, r * 1.2);
        // Core red-and-black Infernal Energy orb
        g.fillStyle(0x09090b, 0.9);
        g.fillCircle(p.x, p.y, r * 0.78 + pulse * 0.25);
        g.fillStyle(0xdc2626, 0.9);
        g.fillCircle(p.x, p.y, r * 0.62);
        g.fillStyle(0xf87171, 0.95);
        g.fillCircle(p.x + dir * 2, p.y - 1, r * 0.28);
        // Orbiting dark flame licks
        const t = this.time.now * 0.016;
        for (let i = 0; i < 3; i++) {
          const ang = t + (i * Math.PI * 2) / 3;
          g.fillStyle(i === 0 ? 0xef4444 : 0x180508, 0.85);
          g.fillCircle(p.x + Math.cos(ang) * r * 0.88, p.y + Math.sin(ang) * r * 0.88, 4.5);
        }
      } else if (p.isSonicWave || p.characterId === 'boyfriend') {
        const dir = Math.sign(p.vx) || 1;
        const r = Math.max(13, p.radius * 0.88);
        const sForm = p.sonicForm || 'normal';
        const outerHex =
          sForm === 'super'
            ? 0xfacc15
            : sForm === 'psycho'
              ? 0xef4444
              : sForm === 'demon'
                ? 0xdc2626
                : sForm === 'electric_neo'
                  ? 0x22d3ee
                  : 0x38bdf8;
        const coreHex =
          sForm === 'super'
            ? 0xfef9c3
            : sForm === 'psycho'
              ? 0xa855f7
              : sForm === 'demon'
                ? 0x180508
                : sForm === 'electric_neo'
                  ? 0x67e8f9
                  : 0x0284c7;
        const accentHex =
          sForm === 'super'
            ? 0x67e8f9
            : sForm === 'psycho'
              ? 0xfca5a5
              : sForm === 'demon'
                ? 0xf87171
                : 0xe0f2fe;
        // Trailing sonic slipstream
        g.fillStyle(outerHex, 0.28);
        g.fillEllipse(p.x - dir * 20, p.y, r * 2.9, r * 1.25);
        // Concentric crescent Sonic Energy wave rings
        g.lineStyle(5, outerHex, 0.94);
        g.beginPath();
        g.arc(
          p.x - dir * 4,
          p.y,
          r * 0.92,
          dir === 1 ? -1.08 : Math.PI - 1.08,
          dir === 1 ? 1.08 : Math.PI + 1.08
        );
        g.strokePath();
        g.lineStyle(3, coreHex, 0.95);
        g.beginPath();
        g.arc(
          p.x - dir * 10,
          p.y,
          r * 0.68,
          dir === 1 ? -0.95 : Math.PI - 0.95,
          dir === 1 ? 0.95 : Math.PI + 0.95
        );
        g.strokePath();
        g.fillStyle(accentHex, 0.96);
        g.fillCircle(p.x + dir * 2, p.y, r * 0.28);
        // Pulse spark ticks
        const t = this.time.now * 0.02;
        g.lineStyle(2, accentHex, 0.85);
        g.strokeLineShape(
          new Phaser.Geom.Line(
            p.x - dir * r * 0.4,
            p.y - Math.sin(t) * r * 0.6,
            p.x + dir * r * 0.35,
            p.y - Math.cos(t) * r * 0.4
          )
        );
      } else if (p.isMirror || p.characterId === 'matt') {
        const dir = Math.sign(p.vx) || 1;
        const spin = this.time.now * 0.022 * dir;
        const owner = this.engine.getActive(p.ownerSide);
        const isDemon = owner.characterId === 'matt' && owner.isTransformed;
        const r = Math.max(11, p.radius * 0.72);
        const glintColor = isDemon ? 0xc084fc : 0xe0f2fe;
        g.fillStyle(isDemon ? 0x9333ea : 0x22c55e, 0.28);
        g.fillEllipse(p.x - dir * 10, p.y, r * 2.4, r * 1.15);
        // Rotating handheld mirror (metallic frame + oval reflective glass + handle)
        const cos = Math.cos(spin);
        const sin = Math.sin(spin);
        g.lineStyle(4, 0x1e1b4b, 0.98);
        g.beginPath();
        g.moveTo(p.x - cos * r * 0.65, p.y - sin * r * 0.65);
        g.lineTo(p.x - cos * r * 1.25, p.y - sin * r * 1.25);
        g.strokePath();
        g.fillStyle(0x94a3b8, 0.98);
        g.fillEllipse(p.x, p.y, r * 1.35, r * 1.0);
        g.fillStyle(glintColor, 0.95);
        g.fillEllipse(p.x, p.y, r * 1.0, r * 0.72);
        g.lineStyle(2, 0xffffff, 0.96);
        g.beginPath();
        g.moveTo(p.x - r * 0.25, p.y - r * 0.22);
        g.lineTo(p.x + r * 0.25, p.y + r * 0.16);
        g.strokePath();
      } else if (p.isHeadphones || p.characterId === 'tom') {
        const dir = Math.sign(p.vx) || 1;
        const spin = this.time.now * 0.018 * dir;
        const r = Math.max(12, p.radius * 0.78);
        // Subtle blue-white speed streak (purple if Demon Tom owner)
        const owner = this.engine.getActive(p.ownerSide);
        const isDemon = owner.characterId === 'tom' && owner.isTransformed;
        const glowColor = isDemon ? 0xa855f7 : 0x3b82f6;
        g.fillStyle(glowColor, 0.34);
        g.fillEllipse(p.x - dir * 10, p.y, r * 2.5, r * 1.4);
        // Rotating headphones arc & dual padded earcups
        const cx = p.x;
        const cy = p.y;
        const x1 = cx + Math.cos(spin + Math.PI * 0.85) * r * 0.82;
        const y1 = cy + Math.sin(spin + Math.PI * 0.85) * r * 0.82;
        const x2 = cx + Math.cos(spin + Math.PI * 0.15) * r * 0.82;
        const y2 = cy + Math.sin(spin + Math.PI * 0.15) * r * 0.82;
        g.lineStyle(5, 0x09090b, 0.98);
        g.beginPath();
        g.arc(cx, cy, r * 0.82, spin - Math.PI * 0.92, spin - Math.PI * 0.08);
        g.strokePath();
        g.lineStyle(2.5, glowColor, 0.95);
        g.beginPath();
        g.arc(cx, cy, r * 0.84, spin - Math.PI * 0.88, spin - Math.PI * 0.12);
        g.strokePath();
        // Earcups
        g.fillStyle(0x18181b, 0.98);
        g.fillCircle(x1, y1, 7.5);
        g.fillCircle(x2, y2, 7.5);
        g.lineStyle(2, isDemon ? 0xd8b4fe : 0x60a5fa, 0.95);
        g.strokeCircle(x1, y1, 6.5);
        g.strokeCircle(x2, y2, 6.5);
      } else if (p.isExeCrescent) {
        const dir = Math.sign(p.vx) || 1;
        // Massive crescent-shaped wave of dark EXE energy and blazing white light
        g.fillStyle(0x09090b, 0.55);
        g.fillEllipse(p.x - dir * 18, p.y, 76, 86);

        g.lineStyle(16, 0x09090b, 0.92);
        g.beginPath();
        g.arc(
          p.x - dir * 16,
          p.y,
          50,
          dir === 1 ? -1.25 : Math.PI - 1.25,
          dir === 1 ? 1.25 : Math.PI + 1.25
        );
        g.strokePath();

        g.lineStyle(10, 0xa855f7, 0.85);
        g.beginPath();
        g.arc(
          p.x - dir * 12,
          p.y,
          47,
          dir === 1 ? -1.18 : Math.PI - 1.18,
          dir === 1 ? 1.18 : Math.PI + 1.18
        );
        g.strokePath();

        g.lineStyle(6, 0xffffff, 0.99);
        g.beginPath();
        g.arc(
          p.x - dir * 6,
          p.y,
          43,
          dir === 1 ? -1.08 : Math.PI - 1.08,
          dir === 1 ? 1.08 : Math.PI + 1.08
        );
        g.strokePath();
      } else {
        const dir = Math.sign(p.vx) || 1;
        g.lineStyle(9, 0xfacc15, 0.55);
        g.beginPath();
        g.arc(
          p.x - dir * 10,
          p.y,
          34,
          dir === 1 ? -1.15 : Math.PI - 1.15,
          dir === 1 ? 1.15 : Math.PI + 1.15
        );
        g.strokePath();

        g.lineStyle(5, 0xffffff, 0.98);
        g.beginPath();
        g.arc(
          p.x - dir * 6,
          p.y,
          30,
          dir === 1 ? -1.05 : Math.PI - 1.05,
          dir === 1 ? 1.05 : Math.PI + 1.05
        );
        g.strokePath();
      }
    }

    // Specialized Fighting-Game Impact & Elemental Bursts
    const nextBursts: VisualBurst[] = [];
    for (const b of this.activeBursts) {
      b.radius += (b.maxRadius - b.radius) * 0.24;
      b.alpha -= dt * (b.type === 'temporal_lock_seal' ? 2.1 : 3.2);
      if (b.alpha > 0.02) {
        if (b.type === 'flame_pillar') {
          g.fillStyle(b.color, b.alpha * 0.42);
          g.fillEllipse(b.x, b.y - b.radius * 0.55, b.radius * 0.65, b.radius * 1.85);
          g.fillStyle(0xfef08a, b.alpha * 0.65);
          g.fillEllipse(b.x, b.y - b.radius * 0.3, b.radius * 0.28, b.radius * 1.1);
        } else if (b.type === 'frost_crystal') {
          g.lineStyle(3, 0xe0f2fe, b.alpha);
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3;
            g.beginPath();
            g.moveTo(b.x, b.y);
            g.lineTo(b.x + Math.cos(ang) * b.radius * 0.9, b.y + Math.sin(ang) * b.radius * 0.9);
            g.strokePath();
          }
          g.fillStyle(0x38bdf8, b.alpha * 0.25);
          g.fillCircle(b.x, b.y, b.radius * 0.6);
        } else if (b.type === 'exe_frost_shockwave') {
          g.fillStyle(0x0c4a6e, b.alpha * 0.38);
          g.fillCircle(b.x, b.y, b.radius * 0.92);
          g.lineStyle(6, 0x38bdf8, b.alpha * 0.92);
          g.strokeCircle(b.x, b.y, b.radius * 1.08);
          g.lineStyle(3.5, 0xe0f2fe, b.alpha);
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            g.beginPath();
            g.moveTo(b.x + Math.cos(ang) * b.radius * 0.25, b.y + Math.sin(ang) * b.radius * 0.25);
            g.lineTo(b.x + Math.cos(ang) * b.radius * 1.18, b.y + Math.sin(ang) * b.radius * 1.18);
            g.strokePath();
          }
        } else if (b.type === 'black_abyss_orb' || b.type === 'exe_detonation') {
          g.fillStyle(0x09090b, b.alpha * 0.78);
          g.fillCircle(b.x, b.y, b.radius * 0.52);
          g.lineStyle(4, b.color, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.85);
        } else if (b.type === 'oblivion_pull' && b.targetX !== undefined && b.targetY !== undefined) {
          g.lineStyle(4, 0xa855f7, b.alpha * 0.85);
          g.beginPath();
          g.moveTo(b.targetX, b.targetY);
          g.lineTo(b.x, b.y);
          g.strokePath();
          g.strokeCircle(b.x, b.y, b.radius * 0.48);
        } else if (b.type === 'temporal_lock_seal') {
          g.lineStyle(3.5, 0xc084fc, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.78);
          g.lineStyle(2.5, 0xef4444, b.alpha * 0.9);
          g.strokeCircle(b.x, b.y, b.radius * 0.54);
        } else if (b.type === 'twin_element_ruin') {
          // Combined Fire + Ice shockwave!
          g.lineStyle(6, 0xf97316, b.alpha);
          g.strokeCircle(b.x - 14, b.y, b.radius * 0.85);
          g.lineStyle(6, 0x38bdf8, b.alpha);
          g.strokeCircle(b.x + 14, b.y, b.radius * 0.85);
          g.fillStyle(0xffffff, b.alpha * 0.35);
          g.fillCircle(b.x, b.y, b.radius * 0.45);
        } else if (b.type === 'constellation_slash' || b.type === 'divine_zero_burst') {
          g.lineStyle(4, 0xffffff, b.alpha);
          for (let i = -1; i <= 1; i++) {
            const ang = i * 0.65 + b.facing * 0.35;
            g.beginPath();
            g.moveTo(b.x - Math.cos(ang) * b.radius, b.y - Math.sin(ang) * b.radius);
            g.lineTo(b.x + Math.cos(ang) * b.radius, b.y + Math.sin(ang) * b.radius);
            g.strokePath();
          }
          g.lineStyle(4, b.color, b.alpha * 0.85);
          g.strokeCircle(b.x, b.y, b.radius * 0.75);
        } else if (b.type === 'fear_burst') {
          g.fillStyle(0x09090b, b.alpha * 0.72);
          g.fillCircle(b.x, b.y, b.radius * 0.5);
          g.lineStyle(4, 0xf43f5e, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.88);
          g.fillStyle(0xf472b6, b.alpha * 0.35);
          g.fillCircle(b.x, b.y, b.radius * 0.68);
        } else if (b.type === 'rhabdophobia_wave') {
          g.fillStyle(0x1f0714, b.alpha * 0.48);
          g.fillCircle(b.x, b.y, b.radius * 0.76);
          g.lineStyle(4, 0x09090b, b.alpha * 0.9);
          g.strokeCircle(b.x, b.y, b.radius * 0.92);
          g.lineStyle(3.5, 0xf43f5e, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.65);
        } else if (b.type === 'harpoon_tether' && b.targetX !== undefined && b.targetY !== undefined) {
          g.lineStyle(5, 0xf43f5e, b.alpha * 0.95);
          g.beginPath();
          g.moveTo(b.targetX, b.targetY);
          g.lineTo(b.x, b.y);
          g.strokePath();
          g.lineStyle(2, 0xfda4af, b.alpha);
          g.beginPath();
          g.moveTo(b.targetX, b.targetY);
          g.lineTo(b.x, b.y);
          g.strokePath();
          g.fillStyle(0xf43f5e, b.alpha * 0.8);
          g.fillCircle(b.x, b.y, 14);
        } else if (b.type === 'nightmare_blades') {
          g.fillStyle(0x09090b, b.alpha * 0.6);
          g.fillCircle(b.x, b.y, b.radius * 0.45);
          g.lineStyle(4, 0xf43f5e, b.alpha);
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3 + b.facing * 0.25;
            g.beginPath();
            g.moveTo(b.x - Math.cos(ang) * b.radius * 0.3, b.y - Math.sin(ang) * b.radius * 0.3);
            g.lineTo(b.x + Math.cos(ang) * b.radius, b.y + Math.sin(ang) * b.radius);
            g.strokePath();
          }
          g.strokeCircle(b.x, b.y, b.radius * 0.85);
        } else if (b.type === 'akumu_nightmare') {
          g.fillStyle(0x09090b, b.alpha * 0.72);
          g.fillCircle(b.x, b.y, b.radius * 0.72);
          g.lineStyle(6, 0xe11d48, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.95);
          g.lineStyle(4, 0xf472b6, b.alpha * 0.9);
          for (let i = -2; i <= 2; i++) {
            const ang = i * 0.48 + b.facing * 0.3;
            g.beginPath();
            g.moveTo(b.x - Math.cos(ang) * b.radius, b.y - Math.sin(ang) * b.radius);
            g.lineTo(b.x + Math.cos(ang) * b.radius, b.y + Math.sin(ang) * b.radius);
            g.strokePath();
          }
        } else if (b.type === 'determination_slash_wave' || b.type === 'determination_burst_fx') {
          g.fillStyle(0x09090b, b.alpha * 0.65);
          g.fillCircle(b.x, b.y, b.radius * 0.48);
          g.lineStyle(4.5, 0xdc2626, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.85);
          g.lineStyle(3, 0xffffff, b.alpha * 0.9);
          g.beginPath();
          g.moveTo(b.x - b.radius * 0.85, b.y - 12);
          g.lineTo(b.x + b.radius * 0.85, b.y + 12);
          g.strokePath();
        } else if (b.type === 'erase_everything_slash') {
          g.fillStyle(0x09090b, b.alpha * 0.78);
          g.fillCircle(b.x, b.y, b.radius * 0.72);
          g.lineStyle(7, 0xdc2626, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.96);
          for (let i = -1; i <= 1; i++) {
            const ang = i * 0.62 + b.facing * 0.3;
            g.lineStyle(5, i === 0 ? 0xfef2f2 : 0xef4444, b.alpha);
            g.beginPath();
            g.moveTo(b.x - Math.cos(ang) * b.radius * 1.15, b.y - Math.sin(ang) * b.radius * 1.15);
            g.lineTo(b.x + Math.cos(ang) * b.radius * 1.15, b.y + Math.sin(ang) * b.radius * 1.15);
            g.strokePath();
          }
        } else if (b.type === 'bone_trap_fx' || b.type === 'bone_eruption_fx') {
          // Ground-up bone spikes + burst aura
          const spikeCount = b.type === 'bone_eruption_fx' ? 5 : 4;
          const span = b.type === 'bone_eruption_fx' ? 120 : 88;
          g.fillStyle(b.color, b.alpha * 0.25);
          g.fillEllipse(b.x, b.y, span * 1.2, 26);
          for (let i = 0; i < spikeCount; i++) {
            const sx = b.x - span * 0.5 + (i / Math.max(1, spikeCount - 1)) * span;
            const sh = (b.radius * 0.92) * (i % 2 === 0 ? 1 : 0.78);
            g.lineStyle(9, 0x0f172a, b.alpha * 0.95);
            g.beginPath();
            g.moveTo(sx, b.y);
            g.lineTo(sx, b.y - sh);
            g.strokePath();
            g.lineStyle(5.5, 0xf8fafc, b.alpha);
            g.beginPath();
            g.moveTo(sx, b.y);
            g.lineTo(sx, b.y - sh);
            g.strokePath();
            g.fillStyle(0xf8fafc, b.alpha);
            g.fillCircle(sx - 4, b.y - sh, 4);
            g.fillCircle(sx + 4, b.y - sh, 4);
          }
        } else if (b.type === 'bone_prison_fx' || b.type === 'bone_apocalypse_fx') {
          // Intersecting blue-and-white EXE bone lattice & shockwave
          g.fillStyle(0x0ea5e9, b.alpha * 0.28);
          g.fillCircle(b.x, b.y - 45, b.radius * 0.75);
          g.lineStyle(5, 0x38bdf8, b.alpha * 0.92);
          g.strokeCircle(b.x, b.y - 45, b.radius * 0.85);
          for (let i = -2; i <= 2; i++) {
            const ox = i * 26;
            const topY = b.y - b.radius * 0.95;
            g.lineStyle(8, 0x0f172a, b.alpha * 0.9);
            g.beginPath();
            g.moveTo(b.x + ox - 12, b.y);
            g.lineTo(b.x - ox + 12, topY);
            g.strokePath();
            g.lineStyle(5, 0xe0f2fe, b.alpha);
            g.beginPath();
            g.moveTo(b.x + ox - 12, b.y);
            g.lineTo(b.x - ox + 12, topY);
            g.strokePath();
          }
        } else if (b.type === 'chaos_control_wave') {
          g.lineStyle(8, 0xffffff, b.alpha * 0.9);
          g.strokeCircle(b.x, b.y, b.radius);
          g.lineStyle(4, 0x737373, b.alpha * 0.65);
          g.strokeCircle(b.x, b.y, b.radius * 0.78);
        } else if (b.type === 'chaos_snap_fx') {
          g.fillStyle(b.color, b.alpha * 0.35);
          g.fillEllipse(b.x, b.y, b.radius * 0.65, b.radius * 1.45);
          g.lineStyle(3, 0xffffff, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.45);
        } else if (b.type === 'chaos_blast_fx') {
          g.fillStyle(b.color, b.alpha * 0.32);
          g.fillCircle(b.x, b.y, b.radius * 0.95);
          g.lineStyle(6, b.color, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius);
          g.lineStyle(3, 0xfef08a, b.alpha * 0.85);
          g.strokeCircle(b.x, b.y, b.radius * 0.65);
        } else if (b.type === 'chaos_comet_breaker_fx') {
          g.fillStyle(0xdc2626, b.alpha * 0.42);
          g.fillCircle(b.x, b.y, b.radius * 1.05);
          g.fillStyle(0xfacc15, b.alpha * 0.45);
          g.fillCircle(b.x, b.y, b.radius * 0.72);
          g.lineStyle(8, 0xfef08a, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius);
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            g.lineStyle(6, i % 2 === 0 ? 0xfacc15 : 0xef4444, b.alpha);
            g.beginPath();
            g.moveTo(b.x, b.y);
            g.lineTo(b.x + Math.cos(ang) * b.radius * 1.25, b.y + Math.sin(ang) * b.radius * 1.25);
            g.strokePath();
          }
        } else if (b.type === 'great_papyrus_ultimate_fx') {
          g.fillStyle(0x0c4a6e, b.alpha * 0.55);
          g.fillCircle(b.x, b.y, b.radius * 0.82);
          g.lineStyle(7, 0x38bdf8, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 1.02);
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3 + b.facing * 0.2;
            g.lineStyle(9, 0xe0f2fe, b.alpha);
            g.beginPath();
            g.moveTo(b.x - Math.cos(ang) * b.radius * 0.4, b.y - Math.sin(ang) * b.radius * 0.4);
            g.lineTo(b.x + Math.cos(ang) * b.radius * 1.15, b.y + Math.sin(ang) * b.radius * 1.15);
            g.strokePath();
          }
        } else if (b.type === 'cosmic_blast_fx') {
          g.fillStyle(0x090414, b.alpha * 0.45);
          g.fillCircle(b.x, b.y, b.radius * 0.88);
          g.fillStyle(b.color, b.alpha * 0.36);
          g.fillCircle(b.x, b.y, b.radius * 1.04);
          g.lineStyle(6, b.color, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius);
          g.lineStyle(3, 0xf5d0fe, b.alpha * 0.88);
          g.strokeCircle(b.x, b.y, b.radius * 0.62);
        } else if (b.type === 'cosmic_rift_fx') {
          g.fillStyle(0x090414, b.alpha * 0.58);
          g.fillEllipse(b.x, b.y, b.radius * 0.58, b.radius * 1.35);
          g.lineStyle(5, b.color, b.alpha);
          g.strokeEllipse(b.x, b.y, b.radius * 0.72, b.radius * 1.48);
          g.lineStyle(2.5, 0xf5d0fe, b.alpha * 0.9);
          g.strokeEllipse(b.x, b.y, b.radius * 0.36, b.radius * 0.95);
        } else if (b.type === 'cosmic_eruption_fx') {
          g.fillStyle(0x090414, b.alpha * 0.52);
          g.fillRect(b.x - b.radius * 0.48, b.y - b.radius * 1.65, b.radius * 0.96, b.radius * 1.75);
          g.fillStyle(b.color, b.alpha * 0.48);
          g.fillRect(b.x - b.radius * 0.68, b.y - b.radius * 1.35, b.radius * 1.36, b.radius * 1.45);
          g.lineStyle(5, 0xf0abfc, b.alpha);
          g.strokeEllipse(b.x, b.y, b.radius * 1.45, b.radius * 0.36);
        } else if (b.type === 'cosmic_ultimate_fx') {
          g.fillStyle(0x090414, b.alpha * 0.64);
          g.fillCircle(b.x, b.y, b.radius * 1.08);
          g.fillStyle(0x7c3aed, b.alpha * 0.48);
          g.fillCircle(b.x, b.y, b.radius * 0.9);
          g.fillStyle(0xe879f9, b.alpha * 0.42);
          g.fillCircle(b.x, b.y, b.radius * 0.52);
          g.lineStyle(9, 0xf5d0fe, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius);
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            g.lineStyle(6, i % 2 === 0 ? 0xc084fc : 0x0f0524, b.alpha);
            g.beginPath();
            g.moveTo(b.x, b.y);
            g.lineTo(b.x + Math.cos(ang) * b.radius * 1.3, b.y + Math.sin(ang) * b.radius * 1.3);
            g.strokePath();
          }
        } else if (b.type === 'dragon_shockwave_fx') {
          g.fillStyle(b.color, b.alpha * 0.36);
          g.fillEllipse(b.x, b.y + 8, b.radius * 2.1, b.radius * 0.42);
          g.lineStyle(5, b.color, b.alpha);
          g.strokeEllipse(b.x, b.y + 6, b.radius * 1.85, b.radius * 0.36);
          g.lineStyle(3, 0xffffff, b.alpha * 0.92);
          for (let i = -2; i <= 2; i++) {
            const sx = b.x + i * b.radius * 0.28;
            g.beginPath();
            g.moveTo(sx, b.y + 8);
            g.lineTo(sx + i * 8, b.y - b.radius * 0.85);
            g.strokePath();
          }
        } else if (b.type === 'cola_dragon_beam') {
          const beamLen = b.radius * 2.8;
          const beamH = Math.max(26, b.radius * 0.54);
          g.fillStyle(0x052e16, b.alpha * 0.55);
          g.fillEllipse(b.x + b.facing * beamLen * 0.32, b.y, beamLen * 1.08, beamH * 1.4);
          g.fillStyle(b.color, b.alpha * 0.75);
          g.fillRect(
            b.facing === 1 ? b.x - 40 : b.x - beamLen + 40,
            b.y - beamH * 0.5,
            beamLen,
            beamH
          );
          g.fillStyle(0xffffff, b.alpha * 0.88);
          g.fillRect(
            b.facing === 1 ? b.x - 32 : b.x - beamLen + 32,
            b.y - beamH * 0.22,
            beamLen * 0.92,
            beamH * 0.44
          );
          g.lineStyle(6, b.color, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.78);
        } else if (b.type === 'demon_burst_fx') {
          g.fillStyle(0x2e1065, b.alpha * 0.45);
          g.fillCircle(b.x, b.y, b.radius * 0.95);
          g.lineStyle(5, 0xa855f7, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.85);
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3;
            g.lineStyle(3, 0xf3e8ff, b.alpha * 0.9);
            g.beginPath();
            g.moveTo(b.x + Math.cos(ang) * b.radius * 0.25, b.y + Math.sin(ang) * b.radius * 0.25);
            g.lineTo(b.x + Math.cos(ang + 0.15) * b.radius * 1.15, b.y + Math.sin(ang + 0.15) * b.radius * 1.15);
            g.strokePath();
          }
        } else if (b.type === 'demon_shockwave_fx') {
          g.fillStyle(0x581c87, b.alpha * 0.4);
          g.fillEllipse(b.x, b.y + 8, b.radius * 2.2, b.radius * 0.48);
          g.lineStyle(5, 0xc084fc, b.alpha);
          g.strokeEllipse(b.x, b.y + 6, b.radius * 1.9, b.radius * 0.38);
          g.lineStyle(3.5, 0xf3e8ff, b.alpha * 0.92);
          for (let i = -3; i <= 3; i++) {
            const sx = b.x + i * b.radius * 0.22;
            g.beginPath();
            g.moveTo(sx, b.y + 8);
            g.lineTo(sx + i * 10, b.y - b.radius * 0.9);
            g.strokePath();
          }
        } else if (b.type === 'demon_apocalypse_fx') {
          g.fillStyle(0x090414, b.alpha * 0.62);
          g.fillCircle(b.x, b.y, b.radius * 1.15);
          g.fillStyle(0x6b21a8, b.alpha * 0.5);
          g.fillCircle(b.x, b.y, b.radius * 0.85);
          g.fillStyle(0xe9d5ff, b.alpha * 0.72);
          g.fillCircle(b.x, b.y, b.radius * 0.42);
          g.lineStyle(9, 0xd8b4fe, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius);
          for (let i = 0; i < 10; i++) {
            const ang = (i * Math.PI) / 5;
            g.lineStyle(5, i % 2 === 0 ? 0xa855f7 : 0xfaf5ff, b.alpha);
            g.beginPath();
            g.moveTo(b.x, b.y);
            g.lineTo(b.x + Math.cos(ang) * b.radius * 1.38, b.y + Math.sin(ang) * b.radius * 1.38);
            g.strokePath();
          }
        } else if (b.type === 'mirror_shatter_fx') {
          g.fillStyle(0x581c87, b.alpha * 0.36);
          g.fillCircle(b.x, b.y, b.radius * 0.88);
          g.lineStyle(4, 0xd8b4fe, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.78);
          // Flying angular glass mirror shards
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4 + 0.18;
            const d0 = b.radius * 0.32;
            const d1 = b.radius * (0.98 + (i % 2) * 0.22);
            const sx = b.x + Math.cos(ang) * d0;
            const sy = b.y + Math.sin(ang) * d0;
            const tx = b.x + Math.cos(ang) * d1;
            const ty = b.y + Math.sin(ang) * d1;
            const px = -Math.sin(ang) * 7;
            const py = Math.cos(ang) * 7;
            g.fillStyle(i % 2 === 0 ? 0xe0f2fe : 0xc084fc, b.alpha * 0.92);
            g.fillTriangle(sx + px, sy + py, sx - px, sy - py, tx, ty);
            g.lineStyle(1.5, 0xffffff, b.alpha * 0.9);
            g.strokeTriangle(sx + px, sy + py, sx - px, sy - py, tx, ty);
          }
        } else if (b.type === 'mirror_apocalypse_fx') {
          g.fillStyle(0x130624, b.alpha * 0.65);
          g.fillCircle(b.x, b.y, b.radius * 1.18);
          g.fillStyle(0x7e22ce, b.alpha * 0.48);
          g.fillCircle(b.x, b.y, b.radius * 0.86);
          g.fillStyle(0xf3e8ff, b.alpha * 0.72);
          g.fillCircle(b.x, b.y, b.radius * 0.38);
          g.lineStyle(8, 0xe879f9, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.96);
          g.lineStyle(4, 0xf87171, b.alpha * 0.85);
          g.strokeCircle(b.x, b.y, b.radius * 0.72);
          // Cinematic exploding mirror shards
          for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            const d0 = b.radius * 0.25;
            const d1 = b.radius * (1.18 + (i % 3) * 0.16);
            const sx = b.x + Math.cos(ang) * d0;
            const sy = b.y + Math.sin(ang) * d0;
            const tx = b.x + Math.cos(ang) * d1;
            const ty = b.y + Math.sin(ang) * d1;
            const px = -Math.sin(ang) * 11;
            const py = Math.cos(ang) * 11;
            g.fillStyle(i % 3 === 0 ? 0xf8fafc : i % 3 === 1 ? 0xd8b4fe : 0xf43f5e, b.alpha * 0.92);
            g.fillTriangle(sx + px, sy + py, sx - px, sy - py, tx, ty);
          }
        } else if (b.type === 'tactical_muzzle_fx') {
          // Grounded tactical pistol muzzle flash burst
          const dir = b.facing;
          g.fillStyle(0xfef08a, b.alpha * 0.9);
          g.fillEllipse(b.x + dir * 12, b.y, b.radius * 0.92, b.radius * 0.36);
          g.fillStyle(0xf97316, b.alpha * 0.72);
          g.fillEllipse(b.x + dir * 6, b.y, b.radius * 0.58, b.radius * 0.56);
          g.fillStyle(0xffffff, b.alpha * 0.95);
          g.fillCircle(b.x + dir * 4, b.y, b.radius * 0.24);
          g.lineStyle(2.5, 0xfef08a, b.alpha * 0.85);
          g.strokeLineShape(new Phaser.Geom.Line(b.x, b.y - 12, b.x + dir * 24, b.y - 22));
          g.strokeLineShape(new Phaser.Geom.Line(b.x, b.y + 12, b.x + dir * 24, b.y + 22));
        } else if (b.type === 'red_leader_fx') {
          // Mechanical crimson-steel shockwave & spark burst
          g.fillStyle(0x7f1d1d, b.alpha * 0.44);
          g.fillCircle(b.x, b.y, b.radius * 0.9);
          g.lineStyle(5, 0xef4444, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.8);
          g.lineStyle(2.5, 0x94a3b8, b.alpha * 0.9);
          g.strokeCircle(b.x, b.y, b.radius * 0.58);
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            g.lineStyle(3, i % 2 === 0 ? 0xf87171 : 0xe2e8f0, b.alpha * 0.9);
            g.strokeLineShape(
              new Phaser.Geom.Line(
                b.x + Math.cos(ang) * b.radius * 0.35,
                b.y + Math.sin(ang) * b.radius * 0.35,
                b.x + Math.cos(ang) * b.radius * 1.1,
                b.y + Math.sin(ang) * b.radius * 1.1
              )
            );
          }
        } else if (b.type === 'red_leader_ultimate_fx') {
          // Red Leader: Total Annihilation crimson-steel mechanical detonation
          g.fillStyle(0x1f0909, b.alpha * 0.68);
          g.fillCircle(b.x, b.y, b.radius * 1.22);
          g.fillStyle(0xb91c1c, b.alpha * 0.52);
          g.fillCircle(b.x, b.y, b.radius * 0.88);
          g.fillStyle(0xfee2e2, b.alpha * 0.72);
          g.fillCircle(b.x, b.y, b.radius * 0.36);
          g.lineStyle(8, 0xef4444, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.98);
          g.lineStyle(4, 0x94a3b8, b.alpha * 0.92);
          g.strokeCircle(b.x, b.y, b.radius * 0.72);
          for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            const d0 = b.radius * 0.25;
            const d1 = b.radius * (1.2 + (i % 3) * 0.14);
            g.lineStyle(4, i % 2 === 0 ? 0xf87171 : 0xfef08a, b.alpha * 0.9);
            g.strokeLineShape(
              new Phaser.Geom.Line(
                b.x + Math.cos(ang) * d0,
                b.y + Math.sin(ang) * d0,
                b.x + Math.cos(ang) * d1,
                b.y + Math.sin(ang) * d1
              )
            );
          }
        } else if (b.type === 'pixel_burst_fx') {
          // Pink-blue digital square pixel burst
          g.fillStyle(0xec4899, b.alpha * 0.28);
          g.fillCircle(b.x, b.y, b.radius * 0.85);
          g.lineStyle(3.5, 0x22d3ee, b.alpha * 0.92);
          g.strokeRect(b.x - b.radius * 0.65, b.y - b.radius * 0.65, b.radius * 1.3, b.radius * 1.3);
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            const px = b.x + Math.cos(ang) * b.radius * 0.92;
            const py = b.y + Math.sin(ang) * b.radius * 0.92;
            g.fillStyle(i % 2 === 0 ? 0xf472b6 : 0x38bdf8, b.alpha * 0.95);
            g.fillRect(px - 6, py - 6, 12, 12);
          }
        } else if (b.type === 'digital_star_fx') {
          // Pink-blue digital star impact
          const pts: Phaser.Math.Vector2[] = [];
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4 - Math.PI / 2;
            const rr = i % 2 === 0 ? b.radius * 1.05 : b.radius * 0.36;
            pts.push(new Phaser.Math.Vector2(b.x + Math.cos(ang) * rr, b.y + Math.sin(ang) * rr));
          }
          g.fillStyle(0x22d3ee, b.alpha * 0.42);
          g.fillPoints(pts, true);
          g.lineStyle(3.5, 0xf472b6, b.alpha);
          g.strokePoints(pts, true);
        } else if (b.type === 'yandere_slash_fx') {
          // Crimson-pink corrupted digital slash (non-graphic)
          g.fillStyle(0x881337, b.alpha * 0.36);
          g.fillCircle(b.x, b.y, b.radius * 0.78);
          g.lineStyle(5, 0xe11d48, b.alpha);
          g.strokeLineShape(
            new Phaser.Geom.Line(
              b.x - b.radius * 0.9,
              b.y - b.radius * 0.65,
              b.x + b.radius * 0.9,
              b.y + b.radius * 0.65
            )
          );
          g.lineStyle(3, 0xf472b6, b.alpha * 0.92);
          g.strokeLineShape(
            new Phaser.Geom.Line(
              b.x - b.radius * 0.75,
              b.y + b.radius * 0.6,
              b.x + b.radius * 0.75,
              b.y - b.radius * 0.6
            )
          );
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3 + 0.3;
            g.fillStyle(i % 2 === 0 ? 0xe11d48 : 0xfb7185, b.alpha * 0.9);
            g.fillRect(
              b.x + Math.cos(ang) * b.radius * 0.85 - 5,
              b.y + Math.sin(ang) * b.radius * 0.85 - 5,
              10,
              10
            );
          }
        } else if (b.type === 'yandere_ultimate_fx') {
          // Love Me Forever: crimson-pink digital corruption burst (non-graphic, no blood/gore)
          g.fillStyle(0x2a0616, b.alpha * 0.68);
          g.fillCircle(b.x, b.y, b.radius * 1.18);
          g.fillStyle(0xe11d48, b.alpha * 0.45);
          g.fillCircle(b.x, b.y, b.radius * 0.82);
          g.lineStyle(7, 0xf43f5e, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.95);
          g.lineStyle(3.5, 0x22d3ee, b.alpha * 0.82);
          g.strokeRect(b.x - b.radius * 0.72, b.y - b.radius * 0.72, b.radius * 1.44, b.radius * 1.44);
          for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            const px = b.x + Math.cos(ang) * b.radius * 1.06;
            const py = b.y + Math.sin(ang) * b.radius * 1.06;
            g.fillStyle(i % 3 === 0 ? 0xfda4af : i % 3 === 1 ? 0xe11d48 : 0x22d3ee, b.alpha * 0.95);
            g.fillRect(px - 7, py - 7, 14, 14);
          }
        } else if (b.type === 'infernal_burst_fx') {
          // Red-and-black Infernal Energy burst
          g.fillStyle(0x180508, b.alpha * 0.45);
          g.fillCircle(b.x, b.y, b.radius * 0.96);
          g.fillStyle(0xdc2626, b.alpha * 0.36);
          g.fillCircle(b.x, b.y, b.radius * 0.72);
          g.lineStyle(4.5, 0xef4444, b.alpha * 0.95);
          g.strokeCircle(b.x, b.y, b.radius * 0.84);
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            g.fillStyle(i % 2 === 0 ? 0xdc2626 : 0x09090b, b.alpha * 0.9);
            g.fillCircle(
              b.x + Math.cos(ang) * b.radius * 0.9,
              b.y + Math.sin(ang) * b.radius * 0.9,
              6.5
            );
          }
        } else if (b.type === 'infernal_afterimage_fx') {
          // Visual-only crimson afterimage trail (no clones)
          for (let i = 1; i <= 3; i++) {
            const ox = b.x - b.facing * i * (22 + b.radius * 0.25);
            g.fillStyle(i === 1 ? 0xdc2626 : 0x7f1d1d, b.alpha * (0.42 - i * 0.1));
            g.fillEllipse(ox, b.y, 34, 86);
            g.lineStyle(2, 0xf87171, b.alpha * (0.5 - i * 0.12));
            g.strokeEllipse(ox, b.y, 34, 86);
          }
        } else if (b.type === 'demonic_ultimate_fx') {
          // Hell's Final Encore: massive red-and-black Infernal explosion
          g.fillStyle(0x140307, b.alpha * 0.74);
          g.fillCircle(b.x, b.y, b.radius * 1.24);
          g.fillStyle(0xdc2626, b.alpha * 0.5);
          g.fillCircle(b.x, b.y, b.radius * 0.86);
          g.fillStyle(0xf87171, b.alpha * 0.42);
          g.fillCircle(b.x, b.y, b.radius * 0.42);
          g.lineStyle(7, 0xef4444, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 0.98);
          g.lineStyle(3.5, 0x09090b, b.alpha * 0.92);
          g.strokeCircle(b.x, b.y, b.radius * 0.76);
          for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            const px = b.x + Math.cos(ang) * b.radius * 1.08;
            const py = b.y + Math.sin(ang) * b.radius * 1.08;
            g.fillStyle(i % 2 === 0 ? 0xf87171 : 0x991b1b, b.alpha * 0.92);
            g.fillCircle(px, py, 8);
          }
        } else if (b.type === 'sonic_burst_fx') {
          // Sonic Energy shockwave burst (form-colored via b.color)
          g.fillStyle(b.color, b.alpha * 0.28);
          g.fillCircle(b.x, b.y, b.radius * 0.92);
          g.lineStyle(5, b.color, b.alpha * 0.96);
          g.strokeCircle(b.x, b.y, b.radius * 0.82);
          g.lineStyle(2.5, 0xffffff, b.alpha * 0.88);
          g.strokeCircle(b.x, b.y, b.radius * 0.56);
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3;
            g.lineStyle(2.5, b.color, b.alpha * 0.9);
            g.strokeLineShape(
              new Phaser.Geom.Line(
                b.x + Math.cos(ang) * b.radius * 0.55,
                b.y + Math.sin(ang) * b.radius * 0.55,
                b.x + Math.cos(ang) * b.radius * 1.02,
                b.y + Math.sin(ang) * b.radius * 1.02
              )
            );
          }
        } else if (b.type === 'sonic_afterimage_fx') {
          // Visual-only sonic speed afterimages (no clones)
          for (let i = 1; i <= 3; i++) {
            const ox = b.x - b.facing * i * (22 + b.radius * 0.24);
            g.fillStyle(b.color, b.alpha * (0.4 - i * 0.1));
            g.fillEllipse(ox, b.y, 32, 82);
            g.lineStyle(2, 0xffffff, b.alpha * (0.45 - i * 0.11));
            g.strokeEllipse(ox, b.y, 32, 82);
          }
        } else if (b.type === 'boyfriend_ultimate_fx') {
          // Final Form Beatdown: massive concentric sonic detonation wave
          g.fillStyle(0x0b1120, b.alpha * 0.55);
          g.fillCircle(b.x, b.y, b.radius * 1.2);
          g.fillStyle(b.color, b.alpha * 0.44);
          g.fillCircle(b.x, b.y, b.radius * 0.88);
          g.fillStyle(0xffffff, b.alpha * 0.36);
          g.fillCircle(b.x, b.y, b.radius * 0.38);
          g.lineStyle(7, b.color, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 1.02);
          g.lineStyle(3.5, 0xffffff, b.alpha * 0.92);
          g.strokeCircle(b.x, b.y, b.radius * 0.72);
          for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            const r1 = b.radius * 0.62;
            const r2 = b.radius * 1.14;
            g.lineStyle(i % 2 === 0 ? 4 : 2.5, i % 2 === 0 ? b.color : 0xffffff, b.alpha * 0.92);
            g.strokeLineShape(
              new Phaser.Geom.Line(
                b.x + Math.cos(ang) * r1,
                b.y + Math.sin(ang) * r1,
                b.x + Math.cos(ang) * r2,
                b.y + Math.sin(ang) * r2
              )
            );
          }
        } else if (b.type === 'red_blast_fx') {
          g.fillStyle(0x180408, b.alpha * 0.56);
          g.fillCircle(b.x, b.y, b.radius * 1.15);
          g.fillStyle(0xdc2626, b.alpha * 0.58);
          g.fillCircle(b.x, b.y, b.radius * 0.78);
          g.fillStyle(0xfecaca, b.alpha * 0.42);
          g.fillCircle(b.x, b.y, b.radius * 0.34);
          g.lineStyle(5, 0xef4444, b.alpha * 0.95);
          g.strokeCircle(b.x, b.y, b.radius * 0.95);
        } else if (b.type === 'robert_ultimate_fx') {
          // TRUE FORM ANNIHILATION: massive crimson-black demonic Red Blast explosion
          g.fillStyle(0x090408, b.alpha * 0.65);
          g.fillCircle(b.x, b.y, b.radius * 1.24);
          g.fillStyle(0xb91c1c, b.alpha * 0.5);
          g.fillCircle(b.x, b.y, b.radius * 0.94);
          g.fillStyle(0xef4444, b.alpha * 0.52);
          g.fillCircle(b.x, b.y, b.radius * 0.62);
          g.fillStyle(0xfecaca, b.alpha * 0.42);
          g.fillCircle(b.x, b.y, b.radius * 0.32);
          g.lineStyle(8, 0xef4444, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 1.04);
          g.lineStyle(4, 0xfecaca, b.alpha * 0.92);
          g.strokeCircle(b.x, b.y, b.radius * 0.72);
          for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            const r1 = b.radius * 0.58;
            const r2 = b.radius * 1.18;
            g.lineStyle(i % 2 === 0 ? 4.5 : 2.5, i % 2 === 0 ? 0xef4444 : 0x09090b, b.alpha * 0.94);
            g.strokeLineShape(
              new Phaser.Geom.Line(
                b.x + Math.cos(ang) * r1,
                b.y + Math.sin(ang) * r1,
                b.x + Math.cos(ang) * r2,
                b.y + Math.sin(ang) * r2
              )
            );
          }
        } else if (b.type === 'green_blast_fx') {
          g.fillStyle(0x052e16, b.alpha * 0.58);
          g.fillCircle(b.x, b.y, b.radius * 1.15);
          g.fillStyle(0x16a34a, b.alpha * 0.58);
          g.fillCircle(b.x, b.y, b.radius * 0.78);
          g.fillStyle(0xdcfce7, b.alpha * 0.44);
          g.fillCircle(b.x, b.y, b.radius * 0.34);
          g.lineStyle(5, 0x4ade80, b.alpha * 0.95);
          g.strokeCircle(b.x, b.y, b.radius * 0.95);
        } else if (b.type === 'mitori_ultimate_fx') {
          // Green Psycho Rampage & TRUE FORM ANNIHILATION green energy burst
          g.fillStyle(0x031109, b.alpha * 0.66);
          g.fillCircle(b.x, b.y, b.radius * 1.24);
          g.fillStyle(0x15803d, b.alpha * 0.5);
          g.fillCircle(b.x, b.y, b.radius * 0.94);
          g.fillStyle(0x4ade80, b.alpha * 0.52);
          g.fillCircle(b.x, b.y, b.radius * 0.62);
          g.fillStyle(0xdcfce7, b.alpha * 0.44);
          g.fillCircle(b.x, b.y, b.radius * 0.32);
          g.lineStyle(8, 0x22c55e, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 1.04);
          g.lineStyle(4, 0xdcfce7, b.alpha * 0.92);
          g.strokeCircle(b.x, b.y, b.radius * 0.72);
          for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            const r1 = b.radius * 0.58;
            const r2 = b.radius * 1.18;
            g.lineStyle(i % 2 === 0 ? 4.5 : 2.5, i % 2 === 0 ? 0x4ade80 : 0x581c87, b.alpha * 0.94);
            g.strokeLineShape(
              new Phaser.Geom.Line(
                b.x + Math.cos(ang) * r1,
                b.y + Math.sin(ang) * r1,
                b.x + Math.cos(ang) * r2,
                b.y + Math.sin(ang) * r2
              )
            );
          }
        } else if (b.type === 'golden_electric_fx') {
          g.fillStyle(0x422006, b.alpha * 0.45);
          g.fillCircle(b.x, b.y, b.radius * 1.1);
          g.fillStyle(0xfacc15, b.alpha * 0.56);
          g.fillCircle(b.x, b.y, b.radius * 0.72);
          g.fillStyle(0xfefce8, b.alpha * 0.5);
          g.fillCircle(b.x, b.y, b.radius * 0.32);
          g.lineStyle(5, 0xfde047, b.alpha * 0.96);
          g.strokeCircle(b.x, b.y, b.radius * 0.95);
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3 + this.simTimeSec * 4;
            const r1 = b.radius * 0.42;
            const r2 = b.radius * 1.12;
            const midAng = ang + 0.22;
            g.lineStyle(3, 0xfef08a, b.alpha * 0.94);
            g.beginPath();
            g.moveTo(b.x + Math.cos(ang) * r1, b.y + Math.sin(ang) * r1);
            g.lineTo(b.x + Math.cos(midAng) * ((r1 + r2) * 0.52), b.y + Math.sin(midAng) * ((r1 + r2) * 0.52));
            g.lineTo(b.x + Math.cos(ang) * r2, b.y + Math.sin(ang) * r2);
            g.strokePath();
          }
        } else if (b.type === 'dillaw_ultimate_fx') {
          // Golden Crew's Final Judgment / Yellow Crew's Final Stand golden lightning burst
          g.fillStyle(0x2d1b00, b.alpha * 0.62);
          g.fillCircle(b.x, b.y, b.radius * 1.24);
          g.fillStyle(0xeab308, b.alpha * 0.54);
          g.fillCircle(b.x, b.y, b.radius * 0.92);
          g.fillStyle(0xfde047, b.alpha * 0.56);
          g.fillCircle(b.x, b.y, b.radius * 0.6);
          g.fillStyle(0xfefce8, b.alpha * 0.54);
          g.fillCircle(b.x, b.y, b.radius * 0.34);
          g.lineStyle(8, 0xfacc15, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 1.04);
          g.lineStyle(4, 0xfefce8, b.alpha * 0.94);
          g.strokeCircle(b.x, b.y, b.radius * 0.72);
          for (let i = 0; i < 10; i++) {
            const ang = (i * Math.PI) / 5;
            const r1 = b.radius * 0.48;
            const r2 = b.radius * 1.22;
            const midAng = ang + (i % 2 === 0 ? 0.16 : -0.16);
            g.lineStyle(i % 2 === 0 ? 4.5 : 3, i % 2 === 0 ? 0xfef08a : 0xf59e0b, b.alpha * 0.96);
            g.beginPath();
            g.moveTo(b.x + Math.cos(ang) * r1, b.y + Math.sin(ang) * r1);
            g.lineTo(b.x + Math.cos(midAng) * ((r1 + r2) * 0.5), b.y + Math.sin(midAng) * ((r1 + r2) * 0.5));
            g.lineTo(b.x + Math.cos(ang) * r2, b.y + Math.sin(ang) * r2);
            g.strokePath();
          }
        } else if (b.type === 'yangire_fx') {
          // Dark-rose shadow bloom + sweeping curved crescent slash ribbons + scattering crimson petals (no lightning!)
          g.fillStyle(0x4c0519, b.alpha * 0.44);
          g.fillCircle(b.x, b.y, b.radius * 0.96);
          g.fillStyle(0x9f1239, b.alpha * 0.3);
          g.fillCircle(b.x, b.y, b.radius * 0.62);
          for (let r = 0; r < 3; r++) {
            const start = r * 2.09 + this.simTimeSec * 2.4;
            g.lineStyle(r === 0 ? 5.5 : 3.5, r % 2 === 0 ? 0xfb7185 : 0xbe123c, b.alpha * 0.92);
            g.beginPath();
            g.arc(b.x, b.y, b.radius * (0.64 + r * 0.16), start, start + 1.45);
            g.strokePath();
          }
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI * 2) / 8 + this.simTimeSec * 1.4;
            const dist = b.radius * (0.55 + (i % 3) * 0.22);
            const px = b.x + Math.cos(ang) * dist;
            const py = b.y + Math.sin(ang) * dist;
            g.fillStyle(i % 2 === 0 ? 0xfecdd3 : 0xf43f5e, b.alpha * 0.92);
            g.fillEllipse(px, py, 11, 5);
          }
        } else if (b.type === 'pinku_ultimate_fx') {
          // Rose-petal vortex ring + layered curved crescent ribbons + luminous blossom flash (no lightning!)
          const isCrim = b.color === 0xdc2626;
          g.fillStyle(isCrim ? 0x2d0610 : 0x4a0424, b.alpha * 0.6);
          g.fillCircle(b.x, b.y, b.radius * 1.24);
          g.fillStyle(isCrim ? 0x9f1239 : 0xdb2777, b.alpha * 0.48);
          g.fillCircle(b.x, b.y, b.radius * 0.88);
          g.fillStyle(0xfff1f2, b.alpha * 0.56);
          g.fillCircle(b.x, b.y, b.radius * 0.34);
          for (let r = 0; r < 4; r++) {
            const start = r * 1.57 + this.simTimeSec * (r % 2 === 0 ? 2.6 : -2.1);
            g.lineStyle(r % 2 === 0 ? 6.5 : 4, r % 2 === 0 ? (isCrim ? 0xf43f5e : 0xf472b6) : 0xfce7f3, b.alpha * 0.94);
            g.beginPath();
            g.arc(b.x, b.y, b.radius * (0.58 + r * 0.16), start, start + 1.65);
            g.strokePath();
          }
          for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI * 2) / 12 + this.simTimeSec * 1.8;
            const dist = b.radius * (0.6 + (i % 2) * 0.48);
            const px = b.x + Math.cos(ang) * dist;
            const py = b.y + Math.sin(ang) * dist;
            g.fillStyle(i % 3 === 0 ? 0xfff1f2 : i % 2 === 0 ? 0xfda4af : (isCrim ? 0xbe123c : 0xec4899), b.alpha * 0.95);
            g.fillEllipse(px, py, 14, 6.5);
          }
        } else if (b.type === 'genocide_fx') {
          // Billowing dark void smoke puffs + cold ash shockwave ring + sharp fracture crack lines (no lightning!)
          g.fillStyle(0x09090b, b.alpha * 0.62);
          g.fillCircle(b.x, b.y, b.radius * 1.05);
          for (let s = 0; s < 6; s++) {
            const ang = (s * Math.PI) / 3 + this.simTimeSec * 0.8;
            g.fillStyle(s % 2 === 0 ? 0x09090b : 0x27272a, b.alpha * 0.62);
            g.fillCircle(b.x + Math.cos(ang) * b.radius * 0.52, b.y + Math.sin(ang) * b.radius * 0.48, b.radius * 0.34);
          }
          g.lineStyle(5, 0x52525b, b.alpha * 0.9);
          g.strokeCircle(b.x, b.y, b.radius * 0.96);
          for (let c = 0; c < 5; c++) {
            const ang = (c * Math.PI * 2) / 5 + 0.15;
            g.lineStyle(2.8, 0xa1a1aa, b.alpha * 0.86);
            g.beginPath();
            g.moveTo(b.x + Math.cos(ang) * b.radius * 0.25, b.y + Math.sin(ang) * b.radius * 0.25);
            g.lineTo(b.x + Math.cos(ang + 0.08) * b.radius * 0.72, b.y + Math.sin(ang + 0.08) * b.radius * 0.72);
            g.lineTo(b.x + Math.cos(ang - 0.06) * b.radius * 1.18, b.y + Math.sin(ang - 0.06) * b.radius * 1.18);
            g.strokePath();
          }
        } else if (b.type === 'tabi_ultimate_fx') {
          // Heavy abyssal crater shockwave rings + billowing dark smoke clouds + scattering cinders (no lightning!)
          const isVoid = b.color === 0x18181b;
          g.fillStyle(0x09090b, b.alpha * (isVoid ? 0.82 : 0.62));
          g.fillCircle(b.x, b.y, b.radius * 1.24);
          for (let s = 0; s < 8; s++) {
            const ang = (s * Math.PI) / 4 + this.simTimeSec * 0.6;
            g.fillStyle(s % 2 === 0 ? 0x18181b : (isVoid ? 0x27272a : 0x334155), b.alpha * 0.62);
            g.fillCircle(b.x + Math.cos(ang) * b.radius * 0.62, b.y + Math.sin(ang) * b.radius * 0.56, b.radius * 0.36);
          }
          g.lineStyle(8, isVoid ? 0x18181b : 0x64748b, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius * 1.06);
          g.lineStyle(3.2, 0xd4d4d8, b.alpha * 0.88);
          g.strokeCircle(b.x, b.y, b.radius * 0.78);
          for (let c = 0; c < 8; c++) {
            const ang = (c * Math.PI) / 4 + 0.1;
            const d = b.radius * (0.48 + (c % 2) * 0.58);
            g.lineStyle(2.6, c % 2 === 0 ? 0x09090b : 0xa1a1aa, b.alpha * 0.92);
            g.beginPath();
            g.moveTo(b.x + Math.cos(ang) * b.radius * 0.3, b.y + Math.sin(ang) * b.radius * 0.3);
            g.lineTo(b.x + Math.cos(ang + 0.06) * (d * 0.8), b.y + Math.sin(ang + 0.06) * (d * 0.8));
            g.lineTo(b.x + Math.cos(ang - 0.04) * d * 1.15, b.y + Math.sin(ang - 0.04) * d * 1.15);
            g.strokePath();
            g.fillStyle(0xe4e4e7, b.alpha * 0.86);
            g.fillRect(b.x + Math.cos(ang + 0.25) * b.radius * 0.95 - 3, b.y + Math.sin(ang + 0.25) * b.radius * 0.95 - 3, 6, 6);
          }
        } else if (b.type === 'void_glitch_fx') {
          // Screen Demon VHS scanline tear bars + broken digital frame + floating pixel shards
          const accent = b.color;
          g.fillStyle(0x09090b, b.alpha * 0.56);
          g.fillRect(b.x - b.radius * 1.15, b.y - b.radius * 0.72, b.radius * 2.3, b.radius * 1.44);
          g.lineStyle(4, accent, b.alpha * 0.95);
          g.strokeRect(b.x - b.radius * 1.0, b.y - b.radius * 0.65, b.radius * 2.0, b.radius * 1.3);
          for (let s = 0; s < 6; s++) {
            const sy = b.y - b.radius * 0.72 + (s / 5) * b.radius * 1.44;
            const shift = Math.sin(this.simTimeSec * 42 + s * 2.7) * 18;
            g.fillStyle(s % 3 === 0 ? 0xffffff : accent, b.alpha * 0.82);
            g.fillRect(b.x - b.radius * 1.2 + shift, sy - 2.2, b.radius * 2.4, 4.4);
          }
          for (let q = 0; q < 6; q++) {
            const ang = (q * Math.PI) / 3 + this.simTimeSec * 3.0;
            const qx = b.x + Math.cos(ang) * b.radius * 1.08;
            const qy = b.y + Math.sin(ang) * b.radius * 0.85;
            g.fillStyle(q % 2 === 0 ? 0x09090b : 0xffffff, b.alpha * 0.9);
            g.fillRect(qx - 5, qy - 5, 10, 10);
          }
        } else if (b.type === 'agoti_ultimate_fx') {
          // Total Void: shattered screen frame vortex + heavy VHS static tear bars + exploding digital grid shards
          const accent = b.color;
          g.fillStyle(0x09090b, b.alpha * 0.82);
          g.fillCircle(b.x, b.y, b.radius * 1.22);
          g.lineStyle(9, accent, b.alpha * 0.96);
          g.strokeCircle(b.x, b.y, b.radius * 1.04);
          g.lineStyle(3.4, 0xffffff, b.alpha * 0.92);
          g.strokeRect(b.x - b.radius * 0.86, b.y - b.radius * 0.62, b.radius * 1.72, b.radius * 1.24);
          for (let s = 0; s < 10; s++) {
            const sy = b.y - b.radius * 0.9 + (s / 9) * b.radius * 1.8;
            const shift = Math.sin(this.simTimeSec * 48 + s * 3.1) * 28;
            g.fillStyle(s % 3 === 0 ? 0xffffff : s % 2 === 0 ? accent : 0x18181b, b.alpha * 0.84);
            g.fillRect(b.x - b.radius * 1.3 + shift, sy - 3, b.radius * 2.6, 6);
          }
          for (let q = 0; q < 10; q++) {
            const ang = (q * Math.PI * 2) / 10 + this.simTimeSec * 1.8;
            const dist = b.radius * (0.55 + (q % 3) * 0.28);
            const qx = b.x + Math.cos(ang) * dist;
            const qy = b.y + Math.sin(ang) * dist;
            g.fillStyle(q % 3 === 0 ? 0xffffff : accent, b.alpha * 0.95);
            g.fillRect(qx - 7, qy - 7, 14, 14);
          }
        } else if (b.type === 'shadow_emerald_dispersal') {
          // All 7 classic Chaos Emeralds fly outward in 7 distinct directions with colored energy trails!
          const emeraldDefs: { hex: number; dirX: number; dirY: number }[] = [
            { hex: 0x22c55e, dirX: 0, dirY: -1.0 },        // Green — up
            { hex: 0xef4444, dirX: -0.78, dirY: -0.68 },   // Red — up-left
            { hex: 0x2563eb, dirX: 0.78, dirY: -0.68 },    // Blue — up-right
            { hex: 0x22d3ee, dirX: -1.05, dirY: -0.05 },   // Cyan — left
            { hex: 0xfacc15, dirX: 1.05, dirY: -0.05 },    // Yellow — right
            { hex: 0x9333ea, dirX: -0.76, dirY: 0.56 },    // Purple — down-left
            { hex: 0xf8fafc, dirX: 0.76, dirY: 0.56 },     // White — down-right
          ];
          const progress = Math.min(1, b.radius / Math.max(1, b.maxRadius));
          const dist = 24 + progress * 255;
          for (const em of emeraldDefs) {
            const ex = b.x + em.dirX * dist;
            const ey = b.y + em.dirY * dist;
            const tx = b.x + em.dirX * Math.max(8, dist - 58);
            const ty = b.y + em.dirY * Math.max(8, dist - 58);
            // Colored energy trail
            g.lineStyle(6, em.hex, b.alpha * 0.48);
            g.strokeLineShape(new Phaser.Geom.Line(tx, ty, ex, ey));
            g.lineStyle(2.5, 0xffffff, b.alpha * 0.72);
            g.strokeLineShape(new Phaser.Geom.Line((tx + ex) * 0.5, (ty + ey) * 0.5, ex, ey));
            // Faceted Chaos Emerald glow + diamond shape
            g.fillStyle(em.hex, b.alpha * 0.34);
            g.fillCircle(ex, ey, 18);
            const emPts = [
              new Phaser.Math.Vector2(ex, ey - 11),
              new Phaser.Math.Vector2(ex + 9, ey - 3),
              new Phaser.Math.Vector2(ex + 6, ey + 9),
              new Phaser.Math.Vector2(ex - 6, ey + 9),
              new Phaser.Math.Vector2(ex - 9, ey - 3),
            ];
            g.fillStyle(em.hex, Math.min(1, b.alpha * 1.15));
            g.fillPoints(emPts, true);
            g.lineStyle(2, 0xffffff, b.alpha * 0.9);
            g.strokePoints(emPts, true);
            g.fillStyle(0xffffff, b.alpha * 0.85);
            g.fillCircle(ex - 2, ey - 4, 2.5);
          }
        } else {
          g.lineStyle(4, b.color, b.alpha);
          g.strokeCircle(b.x, b.y, b.radius);
          g.fillStyle(b.color, b.alpha * 0.3);
          g.fillCircle(b.x, b.y, b.radius * 0.55);
        }
        nextBursts.push(b);
      }
    }
    this.activeBursts = nextBursts;

    // Delayed Cosmic Rift warning zones (Exetior: Cosmic Rift / Cosmic Collapse)
    for (const rift of this.engine.cosmicRifts) {
      const progress = 1 - rift.remainingFrames / Math.max(1, rift.totalFrames);
      const pulse = Math.sin(progress * Math.PI * 10) * 6;
      const rx = rift.radius * (0.45 + 0.35 * progress) + pulse;
      const ry = rift.radius * (0.9 + 0.25 * progress);
      g.fillStyle(0x090414, 0.55 + progress * 0.35);
      g.fillEllipse(rift.x, rift.y, rx * 0.85, ry);
      g.lineStyle(rift.isExe ? 5 : 3.5, rift.isExe ? 0xe879f9 : 0x9333ea, 0.85 + progress * 0.15);
      g.strokeEllipse(rift.x, rift.y, rx, ry * 1.1);
      g.lineStyle(2, 0xf5d0fe, 0.7 + progress * 0.3);
      g.strokeCircle(rift.x, rift.y, rift.radius * (1 - progress * 0.68));
    }

    // Floating labels
    const nextTexts: typeof this.floatingTexts = [];
    for (const item of this.floatingTexts) {
      item.ttl -= dt;
      item.text.y += item.vy * dt;
      item.text.setAlpha(Math.max(0, Math.min(1, item.ttl * 1.4)));
      if (item.ttl > 0) {
        nextTexts.push(item);
      } else {
        item.text.destroy();
      }
    }
    this.floatingTexts = nextTexts;
  }

  private renderTrainingHitboxes(f1: FighterEntity, f2: FighterEntity) {
    const g = this.hitboxGraphics;
    g.clear();
    if (this.matchConfig.mode !== 'training' || !this.engine.trainingConfig.showHitboxes) {
      return;
    }

    [f1, f2].forEach((f) => {
      // Hurtbox (blue)
      g.lineStyle(2, 0x38bdf8, 0.85);
      g.strokeRect(
        f.x - f.def.width * 0.45,
        f.y - f.def.height,
        f.def.width * 0.9,
        f.def.height
      );

      // Active Hitbox (red)
      if (f.currentMove && f.currentMove.damage > 0) {
        const m = f.currentMove;
        const cx = f.x + m.hitbox.offsetX * f.facing;
        const cy = f.y + m.hitbox.offsetY;
        g.lineStyle(2, 0xef4444, 0.95);
        g.fillStyle(0xef4444, 0.18);
        g.fillRect(
          cx - m.hitbox.width * 0.5,
          cy - m.hitbox.height * 0.5,
          m.hitbox.width,
          m.hitbox.height
        );
        g.strokeRect(
          cx - m.hitbox.width * 0.5,
          cy - m.hitbox.height * 0.5,
          m.hitbox.width,
          m.hitbox.height
        );
      }
    });
  }

  private updateCamera(f1: FighterEntity, f2: FighterEntity) {
    const cam = this.cameras.main;
    const cineCfg = PROVISIONAL_BALANCE_CONFIG.cinematicPresentation;

    // Check if either fighter is performing a Super / Ultimate for cinematic camera zoom & backdrop dim
    const activeSuperFighter =
      f1.currentMove?.isUltimate || f1.animState.startsWith('super_')
        ? f1
        : f2.currentMove?.isUltimate || f2.animState.startsWith('super_')
          ? f2
          : null;

    let targetZoom = 1.0;
    let targetDim = 0;
    let focusX = (f1.x + f2.x) * 0.5;
    let focusY = 360;

    if (activeSuperFighter) {
      const isUlt = Boolean(activeSuperFighter.currentMove?.isUltimate);
      const isLv3 = activeSuperFighter.animState === 'super_3';
      targetZoom = isUlt
        ? cineCfg.ultimateZoomScale
        : isLv3
          ? cineCfg.lv3ZoomScale
          : cineCfg.superZoomScale;
      targetDim = isUlt ? cineCfg.ultimateDimAlpha : cineCfg.superDimAlpha;
      focusX = activeSuperFighter.x * 0.55 + ((f1.x + f2.x) * 0.5) * 0.45;
      focusY = 375;
    } else if (this.engine.phase === 'match_intro') {
      targetZoom = 1.08;
      focusX = (f1.x + f2.x) * 0.5;
      focusY = 375;
    } else if (
      (this.engine.phase === 'victory' || this.engine.phase === 'match_over') &&
      (this.engine.winnerSide === 1 || this.engine.winnerSide === 2)
    ) {
      const winF = this.engine.getActive(this.engine.winnerSide);
      targetZoom = 1.15;
      focusX = winF.x * 0.72 + ((f1.x + f2.x) * 0.5) * 0.28;
      focusY = 385;
    }

    this.currentCamZoom += (targetZoom - this.currentCamZoom) * 0.14;
    this.currentDimAlpha += (targetDim - this.currentDimAlpha) * 0.18;
    if (this.timeStopFlashAlpha > 0) {
      this.timeStopFlashAlpha = Math.max(0, this.timeStopFlashAlpha - 0.03);
    }

    cam.setZoom(this.currentCamZoom);

    this.backdropDimGraphics.clear();
    if (this.currentDimAlpha > 0.01) {
      this.backdropDimGraphics.fillStyle(0x05070c, this.currentDimAlpha);
      this.backdropDimGraphics.fillRect(0, 0, STAGE_BOUNDS.width, 720);
    }
    if (this.timeStopFlashAlpha > 0.01) {
      this.backdropDimGraphics.fillStyle(0x3b0764, this.timeStopFlashAlpha);
      this.backdropDimGraphics.fillRect(0, 0, STAGE_BOUNDS.width, 720);
    }

    const clampedX = Math.max(640, Math.min(STAGE_BOUNDS.width - 640, focusX));
    const shakeX =
      this.engine.screenShakeFrames > 0 ? (Math.random() - 0.5) * 14 : 0;
    const shakeY =
      this.engine.screenShakeFrames > 0 ? (Math.random() - 0.5) * 10 : 0;

    const targetX = cam.scrollX + (clampedX - 640 - cam.scrollX) * 0.16;
    const targetY = cam.scrollY + (focusY - 360 - cam.scrollY) * 0.16;
    cam.setScroll(targetX + shakeX, targetY + shakeY);
  }

  setPaused(paused: boolean) {
    if (this.engine) {
      this.engine.isPaused = paused;
      this.onHudUpdate(this.engine.getHudSnapshot());
    }
  }

  togglePaused() {
    if (this.engine) {
      this.engine.isPaused = !this.engine.isPaused;
      this.onHudUpdate(this.engine.getHudSnapshot());
    }
  }

  restartMatch() {
    if (this.engine) {
      this.engine.initMatch();
      this.engine.isPaused = false;
      this.onHudUpdate(this.engine.getHudSnapshot());
    }
  }

  updateTrainingConfig(cfg: TrainingConfig) {
    if (this.engine) {
      this.engine.trainingConfig = { ...cfg };
    }
  }

  loadTutorialLesson(cfg: TrainingConfig, spacing: 'normal' | 'close' | 'far' = 'normal') {
    if (this.engine) {
      this.engine.trainingConfig = { ...cfg };
      this.engine.resetTutorialLesson(spacing);
      this.onHudUpdate(this.engine.getHudSnapshot());
    }
  }
}
