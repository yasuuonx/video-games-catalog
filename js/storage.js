import { isRecord } from './parse.js';
export const FAVORITES_KEY = 'video-games-catalog:favorites:v1';
export const THEME_KEY = 'video-games-catalog:theme:v1';
export const GAME_STATUSES_KEY = 'video-games-catalog:statuses:v1';
export const THEME_PREFERENCES = ['system', 'light', 'dark'];
export const GAME_USER_STATUSES = [
    'playing',
    'completed',
    'postponed',
];
export const GAME_STATUS_LABELS = {
    playing: 'Граю',
    completed: 'Пройдено',
    postponed: 'Відкладено',
};
export function isThemePreference(value) {
    return (typeof value === 'string' &&
        THEME_PREFERENCES.some((item) => item === value));
}
export function isGameStatus(value) {
    return (typeof value === 'string' &&
        GAME_USER_STATUSES.some((item) => item === value));
}
function safeJsonParse(text) {
    if (text === null) {
        return null;
    }
    try {
        const parsed = JSON.parse(text);
        return parsed;
    }
    catch {
        return null;
    }
}
export function parseFavorites(text) {
    const parsed = safeJsonParse(text);
    if (!Array.isArray(parsed)) {
        return new Set();
    }
    const ids = [];
    for (const item of parsed) {
        if (typeof item === 'string' && item !== '') {
            ids.push(item);
        }
    }
    return new Set(ids);
}
export function serializeFavorites(ids) {
    return JSON.stringify([...ids]);
}
export function toggleFavorite(ids, id) {
    const next = new Set(ids);
    if (next.has(id)) {
        next.delete(id);
    }
    else {
        next.add(id);
    }
    return next;
}
export function parseTheme(text) {
    return isThemePreference(text) ? text : 'system';
}
export function parseGameStatuses(text) {
    const parsed = safeJsonParse(text);
    if (!isRecord(parsed)) {
        return {};
    }
    const result = {};
    for (const [id, status] of Object.entries(parsed)) {
        if (id !== '' && isGameStatus(status)) {
            result[id] = status;
        }
    }
    return result;
}
export function serializeGameStatuses(statuses) {
    return JSON.stringify(statuses);
}
export function setGameStatus(statuses, id, status) {
    return { ...statuses, [id]: status };
}
export function nextGameStatus(current) {
    switch (current) {
        case 'playing':
            return 'completed';
        case 'completed':
            return 'postponed';
        case 'postponed':
            return 'playing';
        default: {
            const unreachable = current;
            throw new Error(`Невідомий статус гри ${String(unreachable)}`);
        }
    }
}
export function readItem(storage, key) {
    try {
        return storage.getItem(key);
    }
    catch {
        return null;
    }
}
export function writeItem(storage, key, value) {
    try {
        storage.setItem(key, value);
        return true;
    }
    catch {
        return false;
    }
}
export function loadFavorites(storage) {
    return parseFavorites(readItem(storage, FAVORITES_KEY));
}
export function saveFavorites(storage, ids) {
    return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}
export function loadTheme(storage) {
    return parseTheme(readItem(storage, THEME_KEY));
}
export function saveTheme(storage, theme) {
    return writeItem(storage, THEME_KEY, theme);
}
export function loadGameStatuses(storage) {
    return parseGameStatuses(readItem(storage, GAME_STATUSES_KEY));
}
export function saveGameStatuses(storage, statuses) {
    return writeItem(storage, GAME_STATUSES_KEY, serializeGameStatuses(statuses));
}
//# sourceMappingURL=storage.js.map