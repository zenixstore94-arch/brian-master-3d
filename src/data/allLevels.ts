import { BaseLevelMeta, EnginePuzzleSpec } from '../types/game';
import { FIRST_TEN_META } from './firstTenMeta';
import { LEVELS_11_TO_50 } from './levels11to50';

export const ALL_LEVELS_META: BaseLevelMeta[] = [
  ...FIRST_TEN_META,
  ...LEVELS_11_TO_50.map((s) => s.meta),
];

export function getLevelMeta(levelId: number): BaseLevelMeta {
  return ALL_LEVELS_META.find((l) => l.id === levelId) ?? ALL_LEVELS_META[0];
}

export function getEngineSpec(levelId: number): EnginePuzzleSpec | null {
  return LEVELS_11_TO_50.find((s) => s.meta.id === levelId) ?? null;
}
