import { directionBetween, Facing } from '../utils/DirectionUtils';

export type ElementType = 'fire' | 'ice' | 'physical';

/** Everything needed to resolve one hit. Elements are carried so future combos (freeze + fire) can react to them. */
export interface DamageInfo {
  amount: number;
  element: ElementType;
  /** World x of whatever caused the hit; used to push the target away. */
  sourceX: number;
  knockbackX: number;
  knockbackY: number;
}

/** Horizontal push direction for a target hit by something at `sourceX`. */
export function knockbackDirection(sourceX: number, targetX: number): Facing {
  return directionBetween(sourceX, targetX);
}
