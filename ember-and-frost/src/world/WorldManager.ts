import Phaser from 'phaser';
import { Backdrop } from './Backdrop';
import { CheckpointManager } from './CheckpointManager';
import { HazardManager } from './HazardManager';
import type { LevelConfig } from './LevelTypes';
import { PlatformManager } from './PlatformManager';
import { WaterManager } from './WaterManager';
import { LevelExit } from './WorldObjects';

/** Builds a whole level from its config and exposes the pieces other systems need. */
export class WorldManager {
  readonly backdrop: Backdrop;
  readonly platforms: PlatformManager;
  readonly water: WaterManager;
  readonly hazards: HazardManager;
  readonly checkpoints: CheckpointManager;
  readonly exitGroup: Phaser.Physics.Arcade.StaticGroup;
  private readonly exits: LevelExit[];

  constructor(scene: Phaser.Scene, readonly level: LevelConfig, startCheckpointIndex: number) {
    this.backdrop = new Backdrop(scene, level.background, level.height);
    this.platforms = new PlatformManager(scene, level.platforms);
    this.water = new WaterManager(scene, level.water);
    this.hazards = new HazardManager(scene, level.hazards);
    this.checkpoints = new CheckpointManager(scene, level.checkpoints, level.spawn, startCheckpointIndex);
    this.exitGroup = scene.physics.add.staticGroup();
    this.exits = level.exits.map((exit) => new LevelExit(scene, exit, this.exitGroup));
  }

  update(delta: number, camera: Phaser.Cameras.Scene2D.Camera): void {
    this.backdrop.update(camera.scrollX, camera.scrollY);
    this.water.update(delta);
  }

  get exitCount(): number {
    return this.exits.length;
  }
}
