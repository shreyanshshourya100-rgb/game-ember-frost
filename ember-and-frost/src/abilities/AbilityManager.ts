import type { CharacterId } from '../characters/CharacterTypes';
import type { AbilityBase } from './AbilityBase';

export class AbilityManager {
  private readonly abilities: AbilityBase[] = [];

  register(ability: AbilityBase): void {
    this.abilities.push(ability);
  }

  update(time: number, delta: number, activeId: CharacterId): void {
    for (const ability of this.abilities) {
      ability.update(time, delta, ability.owner === activeId);
    }
  }

  destroy(): void {
    this.abilities.forEach((ability) => ability.destroy());
    this.abilities.length = 0;
  }
}
