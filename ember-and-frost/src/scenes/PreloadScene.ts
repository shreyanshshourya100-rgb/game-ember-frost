import Phaser from 'phaser';
import { registerAnimations } from '../assets/AnimationRegistry';
import { queueExternalAssets } from '../assets/AssetLoader';
import { generateProceduralTextures } from '../assets/ProceduralTextures';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS } from '../config/GameConstants';

/** Loads external files (if any), then fills in every missing texture procedurally. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.Preload);
  }

  preload(): void {
    const label = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, 'Kindling the Ashen Vale...', {
        fontFamily: FONT_FAMILY,
        fontSize: '28px',
        color: '#ffe9c8',
      })
      .setOrigin(0.5);
    const frame = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, 400, 16).setStrokeStyle(2, 0xffb36b);
    const fill = this.add.rectangle(GAME_WIDTH / 2 - 198, GAME_HEIGHT / 2 + 20, 4, 10, 0xffb36b).setOrigin(0, 0.5);
    this.load.on('progress', (value: number) => fill.setSize(Math.max(4, 396 * value), 10));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      label.destroy();
      frame.destroy();
      fill.destroy();
    });
    queueExternalAssets(this.load);
  }

  create(): void {
    generateProceduralTextures(this);
    registerAnimations(this);
    this.scene.start(SCENE_KEYS.Menu);
  }
}
