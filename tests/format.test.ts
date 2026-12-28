import { describe, expect, it } from 'vitest';
import {
  buildDetailsUrl,
  categoryLabel,
  formatFavoritesCount,
  formatHours,
  formatPrice,
  GAME_FORMS,
  platformLabel,
  pluralize,
} from '../src/format.js';

describe('format', () => {
  it.each([
    { count: 1, expected: 'гра' },
    { count: 2, expected: 'гри' },
    { count: 5, expected: 'ігор' },
    { count: 21, expected: 'гра' },
  ])('pluralizes $count as "$expected"', ({ count, expected }) => {
    expect(pluralize(count, GAME_FORMS)).toBe(expected);
  });

  it('formats price, hours, favorites count, and URLs', () => {
    expect(formatPrice(null)).toBe('Ціну не вказано');
    expect(formatPrice(0)).toBe('Безкоштовно');
    expect(formatPrice(650)).toContain('650');

    expect(formatHours(null)).toBe('Без обмежень');
    expect(formatHours(1)).toBe('1 година');
    expect(formatHours(5)).toBe('5 годин');

    expect(formatFavoritesCount(3)).toBe('У вибраному 3 гри');
    expect(buildDetailsUrl('game-poe2', 'https://example.com/')).toBe(
      'https://example.com/details.html?id=game-poe2',
    );
  });

  it('returns Ukrainian labels for categories and platforms', () => {
    expect(categoryLabel('arpg')).toBe('Action RPG');
    expect(categoryLabel('strategy')).toBe('Стратегія');
    expect(platformLabel('pc-windows')).toBe('Windows (PC)');
    expect(platformLabel('ps5')).toBe('PlayStation 5');
  });
});
