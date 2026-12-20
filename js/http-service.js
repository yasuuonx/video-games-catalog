import { normalize } from './collection.js';
import { HttpError, isAbortError, NetworkError, NotFoundError, ServiceError, } from './errors.js';
import { isReview, isVideoGame, parseJsonList, parseJsonOne, } from './parse.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
    const needle = normalize(query);
    if (needle === '') {
        return {};
    }
    const where = {
        or: [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ],
    };
    return { _where: JSON.stringify(where) };
}
export async function requestText(fetchFn, url, signal) {
    let response;
    try {
        response = await fetchFn(url, {
            headers: { Accept: 'application/json' },
            signal,
        });
    }
    catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    try {
        return await response.text();
    }
    catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new NetworkError({ cause: error });
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, signal);
        return parseJsonList(text, isItem);
    }
    return {
        async getItems(signal) {
            return getList('games', {}, isVideoGame, signal);
        },
        async getItem(id, signal) {
            const url = buildUrl(baseUrl, `games/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, signal);
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            return parseJsonOne(text, isVideoGame);
        },
        async getItemsByCategory(category, signal) {
            return getList('games', { category }, isVideoGame, signal);
        },
        async getItemsByPlatforms(platforms, signal) {
            const items = await getList('games', {}, isVideoGame, signal);
            return items.filter((item) => item.platforms.some((platform) => platforms.some((target) => target === platform)));
        },
        async searchItems(query, signal) {
            return getList('games', buildSearchParams(query), isVideoGame, signal);
        },
        async getReviews(itemId, signal) {
            return getList('reviews', { itemId }, isReview, signal);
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
//# sourceMappingURL=http-service.js.map