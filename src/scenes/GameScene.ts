import Phaser from 'phaser';
import { AbilityManager } from '../abilities/AbilityManager';
import { EmberTrail } from '../abilities/EmberTrail';
import { FrostWaterFreeze } from '../abilities/FrostWaterFreeze';
import { CharacterManager } from '../characters/CharacterManager';
import { SCENE_KEYS } from '../config/GameConstants';
import { ElementalEffects } from '../effects/ElementalEffects';
import { EnemyManager } from '../enemies/EnemyManager';
import { CameraSystem } from '../systems/CameraSystem';
import { CollisionSystem } from '../systems/CollisionSystem';
import { CombatSystem } from '../systems/CombatSystem';
import { InputSystem } from '../systems/InputSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { GameEventBinder, emitGameEvent } from '../utils/GameEvents';
import { CollectibleManager } from '../world/CollectibleManager';
import { DEFAULT_LEVEL_ID, LevelManager } from '../world/LevelManager';
import type { LevelConfig } from '../world/LevelTypes';
import { WorldManager } from '../world/WorldManager';

const FALL_MARGIN = 150;
const FALL_DAMAGE = 15;

/**
 * Coordinates the major systems and nothing else: build the world, create the systems, update them,
 * and handle scene-level transitions (defeat, level complete, shutdown).
 */
export class GameScene extends Phaser.Scene {
  private level!: LevelConfig;
  private world!: WorldManager;
  private characters!: CharacterManager;
  private enemies!: EnemyManager;
  private collectibles!: CollectibleManager;
  private combat!: CombatSystem;
  private collisions!: CollisionSystem;
  private abilities!: AbilityManager;
  private cameraSystem!: CameraSystem;
  private effects!: ElementalEffects;
  private inputSystem!: InputSystem;
  private binder!: GameEventBinder;
  private ending = false;

  constructor() {
    super(SCENE_KEYS.Game);
  }

  create(): void {
    this.ending = false;
    this.level = LevelManager.get(DEFAULT_LEVEL_ID);
    const save = SaveSystem.load(this.level.id);
    const checkpointIndex = save?.checkpointIndex ?? -1;

    this.physics.world.setBounds(0, 0, this.level.width, this.level.height, true, true, true, false);

    this.world = new WorldManager(this, this.level, checkpointIndex);
    this.collectibles = new CollectibleManager(this, this.level.coins, {
      coins: save?.coins ?? 0,
      collectedIds: save?.collectedCoinIds ?? [],
    });

    const spawn = this.world.checkpoints.respawnPoint;
    this.characters = new CharacterManager(this, spawn.x, spawn.y);

    this.enemies = new EnemyManager(this);
    this.level.enemies.forEach((enemy) => this.enemies.spawn(enemy));

    this.combat = new CombatSystem(this.characters, this.enemies);

    this.abilities = new AbilityManager();
    this.abilities.register(new EmberTrail(this, this.characters));
    this.abilities.register(new FrostWaterFreeze(this.world.water, this.characters));

    this.collisions = new CollisionSystem(this);
    this.collisions.wireLevel({
      characters: this.characters,
      enemies: this.enemies,
      world: this.world,
      collectibles: this.collectibles,
      combat: this.combat,
    });

    this.cameraSystem = new CameraSystem(this, this.level, this.characters);
    this.effects = new ElementalEffects(this);
    this.inputSystem = new InputSystem(this);

    this.binder = new GameEventBinder(this.game.events);
    this.binder.on('ui-ready', () => this.emitSnapshot());
    this.binder.on('player-defeated', () => this.endRun(false));
    this.binder.on('level-complete', () => this.endRun(true));
    this.binder.on('checkpoint-reached', ({ index }) => {
      SaveSystem.save({
        levelId: this.level.id,
        checkpointIndex: index,
        coins: this.collectibles.total,
        collectedCoinIds: this.collectibles.collectedCoinIds,
      });
    });

    this.cameras.main.fadeIn(350);
    this.scene.launch(SCENE_KEYS.UI);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onShutdown, this);
  }

  override update(time: number, delta: number): void {
    const input = this.ending ? this.inputSystem.idle() : this.inputSystem.poll();
    const active = this.characters.activeCharacter;

    this.world.update(delta, this.cameras.main);
    this.world.water.applyEnvironment(active);
    this.characters.tick(input, time, delta);

    const current = this.characters.activeCharacter;
    if (input.attackPressed) this.combat.playerAttack(current, time);

    this.abilities.update(time, delta, current.id);
    this.enemies.update(time, delta);
    this.combat.update(time);
    this.cameraSystem.update();
    this.checkFall(time);
  }

  private checkFall(time: number): void {
    const active = this.characters.activeCharacter;
    if (this.ending || active.y < this.level.height + FALL_MARGIN) return;
    active.takeDamage(
      { amount: FALL_DAMAGE, element: 'physical', sourceX: active.x, knockbackX: 0, knockbackY: 0 },
      time,
    );
    const point = this.world.checkpoints.respawnPoint;
    this.characters.respawnAt(point.x, point.y);
  }

  private emitSnapshot(): void {
    for (const character of this.characters.all) {
      emitGameEvent(this, 'health-changed', {
        id: character.id,
        current: character.health.current,
        max: character.health.max,
      });
    }
    emitGameEvent(this, 'active-character-changed', { id: this.characters.activeCharacter.id });
    emitGameEvent(this, 'coins-changed', { coins: this.collectibles.total });
  }

  private endRun(victory: boolean): void {
    if (this.ending) return;
    this.ending = true;
    const coins = this.collectibles.total;
    this.cameras.main.fadeOut(victory ? 700 : 600);
    this.time.delayedCall(victory ? 800 : 700, () => {
      this.scene.start(SCENE_KEYS.GameOver, { victory, coins });
    });
  }

  private onShutdown(): void {
    this.binder.clear();
    this.abilities.destroy();
    this.cameraSystem.destroy();
    this.effects.destroy();
    this.collisions.destroy();
    this.collectibles.destroy();
    this.enemies.destroy();
    this.inputSystem.destroy();
    this.scene.stop(SCENE_KEYS.UI);
  }
}
