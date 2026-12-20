import { filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import type { GameService } from './game-service.js';
import { isReview, isVideoGame, parseList, parseOne } from './parse.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Category, NewVideoGame, Platform, VideoGame } from './types/game.js';
import type { GamePatch } from './types/game-patch.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

function parseFiniteNumber(raw: string | null): number | null {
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

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const parsedDelay = parseFiniteNumber(params.get('delay'));
  const parsedFailureRate = parseFiniteNumber(params.get('failureRate'));

  const hasValidDelay = parsedDelay !== null && parsedDelay >= 0;
  const hasValidFailureRate =
    parsedFailureRate !== null &&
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

function pickDelay(options: MockOptions): number {
  const span = Math.max(0, options.maxDelayMs - options.minDelayMs);
  return options.minDelayMs + Math.round(options.random() * span);
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function createMockService(
  items: readonly VideoGame[],
  reviews: readonly Review[],
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
): GameService {
  return {
    async getItems(signal?: AbortSignal): Promise<readonly VideoGame[]> {
      const json = await respond(items, options, signal);
      return parseList(json, isVideoGame);
    },

    async getItem(id: string, signal?: AbortSignal): Promise<VideoGame> {
      const found = findById(items, id);
      const json = await respond(found ?? null, options, signal);
      const parsed = parseOne(json, isVideoGame);
      if (parsed === null) {
        throw new NotFoundError(id);
      }
      return parsed;
    },

    async getItemsByCategory(
      category: Category,
      signal?: AbortSignal,
    ): Promise<readonly VideoGame[]> {
      const filtered = filterByCategory(items, category);
      const json = await respond(filtered, options, signal);
      return parseList(json, isVideoGame);
    },

    async getItemsByPlatforms(
      platforms: readonly Platform[],
      signal?: AbortSignal,
    ): Promise<readonly VideoGame[]> {
      const filtered = items.filter((item) =>
        item.platforms.some((platform) =>
          platforms.some((target) => target === platform),
        ),
      );
      const json = await respond(filtered, options, signal);
      return parseList(json, isVideoGame);
    },

    async searchItems(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly VideoGame[]> {
      const filtered = filterByQuery(items, query);
      const json = await respond(filtered, options, signal);
      return parseList(json, isVideoGame);
    },

    async getReviews(
      itemId: string,
      signal?: AbortSignal,
    ): Promise<readonly Review[]> {
      const matched = reviews.filter((review) => review.itemId === itemId);
      const json = await respond(matched, options, signal);
      return parseList(json, isReview);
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
