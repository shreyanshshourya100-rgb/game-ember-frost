import Phaser from 'phaser';
import { createCanvasTexture } from '../assets/ProceduralTextures';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH, GAME_HEIGHT, GAME_WIDTH } from '../config/GameConstants';
import { toCssColor } from '../utils/MathUtils';
import type { BackgroundConfig } from './LevelTypes';

interface ParallaxLayer {
  sprite: Phaser.GameObjects.TileSprite;
  factor: number;
  baseY: number;
}

/** Sky gradient, tinted parallax layers and drifting ambient particles, all fixed to the camera. */
export class Backdrop {
  private readonly layers: ParallaxLayer[] = [];
  private readonly maxScrollY: number;

  constructor(scene: Phaser.Scene, config: BackgroundConfig, levelHeight: number) {
    this.maxScrollY = Math.max(0, levelHeight - GAME_HEIGHT);

    const skyKey = `sky-${config.skyTop.toString(16)}-${config.skyBottom.toString(16)}`;
    createCanvasTexture(scene, skyKey, GAME_WIDTH, GAME_HEIGHT, (ctx) => {
      const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
      sky.addColorStop(0, toCssColor(config.skyTop));
      sky.addColorStop(1, toCssColor(config.skyBottom));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      const glow = ctx.createRadialGradient(GAME_WIDTH * 0.72, GAME_HEIGHT * 0.58, 0, GAME_WIDTH * 0.72, GAME_HEIGHT * 0.58, 340);
      glow.addColorStop(0, `${toCssColor(config.glowColor)}cc`);
      glow.addColorStop(1, `${toCssColor(config.glowColor)}00`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 70; i++) {
        const x = (i * 197) % GAME_WIDTH;
        const y = (i * 83) % (GAME_HEIGHT * 0.45);
        ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
      }
    });
    scene.add.image(0, 0, skyKey).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.BACKDROP);

    config.layers.forEach((layer, index) => {
      const height = scene.textures.getFrame(layer.texture).height;
      const baseY = GAME_HEIGHT - height + layer.offsetY;
      const sprite = scene.add
        .tileSprite(0, baseY, GAME_WIDTH, height, layer.texture)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(DEPTH.BACKDROP + 1 + index)
        .setTint(layer.tint);
      this.layers.push({ sprite, factor: layer.scrollFactor, baseY });
    });

    this.createAmbient(scene, config);
  }

  private createAmbient(scene: Phaser.Scene, config: BackgroundConfig): void {
    if (config.ambient === 'none') return;
    const rising = config.ambient === 'embers';
    scene.add
      .particles(0, rising ? GAME_HEIGHT + 10 : -10, ASSET_KEYS.particleSoft, {
        x: { min: 0, max: GAME_WIDTH },
        lifespan: { min: 5000, max: 9000 },
        speedY: rising ? { min: -55, max: -20 } : { min: 40, max: 80 },
        speedX: { min: -22, max: 22 },
        scale: { start: rising ? 0.4 : 0.3, end: 0 },
        alpha: { start: 0.85, end: 0 },
        frequency: 240,
        tint: config.ambientTint,
        blendMode: 'ADD',
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.BACKDROP + 20);
  }

  /** Call once per frame with the camera scroll. */
  update(scrollX: number, scrollY: number): void {
    for (const layer of this.layers) {
      layer.sprite.tilePositionX = scrollX * layer.factor;
      layer.sprite.y = layer.baseY + (this.maxScrollY - scrollY) * layer.factor;
    }
  }
}
