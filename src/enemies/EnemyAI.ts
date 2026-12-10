import type { BaseEnemy } from './BaseEnemy';

/** Pluggable movement/decision logic so enemy types can share or swap behaviours. */
export interface EnemyBehavior {
  update(enemy: BaseEnemy, time: number, delta: number): void;
}

/** Walks back and forth between two x positions, turning around at walls. */
export class PatrolBehavior implements EnemyBehavior {
  private direction: 1 | -1 = 1;

  constructor(
    private readonly left: number,
    private readonly right: number,
    private readonly speed: number,
  ) {}

  update(enemy: BaseEnemy, time: number): void {
    if (enemy.isStaggered(time)) return;
    const body = enemy.arcadeBody;

    if (enemy.x <= this.left || body.blocked.left) this.direction = 1;
    else if (enemy.x >= this.right || body.blocked.right) this.direction = -1;

    body.setVelocityX(this.direction * this.speed);
    enemy.setFlipX(this.direction < 0);
  }
}
