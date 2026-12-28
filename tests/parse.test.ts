import { describe, expect, it } from 'vitest';
import { GAMES } from '../src/data.js';
import { ParseError } from '../src/errors.js';
import {
  isPageResponse,
  isReview,
  isVideoGame,
  parseJsonList,
  parseJsonOne,
  parseList,
  parseOne,
  parsePageResponse,
} from '../src/parse.js';
import { REVIEWS } from '../src/reviews-data.js';

describe('parse', () => {
  const validGame = GAMES[0];
  const validReview = REVIEWS[0];

  it('validates VideoGame and Review records', () => {
    expect(isVideoGame(validGame)).toBe(true);
    expect(isVideoGame({ ...validGame, category: 'unknown' })).toBe(false);
    expect(isVideoGame(null)).toBe(false);

    expect(isReview(validReview)).toBe(true);
    expect(isReview({ ...validReview, rating: Number.NaN })).toBe(false);
  });

  it('parses lists and single items safely', () => {
    const json = JSON.stringify([validGame, { broken: true }]);
    expect(parseList(json, isVideoGame)).toHaveLength(1);
    expect(parseList('not-json', isVideoGame)).toEqual([]);
    expect(parseList('{}', isVideoGame)).toEqual([]);

    expect(parseOne(JSON.stringify(validGame), isVideoGame)?.id).toBe(
      validGame?.id,
    );
    expect(parseOne('{}', isVideoGame)).toBeNull();
  });

  it('throws ParseError for strict JSON list and single item parsers', () => {
    expect(() => parseJsonList('{bad json', isVideoGame)).toThrow(ParseError);
    expect(() => parseJsonList('{}', isVideoGame)).toThrow(ParseError);
    expect(
      parseJsonList(JSON.stringify([validGame]), isVideoGame),
    ).toHaveLength(1);

    expect(() => parseJsonOne('{}', isVideoGame)).toThrow(ParseError);
    expect(parseJsonOne(JSON.stringify(validGame), isVideoGame).id).toBe(
      validGame?.id,
    );
  });

  it('parses paginated responses and rejects plain arrays', () => {
    const payload = {
      first: 1,
      prev: 1,
      next: 3,
      last: 3,
      pages: 3,
      items: 16,
      data: [validGame, { invalid: true }],
    };
    expect(isPageResponse(payload)).toBe(true);
    const page = parsePageResponse(JSON.stringify(payload), isVideoGame);
    expect(page).not.toBeNull();
    expect(page?.page).toBe(2);
    expect(page?.pages).toBe(3);
    expect(page?.total).toBe(16);
    expect(page?.data).toHaveLength(1);

    expect(parsePageResponse('[]', isVideoGame)).toBeNull();
  });
});
