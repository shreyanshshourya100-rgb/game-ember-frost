import type { EnemySpawn } from '../enemies/EnemyTypes';

export type PlatformKind = 'ground' | 'floating' | 'pit-floor';

export interface PlatformConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: PlatformKind;
}

/** One independent pool. `y` is the water surface; the pool extends `height` pixels downward. */
export interface WaterPoolConfig {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HazardConfig {
  type: 'spikes';
  x: number;
  /** Ground level the hazard sits on. */
  y: number;
  width: number;
}

export interface CoinConfig {
  x: number;
  y: number;
}

export interface CheckpointConfig {
  x: number;
  /** Ground level. */
  y: number;
}

export interface ExitConfig {
  x: number;
  /** Ground level. */
  y: number;
  width: number;
  height: number;
}

/** Reserved for the upcoming world-boss system; levels may already declare where bosses appear. */
export interface BossSpawnConfig {
  bossId: string;
  x: number;
  y: number;
}

export interface BackgroundLayerConfig {
  texture: string;
  tint: number;
  scrollFactor: number;
  /** Shifts the layer vertically relative to the bottom of the screen. */
  offsetY: number;
}

export interface BackgroundConfig {
  skyTop: number;
  skyBottom: number;
  glowColor: number;
  layers: BackgroundLayerConfig[];
  ambient: 'embers' | 'snow' | 'none';
  ambientTint: number;
}

export interface LevelConfig {
  id: string;
  name: string;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  background: BackgroundConfig;
  platforms: PlatformConfig[];
  water: WaterPoolConfig[];
  hazards: HazardConfig[];
  enemies: EnemySpawn[];
  coins: CoinConfig[];
  checkpoints: CheckpointConfig[];
  exits: ExitConfig[];
  bossSpawns: BossSpawnConfig[];
}
