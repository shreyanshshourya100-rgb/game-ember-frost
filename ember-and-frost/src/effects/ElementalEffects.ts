import Phaser from 'phaser';
import { CHARACTER_COLORS } from '../config/GameConstants';
import type { CharacterId } from '../characters/CharacterTypes';
import { GameEventBinder } from '../utils/GameEvents';
import { AnimationEffects } from './AnimationEffects';
import { ParticleEffects } from './ParticleEffects';
import { ScreenEffects } from './ScreenEffects';

const ICE_WHITE = 0xe8fbff;

/**
 * Listens to gameplay events and plays the matching visuals. Gameplay code never calls effects directly,
 * so effects can be reworked or removed without touching characters, enemies or abilities.
 */
export class ElementalEffects {
  private readonly particles: ParticleEffects;
  private readonly sprites: AnimationEffects;
  private readonly screen: ScreenEffects;
  private readonly binder: GameEventBinder;

  constructor(scene: Phaser.Scene) {
    this.particles = new ParticleEffects(scene);
    this.sprites = new AnimationEffects(scene);
    this.screen = new ScreenEffects(scene);
    this.binder = new GameEventBinder(scene.game.events);
    this.bind();
  }

  private burstFor(id: CharacterId, x: number, y: number, count: number): void {
    if (id === 'ember') this.particles.fireBurst(x, y, count);
    else this.particles.iceBurst(x, y, count);
  }

  private bind(): void {
    this.binder.on('character-switched', ({ to, x, y }) => {
      this.sprites.ring(x, y, CHARACTER_COLORS[to]);
      this.burstFor(to, x, y, 18);
    });

    this.binder.on('character-jumped', ({ id, x, y, airJump }) => {
      if (airJump) {
        this.sprites.ring(x, y, CHARACTER_COLORS[id], 0.5);
        this.burstFor(id, x, y, 8);
      } else {
        this.particles.dustPuff(x, y);
      }
    });

    this.binder.on('character-attacked', ({ id, x, y, facing, range }) => {
      this.sprites.slash(x, y, facing, range, id === 'ember' ? CHARACTER_COLORS.ember : ICE_WHITE);
      this.burstFor(id, x + facing * range * 0.8, y, 6);
    });

    this.binder.on('character-damaged', () => this.screen.shake(160, 0.006));

    this.binder.on('enemy-damaged', ({ x, y, element }) => {
      if (element === 'ice') this.particles.iceBurst(x, y, 8);
      else this.particles.fireBurst(x, y, 8);
    });

    this.binder.on('enemy-defeated', ({ x, y }) => {
      this.particles.enemyPoof(x, y);
      this.screen.shake(90, 0.004);
    });

    this.binder.on('water-frozen', ({ x, y, width }) => {
      const steps = Math.max(3, Math.floor(width / 40));
      for (let i = 0; i <= steps; i++) {
        const px = x + (width * i) / steps;
        this.particles.iceBurst(px, y, 4);
        this.particles.iceShatter(px, y, 2);
      }
      this.sprites.ring(x + width / 2, y, CHARACTER_COLORS.frost, Math.max(1, width / 120));
    });

    this.binder.on('water-splash', ({ x, y }) => this.particles.waterSplash(x, y));
    this.binder.on('coin-collected', ({ x, y }) => this.particles.coinSparkle(x, y));
    this.binder.on('checkpoint-reached', () => this.screen.flash(200, 255, 220, 140));
  }

  destroy(): void {
    this.binder.clear();
  }
}
