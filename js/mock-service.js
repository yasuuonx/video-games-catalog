import { filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isReview, isVideoGame, parseList, parseOne } from './parse.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
function parseFiniteNumber(raw) {
    if (raw === null) {
        return null;
    }
    const trimmed = raw.trim();
    if (trimmed === '') {
        return null;
    }
    const value = Number(trimmed);
    return Number.isFinite(value) ? value : null;
}
export function readMockOptions(search) {
    const params = new URLSearchParams(search);
    const parsedDelay = parseFiniteNumber(params.get('delay'));
    const parsedFailureRate = parseFiniteNumber(params.get('failureRate'));
    const hasValidDelay = parsedDelay !== null && parsedDelay >= 0;
    const hasValidFailureRate = parsedFailureRate !== null &&
        parsedFailureRate >= 0 &&
        parsedFailureRate <= 1;
    return {
        minDelayMs: hasValidDelay ? parsedDelay : DEFAULT_MOCK_OPTIONS.minDelayMs,
        maxDelayMs: hasValidDelay ? parsedDelay : DEFAULT_MOCK_OPTIONS.maxDelayMs,
        failureRate: hasValidFailureRate
            ? parsedFailureRate
            : DEFAULT_MOCK_OPTIONS.failureRate,
        random: DEFAULT_MOCK_OPTIONS.random,
    };
}
function pickDelay(options) {
    const span = Math.max(0, options.maxDelayMs - options.minDelayMs);
    return options.minDelayMs + Math.round(options.random() * span);
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
export function createMockService(items, reviews, options = DEFAULT_MOCK_OPTIONS) {
    return {
        async getItems(signal) {
            const json = await respond(items, options, signal);
            return parseList(json, isVideoGame);
        },
        async getItem(id, signal) {
            const found = findById(items, id);
            const json = await respond(found ?? null, options, signal);
            const parsed = parseOne(json, isVideoGame);
            if (parsed === null) {
                throw new NotFoundError(id);
            }
            return parsed;
        },
        async getItemsByCategory(category, signal) {
            const filtered = filterByCategory(items, category);
            const json = await respond(filtered, options, signal);
            return parseList(json, isVideoGame);
        },
        async getItemsByPlatforms(platforms, signal) {
            const filtered = items.filter((item) => item.platforms.some((platform) => platforms.some((target) => target === platform)));
            const json = await respond(filtered, options, signal);
            return parseList(json, isVideoGame);
        },
        async searchItems(query, signal) {
            const filtered = filterByQuery(items, query);
            const json = await respond(filtered, options, signal);
            return parseList(json, isVideoGame);
        },
        async getReviews(itemId, signal) {
            const matched = reviews.filter((review) => review.itemId === itemId);
            const json = await respond(matched, options, signal);
            return parseList(json, isReview);
        },
        async getPage(_query, _signal) {
            throw new ServiceError('Операцію ще не реалізовано');
        },
        async createItem(_item, _signal) {
            throw new ServiceError('Операцію ще не реалізовано');
        },
        async updateItem(_id, _patch, _signal) {
            throw new ServiceError('Операцію ще не реалізовано');
        },
        async deleteItem(_id, _signal) {
            throw new ServiceError('Операцію ще не реалізовано');
        },
    };
}
//# sourceMappingURL=mock-service.js.map