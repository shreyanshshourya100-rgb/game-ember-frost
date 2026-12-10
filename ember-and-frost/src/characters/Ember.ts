import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { CHARACTER_COLORS } from '../config/GameConstants';
import { BaseCharacter } from './BaseCharacter';
import { CHARACTER_STATS } from './CharacterTypes';

/**
 * Ember: fast, fragile, double jump, fire element.
 * Her passive Flame Trail lives in abilities/EmberTrail.ts, not here.
 */
export class Ember extends BaseCharacter {
  constructor(scene: Phaser.Scene) {
    super(scene, {
      id: 'ember',
      element: 'fire',
      stats: CHARACTER_STATS.ember,
      textureKey: ASSET_KEYS.ember,
      accentColor: CHARACTER_COLORS.ember,
    });
  }
}
