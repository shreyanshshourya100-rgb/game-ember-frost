import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from '../config/GameConstants';
import type { CharacterId } from '../characters/CharacterTypes';
import { GameEventBinder } from '../utils/GameEvents';
import { BossHealthBar } from './BossHealthBar';
import { CharacterIndicator } from './CharacterIndicator';

/** Heads-up display. Purely reactive: it only listens to game events and never reads gameplay objects. */
export class HUD {
  private readonly indicators: Record<CharacterId, CharacterIndicator>;
  private readonly coinText: Phaser.GameObjects.Text;
  private readonly bossBar: BossHealthBar;

  constructor(scene: Phaser.Scene, binder: GameEventBinder) {
    this.indicators = {
      ember: new CharacterIndicator(scene, 20, 16, 'ember'),
      frost: new CharacterIndicator(scene, 306, 16, 'frost'),
    };

    scene.add.image(GAME_WIDTH - 150, 40, ASSET_KEYS.coin, 0).setScale(1.5);
    this.coinText = scene.add
      .text(GAME_WIDTH - 128, 40, '0', { fontFamily: FONT_FAMILY, fontSize: '28px', fontStyle: 'bold', color: '#ffe07a' })
      .setOrigin(0, 0.5)
      .setStroke('#3a2410', 5);

    scene.add
      .text(
        GAME_WIDTH / 2,
        GAME_HEIGHT - 16,
        'A / D  Move     Space  Jump (Ember: double)     J  Attack     Q  Switch     Esc  Pause',
        { fontFamily: FONT_FAMILY, fontSize: '15px', color: '#e8ecff' },
      )
      .setOrigin(0.5, 1)
      .setAlpha(0.8)
      .setStroke('#0b0d18', 4);

    this.bossBar = new BossHealthBar(scene);

    binder.on('health-changed', ({ id, current, max }) => this.indicators[id].setHealth(current, max));
    binder.on('active-character-changed', ({ id }) => this.setActive(id));
    binder.on('coins-changed', ({ coins }) => this.coinText.setText(String(coins)));
    binder.on('boss-health-changed', ({ name, current, max, visible }) =>
      this.bossBar.update(name, current, max, visible),
    );
  }

  private setActive(id: CharacterId): void {
    this.indicators.ember.setActive(id === 'ember');
    this.indicators.frost.setActive(id === 'frost');
  }
}
