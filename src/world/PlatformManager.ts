import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH, TILE_SIZE } from '../config/GameConstants';
import type { PlatformConfig } from './LevelTypes';

/** Builds solid platforms: an invisible static body per block plus tiled visuals on top. */
export class PlatformManager {
  readonly group: Phaser.Physics.Arcade.StaticGroup;

  constructor(private readonly scene: Phaser.Scene, platforms: PlatformConfig[]) {
    this.group = scene.physics.add.staticGroup();
    platforms.forEach((platform) => this.createPlatform(platform));
  }

  private createPlatform(p: PlatformConfig): void {
    const body = this.scene.add.zone(p.x, p.y, p.width, p.height).setOrigin(0, 0);
    this.group.add(body);

    const addTiles = (y: number, height: number, texture: string, tint?: number): void => {
      if (height <= 0) return;
      const tiles = this.scene.add
        .tileSprite(p.x, y, p.width, height, texture)
        .setOrigin(0, 0)
        .setDepth(DEPTH.PLATFORMS);
      if (tint !== undefined) tiles.setTint(tint);
    };

    switch (p.kind) {
      case 'floating':
        addTiles(p.y, p.height, ASSET_KEYS.platformFloat);
        break;
      case 'pit-floor':
        addTiles(p.y, p.height, ASSET_KEYS.groundFill, 0x8d98b3);
        break;
      case 'ground':
        addTiles(p.y, TILE_SIZE, ASSET_KEYS.groundTop);
        addTiles(p.y + TILE_SIZE, p.height - TILE_SIZE, ASSET_KEYS.groundFill);
        break;
    }
  }
}
