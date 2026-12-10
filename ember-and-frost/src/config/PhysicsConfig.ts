import Phaser from 'phaser';
import { GRAVITY_Y } from './GameConstants';

export const PHYSICS_CONFIG: Phaser.Types.Core.PhysicsConfig = {
  default: 'arcade',
  arcade: {
    gravity: { x: 0, y: GRAVITY_Y },
    // A higher physics step rate makes fast movement far less likely to tunnel through thin platforms.
    fps: 120,
    debug: false,
  },
};
