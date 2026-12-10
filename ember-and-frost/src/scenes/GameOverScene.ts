import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS } from '../config/GameConstants';
import { SaveSystem } from '../systems/SaveSystem';
import { Backdrop } from '../world/Backdrop';
import { LevelManager } from '../world/LevelManager';

export interface GameOverData {
  victory: boolean;
  coins: number;
}

export class GameOverScene extends Phaser.Scene {
  private data0: GameOverData = { victory: false, coins: 0 };

  constructor() {
    super(SCENE_KEYS.GameOver);
  }

  init(data: Partial<GameOverData>): void {
    this.data0 = { victory: data.victory ?? false, coins: data.coins ?? 0 };
  }

  create(): void {
    const { victory, coins } = this.data0;
    new Backdrop(this, LevelManager.getDefault().background, GAME_HEIGHT);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05060f, 0.55).setOrigin(0);

    this.add.text(GAME_WIDTH / 2, 240, victory ? 'LEVEL COMPLETE' : 'DEFEATED', {
      fontFamily: FONT_FAMILY, fontSize: '88px', fontStyle: 'bold', color: victory ? '#ffe07a' : '#ff7a7a',
    }).setOrigin(0.5).setStroke('#2a1230', 10);
    this.add.text(GAME_WIDTH / 2, 350, `Coins collected: ${coins}`, { fontFamily: FONT_FAMILY, fontSize: '32px', color: '#ffffff' })
      .setOrigin(0.5).setStroke('#2a1230', 5);

    const hint = victory ? 'ENTER  Play again' : 'ENTER  Retry from last checkpoint     M  Main menu';
    const prompt = this.add.text(GAME_WIDTH / 2, 470, hint, { fontFamily: FONT_FAMILY, fontSize: '28px', color: '#ffe9c8' })
      .setOrigin(0.5).setStroke('#2a1230', 5);
    this.tweens.add({ targets: prompt, alpha: 0.5, duration: 800, yoyo: true, repeat: -1 });

    this.input.keyboard?.once('keydown-ENTER', () => this.scene.start(SCENE_KEYS.Game));
    this.input.keyboard?.once('keydown-M', () => this.scene.start(SCENE_KEYS.Menu));
    if (victory) SaveSystem.clear();
  }
}
