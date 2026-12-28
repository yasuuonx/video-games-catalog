import type { FilterState, SortKey } from './types/filter-state.js';
import type { Category, Platform, VideoGame } from './types/game.js';

const titleCollator = new Intl.Collator('uk-UA');

export type Comparator<T> = (a: T, b: T) => number;

export interface CatalogStats {
  count: number;
  totalHours: number;
  averageHours: number | null;
  minHours: number | null;
  maxHours: number | null;
  completedCount: number;
  availableCount: number;
}

export type LookupResult =
  | { status: 'found'; item: VideoGame }
  | { status: 'not-found'; id: string | null };

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(
  item: VideoGame,
  normalizedQuery: string,
): boolean {
  if (normalizedQuery === '') {
    return true;
  }
  return (
    normalize(item.title).includes(normalizedQuery) ||
    normalize(item.description).includes(normalizedQuery)
  );
}

export function filterByQuery(
  items: readonly VideoGame[],
  query: string,
): VideoGame[] {
  const needle = normalize(query);
  if (needle === '') {
    return [...items];
  }
  return items.filter((item) => matchesQuery(item, needle));
}

export function filterByCategory(
  items: readonly VideoGame[],
  category: Category | 'all',
): VideoGame[] {
  if (category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

export function filterByCompleted(
  items: readonly VideoGame[],
  completedOnly: boolean,
): VideoGame[] {
  if (!completedOnly) {
    return [...items];
  }
  return items.filter((item) => item.isCompleted);
}

export function compareByTitle(a: VideoGame, b: VideoGame): number {
  return titleCollator.compare(a.title, b.title);
}

export function compareByHoursAsc(a: VideoGame, b: VideoGame): number {
  const hoursA = a.playtimeHours ?? Infinity;
  const hoursB = b.playtimeHours ?? Infinity;
  if (hoursA === hoursB) {
    return 0;
  }
  return hoursA - hoursB;
}

export function compareByHoursDesc(a: VideoGame, b: VideoGame): number {
  const hoursA = a.playtimeHours ?? -Infinity;
  const hoursB = b.playtimeHours ?? -Infinity;
  if (hoursA === hoursB) {
    return 0;
  }
  return hoursB - hoursA;
}

export function compareByDateDesc(a: VideoGame, b: VideoGame): number {
  return b.releaseDate.localeCompare(a.releaseDate);
}

export const COMPARATORS = {
  'title-asc': compareByTitle,
  'hours-asc': compareByHoursAsc,
  'hours-desc': compareByHoursDesc,
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<VideoGame>>;

export function getComparator(sortKey: SortKey): Comparator<VideoGame> {
  return COMPARATORS[sortKey];
}

export function applyFilters(
  items: readonly VideoGame[],
  state: FilterState,
): VideoGame[] {
  const afterQuery = filterByQuery(items, state.query);
  const afterCategory = filterByCategory(afterQuery, state.category);
  const afterCompleted = filterByCompleted(afterCategory, state.completedOnly);
  return afterCompleted.toSorted(getComparator(state.sort));
}

export function calculateStats(items: readonly VideoGame[]): CatalogStats {
  const initial = {
    count: 0,
    timedCount: 0,
    totalHours: 0,
    minHours: Infinity,
    maxHours: -Infinity,
    completedCount: 0,
    availableCount: 0,
  };

  const acc = items.reduce((result, item) => {
    const hours = item.playtimeHours;
    if (hours === null) {
      return {
        ...result,
        count: result.count + 1,
        completedCount: result.completedCount + (item.isCompleted ? 1 : 0),
        availableCount: result.availableCount + (item.isAvailable ? 1 : 0),
      };
    }
    return {
      count: result.count + 1,
      timedCount: result.timedCount + 1,
      totalHours: result.totalHours + hours,
      minHours: Math.min(result.minHours, hours),
      maxHours: Math.max(result.maxHours, hours),
      completedCount: result.completedCount + (item.isCompleted ? 1 : 0),
      availableCount: result.availableCount + (item.isAvailable ? 1 : 0),
    };
  }, initial);

  return {
    count: acc.count,
    totalHours: acc.totalHours,
    averageHours: acc.timedCount === 0 ? null : acc.totalHours / acc.timedCount,
    minHours: acc.timedCount === 0 ? null : acc.minHours,
    maxHours: acc.timedCount === 0 ? null : acc.maxHours,
    completedCount: acc.completedCount,
    availableCount: acc.availableCount,
  };
}

function createEmptyCategoryCounts(): Record<Category, number> {
  return {
    arpg: 0,
    rpg: 0,
    strategy: 0,
    shooter: 0,
    moba: 0,
    simulator: 0,
  };
}

export function countByCategory(
  items: readonly VideoGame[],
): Record<Category, number> {
  const counts = createEmptyCategoryCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

function createEmptyPlatformCounts(): Record<Platform, number> {
  return {
    'pc-windows': 0,
    'pc-linux': 0,
    'pc-macos': 0,
    ps5: 0,
    'xbox-series': 0,
    'nintendo-switch': 0,
  };
}

export function countByPlatform(
  items: readonly VideoGame[],
): Record<Platform, number> {
  const counts = createEmptyPlatformCounts();
  for (const item of items) {
    for (const platform of item.platforms) {
      counts[platform] += 1;
    }
  }
  return counts;
}

export function findById<T extends { readonly id: string }>(
  items: readonly T[],
  id: string,
): T | undefined {
  return items.find((item) => item.id === id);
}

export function lookupItem(
  items: readonly VideoGame[],
  id: string | null,
): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}
