import enemiesJson from '../data/enemies.json';

export type EnemyTypeId = 'slime';

export interface EnemyStats {
  maxHealth: number;
  speed: number;
  contactDamage: number;
  contactKnockback: number;
  /** Coins dropped on defeat. */
  reward: number;
}

/** Placement data for one enemy. `y` is the ground (feet) position. */
export interface EnemySpawn {
  type: EnemyTypeId;
  x: number;
  y: number;
  patrolLeft: number;
  patrolRight: number;
}

export const ENEMY_STATS: Record<EnemyTypeId, EnemyStats> = enemiesJson;
