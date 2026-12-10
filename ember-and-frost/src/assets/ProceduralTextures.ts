import Phaser from 'phaser';
import { ASSET_KEYS as K, HERO_FRAME_COUNT, HERO_FRAME_SIZE } from './AssetKeys';

type DrawFn = (ctx: CanvasRenderingContext2D) => void;

const TAU = Math.PI * 2;

/**
 * Draws into a canvas texture once. Skipped if a texture with this key already exists,
 * which is what lets real artwork (loaded in PreloadScene) replace any placeholder.
 * When `frameWidth` is given the canvas is sliced into numbered frames 0..n-1.
 */
export function createCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: DrawFn,
  frameWidth?: number,
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  draw(texture.getContext());
  if (frameWidth) {
    const count = Math.floor(width / frameWidth);
    for (let i = 0; i < count; i++) texture.add(i, 0, i * frameWidth, 0, frameWidth, height);
  }
  texture.refresh();
}

export function generateProceduralTextures(scene: Phaser.Scene): void {
  generateHeroes(scene);
  generateEnemiesAndPickups(scene);
  generateWorldTiles(scene);
  generateWorldProps(scene);
  generateParticles(scene);
  generateBackgrounds(scene);
}

/* ------------------------------------------------------------------ */
/* Heroes                                                              */
/* ------------------------------------------------------------------ */

interface HeroStyle {
  kind: 'fire' | 'ice';
  body: [string, string];
  skin: [string, string];
  accent: string;
  accentLight: string;
  eye: string;
  outline: string;
  boot: string;
}

interface Pose {
  bob: number;
  legSwing: number;
  armSwing: number;
  armUp: number;
  tuck: number;
  lean: number;
  flicker: number;
  reach: boolean;
}

const EMBER_STYLE: HeroStyle = {
  kind: 'fire',
  body: ['#ff8a3d', '#c2381f'],
  skin: ['#ffe2bd', '#f0a877'],
  accent: '#ff5a1f',
  accentLight: '#ffe07a',
  eye: '#4a1208',
  outline: '#5a1a0c',
  boot: '#3a1a14',
};

const FROST_STYLE: HeroStyle = {
  kind: 'ice',
  body: ['#8fdcff', '#3a6fc2'],
  skin: ['#f0faff', '#b9dcf2'],
  accent: '#bff0ff',
  accentLight: '#ffffff',
  eye: '#10305a',
  outline: '#16315c',
  boot: '#1d3560',
};

function buildPoses(): Pose[] {
  const poses: Pose[] = [];
  const idleBob = [0, -0.8, -1.4, -0.6];
  for (let i = 0; i < 4; i++) {
    poses.push({
      bob: idleBob[i],
      legSwing: 0,
      armSwing: Math.sin((i * Math.PI) / 2) * 0.3,
      armUp: 0,
      tuck: 0,
      lean: 0,
      flicker: Math.sin((i * Math.PI) / 2),
      reach: false,
    });
  }
  for (let i = 0; i < 6; i++) {
    const phase = (i * Math.PI) / 3;
    poses.push({
      bob: -Math.abs(Math.cos(phase)) * 2.6,
      legSwing: Math.sin(phase),
      armSwing: -Math.sin(phase),
      armUp: 0.1,
      tuck: 0,
      lean: 2,
      flicker: Math.cos(phase),
      reach: false,
    });
  }
  poses.push({ bob: -1, legSwing: 0.2, armSwing: 0, armUp: 0.9, tuck: 0.7, lean: 1, flicker: 1, reach: false });
  poses.push({ bob: 0, legSwing: 0.6, armSwing: 0, armUp: 0.7, tuck: 0.15, lean: 1, flicker: -1, reach: false });
  poses.push({ bob: -0.5, legSwing: 0.4, armSwing: 0, armUp: 0, tuck: 0, lean: 3, flicker: 0.5, reach: true });
  return poses;
}

function limb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  color: string,
  outline: string,
): void {
  ctx.lineCap = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = width + 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawHero(ctx: CanvasRenderingContext2D, ox: number, style: HeroStyle, pose: Pose): void {
  ctx.save();
  ctx.translate(ox, 0);
  ctx.lineJoin = 'round';
  const cx = 24 + pose.lean;
  const by = pose.bob;

  // Frost's trailing scarf sits behind everything.
  if (style.kind === 'ice') {
    ctx.fillStyle = style.accent;
    ctx.strokeStyle = style.outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 6, 30 + by);
    ctx.quadraticCurveTo(cx - 18 - pose.flicker * 2, 33 + by, cx - 22, 43 + by + pose.flicker * 2);
    ctx.lineTo(cx - 14, 40 + by);
    ctx.lineTo(cx - 5, 38 + by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Back arm.
  const backHandX = cx - 8 - 3 + pose.armSwing * 4;
  const backHandY = 44 + by - pose.armUp * 16;
  limb(ctx, cx - 8, 32 + by, backHandX, backHandY, 5, style.body[1], style.outline);

  // Legs and boots.
  for (const side of [-1, 1]) {
    const swing = side * pose.legSwing;
    const hipX = cx + side * 4;
    const hipY = 44 + by;
    const footX = hipX + swing * 8 + side * pose.tuck * 3;
    const footY = 62 - Math.max(0, -swing) * 5 - pose.tuck * 9;
    limb(ctx, hipX, hipY, footX, footY - 2, 7, style.body[1], style.outline);
    ctx.fillStyle = style.boot;
    ctx.beginPath();
    ctx.ellipse(footX + 1.5, footY - 1, 5.2, 3.4, 0, 0, TAU);
    ctx.fill();
  }

  // Torso.
  const torso = ctx.createLinearGradient(cx - 10, 26 + by, cx + 10, 50 + by);
  torso.addColorStop(0, style.body[0]);
  torso.addColorStop(1, style.body[1]);
  ctx.fillStyle = torso;
  ctx.strokeStyle = style.outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, 38 + by, 10, 12, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Elemental core on the chest.
  const core = ctx.createRadialGradient(cx + 1, 38 + by, 0, cx + 1, 38 + by, 6.5);
  core.addColorStop(0, style.accentLight);
  core.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx + 1, 38 + by, 6.5, 0, TAU);
  ctx.fill();

  // Hair: flame crown or ice crystals, drawn before the head so the head overlaps their bases.
  if (style.kind === 'fire') {
    const heights = [9, 14, 19, 14, 9];
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass === 0 ? style.accent : style.accentLight;
      const scale = pass === 0 ? 1 : 0.6;
      for (let i = 0; i < 5; i++) {
        const baseX = cx - 7 + i * 4.2;
        const h = (heights[i] + pose.flicker * (i % 2 === 0 ? -2 : 2)) * scale;
        const baseY = 17 + by;
        const halfWidth = 3.6 * scale;
        ctx.beginPath();
        ctx.moveTo(baseX - halfWidth, baseY);
        ctx.quadraticCurveTo(baseX - 2, baseY - h * 0.6, baseX + (i - 2) * 0.9, baseY - h);
        ctx.quadraticCurveTo(baseX + 2, baseY - h * 0.6, baseX + halfWidth, baseY);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else {
    for (let i = 0; i < 5; i++) {
      const angle = (-90 + (i - 2) * 26) * (Math.PI / 180);
      const tipLen = i === 2 ? 27 : 21;
      const centerX = cx + 1;
      const centerY = 20 + by;
      const tipX = centerX + Math.cos(angle) * tipLen;
      const tipY = centerY + Math.sin(angle) * tipLen;
      const normal = angle + Math.PI / 2;
      const spread = 4.2;
      const grad = ctx.createLinearGradient(centerX, centerY, tipX, tipY);
      grad.addColorStop(0, '#6fc3f5');
      grad.addColorStop(1, '#f4fdff');
      ctx.fillStyle = grad;
      ctx.strokeStyle = style.outline;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(normal) * spread, centerY + Math.sin(normal) * spread);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(centerX - Math.cos(normal) * spread, centerY - Math.sin(normal) * spread);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Head and face (drawn facing right).
  const head = ctx.createLinearGradient(cx - 8, 10 + by, cx + 10, 32 + by);
  head.addColorStop(0, style.skin[0]);
  head.addColorStop(1, style.skin[1]);
  ctx.fillStyle = head;
  ctx.strokeStyle = style.outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx + 1, 22 + by, 11, 0, TAU);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx + 4.5, 21.5 + by, 2.9, 3.5, 0, 0, TAU);
  ctx.ellipse(cx + 10, 21.5 + by, 2.5, 3.3, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = style.eye;
  ctx.beginPath();
  ctx.ellipse(cx + 5.4, 22 + by, 1.6, 2.3, 0, 0, TAU);
  ctx.ellipse(cx + 10.6, 22 + by, 1.4, 2.1, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,120,120,0.45)';
  ctx.beginPath();
  ctx.arc(cx + 9, 27 + by, 2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = style.eye;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx + 7, 26.5 + by, 2.2, 0.2, Math.PI - 0.4);
  ctx.stroke();

  // Front arm and glowing hand.
  const handX = pose.reach ? cx + 23 : cx + 8 + 3 + pose.armSwing * 5;
  const handY = pose.reach ? 30 + by : 44 + by - pose.armUp * 20;
  limb(ctx, cx + 8, 32 + by, handX, handY, 5, style.body[0], style.outline);
  const glowRadius = pose.reach ? 8 : 4.5;
  const glow = ctx.createRadialGradient(handX, handY, 0, handX, handY, glowRadius);
  glow.addColorStop(0, style.accentLight);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(handX, handY, glowRadius, 0, TAU);
  ctx.fill();

  ctx.restore();
}

function generateHeroes(scene: Phaser.Scene): void {
  const { width, height } = HERO_FRAME_SIZE;
  const poses = buildPoses();
  const sheets: Array<[string, HeroStyle]> = [
    [K.ember, EMBER_STYLE],
    [K.frost, FROST_STYLE],
  ];
  for (const [key, style] of sheets) {
    createCanvasTexture(
      scene,
      key,
      width * HERO_FRAME_COUNT,
      height,
      (ctx) => poses.forEach((pose, i) => drawHero(ctx, i * width, style, pose)),
      width,
    );
  }
}

/* ------------------------------------------------------------------ */
/* Enemies and pickups                                                 */
/* ------------------------------------------------------------------ */

function drawSlime(ctx: CanvasRenderingContext2D, ox: number, squash: number): void {
  const w = 34 + squash * 6;
  const h = 24 - squash * 5;
  const cx = ox + 20;
  const base = 31;
  const grad = ctx.createLinearGradient(0, base - h, 0, base);
  grad.addColorStop(0, '#a8f58a');
  grad.addColorStop(1, '#2fa64a');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#1c6b34';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, base);
  ctx.bezierCurveTo(cx - w / 2, base - h * 1.35, cx + w / 2, base - h * 1.35, cx + w / 2, base);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(cx - 7, base - h * 0.75, 5, 3, -0.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx - 5, base - h * 0.42, 3.4, 4, 0, 0, TAU);
  ctx.ellipse(cx + 6, base - h * 0.42, 3.4, 4, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#18331f';
  ctx.beginPath();
  ctx.ellipse(cx - 4.4, base - h * 0.38, 1.6, 2.4, 0, 0, TAU);
  ctx.ellipse(cx + 6.6, base - h * 0.38, 1.6, 2.4, 0, 0, TAU);
  ctx.fill();
}

function drawCoin(ctx: CanvasRenderingContext2D, ox: number, phase: number): void {
  const ratio = Math.max(0.14, Math.abs(Math.cos(phase)));
  const grad = ctx.createLinearGradient(ox, 0, ox + 20, 20);
  grad.addColorStop(0, '#fff2a8');
  grad.addColorStop(1, '#f2a900');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#b7791f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(ox + 10, 10, 8 * ratio, 8, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  if (ratio > 0.45) {
    ctx.strokeStyle = 'rgba(183,121,31,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(ox + 10, 10, 4.5 * ratio, 4.5, 0, 0, TAU);
    ctx.stroke();
  }
}

function generateEnemiesAndPickups(scene: Phaser.Scene): void {
  createCanvasTexture(scene, K.slime, 80, 32, (ctx) => {
    drawSlime(ctx, 0, 0);
    drawSlime(ctx, 40, 1);
  }, 40);
  createCanvasTexture(scene, K.coin, 120, 20, (ctx) => {
    for (let i = 0; i < 6; i++) drawCoin(ctx, i * 20, (i * Math.PI) / 6);
  }, 20);
}

/* ------------------------------------------------------------------ */
/* Tiles                                                               */
/* ------------------------------------------------------------------ */

function drawDirt(ctx: CanvasRenderingContext2D): void {
  const grad = ctx.createLinearGradient(0, 0, 0, 32);
  grad.addColorStop(0, '#7a5338');
  grad.addColorStop(1, '#523624');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  const pebbles: Array<[number, number, number, string]> = [
    [7, 14, 2.4, '#94704f'],
    [22, 9, 1.8, '#3f2a1c'],
    [15, 24, 2.8, '#8f6a4c'],
    [26, 26, 1.6, '#3f2a1c'],
    [6, 28, 1.5, '#3f2a1c'],
  ];
  for (const [x, y, r, color] of pebbles) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
}

function generateWorldTiles(scene: Phaser.Scene): void {
  createCanvasTexture(scene, K.groundFill, 32, 32, drawDirt);

  createCanvasTexture(scene, K.groundTop, 32, 32, (ctx) => {
    drawDirt(ctx);
    const grass = ctx.createLinearGradient(0, 0, 0, 14);
    grass.addColorStop(0, '#8cf06a');
    grass.addColorStop(1, '#2f9e44');
    ctx.fillStyle = grass;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(32, 0);
    for (let x = 32; x >= 0; x -= 2) ctx.lineTo(x, 10 + Math.sin((x / 32) * Math.PI * 4) * 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(0, 0, 32, 2);
  });

  createCanvasTexture(scene, K.platformFloat, 32, 32, (ctx) => {
    const stone = ctx.createLinearGradient(0, 0, 0, 32);
    stone.addColorStop(0, '#9aa3b8');
    stone.addColorStop(1, '#596277');
    ctx.fillStyle = stone;
    ctx.fillRect(0, 0, 32, 32);
    ctx.strokeStyle = 'rgba(20,24,40,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(32, 16);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 16);
    ctx.moveTo(8, 16);
    ctx.lineTo(8, 32);
    ctx.moveTo(24, 16);
    ctx.lineTo(24, 32);
    ctx.stroke();
    ctx.fillStyle = '#4cc05a';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(32, 0);
    for (let x = 32; x >= 0; x -= 2) ctx.lineTo(x, 6 + Math.sin((x / 32) * Math.PI * 4) * 1.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 28, 32, 4);
  });

  createCanvasTexture(scene, K.iceFill, 32, 32, (ctx) => {
    const ice = ctx.createLinearGradient(0, 0, 32, 32);
    ice.addColorStop(0, '#e4faff');
    ice.addColorStop(1, '#79cdf0');
    ctx.fillStyle = ice;
    ctx.fillRect(0, 0, 32, 32);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(6, 5);
    ctx.lineTo(13, 15);
    ctx.lineTo(10, 26);
    ctx.moveTo(13, 15);
    ctx.lineTo(24, 20);
    ctx.moveTo(22, 4);
    ctx.lineTo(19, 11);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(0, 0, 32, 3);
  });

  createCanvasTexture(scene, K.waterBody, 32, 32, (ctx) => {
    ctx.fillStyle = '#2d86e0';
    ctx.fillRect(0, 0, 32, 32);
    ctx.strokeStyle = 'rgba(190,235,255,0.35)';
    ctx.lineWidth = 1.5;
    for (const baseY of [9, 25]) {
      ctx.beginPath();
      for (let x = 0; x <= 32; x += 2) {
        const y = baseY + Math.sin((x / 32) * TAU) * 2;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });

  createCanvasTexture(scene, K.waterSurface, 32, 12, (ctx) => {
    ctx.fillStyle = '#a9e4ff';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    for (let x = 0; x <= 32; x += 2) ctx.lineTo(x, 5 + Math.sin((x / 32) * TAU) * 2.5);
    ctx.lineTo(32, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x <= 32; x += 2) {
      const y = 5 + Math.sin((x / 32) * TAU) * 2.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });

  createCanvasTexture(scene, K.spikes, 32, 24, (ctx) => {
    const metal = ctx.createLinearGradient(0, 0, 0, 24);
    metal.addColorStop(0, '#ff8f6b');
    metal.addColorStop(0.35, '#d6d9e4');
    metal.addColorStop(1, '#5d6278');
    ctx.fillStyle = metal;
    ctx.strokeStyle = '#2a2d3d';
    ctx.lineWidth = 1.5;
    for (const x of [0, 16]) {
      ctx.beginPath();
      ctx.moveTo(x + 1, 24);
      ctx.lineTo(x + 8, 2);
      ctx.lineTo(x + 15, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Props: checkpoint crystal and exit portal                           */
/* ------------------------------------------------------------------ */

function drawCheckpoint(ctx: CanvasRenderingContext2D, ox: number, lit: boolean): void {
  ctx.fillStyle = '#4a4d63';
  ctx.strokeStyle = '#23253a';
  ctx.lineWidth = 1.5;
  ctx.fillRect(ox + 8, 54, 16, 10);
  ctx.strokeRect(ox + 8, 54, 16, 10);
  ctx.fillStyle = '#5c607a';
  ctx.fillRect(ox + 14, 26, 4, 28);
  if (lit) {
    const glow = ctx.createRadialGradient(ox + 16, 17, 0, ox + 16, 17, 20);
    glow.addColorStop(0, 'rgba(255,214,110,0.75)');
    glow.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ox + 16, 17, 20, 0, TAU);
    ctx.fill();
  }
  const crystal = ctx.createLinearGradient(ox + 8, 6, ox + 24, 28);
  crystal.addColorStop(0, lit ? '#fff3b0' : '#8a92b0');
  crystal.addColorStop(1, lit ? '#ff9a2a' : '#4a5070');
  ctx.fillStyle = crystal;
  ctx.beginPath();
  ctx.moveTo(ox + 16, 4);
  ctx.lineTo(ox + 24, 16);
  ctx.lineTo(ox + 16, 30);
  ctx.lineTo(ox + 8, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function generateWorldProps(scene: Phaser.Scene): void {
  createCanvasTexture(scene, K.checkpoint, 64, 64, (ctx) => {
    drawCheckpoint(ctx, 0, false);
    drawCheckpoint(ctx, 32, true);
  }, 32);

  createCanvasTexture(scene, K.exitPortal, 72, 110, (ctx) => {
    ctx.fillStyle = '#5a5470';
    ctx.strokeStyle = '#27233a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, 110);
    ctx.lineTo(2, 40);
    ctx.arc(36, 40, 34, Math.PI, 0);
    ctx.lineTo(70, 110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const inner = ctx.createRadialGradient(36, 66, 2, 36, 66, 36);
    inner.addColorStop(0, '#fff6c2');
    inner.addColorStop(0.45, '#ff9a3c');
    inner.addColorStop(1, '#6a2cc2');
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.moveTo(12, 110);
    ctx.lineTo(12, 42);
    ctx.arc(36, 42, 24, Math.PI, 0);
    ctx.lineTo(60, 110);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(36, 70, 8 + i * 8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Particles and effect sprites                                        */
/* ------------------------------------------------------------------ */

function generateParticles(scene: Phaser.Scene): void {
  createCanvasTexture(scene, K.particleSoft, 16, 16, (ctx) => {
    const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 16);
  });

  createCanvasTexture(scene, K.particleShard, 12, 12, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(11, 6);
    ctx.lineTo(6, 12);
    ctx.lineTo(1, 6);
    ctx.closePath();
    ctx.fill();
  });

  createCanvasTexture(scene, K.particleRing, 64, 64, (ctx) => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(32, 32, 27, 0, TAU);
    ctx.stroke();
  });

  createCanvasTexture(scene, K.particleSlash, 96, 64, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 96, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(20, 32, 46, -1.0, 1.0);
    ctx.arc(34, 32, 36, 1.0, -1.0, true);
    ctx.closePath();
    ctx.fill();
  });

  createCanvasTexture(scene, K.particleFlame, 24, 32, (ctx) => {
    const g = ctx.createRadialGradient(12, 22, 1, 12, 20, 15);
    g.addColorStop(0, '#fff6b8');
    g.addColorStop(0.45, '#ff9a2a');
    g.addColorStop(1, 'rgba(255,70,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(12, 1);
    ctx.quadraticCurveTo(23, 15, 20, 24);
    ctx.quadraticCurveTo(12, 34, 4, 24);
    ctx.quadraticCurveTo(1, 14, 12, 1);
    ctx.closePath();
    ctx.fill();
  });
}

/* ------------------------------------------------------------------ */
/* Parallax backgrounds (light silhouettes, tinted per level)          */
/* ------------------------------------------------------------------ */

const BG_WIDTH = 1280;

function generateBackgrounds(scene: Phaser.Scene): void {
  createCanvasTexture(scene, K.bgClouds, BG_WIDTH, 200, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 9; i++) {
      const cx = i * 142 + ((i * 53) % 60);
      const cy = 60 + ((i * 37) % 70);
      for (const offset of [-BG_WIDTH, 0, BG_WIDTH]) {
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          ctx.ellipse(cx + offset + j * 34 - 50, cy + (j % 2) * 8, 46 - j * 4, 16 + (j % 2) * 5, 0, 0, TAU);
          ctx.fill();
        }
      }
    }
  });

  createCanvasTexture(scene, K.bgFar, BG_WIDTH, 420, (ctx) => {
    const g = ctx.createLinearGradient(0, 120, 0, 420);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#bfc6dc');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 420);
    for (let x = 0; x <= BG_WIDTH; x += 8) {
      const t = (x / BG_WIDTH) * TAU;
      const y = 300 - 70 * Math.abs(Math.sin(t * 3)) - 38 * Math.sin(t * 7 + 1) - 20 * Math.sin(t * 13);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(BG_WIDTH, 420);
    ctx.closePath();
    ctx.fill();
  });

  createCanvasTexture(scene, K.bgMid, BG_WIDTH, 300, (ctx) => {
    const hillY = (x: number): number => {
      const t = (x / BG_WIDTH) * TAU;
      return 175 + 28 * Math.sin(t * 2) + 14 * Math.sin(t * 5 + 2);
    };
    const g = ctx.createLinearGradient(0, 120, 0, 300);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#a8b0c8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 300);
    for (let x = 0; x <= BG_WIDTH; x += 8) ctx.lineTo(x, hillY(x));
    ctx.lineTo(BG_WIDTH, 300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let i = 0; i < 20; i++) {
      const x = i * 64 + ((i * 29) % 24);
      const h = 36 + ((i * 13) % 5) * 8;
      const baseY = hillY(x) + 6;
      for (let tier = 0; tier < 3; tier++) {
        const tierTop = baseY - h + tier * (h / 3.4);
        const half = 8 + tier * 5;
        ctx.beginPath();
        ctx.moveTo(x, tierTop);
        ctx.lineTo(x + half, tierTop + h / 2.4);
        ctx.lineTo(x - half, tierTop + h / 2.4);
        ctx.closePath();
        ctx.fill();
      }
    }
  });

  createCanvasTexture(scene, K.bgNear, BG_WIDTH, 180, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 180);
    for (let x = 0; x <= BG_WIDTH; x += 8) {
      ctx.lineTo(x, 128 + 7 * Math.sin((x / BG_WIDTH) * TAU * 4));
    }
    ctx.lineTo(BG_WIDTH, 180);
    ctx.closePath();
    ctx.fill();
    const pillars: Array<[number, number]> = [
      [120, 74],
      [470, 112],
      [820, 62],
      [1110, 92],
    ];
    for (const [x, h] of pillars) {
      ctx.beginPath();
      ctx.moveTo(x - 13, 140);
      ctx.lineTo(x - 13, 140 - h);
      ctx.lineTo(x - 4, 140 - h - 7);
      ctx.lineTo(x + 3, 140 - h + 4);
      ctx.lineTo(x + 13, 140 - h - 2);
      ctx.lineTo(x + 13, 140);
      ctx.closePath();
      ctx.fill();
    }
  });
}
