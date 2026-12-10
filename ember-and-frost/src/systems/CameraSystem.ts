import Phaser from 'phaser';
import type { CharacterManager } from '../characters/CharacterManager';
import { GameEventBinder } from '../utils/GameEvents';
import type { LevelConfig } from '../world/LevelTypes';

const LOOK_AHEAD = 60;

/** Follows the active character with a little look-ahead and keeps following across character switches. */
export class CameraSystem {
  private readonly camera: Phaser.Cameras.Scene2D.Camera;
  private readonly binder: GameEventBinder;
  private lookAhead = 0;

  constructor(
    scene: Phaser.Scene,
    level: LevelConfig,
    private readonly characters: CharacterManager,
  ) {
    this.camera = scene.cameras.main;
    this.camera.setBounds(0, 0, level.width, level.height);
    this.camera.setDeadzone(60, 90);
    this.follow();
    this.camera.centerOn(characters.activeCharacter.x, characters.activeCharacter.y);

    this.binder = new GameEventBinder(scene.game.events);
    this.binder.on('active-character-changed', () => this.follow());
  }

  private follow(): void {
    this.camera.startFollow(this.characters.activeCharacter, true, 0.12, 0.12);
  }

  update(): void {
    const target = -this.characters.activeCharacter.facing * LOOK_AHEAD;
    this.lookAhead = Phaser.Math.Linear(this.lookAhead, target, 0.04);
    this.camera.setFollowOffset(this.lookAhead, 0);
  }

  destroy(): void {
    this.binder.clear();
    this.camera.stopFollow();
  }
}
