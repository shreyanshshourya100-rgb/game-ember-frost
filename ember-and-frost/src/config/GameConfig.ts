import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './GameConstants';
import { PHYSICS_CONFIG } from './PhysicsConfig';
import { BootScene } from '../scenes/BootScene';
import { PreloadScene } from '../scenes/PreloadScene';
import { MenuScene } from '../scenes/MenuScene';
import { GameScene } from '../scenes/GameScene';
import { UIScene } from '../scenes/UIScene';
import { GameOverScene } from '../scenes/GameOverScene';

export function createGameConfig(): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#120f24',
    physics: PHYSICS_CONFIG,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: { antialias: true, roundPixels: false },
    scene: [BootScene, PreloadScene, MenuScene, GameScene, UIScene, GameOverScene],
  };
}
