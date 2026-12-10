import { ASSET_KEYS } from '../../assets/AssetKeys';
import type { CoinConfig, LevelConfig } from '../../world/LevelTypes';

const GROUND_Y = 680;
const WORLD_HEIGHT = 900;

function coinLine(x: number, y: number, count: number, step = 40): CoinConfig[] {
  return Array.from({ length: count }, (_, i) => ({ x: x + i * step, y }));
}

function coinArc(centerX: number, baseY: number, count: number, step: number, height: number): CoinConfig[] {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    return { x: centerX + (i - (count - 1) / 2) * step, y: baseY - Math.sin(t * Math.PI) * height };
  });
}

/**
 * World 1, level 1. Four independent pools (A-D): A and C are shallow, B is too deep for Frost to jump out of,
 * which is where the Ember/Frost switch earns its keep.
 */
export const ASHEN_VALE: LevelConfig = {
  id: 'ashen-vale',
  name: 'Ashen Vale',
  width: 4200,
  height: WORLD_HEIGHT,
  spawn: { x: 120, y: GROUND_Y },
  background: {
    skyTop: 0x2a1b5e,
    skyBottom: 0xff9a62,
    glowColor: 0xffd29a,
    ambient: 'embers',
    ambientTint: 0xffb36b,
    layers: [
      { texture: ASSET_KEYS.bgClouds, tint: 0xffc2a0, scrollFactor: 0.05, offsetY: -400 },
      { texture: ASSET_KEYS.bgFar, tint: 0x7a5199, scrollFactor: 0.12, offsetY: -150 },
      { texture: ASSET_KEYS.bgMid, tint: 0x523f86, scrollFactor: 0.25, offsetY: -125 },
      { texture: ASSET_KEYS.bgNear, tint: 0x2f2658, scrollFactor: 0.45, offsetY: -110 },
    ],
  },
  platforms: [
    { x: 0, y: GROUND_Y, width: 960, height: WORLD_HEIGHT - GROUND_Y, kind: 'ground' },
    { x: 960, y: 760, width: 192, height: 140, kind: 'pit-floor' }, // under pool A
    { x: 1152, y: GROUND_Y, width: 768, height: WORLD_HEIGHT - GROUND_Y, kind: 'ground' },
    { x: 1920, y: 840, width: 288, height: 60, kind: 'pit-floor' }, // under pool B
    { x: 2208, y: GROUND_Y, width: 792, height: WORLD_HEIGHT - GROUND_Y, kind: 'ground' },
    { x: 3000, y: 760, width: 150, height: 140, kind: 'pit-floor' }, // under pool C
    { x: 3150, y: GROUND_Y, width: 100, height: WORLD_HEIGHT - GROUND_Y, kind: 'ground' },
    { x: 3250, y: 760, width: 150, height: 140, kind: 'pit-floor' }, // under pool D
    { x: 3400, y: GROUND_Y, width: 800, height: WORLD_HEIGHT - GROUND_Y, kind: 'ground' },
    { x: 1260, y: 596, width: 128, height: 32, kind: 'floating' },
    { x: 1440, y: 520, width: 128, height: 32, kind: 'floating' },
    { x: 1620, y: 596, width: 128, height: 32, kind: 'floating' },
    { x: 2400, y: 596, width: 160, height: 32, kind: 'floating' },
    { x: 2620, y: 520, width: 160, height: 32, kind: 'floating' },
    { x: 3480, y: 596, width: 128, height: 32, kind: 'floating' },
    { x: 3640, y: 520, width: 128, height: 32, kind: 'floating' },
  ],
  water: [
    { id: 'pool-a', x: 960, y: GROUND_Y, width: 192, height: 80 },
    { id: 'pool-b', x: 1920, y: GROUND_Y, width: 288, height: 160 },
    { id: 'pool-c', x: 3000, y: GROUND_Y, width: 150, height: 80 },
    { id: 'pool-d', x: 3250, y: GROUND_Y, width: 150, height: 80 },
  ],
  hazards: [
    { type: 'spikes', x: 1730, y: GROUND_Y, width: 96 },
    { type: 'spikes', x: 3860, y: GROUND_Y, width: 64 },
  ],
  enemies: [
    { type: 'slime', x: 520, y: GROUND_Y, patrolLeft: 360, patrolRight: 780 },
    { type: 'slime', x: 1400, y: GROUND_Y, patrolLeft: 1200, patrolRight: 1690 },
    { type: 'slime', x: 2500, y: GROUND_Y, patrolLeft: 2300, patrolRight: 2800 },
    { type: 'slime', x: 2850, y: GROUND_Y, patrolLeft: 2700, patrolRight: 2960 },
    { type: 'slime', x: 3600, y: GROUND_Y, patrolLeft: 3450, patrolRight: 3820 },
    { type: 'slime', x: 3960, y: GROUND_Y, patrolLeft: 3940, patrolRight: 4040 },
  ],
  coins: [
    ...coinLine(200, 630, 6),
    ...coinArc(1056, 620, 5, 36, 70),
    ...coinLine(1296, 556, 3, 36),
    ...coinLine(1476, 480, 3, 36),
    ...coinLine(1656, 556, 3, 36),
    ...coinArc(2064, 620, 7, 40, 90),
    ...coinLine(2430, 556, 4, 36),
    ...coinLine(2656, 480, 4, 36),
    ...coinArc(3075, 620, 3, 36, 60),
    ...coinArc(3325, 620, 3, 36, 60),
    ...coinLine(3510, 556, 3, 36),
    ...coinLine(3670, 480, 3, 36),
  ],
  checkpoints: [
    { x: 1200, y: GROUND_Y },
    { x: 2320, y: GROUND_Y },
    { x: 3440, y: GROUND_Y },
  ],
  exits: [{ x: 4090, y: GROUND_Y, width: 72, height: 110 }],
  bossSpawns: [],
};
