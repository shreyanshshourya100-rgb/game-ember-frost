import { ASHEN_VALE } from '../data/levels/ashenVale';
import type { LevelConfig } from './LevelTypes';

/** Central registry of levels. Add a new world by registering its config here. */
const LEVELS: Record<string, LevelConfig> = {
  [ASHEN_VALE.id]: ASHEN_VALE,
};

export const DEFAULT_LEVEL_ID = ASHEN_VALE.id;

export const LevelManager = {
  get(id: string): LevelConfig {
    const level = LEVELS[id];
    if (!level) throw new Error(`Unknown level "${id}"`);
    return level;
  },
  getDefault(): LevelConfig {
    return LEVELS[DEFAULT_LEVEL_ID];
  },
};
