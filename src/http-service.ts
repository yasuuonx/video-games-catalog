import { buildCatalogParams } from './catalog-query.js';
import { normalize } from './collection.js';
import {
  HttpError,
  isAbortError,
  NetworkError,
  NotFoundError,
  ParseError,
} from './errors.js';
import type { GameService } from './game-service.js';
import {
  isReview,
  isVideoGame,
  parseJsonList,
  parseJsonOne,
  parsePageResponse,
} from './parse.js';
import {
  PER_PAGE,
  type CatalogQuery,
  type Page,
} from './types/catalog-query.js';
import type {
  Category,
  NewVideoGame,
  Platform,
  VideoGame,
} from './types/game.js';
import type { GamePatch } from './types/game-patch.js';
import type { Review } from './types/review.js';

export type FetchFn = typeof fetch;
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Readonly<Record<string, string>> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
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

export function createRequestInit(
  method: HttpMethod,
  body: unknown,
  signal?: AbortSignal,
): RequestInit {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body === undefined) {
    return { method, headers, signal };
  }
  headers['Content-Type'] = 'application/json';
  return { method, headers, body: JSON.stringify(body), signal };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  init: RequestInit,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, init);
  } catch (error: unknown) {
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
  } catch (error: unknown) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new NetworkError({ cause: error });
  }
}

export function createHttpService(
  baseUrl: string,
  fetchFn: FetchFn = fetch,
): GameService {
  async function getList<T>(
    path: string,
    params: Readonly<Record<string, string>>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(
      fetchFn,
      url,
      createRequestInit('GET', undefined, signal),
    );
    return parseJsonList(text, isItem);
  }

  return {
    async getItems(signal?: AbortSignal): Promise<readonly VideoGame[]> {
      return getList('games', {}, isVideoGame, signal);
    },

    async getPage(
      query: CatalogQuery,
      signal?: AbortSignal,
    ): Promise<Page<VideoGame>> {
      const url = buildUrl(
        baseUrl,
        'games',
        buildCatalogParams(query, PER_PAGE),
      );
      const text = await requestText(
        fetchFn,
        url,
        createRequestInit('GET', undefined, signal),
      );
      const page = parsePageResponse(text, isVideoGame);
      if (page === null) {
        throw new ParseError();
      }
      return page;
    },

    async getItem(id: string, signal?: AbortSignal): Promise<VideoGame> {
      const url = buildUrl(baseUrl, `games/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(
          fetchFn,
          url,
          createRequestInit('GET', undefined, signal),
        );
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      return parseJsonOne(text, isVideoGame);
    },

    async getItemsByCategory(
      category: Category,
      signal?: AbortSignal,
    ): Promise<readonly VideoGame[]> {
      return getList('games', { category }, isVideoGame, signal);
    },

    async getItemsByPlatforms(
      platforms: readonly Platform[],
      signal?: AbortSignal,
    ): Promise<readonly VideoGame[]> {
      const items = await getList('games', {}, isVideoGame, signal);
      return items.filter((item) =>
        item.platforms.some((platform) =>
          platforms.some((target) => target === platform),
        ),
      );
    },

    async searchItems(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly VideoGame[]> {
      return getList('games', buildSearchParams(query), isVideoGame, signal);
    },

    async getReviews(
      itemId: string,
      signal?: AbortSignal,
    ): Promise<readonly Review[]> {
      return getList('reviews', { itemId }, isReview, signal);
    },

    async createItem(
      item: NewVideoGame,
      signal?: AbortSignal,
    ): Promise<VideoGame> {
      const url = buildUrl(baseUrl, 'games');
      const text = await requestText(
        fetchFn,
        url,
        createRequestInit('POST', item, signal),
      );
      return parseJsonOne(text, isVideoGame);
    },

    async updateItem(
      id: string,
      patch: GamePatch,
      signal?: AbortSignal,
    ): Promise<VideoGame> {
      const url = buildUrl(baseUrl, `games/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(
          fetchFn,
          url,
          createRequestInit('PATCH', patch, signal),
        );
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      return parseJsonOne(text, isVideoGame);
    },

    async deleteItem(id: string, signal?: AbortSignal): Promise<void> {
      const url = buildUrl(baseUrl, `games/${encodeURIComponent(id)}`);
      try {
        await requestText(
          fetchFn,
          url,
          createRequestInit('DELETE', undefined, signal),
        );
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
    },
  };
}
