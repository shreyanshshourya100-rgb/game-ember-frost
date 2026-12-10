import type { CharacterId } from '../characters/CharacterTypes';

/**
 * A passive or active ability bound to one character.
 * `update` runs every frame, even while the owner is inactive, so lingering effects can finish fading.
 */
export abstract class AbilityBase {
  protected constructor(readonly owner: CharacterId) {}

  abstract update(time: number, delta: number, ownerActive: boolean): void;

  destroy(): void {
    // Optional cleanup hook.
  }
}
