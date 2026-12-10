import Phaser from 'phaser';
import {
  ANIM_KEYS,
  ASSET_KEYS,
  HERO_ANIMATIONS,
  HeroAnimState,
  heroAnimKey,
} from './AssetKeys';
import type { CharacterId } from '../characters/CharacterTypes';

function frames(key: string, indices: number[]): Phaser.Types.Animations.AnimationFrame[] {
  return indices.map((frame) => ({ key, frame }));
}

/** Registers every animation once. Safe to call again after a scene restart. */
export function registerAnimations(scene: Phaser.Scene): void {
  const anims = scene.anims;
  const heroes: CharacterId[] = ['ember', 'frost'];

  for (const id of heroes) {
    for (const state of Object.keys(HERO_ANIMATIONS) as HeroAnimState[]) {
      const key = heroAnimKey(id, state);
      if (anims.exists(key)) continue;
      const def = HERO_ANIMATIONS[state];
      anims.create({ key, frames: frames(id, def.frames), frameRate: def.frameRate, repeat: -1 });
    }
  }

  if (!anims.exists(ANIM_KEYS.slimeMove)) {
    anims.create({
      key: ANIM_KEYS.slimeMove,
      frames: frames(ASSET_KEYS.slime, [0, 1]),
      frameRate: 4,
      repeat: -1,
    });
  }

  if (!anims.exists(ANIM_KEYS.coinSpin)) {
    anims.create({
      key: ANIM_KEYS.coinSpin,
      frames: frames(ASSET_KEYS.coin, [0, 1, 2, 3, 4, 5]),
      frameRate: 10,
      repeat: -1,
    });
  }
}
