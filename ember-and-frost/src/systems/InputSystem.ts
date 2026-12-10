import Phaser from 'phaser';

export interface InputState {
  moveX: number;
  jumpPressed: boolean;
  jumpReleased: boolean;
  jumpHeld: boolean;
  attackPressed: boolean;
  switchPressed: boolean;
}

/** Polls the keyboard once per frame into a single reusable state object (no per-frame allocation). */
export class InputSystem {
  private readonly keys: Phaser.Input.Keyboard.Key[] = [];
  private readonly left: Phaser.Input.Keyboard.Key[];
  private readonly right: Phaser.Input.Keyboard.Key[];
  private readonly jump: Phaser.Input.Keyboard.Key[];
  private readonly attack: Phaser.Input.Keyboard.Key;
  private readonly switchKey: Phaser.Input.Keyboard.Key;
  private readonly state: InputState = {
    moveX: 0,
    jumpPressed: false,
    jumpReleased: false,
    jumpHeld: false,
    attackPressed: false,
    switchPressed: false,
  };

  constructor(private readonly scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is not available.');
    const codes = Phaser.Input.Keyboard.KeyCodes;
    const add = (code: number): Phaser.Input.Keyboard.Key => {
      const key = keyboard.addKey(code);
      this.keys.push(key);
      return key;
    };
    this.left = [add(codes.A), add(codes.LEFT)];
    this.right = [add(codes.D), add(codes.RIGHT)];
    this.jump = [add(codes.SPACE), add(codes.UP), add(codes.W)];
    this.attack = add(codes.J);
    this.switchKey = add(codes.Q);
  }

  poll(): InputState {
    const s = this.state;
    s.moveX = (this.right.some((k) => k.isDown) ? 1 : 0) - (this.left.some((k) => k.isDown) ? 1 : 0);
    s.jumpHeld = this.jump.some((k) => k.isDown);
    // Evaluate every key (no short-circuit) so each key's "just pressed" flag is consumed.
    s.jumpPressed = this.jump.map((k) => Phaser.Input.Keyboard.JustDown(k)).some(Boolean);
    s.jumpReleased = this.jump.map((k) => Phaser.Input.Keyboard.JustUp(k)).some(Boolean);
    s.attackPressed = Phaser.Input.Keyboard.JustDown(this.attack);
    s.switchPressed = Phaser.Input.Keyboard.JustDown(this.switchKey);
    return s;
  }

  /** A neutral state used while the player has no control (e.g. level end). */
  idle(): InputState {
    const s = this.state;
    s.moveX = 0;
    s.jumpHeld = s.jumpPressed = s.jumpReleased = s.attackPressed = s.switchPressed = false;
    return s;
  }

  destroy(): void {
    const keyboard = this.scene.input.keyboard;
    this.keys.forEach((key) => keyboard?.removeKey(key));
    this.keys.length = 0;
  }
}
