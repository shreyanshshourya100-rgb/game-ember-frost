export interface SaveData {
  levelId: string;
  checkpointIndex: number;
  coins: number;
  collectedCoinIds: number[];
}

const SAVE_KEY = 'ember-and-frost:save:v1';

/** localStorage persistence. Storage can be blocked (private mode, embedded frames), so every call is guarded. */
export const SaveSystem = {
  load(levelId: string): SaveData | null {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as SaveData;
      return data.levelId === levelId ? data : null;
    } catch {
      return null;
    }
  },

  save(data: SaveData): void {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Saving is best-effort.
    }
  },

  clear(): void {
    try {
      window.localStorage.removeItem(SAVE_KEY);
    } catch {
      // Nothing to do.
    }
  },
};
