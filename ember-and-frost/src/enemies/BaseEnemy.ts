import Phaser from 'phaser';
import { DEPTH } from '../config/GameConstants';
import { DamageInfo, knockbackDirection } from '../systems/DamageSystem';
import { Health } from '../systems/HealthSystem';
import { emitGameEvent } from '../utils/GameEvents';
import type { EnemyBehavior } from './EnemyAI';
import type { EnemyStats, EnemyTypeId } from './EnemyTypes';

const FLASH_MS = 90;
const STAGGER_MS = 260;

/**
 * Shared enemy functionality: health, damage flash, knockback, stagger and defeat.
 * Concrete enemies only supply a texture, body shape and behaviour.
 */
export abstract class BaseEnemy extends Phaser.Physics.Arcade.Sprite {
  readonly typeId: EnemyTypeId;
  readonly stats: EnemyStats;
  readonly health: Health;
  isDead = false;

  private behavior: EnemyBehavior | null = null;
  private flashUntil = 0;
  private staggerUntil = 0;

  protected constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    textureKey: string,
    typeId: EnemyTypeId,
    stats: EnemyStats,
  ) {
    super(scene, x, y, textureKey, 0);
    this.typeId = typeId;
    this.stats = stats;
    this.health = new Health(stats.maxHealth);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.ENEMIES);
    this.arcadeBody.setCollideWorldBounds(true);
  }

  get arcadeBody(): Phaser.Physics.Arcade.Body {
    return this.body as Phaser.Physics.Arcade.Body;
  }

  protected setBehavior(behavior: EnemyBehavior): void {
    this.behavior = behavior;
  }

  isStaggered(time: number): boolean {
    return time < this.staggerUntil;
  }

  tick(time: number, delta: number): void {
    if (this.isDead) return;
    if (this.flashUntil > 0 && time >= this.flashUntil) {
      this.flashUntil = 0;
      this.clearTint();
    }
    this.behavior?.update(this, time, delta);
  }

  takeDamage(info: DamageInfo, time: number): boolean {
    if (this.isDead) return false;
    const dealt = this.health.damage(info.amount, time);
    if (dealt <= 0) return false;

    this.setTintFill(0xffffff);
    this.flashUntil = time + FLASH_MS;
    this.staggerUntil = time + STAGGER_MS;
    this.arcadeBody.setVelocity(knockbackDirection(info.sourceX, this.x) * info.knockbackX, -info.knockbackY);

    emitGameEvent(this.scene, 'enemy-damaged', {
      x: this.x,
      y: this.arcadeBody.center.y,
      element: info.element,
      amount: dealt,
    });

    if (this.health.isDead) this.defeat();
    return true;
  }

  private defeat(): void {
    this.isDead = true;
    this.clearTint();
    this.arcadeBody.enable = false;
    emitGameEvent(this.scene, 'enemy-defeated', {
      x: this.x,
      y: this.arcadeBody.center.y,
      reward: this.stats.reward,
    });
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.4,
      scaleY: 0.2,
      duration: 180,
      onComplete: () => this.destroy(),
    });
  }
}
