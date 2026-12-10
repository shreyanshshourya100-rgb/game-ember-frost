export type Facing = 1 | -1;

/** Direction from `fromX` toward `toX`; defaults to right when the positions match. */
export function directionBetween(fromX: number, toX: number): Facing {
  return toX < fromX ? -1 : 1;
}
