import type { Category } from './game.js';

export const SORT_KEYS = [
  'title-asc',
  'hours-asc',
  'hours-desc',
  'date-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: Category | 'all';
  sort: SortKey;
  completedOnly: boolean;
}

export const DEFAULT_STATE: FilterState = {
  query: '',
  category: 'all',
  sort: 'title-asc',
  completedOnly: false,
};
