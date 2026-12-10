import Phaser from 'phaser';
import { ANIM_KEYS, ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH } from '../config/GameConstants';
import { GameEventBinder, emitGameEvent } from '../utils/GameEvents';
import type { CoinConfig } from './LevelTypes';

const DROPPED_COIN_ID = -1;

/** Coins placed by the level plus coins dropped by defeated enemies. */
export class CollectibleManager {
  readonly group: Phaser.GameObjects.Group;
  private coins: number;
  private readonly collectedIds: Set<number>;
  private readonly binder: GameEventBinder;

  constructor(
    private readonly scene: Phaser.Scene,
    configs: CoinConfig[],
    progress: { coins: number; collectedIds: number[] },
  ) {
    this.group = scene.add.group();
    this.coins = progress.coins;
    this.collectedIds = new Set(progress.collectedIds);

    configs.forEach((config, id) => {
      if (!this.collectedIds.has(id)) this.spawnCoin(config.x, config.y, id, false);
    });

    this.binder = new GameEventBinder(scene.game.events);
    this.binder.on('enemy-defeated', ({ x, y, reward }) => {
      for (let i = 0; i < reward; i++) {
        this.spawnCoin(x + (i - (reward - 1) / 2) * 22, y - 14, DROPPED_COIN_ID, true);
      }
    });
  }

  get total(): number {
    return this.coins;
  }

  get collectedCoinIds(): number[] {
    return [...this.collectedIds];
  }

  private spawnCoin(x: number, y: number, id: number, pop: boolean): void {
    const coin = this.scene.physics.add.sprite(x, y, ASSET_KEYS.coin, 0);
    coin.setDepth(DEPTH.PICKUPS);
    coin.setData('coinId', id);
    const body = coin.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.setSize(20, 20);
    coin.play({ key: ANIM_KEYS.coinSpin, startFrame: Phaser.Math.Between(0, 5) });
    this.group.add(coin);

    if (pop) {
      coin.setScale(0.2);
      this.scene.tweens.add({ targets: coin, scale: 1, y: y - 22, duration: 260, ease: 'Back.easeOut' });
    }
  }

  collect(coin: Phaser.GameObjects.GameObject): void {
    if (!coin.active) return;
    const sprite = coin as Phaser.Physics.Arcade.Sprite;
    const id = sprite.getData('coinId') as number;
    if (id !== DROPPED_COIN_ID) this.collectedIds.add(id);
    this.coins += 1;
    emitGameEvent(this.scene, 'coin-collected', { x: sprite.x, y: sprite.y });
    emitGameEvent(this.scene, 'coins-changed', { coins: this.coins });
    sprite.destroy();
  }

  destroy(): void {
    this.binder.clear();
    this.group.destroy(false);
  }
}
