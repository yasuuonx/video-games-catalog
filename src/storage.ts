import { isRecord } from './parse.js';

export const FAVORITES_KEY = 'video-games-catalog:favorites:v1';
export const THEME_KEY = 'video-games-catalog:theme:v1';
export const GAME_STATUSES_KEY = 'video-games-catalog:statuses:v1';

export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export const GAME_USER_STATUSES = [
  'playing',
  'completed',
  'postponed',
] as const;
export type GameUserStatus = (typeof GAME_USER_STATUSES)[number];

export const GAME_STATUS_LABELS: Readonly<Record<GameUserStatus, string>> = {
  playing: 'Граю',
  completed: 'Пройдено',
  postponed: 'Відкладено',
};

export function isThemePreference(value: unknown): value is ThemePreference {
  return (
    typeof value === 'string' &&
    THEME_PREFERENCES.some((item) => item === value)
  );
}

export function isGameStatus(value: unknown): value is GameUserStatus {
  return (
    typeof value === 'string' &&
    GAME_USER_STATUSES.some((item) => item === value)
  );
}

function safeJsonParse(text: string | null): unknown {
  if (text === null) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed;
  } catch {
    return null;
  }
}

export function parseFavorites(text: string | null): ReadonlySet<string> {
  const parsed = safeJsonParse(text);
  if (!Array.isArray(parsed)) {
    return new Set();
  }
  const ids: string[] = [];
  for (const item of parsed) {
    if (typeof item === 'string' && item !== '') {
      ids.push(item);
    }
  }
  return new Set(ids);
}

export function serializeFavorites(ids: ReadonlySet<string>): string {
  return JSON.stringify([...ids]);
}

export function toggleFavorite(
  ids: ReadonlySet<string>,
  id: string,
): ReadonlySet<string> {
  const next = new Set(ids);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}

export function parseTheme(text: string | null): ThemePreference {
  return isThemePreference(text) ? text : 'system';
}

export function parseGameStatuses(
  text: string | null,
): Record<string, GameUserStatus> {
  const parsed = safeJsonParse(text);
  if (!isRecord(parsed)) {
    return {};
  }
  const result: Record<string, GameUserStatus> = {};
  for (const [id, status] of Object.entries(parsed)) {
    if (id !== '' && isGameStatus(status)) {
      result[id] = status;
    }
  }
  return result;
}

export function serializeGameStatuses(
  statuses: Readonly<Record<string, GameUserStatus>>,
): string {
  return JSON.stringify(statuses);
}

export function setGameStatus(
  statuses: Readonly<Record<string, GameUserStatus>>,
  id: string,
  status: GameUserStatus,
): Record<string, GameUserStatus> {
  return { ...statuses, [id]: status };
}

export function nextGameStatus(current: GameUserStatus): GameUserStatus {
  switch (current) {
    case 'playing':
      return 'completed';
    case 'completed':
      return 'postponed';
    case 'postponed':
      return 'playing';
    default: {
      const unreachable: never = current;
      throw new Error(`Невідомий статус гри ${String(unreachable)}`);
    }
  }
}

export function readItem(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeItem(
  storage: Storage,
  key: string,
  value: string,
): boolean {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadFavorites(storage: Storage): ReadonlySet<string> {
  return parseFavorites(readItem(storage, FAVORITES_KEY));
}

export function saveFavorites(
  storage: Storage,
  ids: ReadonlySet<string>,
): boolean {
  return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}

export function loadTheme(storage: Storage): ThemePreference {
  return parseTheme(readItem(storage, THEME_KEY));
}

export function saveTheme(storage: Storage, theme: ThemePreference): boolean {
  return writeItem(storage, THEME_KEY, theme);
}

export function loadGameStatuses(
  storage: Storage,
): Record<string, GameUserStatus> {
  return parseGameStatuses(readItem(storage, GAME_STATUSES_KEY));
}

export function saveGameStatuses(
  storage: Storage,
  statuses: Readonly<Record<string, GameUserStatus>>,
): boolean {
  return writeItem(storage, GAME_STATUSES_KEY, serializeGameStatuses(statuses));
}
