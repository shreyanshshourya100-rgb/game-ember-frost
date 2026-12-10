import Phaser from 'phaser';
import type { BaseCharacter } from '../characters/BaseCharacter';
import type { CharacterManager } from '../characters/CharacterManager';
import type { BaseEnemy } from '../enemies/BaseEnemy';
import type { EnemyManager } from '../enemies/EnemyManager';
import { boxesOverlap } from '../utils/MathUtils';
import type { DamageInfo } from './DamageSystem';

const ATTACK_ACTIVE_MS = 140;
const HAZARD_DAMAGE = 15;

/**
 * Lets a modifier rewrite damage before it lands. This is the extension point for the signature
 * freeze -> switch -> shatter combo: a future modifier can inspect the enemy and the element
 * without any change to the character classes. No modifiers are registered yet.
 */
export interface DamageModifier {
  apply(info: DamageInfo, enemy: BaseEnemy): DamageInfo;
}

interface ActiveAttack {
  character: BaseCharacter;
  endsAt: number;
}

/** Attack hitboxes, contact damage and hazards. Health, flashing and knockback live on the targets. */
export class CombatSystem {
  private active: ActiveAttack | null = null;
  private readonly alreadyHit = new Set<BaseEnemy>();
  private readonly hitbox = new Phaser.Geom.Rectangle();
  private readonly modifiers: DamageModifier[] = [];

  constructor(
    private readonly characters: CharacterManager,
    private readonly enemies: EnemyManager,
  ) {}

  registerDamageModifier(modifier: DamageModifier): void {
    this.modifiers.push(modifier);
  }

  playerAttack(character: BaseCharacter, time: number): void {
    if (!character.tryStartAttack(time)) return;
    this.alreadyHit.clear();
    this.active = { character, endsAt: time + ATTACK_ACTIVE_MS };
  }

  update(time: number): void {
    const attack = this.active;
    if (!attack) return;
    if (time >= attack.endsAt || this.characters.activeCharacter !== attack.character) {
      this.active = null;
      return;
    }

    const { character } = attack;
    character.getAttackHitbox(this.hitbox);

    for (const enemy of this.enemies.list) {
      if (enemy.isDead || this.alreadyHit.has(enemy)) continue;
      if (!boxesOverlap(this.hitbox, enemy.arcadeBody)) continue;
      this.alreadyHit.add(enemy);
      const stats = character.stats;
      let info: DamageInfo = {
        amount: stats.attackDamage,
        element: character.element,
        sourceX: character.x,
        knockbackX: stats.attackKnockback,
        knockbackY: 160,
      };
      for (const modifier of this.modifiers) info = modifier.apply(info, enemy);
      enemy.takeDamage(info, time);
    }
  }

  onCharacterTouchEnemy(character: BaseCharacter, enemy: BaseEnemy, time: number): void {
    if (enemy.isDead) return;
    character.takeDamage(
      {
        amount: enemy.stats.contactDamage,
        element: 'physical',
        sourceX: enemy.x,
        knockbackX: enemy.stats.contactKnockback,
        knockbackY: 300,
      },
      time,
    );
  }

  onCharacterTouchHazard(character: BaseCharacter, hazardX: number, time: number): void {
    character.takeDamage(
      { amount: HAZARD_DAMAGE, element: 'physical', sourceX: hazardX, knockbackX: 260, knockbackY: 520 },
      time,
    );
  }
}
