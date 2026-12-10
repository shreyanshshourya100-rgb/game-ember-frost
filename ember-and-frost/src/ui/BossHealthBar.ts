import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from '../config/GameConstants';
import { HealthBar } from './HealthBar';

const WIDTH = 640;

/** Wide bar shown at the bottom of the screen during boss fights. Driven by the 'boss-health-changed' event. */
export class BossHealthBar {
  private readonly bar: HealthBar;
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    const x = (GAME_WIDTH - WIDTH) / 2;
    const y = GAME_HEIGHT - 70;
    this.bar = new HealthBar(scene, x, y, WIDTH, 20, 0xc83a4a);
    this.label = scene.add
      .text(GAME_WIDTH / 2, y - 6, '', { fontFamily: FONT_FAMILY, fontSize: '20px', fontStyle: 'bold', color: '#ffe9c8' })
      .setOrigin(0.5, 1);
    this.setVisible(false);
  }

  update(name: string, current: number, max: number, visible: boolean): void {
    this.setVisible(visible);
    this.label.setText(name);
    this.bar.setValue(current, max);
  }

  private setVisible(visible: boolean): void {
    this.bar.setVisible(visible);
    this.label.setVisible(visible);
  }
}
