import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH } from '../config/GameConstants';
import type { HazardConfig } from './LevelTypes';

const SPIKE_HEIGHT = 24;

export class HazardManager {
  readonly group: Phaser.Physics.Arcade.StaticGroup;

  constructor(scene: Phaser.Scene, hazards: HazardConfig[]) {
    this.group = scene.physics.add.staticGroup();
    for (const hazard of hazards) {
      const spikes = scene.add
        .tileSprite(hazard.x, hazard.y - SPIKE_HEIGHT, hazard.width, SPIKE_HEIGHT, ASSET_KEYS.spikes)
        .setOrigin(0, 0)
        .setDepth(DEPTH.PICKUPS);
      this.group.add(spikes);
    }
  }
}
