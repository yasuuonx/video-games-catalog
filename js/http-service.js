import { buildCatalogParams } from './catalog-query.js';
import { normalize } from './collection.js';
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError, } from './errors.js';
import { isReview, isVideoGame, parseJsonList, parseJsonOne, parsePageResponse, } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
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
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
export async function requestText(fetchFn, url, init) {
    let response;
    try {
        response = await fetchFn(url, init);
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
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseJsonList(text, isItem);
    }
    return {
        async getItems(signal) {
            return getList('games', {}, isVideoGame, signal);
        },
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'games', buildCatalogParams(query, PER_PAGE));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parsePageResponse(text, isVideoGame);
            if (page === null) {
                throw new ParseError();
            }
            return page;
        },
        async getItem(id, signal) {
            const url = buildUrl(baseUrl, `games/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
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
        async createItem(item, signal) {
            const url = buildUrl(baseUrl, 'games');
            const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
            return parseJsonOne(text, isVideoGame);
        },
        async updateItem(id, patch, signal) {
            const url = buildUrl(baseUrl, `games/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('PATCH', patch, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            return parseJsonOne(text, isVideoGame);
        },
        async deleteItem(id, signal) {
            const url = buildUrl(baseUrl, `games/${encodeURIComponent(id)}`);
            try {
                await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
        },
    };
}
//# sourceMappingURL=http-service.js.map