import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH } from '../config/GameConstants';
import type { WaterPoolConfig } from './LevelTypes';

export type WaterState = 'water' | 'frozen';

/** One pool with its own independent state and visuals. Freezing one never touches another. */
export class WaterPool {
  readonly id: string;
  /** Plain rectangle used for overlap tests. */
  readonly bounds: Phaser.Geom.Rectangle;
  private currentState: WaterState = 'water';

  private readonly body: Phaser.GameObjects.TileSprite;
  private readonly surface: Phaser.GameObjects.TileSprite;
  private readonly ice: Phaser.GameObjects.TileSprite;

  constructor(private readonly scene: Phaser.Scene, config: WaterPoolConfig) {
    this.id = config.id;
    this.bounds = new Phaser.Geom.Rectangle(config.x, config.y, config.width, config.height);

    this.body = scene.add
      .tileSprite(config.x, config.y, config.width, config.height, ASSET_KEYS.waterBody)
      .setOrigin(0, 0)
      .setDepth(DEPTH.WATER)
      .setAlpha(0.6);
    this.surface = scene.add
      .tileSprite(config.x, config.y - 5, config.width, 12, ASSET_KEYS.waterSurface)
      .setOrigin(0, 0)
      .setDepth(DEPTH.WATER + 1)
      .setAlpha(0.95);
    this.ice = scene.add
      .tileSprite(config.x, config.y, config.width, config.height, ASSET_KEYS.iceFill)
      .setOrigin(0, 0)
      .setDepth(DEPTH.ICE)
      .setAlpha(0)
      .setVisible(false);
  }

  get state(): WaterState {
    return this.currentState;
  }

  get isWater(): boolean {
    return this.currentState === 'water';
  }

  animate(delta: number): void {
    if (!this.isWater) return;
    const shift = delta * 0.02;
    this.body.tilePositionX += shift;
    this.surface.tilePositionX -= shift * 1.4;
  }

  /** Switches this pool to ice and fades the ice texture in. Returns false if it was already frozen. */
  freeze(): boolean {
    if (!this.isWater) return false;
    this.currentState = 'frozen';
    this.body.setVisible(false);
    this.surface.setVisible(false);
    this.ice.setVisible(true);
    this.scene.tweens.add({ targets: this.ice, alpha: 0.96, duration: 380, ease: 'Sine.easeOut' });
    return true;
  }
}
