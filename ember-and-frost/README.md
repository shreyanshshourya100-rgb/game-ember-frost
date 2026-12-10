# Ember & Frost

A 2D elemental platformer built with **Phaser 3 + TypeScript + Vite** (Arcade Physics).
Play two heroes that you swap between instantly: **Ember** (fast, fragile, double jump, fire) and **Frost** (slow, durable, single jump, ice).

## Run it

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Works in StackBlitz (open the folder, it runs `npm install && npm run dev`) and locally with Node 18+.

## Controls

| Key | Action |
| --- | --- |
| A / Left, D / Right | Move |
| Space / Up / W | Jump (Ember can double jump) |
| Q | Switch character |
| J | Basic attack |
| Esc / P | Pause (R restart, M menu while paused) |

## What is in this foundation

- Instant character switching that preserves position, both velocity axes, facing and jump state. Only one body is ever enabled; the inactive hero has physics disabled.
- **Ember passive: Flame Trail** (`abilities/EmberTrail.ts`): after moving for a moment, a short pooled trail of flames fades out behind her. No key.
- **Frost passive: Water Freezing** (`abilities/FrostWaterFreeze.ts`): only the pool Frost touches freezes into a walkable ice platform. Every pool has independent state; any number of pools is supported. A character swimming inside a pool when it freezes is lifted onto the ice.
- Basic enemy (Slime), melee attack with hitbox, health, damage flash, knockback, coin drops.
- Coins, spikes, checkpoints (saved to localStorage), a level exit, pause menu, HUD, boss health bar (event-driven, no boss yet).
- Procedural illustrated placeholder art, fully replaceable (see below).

## Architecture

```
src/
  scenes/      Boot, Preload, Menu, Game (coordinator only), UI (HUD + pause), GameOver
  characters/  BaseCharacter (movement/jump/attack/health), Ember, Frost, CharacterManager (switching)
  abilities/   AbilityBase, AbilityManager, EmberTrail, FrostWaterFreeze
  enemies/     BaseEnemy, EnemyAI (behaviours), EnemyManager, types/ (Slime + factory registry)
  world/       LevelTypes, LevelManager, WorldManager, PlatformManager, WaterManager/WaterPool,
               HazardManager, CheckpointManager, CollectibleManager, Backdrop, WorldObjects
  systems/     Input, Combat, Collision, Camera, Health, Damage, Save
  effects/     ParticleEffects (pooled emitters), AnimationEffects, ScreenEffects, ElementalEffects (event glue)
  ui/          HUD, HealthBar, CharacterIndicator, BossHealthBar, PauseMenu
  assets/      AssetKeys, AssetLoader, AnimationRegistry, ProceduralTextures
  data/        characters.json, enemies.json, levels/
  config/      GameConfig, GameConstants, PhysicsConfig
  utils/       MathUtils, DirectionUtils, GameEvents (typed event bus)
```

Modules communicate through the typed events in `utils/GameEvents.ts`, so effects, UI and save logic never import gameplay classes. `GameScene` only builds and updates systems.

### Extending

- **New enemy:** create a class extending `BaseEnemy`, add its id to `EnemyTypeId`, stats to `data/enemies.json`, and a factory to `enemies/types/index.ts`.
- **New level / world:** add a `LevelConfig` under `data/levels/` and register it in `world/LevelManager.ts`. Levels define background, platforms, water pools, hazards, enemies, coins, checkpoints, exits and boss spawn points.
- **New ability:** extend `AbilityBase` and register it in `GameScene`.
- **New boss:** give it its own folder under `src/bosses/<boss-name>/` (class, attacks, phases, config, animations). Drive the HUD by emitting `boss-health-changed`. `GameScene` does not need to change when a `BossManager` spawns bosses from `LevelConfig.bossSpawns`.
- **Replacing art:** drop files into `public/assets/...`, add an entry to `EXTERNAL_ASSETS` in `src/assets/AssetLoader.ts` using the same key as in `AssetKeys.ts`. Loaded textures are never regenerated.

### Signature combo (planned, not implemented)

Freeze enemy -> switch to Ember -> hit -> shatter -> bonus. Nothing here is faked. The groundwork:
damage already carries an `element` (`fire` / `ice` / `physical`), enemy defeat/damage events are emitted, and `CombatSystem.registerDamageModifier()` lets a future frozen-status modifier change damage and trigger shatter effects without touching `Ember`/`Frost`. `FreezeEnemy` will be a new ability plus an enemy status effect.

## Notes

- Level 1 ("Ashen Vale") has four pools. Pool B is too deep for Frost to jump out of: fall in, and she freezes it and is lifted to the surface.
- Progress (checkpoint + coins) is saved in `localStorage`; "N" on the menu starts a new game.
