import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH } from '../config/GameConstants';
import { emitGameEvent } from '../utils/GameEvents';
import type { CheckpointConfig } from './LevelTypes';

export interface RespawnPoint {
  x: number;
  y: number;
}

export class CheckpointManager {
  /** Static trigger zones; each carries its checkpoint index in `data`. */
  readonly group: Phaser.Physics.Arcade.StaticGroup;
  private readonly crystals: Phaser.GameObjects.Image[] = [];
  private activeIndex: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly configs: CheckpointConfig[],
    private readonly spawn: RespawnPoint,
    startIndex: number,
  ) {
    this.activeIndex = startIndex;
    this.group = scene.physics.add.staticGroup();

    configs.forEach((config, index) => {
      const zone = scene.add.zone(config.x - 24, config.y - 70, 48, 70).setOrigin(0, 0);
      zone.setData('checkpointIndex', index);
      this.group.add(zone);

      const crystal = scene.add
        .image(config.x, config.y, ASSET_KEYS.checkpoint, index <= startIndex ? 1 : 0)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH.PICKUPS);
      this.crystals.push(crystal);
    });
  }

  get respawnPoint(): RespawnPoint {
    return this.activeIndex >= 0 ? this.configs[this.activeIndex] : this.spawn;
  }

  get currentIndex(): number {
    return this.activeIndex;
  }

  reach(index: number): void {
    if (index <= this.activeIndex) return;
    this.activeIndex = index;
    const config = this.configs[index];
    this.crystals[index].setFrame(1);

    const glow = this.scene.add
      .image(config.x, config.y - 48, ASSET_KEYS.particleSoft)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffd36b)
      .setDepth(DEPTH.PICKUPS + 1)
      .setScale(1);
    this.scene.tweens.add({
      targets: glow,
      scale: 6,
      alpha: 0,
      duration: 700,
      ease: 'Cubic.easeOut',
      onComplete: () => glow.destroy(),
    });

    emitGameEvent(this.scene, 'checkpoint-reached', { index });
  }
}
