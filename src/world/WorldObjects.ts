import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH } from '../config/GameConstants';
import type { ExitConfig } from './LevelTypes';

/** Level exit: a glowing portal with a static trigger zone. */
export class LevelExit {
  readonly zone: Phaser.GameObjects.Zone;

  constructor(scene: Phaser.Scene, config: ExitConfig, group: Phaser.Physics.Arcade.StaticGroup) {
    this.zone = scene.add
      .zone(config.x - config.width / 2, config.y - config.height, config.width, config.height)
      .setOrigin(0, 0);
    group.add(this.zone);

    const portal = scene.add
      .image(config.x, config.y, ASSET_KEYS.exitPortal)
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.PICKUPS);
    scene.tweens.add({ targets: portal, alpha: 0.82, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const glow = scene.add
      .image(config.x, config.y - config.height * 0.5, ASSET_KEYS.particleSoft)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffb36b)
      .setScale(7)
      .setAlpha(0.35)
      .setDepth(DEPTH.PICKUPS - 1);
    scene.tweens.add({ targets: glow, scale: 8.5, alpha: 0.2, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}
