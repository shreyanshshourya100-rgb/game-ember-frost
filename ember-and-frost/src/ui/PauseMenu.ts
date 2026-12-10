import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from '../config/GameConstants';

export interface PauseMenuActions {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

/** Pause overlay. It only reports button presses; UIScene decides what pausing means. */
export class PauseMenu {
  private readonly container: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, actions: PauseMenuActions) {
    const dim = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05060f, 0.65).setOrigin(0);
    const title = scene.add
      .text(GAME_WIDTH / 2, 250, 'PAUSED', { fontFamily: FONT_FAMILY, fontSize: '64px', fontStyle: 'bold', color: '#ffe9c8' })
      .setOrigin(0.5)
      .setStroke('#3a1a30', 8);

    const button = (label: string, y: number, handler: () => void): Phaser.GameObjects.Text =>
      scene.add
        .text(GAME_WIDTH / 2, y, label, { fontFamily: FONT_FAMILY, fontSize: '28px', color: '#ffffff' })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', function (this: Phaser.GameObjects.Text) { this.setColor('#ffb36b'); })
        .on('pointerout', function (this: Phaser.GameObjects.Text) { this.setColor('#ffffff'); })
        .on('pointerup', handler);

    this.container = scene.add.container(0, 0, [
      dim,
      title,
      button('Resume  (Esc)', 360, actions.onResume),
      button('Restart from checkpoint  (R)', 420, actions.onRestart),
      button('Main menu  (M)', 480, actions.onQuit),
    ]);
    this.container.setDepth(1000).setVisible(false);
  }

  get visible(): boolean {
    return this.container.visible;
  }

  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }
}
