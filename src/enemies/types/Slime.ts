import Phaser from 'phaser';
import { ANIM_KEYS, ASSET_KEYS } from '../../assets/AssetKeys';
import { PatrolBehavior } from '../EnemyAI';
import { BaseEnemy } from '../BaseEnemy';
import { ENEMY_STATS, EnemySpawn } from '../EnemyTypes';

const BODY_WIDTH = 30;
const BODY_HEIGHT = 22;
const FRAME_HEIGHT = 32;

/** Basic ground enemy that patrols a stretch of floor. */
export class Slime extends BaseEnemy {
  constructor(scene: Phaser.Scene, spawn: EnemySpawn) {
    super(scene, spawn.x, spawn.y - FRAME_HEIGHT / 2, ASSET_KEYS.slime, 'slime', ENEMY_STATS.slime);
    this.arcadeBody.setSize(BODY_WIDTH, BODY_HEIGHT, false);
    this.arcadeBody.setOffset(5, FRAME_HEIGHT - BODY_HEIGHT);
    this.setBehavior(new PatrolBehavior(spawn.patrolLeft, spawn.patrolRight, this.stats.speed));
    this.play(ANIM_KEYS.slimeMove);
  }
}
