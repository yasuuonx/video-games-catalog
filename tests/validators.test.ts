import { describe, expect, it } from 'vitest';
import { GAMES } from '../src/data.js';
import type { ValidationContext } from '../src/types/validation.js';
import {
  normalizeSpaces,
  validateNotInFuture,
  validatePlatformsRequired,
  validatePlayedPlatform,
  validateReleaseDate,
  validateTitleUnique,
  validateTrimmedLength,
} from '../src/validators.js';

describe('validators', () => {
  it('normalizes repeated spaces', () => {
    expect(normalizeSpaces('  Path   of   Exile 2  ')).toBe('Path of Exile 2');
  });

  it.each([
    { value: 'a', min: 2, max: 10, valid: false },
    { value: '   ab   ', min: 2, max: 10, valid: true },
    { value: '12345678901', min: 2, max: 10, valid: false },
  ])(
    'validateTrimmedLength($min, $max) for "$value"',
    ({ value, min, max, valid }) => {
      const message = validateTrimmedLength(min, max)(value);
      expect(message === '').toBe(valid);
    },
  );

  it('validates title uniqueness ignoring current item id', () => {
    const context: ValidationContext = {
      items: GAMES,
      currentId: null,
      today: '2026-04-01',
      isCompleted: false,
    };
    expect(validateTitleUnique('Path of Exile 2', context)).not.toBe('');
    expect(
      validateTitleUnique('Path of Exile 2', {
        ...context,
        currentId: 'game-poe2',
      }),
    ).toBe('');
    expect(validateTitleUnique('Нова унікальна гра', context)).toBe('');
  });

  it('validates release dates and future dates', () => {
    const context: ValidationContext = {
      items: [],
      currentId: null,
      today: '2026-04-01',
      isCompleted: true,
    };
    expect(validateNotInFuture('2026-05-01', context)).not.toBe('');
    expect(validateNotInFuture('2026-03-01', context)).toBe('');
    expect(validateReleaseDate('2026-05-01', context)).not.toBe('');
    expect(
      validateReleaseDate('2030-01-01', { ...context, isCompleted: false }),
    ).not.toBe('');
    expect(validateReleaseDate('2025-11-11', context)).toBe('');
  });

  it('validates required platforms and allowed played platform', () => {
    expect(validatePlatformsRequired([])).not.toBe('');
    expect(validatePlatformsRequired(['pc-windows'])).toBe('');

    const ctx = { allowedPlatformLabels: ['Windows (PC)', 'PlayStation 5'] };
    expect(validatePlayedPlatform('Windows (PC)', ctx)).toBe('');
    expect(validatePlayedPlatform('Nintendo Switch', ctx)).not.toBe('');
  });
});
