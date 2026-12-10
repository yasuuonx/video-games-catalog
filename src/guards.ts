import { SORT_KEYS, type SortKey } from './types/filter-state.js';
import {
  CATEGORIES,
  PLATFORMS,
  type Category,
  type Platform,
} from './types/game.js';

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((category) => category === value);
}

export function isCategoryFilter(value: string): value is Category | 'all' {
  return value === 'all' || isCategory(value);
}

export function isPlatform(value: string): value is Platform {
  return PLATFORMS.some((platform) => platform === value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}
