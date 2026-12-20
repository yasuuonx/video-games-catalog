import type { SortKey } from './filter-state.js';
import type { Category } from './game.js';

export const PER_PAGE = 6;

export interface CatalogQuery {
  query: string;
  category: Category | 'all';
  sort: SortKey;
  page: number;
  completedOnly?: boolean;
}

export const DEFAULT_QUERY: CatalogQuery = {
  query: '',
  category: 'all',
  sort: 'title-asc',
  page: 1,
};

export interface Page<T> {
  data: readonly T[];
  page: number;
  pages: number;
  total: number;
}
