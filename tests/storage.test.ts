import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FAVORITES_KEY,
  GAME_STATUSES_KEY,
  loadFavorites,
  loadGameStatuses,
  loadTheme,
  nextGameStatus,
  parseFavorites,
  parseGameStatuses,
  parseTheme,
  saveFavorites,
  saveGameStatuses,
  saveTheme,
  serializeFavorites,
  serializeGameStatuses,
  setGameStatus,
  THEME_KEY,
  toggleFavorite,
} from '../src/storage.js';

describe('storage', () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('parses, toggles, and serializes favorites', () => {
    const initial = parseFavorites(
      JSON.stringify(['game-poe2', 123, '', 'game-skyrim']),
    );
    expect([...initial]).toEqual(['game-poe2', 'game-skyrim']);

    const added = toggleFavorite(initial, 'game-civ6');
    expect(added.has('game-civ6')).toBe(true);
    expect(initial.has('game-civ6')).toBe(false);

    const removed = toggleFavorite(added, 'game-poe2');
    expect(removed.has('game-poe2')).toBe(false);
    expect(parseFavorites(serializeFavorites(removed))).toEqual(removed);
  });

  it('returns empty favorites for broken JSON or non-array data', () => {
    expect(parseFavorites(null).size).toBe(0);
    expect(parseFavorites('{broken').size).toBe(0);
    expect(parseFavorites('{"a":1}').size).toBe(0);
  });

  it('validates theme preference with system fallback', () => {
    expect(parseTheme('light')).toBe('light');
    expect(parseTheme('dark')).toBe('dark');
    expect(parseTheme('system')).toBe('system');
    expect(parseTheme('sepia')).toBe('system');
    expect(parseTheme(null)).toBe('system');
  });

  it('parses, updates, cycles, and serializes game statuses', () => {
    const parsed = parseGameStatuses(
      JSON.stringify({
        'game-poe2': 'playing',
        'game-skyrim': 'completed',
        'game-civ6': 'postponed',
        'game-bad': 'unknown-status',
        '': 'playing',
      }),
    );
    expect(parsed).toEqual({
      'game-poe2': 'playing',
      'game-skyrim': 'completed',
      'game-civ6': 'postponed',
    });

    const updated = setGameStatus(parsed, 'game-poe2', 'completed');
    expect(updated['game-poe2']).toBe('completed');
    expect(parsed['game-poe2']).toBe('playing');
    expect(parseGameStatuses(serializeGameStatuses(updated))).toEqual(updated);

    expect(nextGameStatus('playing')).toBe('completed');
    expect(nextGameStatus('completed')).toBe('postponed');
    expect(nextGameStatus('postponed')).toBe('playing');
  });

  it('handles broken JSON for game statuses without throwing', () => {
    expect(parseGameStatuses(null)).toEqual({});
    expect(parseGameStatuses('[1,2,3]')).toEqual({});
    expect(parseGameStatuses('{bad')).toEqual({});
  });

  it('persists and loads favorites, theme, and statuses via localStorage', () => {
    expect(saveFavorites(window.localStorage, new Set(['game-poe2']))).toBe(
      true,
    );
    expect(window.localStorage.getItem(FAVORITES_KEY)).toBe('["game-poe2"]');
    expect([...loadFavorites(window.localStorage)]).toEqual(['game-poe2']);

    expect(saveTheme(window.localStorage, 'dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(loadTheme(window.localStorage)).toBe('dark');

    expect(
      saveGameStatuses(window.localStorage, { 'game-poe2': 'postponed' }),
    ).toBe(true);
    expect(window.localStorage.getItem(GAME_STATUSES_KEY)).toBe(
      '{"game-poe2":"postponed"}',
    );
    expect(loadGameStatuses(window.localStorage)).toEqual({
      'game-poe2': 'postponed',
    });
  });

  it('returns false on QuotaExceededError and safe defaults when getItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    expect(saveFavorites(window.localStorage, new Set(['game-poe2']))).toBe(
      false,
    );
    expect(saveTheme(window.localStorage, 'light')).toBe(false);
    expect(
      saveGameStatuses(window.localStorage, { 'game-poe2': 'playing' }),
    ).toBe(false);

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    expect(loadFavorites(window.localStorage).size).toBe(0);
    expect(loadTheme(window.localStorage)).toBe('system');
    expect(loadGameStatuses(window.localStorage)).toEqual({});
  });
});
