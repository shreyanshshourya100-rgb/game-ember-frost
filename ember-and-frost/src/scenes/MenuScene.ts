import Phaser from 'phaser';
import { ASSET_KEYS, heroAnimKey } from '../assets/AssetKeys';
import { CHARACTER_COLORS, FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS } from '../config/GameConstants';
import { SaveSystem } from '../systems/SaveSystem';
import { Backdrop } from '../world/Backdrop';
import { LevelManager } from '../world/LevelManager';

export class MenuScene extends Phaser.Scene {
  private backdrop!: Backdrop;
  private scroll = 0;

  constructor() {
    super(SCENE_KEYS.Menu);
  }

  create(): void {
    const level = LevelManager.getDefault();
    this.backdrop = new Backdrop(this, level.background, GAME_HEIGHT);
    this.scroll = 0;

    this.add.text(GAME_WIDTH / 2 - 14, 150, 'EMBER', { fontFamily: FONT_FAMILY, fontSize: '110px', fontStyle: 'bold', color: '#ff8a3d' })
      .setOrigin(1, 0.5).setStroke('#4a1208', 12);
    this.add.text(GAME_WIDTH / 2 + 14, 150, '& FROST', { fontFamily: FONT_FAMILY, fontSize: '110px', fontStyle: 'bold', color: '#bdeeff' })
      .setOrigin(0, 0.5).setStroke('#10305a', 12);
    this.add.text(GAME_WIDTH / 2, 235, 'Two heroes. Two elements. One world.', { fontFamily: FONT_FAMILY, fontSize: '26px', color: '#ffe9c8' })
      .setOrigin(0.5).setStroke('#2a1b3e', 5);

    this.add.sprite(GAME_WIDTH / 2 - 190, 440, ASSET_KEYS.ember, 0).setScale(3.4).play(heroAnimKey('ember', 'idle'));
    this.add.sprite(GAME_WIDTH / 2 + 190, 440, ASSET_KEYS.frost, 0).setScale(3.4).setFlipX(true).play(heroAnimKey('frost', 'idle'));
    this.add.circle(GAME_WIDTH / 2 - 190, 540, 70, CHARACTER_COLORS.ember, 0.16);
    this.add.circle(GAME_WIDTH / 2 + 190, 540, 70, CHARACTER_COLORS.frost, 0.16);

    const hasSave = SaveSystem.load(level.id) !== null;
    const prompt = this.add
      .text(GAME_WIDTH / 2, 420, hasSave ? 'ENTER  Continue' : 'ENTER  Start', { fontFamily: FONT_FAMILY, fontSize: '40px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(0.5).setStroke('#2a1b3e', 6);
    this.tweens.add({ targets: prompt, alpha: 0.45, duration: 800, yoyo: true, repeat: -1 });
    if (hasSave) {
      this.add.text(GAME_WIDTH / 2, 470, 'N  New game', { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#ffe9c8' }).setOrigin(0.5).setStroke('#2a1b3e', 4);
    }
    this.add.text(GAME_WIDTH / 2, 640, 'A/D Move   Space Jump   J Attack   Q Switch character   Esc Pause', { fontFamily: FONT_FAMILY, fontSize: '18px', color: '#e8ecff' })
      .setOrigin(0.5).setStroke('#0b0d18', 4);

    const start = (newGame: boolean): void => {
      if (newGame) SaveSystem.clear();
      this.scene.start(SCENE_KEYS.Game);
    };
    this.input.keyboard?.on('keydown-ENTER', () => start(false));
    this.input.keyboard?.on('keydown-SPACE', () => start(false));
    this.input.keyboard?.on('keydown-N', () => start(true));
    this.input.once('pointerdown', () => start(false));
  }

  override update(_time: number, delta: number): void {
    this.scroll += delta * 0.03;
    this.backdrop.update(this.scroll, 0);
  }
}
