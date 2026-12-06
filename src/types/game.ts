export type ScreenState = 'HOME' | 'LEVEL_SELECT' | 'PLAYING';

export type MascotMood = 'happy' | 'thinking' | 'celebrate' | 'oops' | 'wink';

export type PuzzleCategory =
  | 'Drag & Drop'
  | 'Hidden Object'
  | 'Tricky Logic'
  | 'Visual Illusion'
  | 'Tap Sequence'
  | 'Number Trick';

export interface LevelProgress {
  stars: 1 | 2 | 3;
  bestScore: number;
}

export interface SaveState {
  unlockedLevel: number;
  completedLevels: Record<number, LevelProgress>;
  hints: number;
  score: number;
  muted: boolean;
}

export interface BaseLevelMeta {
  id: number;
  title: string;
  question: string;
  category: PuzzleCategory;
  hint: string;
  explanation: string;
}

// Engine types for levels 11-50 so every level is unique and genuinely interactive
export type EnginePuzzleSpec =
  | {
      type: 'trick-choice';
      meta: BaseLevelMeta;
      sceneTag: string;
      options: Array<{
        id: string;
        label: string;
        emoji?: string;
        color?: string;
        scale?: number;
        upsideDown?: boolean;
        decoyNote?: string;
      }>;
      correctId: string;
      layout?: 'grid' | 'list' | 'cards';
    }
  | {
      type: 'drag-reveal';
      meta: BaseLevelMeta;
      coverLabel: string;
      coverEmoji: string;
      coverColor: string;
      targetEmoji: string;
      targetLabel: string;
      decoys: Array<{ id: string; emoji: string; label: string }>;
      mode: 'uncover-tap' | 'drag-to-target';
      dropZoneLabel?: string;
      dropZoneEmoji?: string;
    }
  | {
      type: 'sequence-tap';
      meta: BaseLevelMeta;
      items: Array<{
        id: string;
        display: string;
        sub?: string;
        color: string;
        rot?: number;
      }>;
      correctOrder: string[];
    }
  | {
      type: 'number-lock';
      meta: BaseLevelMeta;
      clues: Array<{ label: string; value: string; accent?: string }>;
      answer: string;
      digits: number;
    }
  | {
      type: 'hidden-hunt';
      meta: BaseLevelMeta;
      targetName: string;
      targetEmoji: string;
      totalNeeded: number;
      props: Array<{
        id: string;
        coverEmoji: string;
        coverLabel: string;
        coverColor: string;
        contains: 'target' | 'decoy' | 'empty';
        decoyEmoji?: string;
      }>;
    }
  | {
      type: 'balance-mix';
      meta: BaseLevelMeta;
      mode: 'balance' | 'color-mix' | 'dial';
      targetValue: number;
      targetLabel: string;
      parts: Array<{
        id: string;
        label: string;
        value: number;
        color: string;
        emoji: string;
      }>;
    };
