import { ParseError } from './errors.js';
import { isCategory, isPlatform } from './guards.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isNullableNumber(value) {
    return value === null || (typeof value === 'number' && Number.isFinite(value));
}
function isPlatformValue(value) {
    return typeof value === 'string' && isPlatform(value);
}
export function isRequirement(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.parameter === 'string' &&
        typeof value.minimum === 'string' &&
        typeof value.recommended === 'string');
}
export function isVideoGame(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.id === 'string' &&
        typeof value.title === 'string' &&
        typeof value.gameCode === 'string' &&
        typeof value.category === 'string' &&
        isCategory(value.category) &&
        typeof value.platform === 'string' &&
        isPlatform(value.platform) &&
        Array.isArray(value.platforms) &&
        value.platforms.every(isPlatformValue) &&
        isNullableNumber(value.playtimeHours) &&
        isNullableNumber(value.price) &&
        typeof value.releaseDate === 'string' &&
        typeof value.coverImage === 'string' &&
        typeof value.imageAlt === 'string' &&
        typeof value.developer === 'string' &&
        typeof value.description === 'string' &&
        typeof value.isCompleted === 'boolean' &&
        typeof value.isAvailable === 'boolean' &&
        Array.isArray(value.requirements) &&
        value.requirements.every(isRequirement));
}
export function isReview(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.id === 'string' &&
        typeof value.itemId === 'string' &&
        typeof value.author === 'string' &&
        typeof value.rating === 'number' &&
        Number.isFinite(value.rating) &&
        typeof value.comment === 'string' &&
        typeof value.date === 'string' &&
        (value.platform === undefined || isPlatformValue(value.platform)));
}
function safeJsonParse(json) {
    try {
        const parsed = JSON.parse(json);
        return parsed;
    }
    catch {
        return undefined;
    }
}
export function parseList(json, isItem) {
    const data = safeJsonParse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = safeJsonParse(json);
    return isItem(data) ? data : null;
}
function parseJsonOrThrow(json) {
    try {
        const parsed = JSON.parse(json);
        return parsed;
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
export function parseJsonList(json, isItem) {
    const data = parseJsonOrThrow(json);
    if (!Array.isArray(data)) {
        throw new ParseError();
    }
    const values = data;
    return values.filter(isItem);
}
export function parseJsonOne(json, isItem) {
    const data = parseJsonOrThrow(json);
    if (!isItem(data)) {
        throw new ParseError();
    }
    return data;
}
export function isPageResponse(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.first === 'number' &&
        Number.isFinite(value.first) &&
        isNullableNumber(value.prev) &&
        isNullableNumber(value.next) &&
        typeof value.last === 'number' &&
        Number.isFinite(value.last) &&
        typeof value.pages === 'number' &&
        Number.isFinite(value.pages) &&
        typeof value.items === 'number' &&
        Number.isFinite(value.items) &&
        Array.isArray(value.data));
}
export function parsePageResponse(json, isItem) {
    const data = safeJsonParse(json);
    if (!isPageResponse(data)) {
        return null;
    }
    const page = data.prev !== null ? data.prev + 1 : data.first;
    return {
        data: data.data.filter(isItem),
        page,
        pages: data.pages,
        total: data.items,
    };
}
//# sourceMappingURL=parse.js.map