import Phaser from 'phaser';
import { DEPTH, MAX_FALL_SPEED } from '../config/GameConstants';
import { HeroAnimState, heroAnimKey } from '../assets/AssetKeys';
import { DamageInfo, ElementType, knockbackDirection } from '../systems/DamageSystem';
import { Health } from '../systems/HealthSystem';
import type { InputState } from '../systems/InputSystem';
import type { Facing } from '../utils/DirectionUtils';
import { emitGameEvent } from '../utils/GameEvents';
import { approach } from '../utils/MathUtils';
import type { CharacterId, CharacterMotionState, CharacterStats } from './CharacterTypes';

const BODY_WIDTH = 24;
const BODY_HEIGHT = 46;
const BODY_OFFSET_X = 12;
const BODY_OFFSET_Y = 16;
/** Distance from the sprite centre down to the feet (the bottom of the physics body). */
export const FEET_OFFSET_Y = 30;

const COYOTE_MS = 110;
const JUMP_BUFFER_MS = 120;
const ATTACK_ANIM_MS = 200;
const KNOCKBACK_LOCK_MS = 220;
/** Deceleration used when carried momentum exceeds this character's top speed (keeps switching smooth). */
const OVERSPEED_DECELERATION = 520;
const AIR_CONTROL = 0.85;
const AIR_STOP_CONTROL = 0.5;

export interface CharacterConfig {
  id: CharacterId;
  element: ElementType;
  stats: CharacterStats;
  textureKey: string;
  accentColor: number;
}

/**
 * Shared movement, jumping, attack timing, health integration and animation selection.
 * Exactly one character is enabled at a time; the other has its physics body disabled.
 */
export abstract class BaseCharacter extends Phaser.Physics.Arcade.Sprite {
  readonly id: CharacterId;
  readonly element: ElementType;
  readonly stats: CharacterStats;
  readonly accentColor: number;
  readonly health: Health;
  facing: Facing = 1;

  private jumpsUsed = 0;
  private airTimeMs = 0;
  private jumpBufferMs = 0;
  private groundedHint = false;
  private grounded = false;
  private attackReadyAt = 0;
  private attackAnimUntil = 0;
  private controlLockedUntil = 0;
  private speedMultiplier = 1;
  private defeatAnnounced = false;
  private currentAnimKey = '';

  protected constructor(scene: Phaser.Scene, config: CharacterConfig) {
    super(scene, 0, 0, config.textureKey, 0);
    this.id = config.id;
    this.element = config.element;
    this.stats = config.stats;
    this.accentColor = config.accentColor;
    this.health = new Health(config.stats.maxHealth);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.CHARACTER);

    const body = this.arcadeBody;
    body.setSize(BODY_WIDTH, BODY_HEIGHT, false);
    body.setOffset(BODY_OFFSET_X, BODY_OFFSET_Y);
    body.setMaxVelocity(1200, MAX_FALL_SPEED);
    body.setCollideWorldBounds(true);

    this.deactivate();
  }

  get arcadeBody(): Phaser.Physics.Arcade.Body {
    return this.body as Phaser.Physics.Arcade.Body;
  }

  get isControlled(): boolean {
    return this.arcadeBody.enable;
  }

  /** Takes control at the given motion state. Called by CharacterManager when switching or spawning. */
  activate(state: CharacterMotionState): void {
    this.enableBody(true, state.x, state.y, true, true);
    // Clear stale contact flags from the last time this body was active so ground state is not wrong.
    this.arcadeBody.resetFlags(true);
    this.setVelocity(state.vx, state.vy);
    this.facing = state.facing;
    this.setFlipX(state.facing < 0);
    this.jumpsUsed = state.jumpsUsed;
    this.airTimeMs = state.airTimeMs;
    this.groundedHint = state.grounded;
    this.jumpBufferMs = 0;
    this.speedMultiplier = 1;
    this.clearTint();
    this.setAlpha(1);
    this.currentAnimKey = '';
  }

  /** Hides the character and removes it from physics so it cannot collide or overlap with anything. */
  deactivate(): void {
    this.disableBody(true, true);
  }

  captureState(): CharacterMotionState {
    const body = this.arcadeBody;
    return {
      x: this.x,
      y: this.y,
      vx: body.velocity.x,
      vy: body.velocity.y,
      facing: this.facing,
      jumpsUsed: this.jumpsUsed,
      airTimeMs: this.airTimeMs,
      grounded: this.grounded,
    };
  }

  /** Water, ice and future surfaces scale movement speed through this hook. */
  setEnvironmentSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = multiplier;
  }

  /** Snaps the feet to a world y position (used when ice forms around a swimming character). */
  placeFeetAt(feetY: number): void {
    const body = this.arcadeBody;
    this.y += feetY - body.bottom;
    body.updateFromGameObject();
    body.setVelocityY(0);
  }

  tick(input: InputState, time: number, delta: number): void {
    const body = this.arcadeBody;
    const dt = delta / 1000;

    const touchingGround = body.blocked.down || body.touching.down;
    const grounded = touchingGround || this.groundedHint;
    this.groundedHint = false;
    this.grounded = grounded;

    if (grounded) {
      this.jumpsUsed = 0;
      this.airTimeMs = 0;
    } else {
      this.airTimeMs += delta;
      // Walking off a ledge consumes the ground jump once coyote time runs out.
      if (this.jumpsUsed === 0 && this.airTimeMs > COYOTE_MS) this.jumpsUsed = 1;
    }

    const locked = time < this.controlLockedUntil;
    if (!locked) {
      this.applyHorizontalMovement(input, dt, grounded, body.velocity.x);
      this.applyJump(input, delta, grounded);
    }

    this.updateAnimation(time, grounded);
    this.updateInvulnerabilityBlink(time);
  }

  private applyHorizontalMovement(input: InputState, dt: number, grounded: boolean, vx: number): void {
    const stats = this.stats;
    const target = input.moveX * stats.moveSpeed * this.speedMultiplier;
    let next = vx;

    if (input.moveX !== 0) {
      this.facing = input.moveX > 0 ? 1 : -1;
      this.setFlipX(this.facing < 0);
      const sameDirection = Math.sign(vx) === input.moveX;
      const overspeed = sameDirection && Math.abs(vx) > Math.abs(target);
      const rate = overspeed
        ? OVERSPEED_DECELERATION
        : stats.acceleration * (grounded ? 1 : AIR_CONTROL);
      next = approach(vx, target, rate * dt);
    } else {
      next = approach(vx, 0, stats.deceleration * (grounded ? 1 : AIR_STOP_CONTROL) * dt);
    }
    this.arcadeBody.setVelocityX(next);
  }

  private applyJump(input: InputState, delta: number, grounded: boolean): void {
    const body = this.arcadeBody;
    this.jumpBufferMs = input.jumpPressed ? JUMP_BUFFER_MS : Math.max(0, this.jumpBufferMs - delta);

    if (this.jumpBufferMs > 0 && this.jumpsUsed < this.stats.maxJumps) {
      const airJump = this.jumpsUsed > 0;
      body.setVelocityY(-(airJump ? this.stats.airJumpVelocity : this.stats.jumpVelocity));
      this.jumpsUsed += 1;
      this.jumpBufferMs = 0;
      emitGameEvent(this.scene, 'character-jumped', {
        id: this.id,
        x: this.x,
        y: body.bottom,
        airJump,
      });
    } else if (input.jumpReleased && !grounded && body.velocity.y < 0) {
      // Releasing the button early cuts the jump short for variable jump height.
      body.setVelocityY(body.velocity.y * 0.5);
    }
  }

  private updateAnimation(time: number, grounded: boolean): void {
    const body = this.arcadeBody;
    let state: HeroAnimState;
    if (time < this.attackAnimUntil) state = 'attack';
    else if (!grounded) state = body.velocity.y < 0 ? 'jump' : 'fall';
    else if (Math.abs(body.velocity.x) > 30) state = 'run';
    else state = 'idle';

    const key = heroAnimKey(this.id, state);
    if (key !== this.currentAnimKey) {
      this.currentAnimKey = key;
      this.play(key, true);
    }
  }

  private updateInvulnerabilityBlink(time: number): void {
    if (time < this.health.invulnerableUntil) {
      this.setAlpha(Math.floor(time / 70) % 2 === 0 ? 0.45 : 1);
    } else if (this.alpha !== 1) {
      this.setAlpha(1);
    }
  }

  /** Starts an attack if off cooldown. Hit detection is done by CombatSystem. */
  tryStartAttack(time: number): boolean {
    if (time < this.attackReadyAt || time < this.controlLockedUntil) return false;
    this.attackReadyAt = time + this.stats.attackCooldownMs;
    this.attackAnimUntil = time + ATTACK_ANIM_MS;
    emitGameEvent(this.scene, 'character-attacked', {
      id: this.id,
      element: this.element,
      x: this.x,
      y: this.arcadeBody.center.y,
      facing: this.facing,
      range: this.stats.attackRange,
    });
    return true;
  }

  /** Writes the current melee hitbox (in front of the character) into `out`. */
  getAttackHitbox(out: Phaser.Geom.Rectangle): Phaser.Geom.Rectangle {
    const body = this.arcadeBody;
    const range = this.stats.attackRange;
    const x = this.facing > 0 ? body.right : body.left - range;
    return out.setTo(x, body.top - 4, range, body.height + 8);
  }

  takeDamage(info: DamageInfo, time: number): boolean {
    const dealt = this.health.damage(info.amount, time, this.stats.invulnerabilityMs);
    if (dealt <= 0) return false;

    const direction = knockbackDirection(info.sourceX, this.x);
    this.arcadeBody.setVelocity(direction * info.knockbackX, -info.knockbackY);
    this.controlLockedUntil = time + KNOCKBACK_LOCK_MS;

    emitGameEvent(this.scene, 'health-changed', {
      id: this.id,
      current: this.health.current,
      max: this.health.max,
    });
    emitGameEvent(this.scene, 'character-damaged', { id: this.id, x: this.x, y: this.y });

    if (this.health.isDead && !this.defeatAnnounced) {
      this.defeatAnnounced = true;
      emitGameEvent(this.scene, 'player-defeated', { id: this.id });
    }
    return true;
  }

  restoreHealth(): void {
    this.health.reset();
    this.defeatAnnounced = false;
    emitGameEvent(this.scene, 'health-changed', {
      id: this.id,
      current: this.health.current,
      max: this.health.max,
    });
  }
}
