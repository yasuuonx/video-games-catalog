import { describe, expect, it } from 'vitest';
import {
  applyFilters,
  calculateStats,
  countByCategory,
  countByPlatform,
  filterByCategory,
  filterByCompleted,
  filterByQuery,
  lookupItem,
  normalize,
} from '../src/collection.js';
import { GAMES } from '../src/data.js';
import type { FilterState } from '../src/types/filter-state.js';

describe('collection', () => {
  it('normalizes whitespace and case for Ukrainian text', () => {
    expect(normalize('  Відьмак 3  ')).toBe('відьмак 3');
  });

  it.each([
    { query: 'skyrim', expectedId: 'game-skyrim' },
    { query: '  SKYRIM  ', expectedId: 'game-skyrim' },
    { query: '4x-стратегія', expectedId: 'game-civ6' },
  ])('filters games by query "$query"', ({ query, expectedId }) => {
    const result = filterByQuery(GAMES, query);
    expect(result.some((game) => game.id === expectedId)).toBe(true);
  });

  it('returns shallow copy when query is empty', () => {
    const result = filterByQuery(GAMES, '   ');
    expect(result).toHaveLength(GAMES.length);
    expect(result).not.toBe(GAMES);
  });

  it('filters by category and handles "all"', () => {
    const rpgs = filterByCategory(GAMES, 'rpg');
    expect(rpgs.length).toBeGreaterThan(0);
    expect(rpgs.every((game) => game.category === 'rpg')).toBe(true);
    expect(filterByCategory(GAMES, 'all')).toHaveLength(GAMES.length);
  });

  it('filters completed games only when enabled', () => {
    const completed = filterByCompleted(GAMES, true);
    expect(completed.length).toBeGreaterThan(0);
    expect(completed.every((game) => game.isCompleted)).toBe(true);
    expect(filterByCompleted(GAMES, false)).toHaveLength(GAMES.length);
  });

  it.each([
    { sort: 'title-asc' as const },
    { sort: 'hours-asc' as const },
    { sort: 'hours-desc' as const },
    { sort: 'date-desc' as const },
  ])(
    'applies filters and sorts by $sort without mutating input',
    ({ sort }) => {
      const originalIds = GAMES.map((game) => game.id);
      const state: FilterState = {
        query: '',
        category: 'all',
        completedOnly: false,
        sort,
      };
      const sorted = applyFilters(GAMES, state);
      expect(sorted).toHaveLength(GAMES.length);
      expect(GAMES.map((game) => game.id)).toEqual(originalIds);

      if (sort === 'date-desc' && sorted.length >= 2) {
        const first = sorted[0];
        const second = sorted[1];
        if (first !== undefined && second !== undefined) {
          expect(first.releaseDate >= second.releaseDate).toBe(true);
        }
      }
    },
  );

  it('calculates stats for empty and non-empty lists', () => {
    expect(calculateStats([])).toEqual({
      count: 0,
      totalHours: 0,
      averageHours: null,
      minHours: null,
      maxHours: null,
      completedCount: 0,
      availableCount: 0,
    });

    const stats = calculateStats(GAMES);
    expect(stats.count).toBe(GAMES.length);
    expect(stats.totalHours).toBeGreaterThan(0);
    expect(stats.averageHours).not.toBeNull();
    expect(stats.minHours).not.toBeNull();
    expect(stats.maxHours).not.toBeNull();
  });

  it('counts games by category and platform', () => {
    const byCategory = countByCategory(GAMES);
    const totalCat = Object.values(byCategory).reduce((a, b) => a + b, 0);
    expect(totalCat).toBe(GAMES.length);

    const byPlatform = countByPlatform(GAMES);
    expect(byPlatform['pc-windows']).toBeGreaterThan(0);
  });

  it('looks up game by id and handles missing or null id', () => {
    const found = lookupItem(GAMES, 'game-poe2');
    expect(found.status).toBe('found');
    if (found.status === 'found') {
      expect(found.item.id).toBe('game-poe2');
    }

    expect(lookupItem(GAMES, 'missing-id')).toEqual({
      status: 'not-found',
      id: 'missing-id',
    });
    expect(lookupItem(GAMES, null)).toEqual({
      status: 'not-found',
      id: null,
    });
  });
});
