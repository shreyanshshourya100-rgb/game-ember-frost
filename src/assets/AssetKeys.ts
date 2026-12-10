import type { CharacterId } from '../characters/CharacterTypes';

/** Every texture key used by the game. Replace any of them by loading a file under the same key. */
export const ASSET_KEYS = {
  ember: 'ember',
  frost: 'frost',
  slime: 'slime',
  coin: 'coin',
  groundTop: 'ground-top',
  groundFill: 'ground-fill',
  platformFloat: 'platform-float',
  spikes: 'spikes',
  iceFill: 'ice-fill',
  waterBody: 'water-body',
  waterSurface: 'water-surface',
  checkpoint: 'checkpoint',
  exitPortal: 'exit-portal',
  bgClouds: 'bg-clouds',
  bgFar: 'bg-far',
  bgMid: 'bg-mid',
  bgNear: 'bg-near',
  particleSoft: 'p-soft',
  particleShard: 'p-shard',
  particleRing: 'p-ring',
  particleSlash: 'p-slash',
  particleFlame: 'p-flame',
} as const;

export const ANIM_KEYS = {
  slimeMove: 'slime-move',
  coinSpin: 'coin-spin',
} as const;

export type HeroAnimState = 'idle' | 'run' | 'jump' | 'fall' | 'attack';

/** Hero sheets are one row of 48x64 frames. */
export const HERO_FRAME_SIZE = { width: 48, height: 64 } as const;

export const HERO_ANIMATIONS: Record<
  HeroAnimState,
  { frames: number[]; frameRate: number }
> = {
  idle: { frames: [0, 1, 2, 3], frameRate: 6 },
  run: { frames: [4, 5, 6, 7, 8, 9], frameRate: 13 },
  jump: { frames: [10], frameRate: 1 },
  fall: { frames: [11], frameRate: 1 },
  attack: { frames: [12], frameRate: 1 },
};

export const HERO_FRAME_COUNT = 13;

export function heroAnimKey(id: CharacterId, state: HeroAnimState): string {
  return `${id}-${state}`;
}
