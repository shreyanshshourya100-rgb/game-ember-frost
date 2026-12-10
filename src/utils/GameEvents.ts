import Phaser from 'phaser';
import type { CharacterId } from '../characters/CharacterTypes';
import type { ElementType } from '../systems/DamageSystem';
import type { Facing } from './DirectionUtils';

/** Every cross-module event and its payload. Modules talk through these instead of importing each other. */
export interface GameEventMap {
  'ui-ready': undefined;
  'active-character-changed': { id: CharacterId };
  'character-switched': { from: CharacterId; to: CharacterId; x: number; y: number };
  'character-jumped': { id: CharacterId; x: number; y: number; airJump: boolean };
  'character-attacked': {
    id: CharacterId;
    element: ElementType;
    x: number;
    y: number;
    facing: Facing;
    range: number;
  };
  'character-damaged': { id: CharacterId; x: number; y: number };
  'health-changed': { id: CharacterId; current: number; max: number };
  'player-defeated': { id: CharacterId };
  'enemy-damaged': { x: number; y: number; element: ElementType; amount: number };
  'enemy-defeated': { x: number; y: number; reward: number };
  'water-frozen': { poolId: string; x: number; y: number; width: number };
  'water-splash': { x: number; y: number };
  'coins-changed': { coins: number };
  'coin-collected': { x: number; y: number };
  'checkpoint-reached': { index: number };
  'level-complete': undefined;
  'boss-health-changed': { name: string; current: number; max: number; visible: boolean };
}

export type GameEventName = keyof GameEventMap;

export function emitGameEvent<K extends GameEventName>(
  scene: Phaser.Scene,
  name: K,
  payload: GameEventMap[K],
): void {
  scene.game.events.emit(name, payload);
}

/** Collects subscriptions so a module can remove all of its listeners in one call. */
export class GameEventBinder {
  private readonly unsubscribers: Array<() => void> = [];

  constructor(private readonly emitter: Phaser.Events.EventEmitter) {}

  on<K extends GameEventName>(name: K, handler: (payload: GameEventMap[K]) => void): void {
    this.emitter.on(name, handler);
    this.unsubscribers.push(() => this.emitter.off(name, handler));
  }

  clear(): void {
    this.unsubscribers.forEach((unsubscribe) => unsubscribe());
    this.unsubscribers.length = 0;
  }
}
