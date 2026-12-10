import Phaser from 'phaser';

/** A rounded bar drawn with one Graphics object. Reused for characters and (wider) for bosses. */
export class HealthBar {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private ratio = 1;

  constructor(
    scene: Phaser.Scene,
    private readonly x: number,
    private readonly y: number,
    private readonly width: number,
    private readonly height: number,
    private readonly color: number,
  ) {
    this.graphics = scene.add.graphics();
    this.redraw();
  }

  setValue(current: number, max: number): void {
    this.ratio = Phaser.Math.Clamp(max > 0 ? current / max : 0, 0, 1);
    this.redraw();
  }

  setVisible(visible: boolean): void {
    this.graphics.setVisible(visible);
  }

  private redraw(): void {
    const g = this.graphics;
    const radius = this.height / 2;
    g.clear();
    g.fillStyle(0x080b14, 0.85).fillRoundedRect(this.x, this.y, this.width, this.height, radius);
    const fill = this.width * this.ratio;
    if (fill > 1) {
      const w = Math.max(this.height, fill);
      g.fillStyle(this.color, 1).fillRoundedRect(this.x, this.y, w, this.height, radius);
      g.fillStyle(0xffffff, 0.28).fillRoundedRect(this.x + 3, this.y + 2, Math.max(2, w - 6), this.height / 3, radius / 2);
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
