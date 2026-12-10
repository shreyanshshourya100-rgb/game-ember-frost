# Asset folders

The game ships with fully procedural placeholder art (see `src/assets/ProceduralTextures.ts`),
so these folders start empty. To replace any placeholder with real artwork:

1. Drop the file into the matching folder here (e.g. `characters/ember/ember.png`).
2. Add an entry to `EXTERNAL_ASSETS` in `src/assets/AssetLoader.ts` using the **same key**
   found in `src/assets/AssetKeys.ts` (e.g. `ember`).
3. Textures that are already loaded are never regenerated, so your file simply wins.

Hero sheets use 48x64 frames in the order described in `AssetKeys.ts` (`HERO_ANIMATIONS`).
