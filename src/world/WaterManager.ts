import Phaser from 'phaser';
import type { BaseCharacter } from '../characters/BaseCharacter';
import { emitGameEvent } from '../utils/GameEvents';
import { Box, boxesOverlap } from '../utils/MathUtils';
import type { WaterPoolConfig } from './LevelTypes';
import { WaterPool } from './WaterPool';

/** How thick the walkable ice surface is. */
const ICE_THICKNESS = 24;
const WADING_SPEED_MULTIPLIER = 0.55;

/**
 * Owns every pool. Supports any number of pools; each one is frozen only through freeze(pool),
 * which is called for exactly the pool a character is touching.
 */
export class WaterManager {
  /** Solid ice platforms created as pools freeze. Collide characters and enemies with this group. */
  readonly iceGroup: Phaser.Physics.Arcade.StaticGroup;
  private readonly pools: WaterPool[];
  private activeCharacterWasWading = false;

  constructor(private readonly scene: Phaser.Scene, configs: WaterPoolConfig[]) {
    this.iceGroup = scene.physics.add.staticGroup();
    this.pools = configs.map((config) => new WaterPool(scene, config));
  }

  update(delta: number): void {
    this.pools.forEach((pool) => pool.animate(delta));
  }

  /** Returns the unfrozen pool overlapping `box`, if any. */
  findTouching(box: Box, topPadding = 0): WaterPool | null {
    for (const pool of this.pools) {
      if (pool.isWater && boxesOverlap(box, pool.bounds, topPadding)) return pool;
    }
    return null;
  }

  /** Slows the active character while wading and announces splashes. */
  applyEnvironment(character: BaseCharacter): void {
    const pool = this.findTouching(character.arcadeBody);
    const wading = pool !== null;
    character.setEnvironmentSpeedMultiplier(wading ? WADING_SPEED_MULTIPLIER : 1);
    if (wading && !this.activeCharacterWasWading) {
      emitGameEvent(this.scene, 'water-splash', { x: character.x, y: pool.bounds.y });
    }
    this.activeCharacterWasWading = wading;
  }

  /**
   * Freezes one pool into a solid ice platform at its surface. Any character that was swimming inside
   * is lifted onto the new ice so nobody can be trapped beneath it.
   */
  freeze(pool: WaterPool, characters: readonly BaseCharacter[]): void {
    if (!pool.freeze()) return;

    const { x, y, width } = pool.bounds;
    const slab = this.scene.add.zone(x, y, width, ICE_THICKNESS).setOrigin(0, 0);
    this.iceGroup.add(slab);

    for (const character of characters) {
      if (character.isControlled && boxesOverlap(character.arcadeBody, pool.bounds) && character.arcadeBody.bottom > y) {
        character.placeFeetAt(y);
      }
    }

    emitGameEvent(this.scene, 'water-frozen', { poolId: pool.id, x, y, width });
  }
}
