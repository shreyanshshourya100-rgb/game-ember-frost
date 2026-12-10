import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/GameConstants';
import { GameEventBinder, emitGameEvent } from '../utils/GameEvents';
import { HUD } from '../ui/HUD';
import { PauseMenu } from '../ui/PauseMenu';

/** Runs on top of GameScene. Owns the HUD and pausing so gameplay code never touches UI. */
export class UIScene extends Phaser.Scene {
  private binder!: GameEventBinder;
  private pauseMenu!: PauseMenu;
  private paused = false;

  constructor() {
    super(SCENE_KEYS.UI);
  }

  create(): void {
    this.paused = false;
    this.binder = new GameEventBinder(this.game.events);
    new HUD(this, this.binder);
    this.pauseMenu = new PauseMenu(this, {
      onResume: () => this.setPaused(false),
      onRestart: () => this.restartGame(),
      onQuit: () => this.quitToMenu(),
    });

    const keyboard = this.input.keyboard;
    keyboard?.on('keydown-ESC', this.togglePause, this);
    keyboard?.on('keydown-P', this.togglePause, this);
    keyboard?.on('keydown-R', this.onRestartKey, this);
    keyboard?.on('keydown-M', this.onQuitKey, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.binder.clear();
      keyboard?.off('keydown-ESC', this.togglePause, this);
      keyboard?.off('keydown-P', this.togglePause, this);
      keyboard?.off('keydown-R', this.onRestartKey, this);
      keyboard?.off('keydown-M', this.onQuitKey, this);
    });

    // GameScene answers by re-emitting its current state, since it created before this scene existed.
    emitGameEvent(this, 'ui-ready', undefined);
  }

  private togglePause(): void {
    this.setPaused(!this.paused);
  }

  private setPaused(paused: boolean): void {
    if (!this.scene.isActive(SCENE_KEYS.Game) && !this.scene.isPaused(SCENE_KEYS.Game)) return;
    this.paused = paused;
    if (paused) this.scene.pause(SCENE_KEYS.Game);
    else this.scene.resume(SCENE_KEYS.Game);
    this.pauseMenu.setVisible(paused);
  }

  private onRestartKey(): void {
    if (this.paused) this.restartGame();
  }

  private onQuitKey(): void {
    if (this.paused) this.quitToMenu();
  }

  private restartGame(): void {
    this.scene.resume(SCENE_KEYS.Game);
    this.scene.get(SCENE_KEYS.Game).scene.restart();
  }

  private quitToMenu(): void {
    this.scene.stop(SCENE_KEYS.Game);
    this.scene.start(SCENE_KEYS.Menu);
  }
}
