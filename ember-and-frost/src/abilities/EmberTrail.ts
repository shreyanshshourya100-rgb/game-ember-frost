import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import type { CharacterManager } from '../characters/CharacterManager';
import { DEPTH } from '../config/GameConstants';
import { AbilityBase } from './AbilityBase';

const POOL_SIZE = 36;
/** Ember must be moving this long before flames start to appear. */
const START_DELAY_MS = 180;
const MIN_SPEED = 45;
const SPAWN_INTERVAL_MS = 42;
const MIN_LIFE_MS = 380;
const MAX_LIFE_MS = 540;
const PALETTE_STEPS = 14;

interface Flame {
  sprite: Phaser.GameObjects.Image;
  life: number;
  maxLife: number;
  baseScale: number;
}

/**
 * Passive: Flame Trail. No key, no button.
 * Flames come from a fixed pool of pre-built images that are recycled, so the trail never allocates
 * or leaves permanent objects behind. Each flame shrinks, rises, cools from yellow to red and fades.
 */
export class EmberTrail extends AbilityBase {
  private readonly flames: Flame[] = [];
  private readonly palette: number[] = [];
  private nextIndex = 0;
  private movingMs = 0;
  private spawnTimerMs = 0;

  constructor(scene: Phaser.Scene, private readonly characters: CharacterManager) {
    super('ember');
    for (let i = 0; i < POOL_SIZE; i++) {
      const sprite = scene.add
        .image(0, 0, ASSET_KEYS.particleFlame)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(DEPTH.TRAIL)
        .setVisible(false)
        .setActive(false);
      this.flames.push({ sprite, life: 0, maxLife: 1, baseScale: 1 });
    }
    this.buildPalette();
  }

  update(_time: number, delta: number, ownerActive: boolean): void {
    if (ownerActive) this.trySpawn(delta);
    else this.movingMs = 0;
    this.updateFlames(delta);
  }

  private trySpawn(delta: number): void {
    const ember = this.characters.ember;
    const body = ember.arcadeBody;
    const vx = body.velocity.x;

    if (Math.abs(vx) < MIN_SPEED) {
      this.movingMs = 0;
      return;
    }
    this.movingMs += delta;
    if (this.movingMs < START_DELAY_MS) return;

    this.spawnTimerMs -= delta;
    if (this.spawnTimerMs > 0) return;
    this.spawnTimerMs = SPAWN_INTERVAL_MS;

    const direction = Math.sign(vx);
    const flame = this.flames[this.nextIndex];
    this.nextIndex = (this.nextIndex + 1) % POOL_SIZE;

    flame.maxLife = Phaser.Math.Between(MIN_LIFE_MS, MAX_LIFE_MS);
    flame.life = flame.maxLife;
    flame.baseScale = Phaser.Math.FloatBetween(0.8, 1.25);
    flame.sprite
      .setPosition(
        ember.x - direction * 14 + Phaser.Math.FloatBetween(-3, 3),
        body.bottom - 9 + Phaser.Math.FloatBetween(-4, 3),
      )
      .setFlipX(direction < 0)
      .setVisible(true)
      .setActive(true);
  }

  private updateFlames(delta: number): void {
    const dt = delta / 1000;
    for (const flame of this.flames) {
      if (!flame.sprite.active) continue;
      flame.life -= delta;
      if (flame.life <= 0) {
        flame.sprite.setVisible(false).setActive(false);
        continue;
      }
      const remaining = flame.life / flame.maxLife;
      const age = 1 - remaining;
      flame.sprite.y -= 24 * dt;
      flame.sprite.setAlpha(remaining * 0.95);
      flame.sprite.setScale(flame.baseScale * (0.4 + 0.6 * remaining));
      flame.sprite.setTint(this.palette[Math.min(PALETTE_STEPS - 1, Math.floor(age * PALETTE_STEPS))]);
    }
  }

  /** Pre-computes the yellow -> orange -> red colour ramp once. */
  private buildPalette(): void {
    const stops = [0xfff2a8, 0xffa83a, 0xff4a1a, 0xb02010].map((c) => Phaser.Display.Color.IntegerToColor(c));
    const segments = stops.length - 1;
    for (let i = 0; i < PALETTE_STEPS; i++) {
      const t = (i / (PALETTE_STEPS - 1)) * segments;
      const segment = Math.min(segments - 1, Math.floor(t));
      const local = t - segment;
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(stops[segment], stops[segment + 1], 100, local * 100);
      this.palette.push(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
    }
  }

  override destroy(): void {
    this.flames.forEach((flame) => flame.sprite.destroy());
    this.flames.length = 0;
  }
}
