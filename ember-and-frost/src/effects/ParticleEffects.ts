import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH } from '../config/GameConstants';

type EmitterConfig = Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;

/**
 * A fixed set of pre-built emitters. Effects call explode() on them, so particles are recycled
 * and nothing new is allocated while playing.
 */
export class ParticleEffects {
  private readonly fire: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly ice: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly shards: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly splash: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly sparkle: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly poof: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(private readonly scene: Phaser.Scene) {
    const soft = ASSET_KEYS.particleSoft;
    this.fire = this.make(soft, {
      lifespan: { min: 300, max: 620 },
      speed: { min: 60, max: 230 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      gravityY: -90,
      color: [0xfff2a8, 0xff9a2a, 0xff4a1a],
      colorEase: 'quad.out',
      blendMode: 'ADD',
    });
    this.ice = this.make(soft, {
      lifespan: { min: 350, max: 700 },
      speed: { min: 50, max: 200 },
      scale: { start: 0.85, end: 0 },
      alpha: { start: 1, end: 0 },
      gravityY: 40,
      color: [0xffffff, 0x9be8ff, 0x4aa8ff],
      colorEase: 'quad.out',
      blendMode: 'ADD',
    });
    this.shards = this.make(ASSET_KEYS.particleShard, {
      lifespan: { min: 450, max: 900 },
      speed: { min: 90, max: 320 },
      angle: { min: 200, max: 340 },
      scale: { start: 1, end: 0.1 },
      alpha: { start: 1, end: 0 },
      rotate: { min: 0, max: 360 },
      gravityY: 700,
      tint: [0xffffff, 0xbdf1ff, 0x7fd0f5],
    });
    this.dust = this.make(soft, {
      lifespan: { min: 220, max: 420 },
      speed: { min: 20, max: 80 },
      angle: { min: 190, max: 350 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 0.55, end: 0 },
      tint: 0xd8cfc0,
    });
    this.splash = this.make(soft, {
      lifespan: { min: 300, max: 600 },
      speed: { min: 60, max: 200 },
      angle: { min: 220, max: 320 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 0.9, end: 0 },
      gravityY: 600,
      tint: 0xa9e4ff,
    });
    this.sparkle = this.make(soft, {
      lifespan: { min: 250, max: 500 },
      speed: { min: 40, max: 140 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: 0xffe07a,
      blendMode: 'ADD',
    });
    this.poof = this.make(soft, {
      lifespan: { min: 300, max: 560 },
      speed: { min: 40, max: 160 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0x9cf27a, 0x2fa64a, 0xffffff],
    });
  }

  private make(texture: string, config: EmitterConfig): Phaser.GameObjects.Particles.ParticleEmitter {
    return this.scene.add.particles(0, 0, texture, { ...config, emitting: false }).setDepth(DEPTH.EFFECTS);
  }

  fireBurst(x: number, y: number, count = 14): void {
    this.fire.explode(count, x, y);
  }

  iceBurst(x: number, y: number, count = 14): void {
    this.ice.explode(count, x, y);
  }

  iceShatter(x: number, y: number, count = 10): void {
    this.shards.explode(count, x, y);
  }

  dustPuff(x: number, y: number, count = 6): void {
    this.dust.explode(count, x, y);
  }

  waterSplash(x: number, y: number): void {
    this.splash.explode(12, x, y);
  }

  coinSparkle(x: number, y: number): void {
    this.sparkle.explode(8, x, y);
  }

  enemyPoof(x: number, y: number): void {
    this.poof.explode(16, x, y);
  }
}
