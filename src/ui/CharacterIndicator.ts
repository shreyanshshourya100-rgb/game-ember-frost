import Phaser from 'phaser';
import { CHARACTER_COLORS, FONT_FAMILY } from '../config/GameConstants';
import type { CharacterId } from '../characters/CharacterTypes';
import { CHARACTER_STATS } from '../characters/CharacterTypes';
import { HealthBar } from './HealthBar';

const WIDTH = 270;
const HEIGHT = 80;

/** One character card: portrait, name, health bar and an active highlight. */
export class CharacterIndicator {
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly portrait: Phaser.GameObjects.Image;
  private readonly healthText: Phaser.GameObjects.Text;
  private readonly tag: Phaser.GameObjects.Text;
  private readonly bar: HealthBar;
  private isActive = false;

  constructor(
    scene: Phaser.Scene,
    private readonly x: number,
    private readonly y: number,
    private readonly id: CharacterId,
  ) {
    const color = CHARACTER_COLORS[id];
    this.panel = scene.add.graphics();
    this.portrait = scene.add.image(x + 38, y + 44, id, 0).setScale(1.05);
    scene.add
      .text(x + 80, y + 9, CHARACTER_STATS[id].displayName.toUpperCase(), {
        fontFamily: FONT_FAMILY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
      });
    this.tag = scene.add
      .text(x + WIDTH - 12, y + 11, 'ACTIVE', { fontFamily: FONT_FAMILY, fontSize: '12px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(1, 0);
    this.bar = new HealthBar(scene, x + 80, y + 40, 176, 14, color);
    this.healthText = scene.add
      .text(x + 80, y + 58, '', { fontFamily: FONT_FAMILY, fontSize: '12px', color: '#cfd6ee' });
    this.setActive(false);
  }

  setHealth(current: number, max: number): void {
    this.bar.setValue(current, max);
    this.healthText.setText(`${Math.ceil(current)} / ${max}`);
  }

  setActive(active: boolean): void {
    this.isActive = active;
    const color = CHARACTER_COLORS[this.id];
    this.panel.clear();
    this.panel.fillStyle(0x0e1424, active ? 0.88 : 0.6).fillRoundedRect(this.x, this.y, WIDTH, HEIGHT, 14);
    this.panel.lineStyle(active ? 3 : 1.5, color, active ? 1 : 0.4).strokeRoundedRect(this.x, this.y, WIDTH, HEIGHT, 14);
    this.portrait.setAlpha(active ? 1 : 0.55);
    this.tag.setVisible(active).setColor(`#${color.toString(16).padStart(6, '0')}`);
  }

  get active(): boolean {
    return this.isActive;
  }
}
