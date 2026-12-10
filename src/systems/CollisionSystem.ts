import Phaser from 'phaser';
import type { BaseCharacter } from '../characters/BaseCharacter';
import type { CharacterManager } from '../characters/CharacterManager';
import type { BaseEnemy } from '../enemies/BaseEnemy';
import type { EnemyManager } from '../enemies/EnemyManager';
import type { CollectibleManager } from '../world/CollectibleManager';
import type { WorldManager } from '../world/WorldManager';
import { emitGameEvent } from '../utils/GameEvents';
import type { CombatSystem } from './CombatSystem';

type Collidable = Phaser.Types.Physics.Arcade.ArcadeColliderType;

/** Wraps arcade colliders so each pairing is registered exactly once and cleaned up on shutdown. */
export class CollisionSystem {
  private readonly colliders: Phaser.Physics.Arcade.Collider[] = [];
  private readonly registered = new Set<string>();

  constructor(private readonly scene: Phaser.Scene) {}

  private register(key: string, create: () => Phaser.Physics.Arcade.Collider): void {
    if (this.registered.has(key)) return;
    this.registered.add(key);
    this.colliders.push(create());
  }

  private nextId = 0;
  private readonly ids = new WeakMap<object, number>();

  private idOf(target: object): number {
    let id = this.ids.get(target);
    if (id === undefined) {
      id = this.nextId++;
      this.ids.set(target, id);
    }
    return id;
  }

  /** Both characters collide with `target`. The disabled (inactive) one is ignored by arcade physics. */
  collideCharacters(characters: readonly BaseCharacter[], target: Collidable): void {
    this.register(`characters-solid-${this.idOf(target)}`, () =>
      this.scene.physics.add.collider([...characters], target),
    );
  }

  collideEnemies(enemies: Phaser.GameObjects.Group, target: Collidable): void {
    this.register(`enemies-solid-${this.idOf(target)}`, () => this.scene.physics.add.collider(enemies, target));
  }

  overlapCharacters(
    characters: readonly BaseCharacter[],
    target: Collidable,
    callback: (character: BaseCharacter, other: Phaser.GameObjects.GameObject) => void,
  ): void {
    this.register(`characters-overlap-${this.idOf(target)}`, () =>
      this.scene.physics.add.overlap([...characters], target, (a, b) =>
        callback(a as unknown as BaseCharacter, b as unknown as Phaser.GameObjects.GameObject),
      ),
    );
  }

  /** Wires every gameplay interaction for a level. */
  wireLevel(deps: {
    characters: CharacterManager;
    enemies: EnemyManager;
    world: WorldManager;
    collectibles: CollectibleManager;
    combat: CombatSystem;
  }): void {
    const { characters, enemies, world, collectibles, combat } = deps;
    const chars = characters.all;
    const solids: Collidable[] = [world.platforms.group, world.water.iceGroup];

    solids.forEach((solid) => {
      this.collideCharacters(chars, solid);
      this.collideEnemies(enemies.group, solid);
    });

    this.overlapCharacters(chars, enemies.group, (character, enemy) =>
      combat.onCharacterTouchEnemy(character, enemy as BaseEnemy, this.scene.time.now),
    );
    this.overlapCharacters(chars, world.hazards.group, (character, hazard) =>
      combat.onCharacterTouchHazard(character, (hazard as Phaser.GameObjects.TileSprite).x, this.scene.time.now),
    );
    this.overlapCharacters(chars, collectibles.group, (_character, coin) => collectibles.collect(coin));
    this.overlapCharacters(chars, world.checkpoints.group, (_character, zone) => {
      world.checkpoints.reach(zone.getData('checkpointIndex') as number);
    });
    this.overlapCharacters(chars, world.exitGroup, () => emitGameEvent(this.scene, 'level-complete', undefined));
  }

  destroy(): void {
    this.colliders.forEach((collider) => collider.destroy());
    this.colliders.length = 0;
    this.registered.clear();
  }
}
