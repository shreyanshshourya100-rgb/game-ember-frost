import Phaser from 'phaser';

/** Camera-level feedback: shake and flash. */
export class ScreenEffects {
  private readonly camera: Phaser.Cameras.Scene2D.Camera;

  constructor(scene: Phaser.Scene) {
    this.camera = scene.cameras.main;
  }

  shake(durationMs: number, intensity: number): void {
    this.camera.shake(durationMs, intensity);
  }

  flash(durationMs: number, red: number, green: number, blue: number): void {
    this.camera.flash(durationMs, red, green, blue);
  }
}
