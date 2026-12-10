import Phaser from 'phaser';
import type { BaseEnemy } from '../BaseEnemy';
import type { EnemySpawn, EnemyTypeId } from '../EnemyTypes';
import { Slime } from './Slime';

export type EnemyFactory = (scene: Phaser.Scene, spawn: EnemySpawn) => BaseEnemy;

/** Register new enemy types here; EnemyManager itself never needs to change. */
export const ENEMY_FACTORIES: Record<EnemyTypeId, EnemyFactory> = {
  slime: (scene, spawn) => new Slime(scene, spawn),
};
