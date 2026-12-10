import type { CharacterManager } from '../characters/CharacterManager';
import type { WaterManager } from '../world/WaterManager';
import { AbilityBase } from './AbilityBase';

/** Frost counts as touching a pool a few pixels above its surface, so brushing the water is enough. */
const SURFACE_TOUCH_PADDING = 4;

/**
 * Passive: Water Freezing. No key, no button.
 * Only the one pool that Frost physically overlaps is frozen; every other pool keeps its own state.
 */
export class FrostWaterFreeze extends AbilityBase {
  constructor(
    private readonly water: WaterManager,
    private readonly characters: CharacterManager,
  ) {
    super('frost');
  }

  update(_time: number, _delta: number, ownerActive: boolean): void {
    if (!ownerActive) return;
    const frost = this.characters.frost;
    const pool = this.water.findTouching(frost.arcadeBody, SURFACE_TOUCH_PADDING);
    if (pool) this.water.freeze(pool, this.characters.all);
  }
}
