import type { NewVideoGame, VideoGame } from './types/game.js';
import type { GamePatch } from './types/game-patch.js';

export const EDITABLE_FIELDS: readonly (keyof NewVideoGame)[] = [
  'title',
  'gameCode',
  'category',
  'platform',
  'platforms',
  'playtimeHours',
  'price',
  'releaseDate',
  'coverImage',
  'imageAlt',
  'developer',
  'description',
  'isCompleted',
  'isAvailable',
  'requirements',
];

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function copyField<K extends keyof NewVideoGame>(
  patch: Partial<Pick<NewVideoGame, K>>,
  source: Pick<NewVideoGame, K>,
  key: K,
): void {
  patch[key] = source[key];
}

export function diffItem(original: VideoGame, edited: NewVideoGame): GamePatch {
  const patch: GamePatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: GamePatch): boolean {
  return Object.keys(patch).length === 0;
}
