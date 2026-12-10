import type { CharacterId } from '../characters/CharacterTypes';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const GRAVITY_Y = 1500;
export const MAX_FALL_SPEED = 950;
export const TILE_SIZE = 32;

export const SCENE_KEYS = {
  Boot: 'BootScene',
  Preload: 'PreloadScene',
  Menu: 'MenuScene',
  Game: 'GameScene',
  UI: 'UIScene',
  GameOver: 'GameOverScene',
} as const;

/** Render order. Higher draws on top. */
export const DEPTH = {
  BACKDROP: -100,
  PLATFORMS: 2,
  ICE: 4,
  PICKUPS: 6,
  ENEMIES: 8,
  TRAIL: 9,
  CHARACTER: 10,
  WATER: 12,
  EFFECTS: 14,
} as const;

export const CHARACTER_COLORS: Record<CharacterId, number> = {
  ember: 0xff7a2a,
  frost: 0x6fd8ff,
};

export const FONT_FAMILY = '"Trebuchet MS", "Segoe UI", Arial, sans-serif';
