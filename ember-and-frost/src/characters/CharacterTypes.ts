import charactersJson from '../data/characters.json';
import type { Facing } from '../utils/DirectionUtils';

export type CharacterId = 'ember' | 'frost';

export interface CharacterStats {
  displayName: string;
  maxHealth: number;
  moveSpeed: number;
  acceleration: number;
  deceleration: number;
  jumpVelocity: number;
  airJumpVelocity: number;
  maxJumps: number;
  attackDamage: number;
  attackCooldownMs: number;
  attackRange: number;
  attackKnockback: number;
  invulnerabilityMs: number;
}

/** Tuning lives in data/characters.json so balance changes never touch code. */
export const CHARACTER_STATS: Record<CharacterId, CharacterStats> = charactersJson;

/** Everything that must survive a character switch so momentum and jump state carry over. */
export interface CharacterMotionState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Facing;
  jumpsUsed: number;
  airTimeMs: number;
  grounded: boolean;
}
