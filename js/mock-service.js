import { applyFilters, filterByCategory, filterByQuery, findById, } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ParseError, ServiceError } from './errors.js';
import { isReview, isVideoGame, parseList, parseOne } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
    generateId: () => crypto.randomUUID(),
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
        generateId: DEFAULT_MOCK_OPTIONS.generateId,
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
    const store = items.map((item) => ({ ...item }));
    const nextId = options.generateId ?? (() => crypto.randomUUID());
    return {
        async getItems(signal) {
            const json = await respond(store, options, signal);
            return parseList(json, isVideoGame);
        },
        async getPage(query, signal) {
            const filtered = applyFilters(store, {
                query: query.query,
                category: query.category,
                sort: query.sort,
                completedOnly: query.completedOnly ?? false,
            });
            const total = filtered.length;
            const pages = Math.max(1, Math.ceil(total / PER_PAGE));
            const safePage = Math.min(Math.max(1, Math.trunc(query.page)), pages);
            const start = (safePage - 1) * PER_PAGE;
            const slice = filtered.slice(start, start + PER_PAGE);
            const json = await respond(slice, options, signal);
            return {
                data: parseList(json, isVideoGame),
                page: safePage,
                pages,
                total,
            };
        },
        async getItem(id, signal) {
            const found = findById(store, id);
            const json = await respond(found ?? null, options, signal);
            const parsed = parseOne(json, isVideoGame);
            if (parsed === null) {
                throw new NotFoundError(id);
            }
            return parsed;
        },
        async getItemsByCategory(category, signal) {
            const filtered = filterByCategory(store, category);
            const json = await respond(filtered, options, signal);
            return parseList(json, isVideoGame);
        },
        async getItemsByPlatforms(platforms, signal) {
            const filtered = store.filter((item) => item.platforms.some((platform) => platforms.some((target) => target === platform)));
            const json = await respond(filtered, options, signal);
            return parseList(json, isVideoGame);
        },
        async searchItems(query, signal) {
            const filtered = filterByQuery(store, query);
            const json = await respond(filtered, options, signal);
            return parseList(json, isVideoGame);
        },
        async getReviews(itemId, signal) {
            const matched = reviews.filter((review) => review.itemId === itemId);
            const json = await respond(matched, options, signal);
            return parseList(json, isReview);
        },
        async createItem(item, signal) {
            const created = {
                id: nextId(),
                ...item,
            };
            const json = await respond(created, options, signal);
            const parsed = parseOne(json, isVideoGame);
            if (parsed === null) {
                throw new ParseError();
            }
            store.push(parsed);
            return parsed;
        },
        async updateItem(id, patch, signal) {
            const index = store.findIndex((item) => item.id === id);
            const existing = index === -1 ? undefined : store[index];
            if (existing === undefined) {
                await respond(null, options, signal);
                throw new NotFoundError(id);
            }
            const updated = {
                ...existing,
                ...patch,
            };
            const json = await respond(updated, options, signal);
            const parsed = parseOne(json, isVideoGame);
            if (parsed === null) {
                throw new ParseError();
            }
            store[index] = parsed;
            return parsed;
        },
        async deleteItem(id, signal) {
            const index = store.findIndex((item) => item.id === id);
            const existing = index === -1 ? undefined : store[index];
            if (existing === undefined) {
                await respond(null, options, signal);
                throw new NotFoundError(id);
            }
            await respond(existing, options, signal);
            store.splice(index, 1);
        },
    };
}
//# sourceMappingURL=mock-service.js.map