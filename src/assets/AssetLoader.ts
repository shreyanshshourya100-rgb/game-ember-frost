import Phaser from 'phaser';

export type ExternalAsset =
  | { type: 'image'; key: string; path: string }
  | { type: 'spritesheet'; key: string; path: string; frameWidth: number; frameHeight: number }
  | { type: 'audio'; key: string; path: string };

/**
 * Files to load from `public/assets/`. Empty by default because the game generates its own art.
 * Any key listed here replaces the procedural texture with the same key (see AssetKeys.ts).
 */
export const EXTERNAL_ASSETS: ExternalAsset[] = [];

export function queueExternalAssets(load: Phaser.Loader.LoaderPlugin): void {
  if (EXTERNAL_ASSETS.length === 0) return;
  load.setPath(`${import.meta.env.BASE_URL}assets/`);
  for (const asset of EXTERNAL_ASSETS) {
    switch (asset.type) {
      case 'image':
        load.image(asset.key, asset.path);
        break;
      case 'spritesheet':
        load.spritesheet(asset.key, asset.path, {
          frameWidth: asset.frameWidth,
          frameHeight: asset.frameHeight,
        });
        break;
      case 'audio':
        load.audio(asset.key, asset.path);
        break;
    }
  }
}
