import Phaser from 'phaser';
import type { InputState } from '../systems/InputSystem';
import { emitGameEvent } from '../utils/GameEvents';
import { BaseCharacter, FEET_OFFSET_Y } from './BaseCharacter';
import type { CharacterId } from './CharacterTypes';
import { Ember } from './Ember';
import { Frost } from './Frost';

/**
 * Owns both characters and guarantees only one is ever enabled.
 * Switching copies position, velocity, facing and jump state, so momentum is never lost.
 */
export class CharacterManager {
  readonly ember: Ember;
  readonly frost: Frost;
  readonly all: readonly BaseCharacter[];
  private active: BaseCharacter;

  /** `feetY` is the world y of the ground the character stands on. */
  constructor(private readonly scene: Phaser.Scene, x: number, feetY: number) {
    this.ember = new Ember(scene);
    this.frost = new Frost(scene);
    this.all = [this.ember, this.frost];
    this.active = this.ember;
    this.active.activate({
      x,
      y: feetY - FEET_OFFSET_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      jumpsUsed: 0,
      airTimeMs: 0,
      grounded: true,
    });
  }

  get activeCharacter(): BaseCharacter {
    return this.active;
  }

  get inactiveCharacter(): BaseCharacter {
    return this.active === this.ember ? this.frost : this.ember;
  }

  getById(id: CharacterId): BaseCharacter {
    return id === 'ember' ? this.ember : this.frost;
  }

  tick(input: InputState, time: number, delta: number): void {
    if (input.switchPressed) this.switchCharacter();
    this.active.tick(input, time, delta);
  }

  /** Swaps control instantly. The incoming character inherits the full motion state. */
  switchCharacter(): void {
    const from = this.active;
    const to = this.inactiveCharacter;
    const state = from.captureState();

    from.deactivate();
    to.activate(state);
    this.active = to;

    emitGameEvent(this.scene, 'character-switched', { from: from.id, to: to.id, x: state.x, y: state.y });
    emitGameEvent(this.scene, 'active-character-changed', { id: to.id });
  }

  /** Puts the active character back on the ground at a checkpoint or spawn point. */
  respawnAt(x: number, feetY: number): void {
    const current = this.active;
    current.activate({
      x,
      y: feetY - FEET_OFFSET_Y,
      vx: 0,
      vy: 0,
      facing: current.facing,
      jumpsUsed: 0,
      airTimeMs: 0,
      grounded: false,
    });
  }
}
