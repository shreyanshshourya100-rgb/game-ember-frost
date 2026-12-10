import Phaser from 'phaser';
import { ASSET_KEYS } from '../assets/AssetKeys';
import { DEPTH } from '../config/GameConstants';

const POOL_SIZE = 8;

/** Pooled sprite effects (slash arcs and expanding rings) driven by short tweens. */
export class AnimationEffects {
  private readonly slashes: Phaser.GameObjects.Image[] = [];
  private readonly rings: Phaser.GameObjects.Image[] = [];
  private slashIndex = 0;
  private ringIndex = 0;

  constructor(private readonly scene: Phaser.Scene) {
    for (let i = 0; i < POOL_SIZE; i++) {
      this.slashes.push(this.makeSprite(ASSET_KEYS.particleSlash));
      this.rings.push(this.makeSprite(ASSET_KEYS.particleRing));
    }
  }

  private makeSprite(texture: string): Phaser.GameObjects.Image {
    return this.scene.add
      .image(0, 0, texture)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.EFFECTS)
      .setVisible(false)
      .setActive(false);
  }

  private play(sprite: Phaser.GameObjects.Image, config: Omit<Phaser.Types.Tweens.TweenBuilderConfig, 'targets'>): void {
    this.scene.tweens.killTweensOf(sprite);
    sprite.setVisible(true).setActive(true);
    this.scene.tweens.add({
      ...config,
      targets: sprite,
      onComplete: () => sprite.setVisible(false).setActive(false),
    });
  }

  slash(x: number, y: number, facing: 1 | -1, range: number, color: number): void {
    const sprite = this.slashes[this.slashIndex];
    this.slashIndex = (this.slashIndex + 1) % POOL_SIZE;
    const scale = range / 60;
    sprite
      .setPosition(x + facing * (range * 0.55), y)
      .setFlipX(facing < 0)
      .setTint(color)
      .setAlpha(0.95)
      .setScale(scale * 0.6);
    this.play(sprite, { alpha: 0, scale: scale * 1.15, duration: 170, ease: 'Cubic.easeOut' });
  }

  ring(x: number, y: number, color: number, size = 1): void {
    const sprite = this.rings[this.ringIndex];
    this.ringIndex = (this.ringIndex + 1) % POOL_SIZE;
    sprite.setPosition(x, y).setTint(color).setAlpha(0.9).setScale(0.3 * size);
    this.play(sprite, { alpha: 0, scale: 1.6 * size, duration: 260, ease: 'Cubic.easeOut' });
  }
}
