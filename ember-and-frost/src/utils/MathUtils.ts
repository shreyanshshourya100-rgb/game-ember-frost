/** Moves `current` toward `target` by at most `maxDelta` without overshooting. */
export function approach(current: number, target: number, maxDelta: number): number {
  if (current < target) return Math.min(current + maxDelta, target);
  if (current > target) return Math.max(current - maxDelta, target);
  return target;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Strict AABB overlap. `topPadding` grows `b` upward, which makes "touching the surface" forgiving. */
export function boxesOverlap(a: Box, b: Box, topPadding = 0): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y - topPadding
  );
}

export function toCssColor(value: number): string {
  return `#${value.toString(16).padStart(6, '0')}`;
}
