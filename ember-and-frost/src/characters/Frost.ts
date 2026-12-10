import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { CHARACTER_COLORS } from '../config/GameConstants';
import { BaseCharacter } from './BaseCharacter';
import { CHARACTER_STATS } from './CharacterTypes';

/**
 * Frost: slower, durable, single jump, ice element.
 * Her passive Water Freezing lives in abilities/FrostWaterFreeze.ts, not here.
 */
export class Frost extends BaseCharacter {
  constructor(scene: Phaser.Scene) {
    super(scene, {
      id: 'frost',
      element: 'ice',
      stats: CHARACTER_STATS.frost,
      textureKey: ASSET_KEYS.frost,
      accentColor: CHARACTER_COLORS.frost,
    });
  }
}
