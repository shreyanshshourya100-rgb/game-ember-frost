import Phaser from 'phaser';
import { DEPTH } from '../config/GameConstants';
import type { BaseEnemy } from './BaseEnemy';
import type { EnemySpawn } from './EnemyTypes';
import { ENEMY_FACTORIES } from './types';

const BAR_WIDTH = 34;
const BAR_HEIGHT = 5;

/** Spawns enemies from the registry, ticks them and draws small health bars for wounded ones. */
export class EnemyManager {
  /** Plain group so enemy bodies keep the settings they configure themselves. */
  readonly group: Phaser.GameObjects.Group;
  private readonly enemies: BaseEnemy[] = [];
  private readonly bars: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    this.group = scene.add.group();
    this.bars = scene.add.graphics().setDepth(DEPTH.EFFECTS);
  }

  get list(): readonly BaseEnemy[] {
    return this.enemies;
  }

  spawn(spawn: EnemySpawn): BaseEnemy {
    const enemy = ENEMY_FACTORIES[spawn.type](this.scene, spawn);
    this.group.add(enemy);
    this.enemies.push(enemy);
    return enemy;
  }

  update(time: number, delta: number): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (!enemy.active) {
        this.enemies.splice(i, 1);
        continue;
      }
      enemy.tick(time, delta);
    }
    this.drawHealthBars();
  }

  private drawHealthBars(): void {
    const g = this.bars;
    g.clear();
    for (const enemy of this.enemies) {
      if (enemy.isDead || enemy.health.ratio >= 1) continue;
      const x = enemy.x - BAR_WIDTH / 2;
      const y = enemy.arcadeBody.top - 12;
      g.fillStyle(0x10131f, 0.85).fillRoundedRect(x - 1, y - 1, BAR_WIDTH + 2, BAR_HEIGHT + 2, 3);
      g.fillStyle(0xff5d5d, 1).fillRoundedRect(x, y, BAR_WIDTH * enemy.health.ratio, BAR_HEIGHT, 2);
    }
  }

  destroy(): void {
    this.enemies.length = 0;
    this.bars.destroy();
    this.group.destroy(false);
  }
}
