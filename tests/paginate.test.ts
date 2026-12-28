import { describe, expect, it } from 'vitest';
import { paginate } from '../src/paginate.js';

describe('paginate', () => {
  const sample = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

  it.each([
    {
      page: 1,
      perPage: 3,
      expectedData: ['a', 'b', 'c'],
      expectedPage: 1,
      expectedPages: 3,
    },
    {
      page: 2,
      perPage: 3,
      expectedData: ['d', 'e', 'f'],
      expectedPage: 2,
      expectedPages: 3,
    },
    {
      page: 3,
      perPage: 3,
      expectedData: ['g'],
      expectedPage: 3,
      expectedPages: 3,
    },
    {
      page: 99,
      perPage: 3,
      expectedData: ['g'],
      expectedPage: 3,
      expectedPages: 3,
    },
    {
      page: 0,
      perPage: 3,
      expectedData: ['a', 'b', 'c'],
      expectedPage: 1,
      expectedPages: 3,
    },
  ])(
    'paginates page=$page with perPage=$perPage',
    ({ page, perPage, expectedData, expectedPage, expectedPages }) => {
      const result = paginate(sample, page, perPage);
      expect(result).toEqual({
        data: expectedData,
        page: expectedPage,
        pages: expectedPages,
        total: sample.length,
      });
    },
  );

  it('handles empty list', () => {
    expect(paginate([], 1, 6)).toEqual({
      data: [],
      page: 1,
      pages: 0,
      total: 0,
    });
  });
});
