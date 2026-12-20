import { normalize } from './collection.js';
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError, } from './errors.js';
import { isRecord, isReview, isVideoGame, parseJsonList, parseJsonOne, } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
const SORT_FIELDS = {
    'title-asc': 'title',
    'hours-asc': 'playtimeHours',
    'hours-desc': '-playtimeHours',
    'date-desc': '-releaseDate',
};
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
function parseBasicPage(text) {
    let parsed;
    try {
        parsed = JSON.parse(text);
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
    if (!isRecord(parsed) ||
        typeof parsed.first !== 'number' ||
        typeof parsed.pages !== 'number' ||
        typeof parsed.items !== 'number' ||
        !Array.isArray(parsed.data)) {
        throw new ParseError();
    }
    const page = typeof parsed.prev === 'number' ? parsed.prev + 1 : parsed.first;
    const rawItems = parsed.data;
    return {
        data: rawItems.filter(isVideoGame),
        page,
        pages: parsed.pages,
        total: parsed.items,
    };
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
            const params = {
                _sort: SORT_FIELDS[query.sort],
                _page: String(query.page),
                _per_page: String(PER_PAGE),
            };
            const where = {};
            if (query.category !== 'all') {
                where.category = { eq: query.category };
            }
            if (query.completedOnly) {
                where.isCompleted = { eq: true };
            }
            const needle = normalize(query.query);
            if (needle !== '') {
                where.or = [
                    { title: { contains: needle } },
                    { description: { contains: needle } },
                ];
            }
            if (Object.keys(where).length > 0) {
                params._where = JSON.stringify(where);
            }
            const url = buildUrl(baseUrl, 'games', params);
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            return parseBasicPage(text);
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