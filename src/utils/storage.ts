import { SaveState } from '../types/game';

const STORAGE_KEY = 'brain_master_3d_save_v1';

export const DEFAULT_SAVE_STATE: SaveState = {
  unlockedLevel: 1,
  completedLevels: {},
  hints: 5,
  score: 0,
  muted: false,
};

export function loadSaveState(): SaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE_STATE };
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return {
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number' && parsed.unlockedLevel >= 1 && parsed.unlockedLevel <= 50
          ? parsed.unlockedLevel
          : 1,
      completedLevels:
        parsed.completedLevels && typeof parsed.completedLevels === 'object'
          ? parsed.completedLevels
          : {},
      hints: typeof parsed.hints === 'number' && parsed.hints >= 0 ? parsed.hints : 5,
      score: typeof parsed.score === 'number' && parsed.score >= 0 ? parsed.score : 0,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE_STATE };
  }
}

export function saveGameState(state: SaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetGameState(): SaveState {
  const fresh: SaveState = {
    unlockedLevel: 1,
    completedLevels: {},
    hints: 5,
    score: 0,
    muted: false,
  };
  saveGameState(fresh);
  return fresh;
}
