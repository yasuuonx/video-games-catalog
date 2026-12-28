import { describe, expect, it } from 'vitest';
import {
  buildCatalogParams,
  buildWhere,
  readCatalogQuery,
  writeCatalogQuery,
} from '../src/catalog-query.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';

describe('catalog-query', () => {
  it('reads defaults for empty or invalid params', () => {
    expect(readCatalogQuery(new URLSearchParams())).toEqual(DEFAULT_QUERY);
    expect(
      readCatalogQuery(new URLSearchParams('category=bad&sort=bad&page=-3&q=')),
    ).toEqual(DEFAULT_QUERY);
  });

  it('reads and serializes valid query omitting defaults', () => {
    const parsed = readCatalogQuery(
      new URLSearchParams(
        'q=skyrim&category=rpg&sort=date-desc&page=2&completedOnly=true',
      ),
    );
    expect(parsed).toEqual({
      query: 'skyrim',
      category: 'rpg',
      sort: 'date-desc',
      page: 2,
      completedOnly: true,
    });
    expect(writeCatalogQuery(DEFAULT_QUERY)).toBe('');
    expect(writeCatalogQuery(parsed)).toBe(
      'q=skyrim&category=rpg&sort=date-desc&completedOnly=true&page=2',
    );
  });

  it('builds _where clause and catalog params', () => {
    expect(buildWhere(DEFAULT_QUERY)).toBeNull();
    const params = buildCatalogParams({
      query: '  Skyrim ',
      category: 'rpg',
      sort: 'hours-desc',
      page: 2,
      completedOnly: true,
    });
    expect(params._sort).toBe('-playtimeHours');
    expect(params._page).toBe('2');
    expect(params._per_page).toBe('6');
    expect(params._where).toBeDefined();
    if (params._where !== undefined) {
      const parsed: unknown = JSON.parse(params._where);
      expect(parsed).toEqual({
        category: { eq: 'rpg' },
        isCompleted: { eq: true },
        or: [
          { title: { contains: 'skyrim' } },
          { description: { contains: 'skyrim' } },
        ],
      });
    }
  });
});
