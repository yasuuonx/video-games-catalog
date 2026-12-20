import { normalize } from './collection.js';
import {
  HttpError,
  isAbortError,
  NetworkError,
  NotFoundError,
  ServiceError,
} from './errors.js';
import type { GameService } from './game-service.js';
import {
  isReview,
  isVideoGame,
  parseJsonList,
  parseJsonOne,
} from './parse.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Category, NewVideoGame, Platform, VideoGame } from './types/game.js';
import type { GamePatch } from './types/game-patch.js';
import type { Review } from './types/review.js';

export type FetchFn = typeof fetch;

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

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, {
      headers: { Accept: 'application/json' },
      signal,
    });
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
    const text = await requestText(fetchFn, url, signal);
    return parseJsonList(text, isItem);
  }

  return {
    async getItems(signal?: AbortSignal): Promise<readonly VideoGame[]> {
      return getList('games', {}, isVideoGame, signal);
    },

    async getItem(id: string, signal?: AbortSignal): Promise<VideoGame> {
      const url = buildUrl(baseUrl, `games/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, signal);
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

    async getPage(
      _query: CatalogQuery,
      _signal?: AbortSignal,
    ): Promise<Page<VideoGame>> {
      throw new ServiceError('Операцію ще не реалізовано');
    },

    async createItem(
      _item: NewVideoGame,
      _signal?: AbortSignal,
    ): Promise<VideoGame> {
      throw new ServiceError('Операцію ще не реалізовано');
    },

    async updateItem(
      _id: string,
      _patch: GamePatch,
      _signal?: AbortSignal,
    ): Promise<VideoGame> {
      throw new ServiceError('Операцію ще не реалізовано');
    },

    async deleteItem(_id: string, _signal?: AbortSignal): Promise<void> {
      throw new ServiceError('Операцію ще не реалізовано');
    },
  };
}
