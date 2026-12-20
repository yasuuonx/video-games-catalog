import {
  applyFilters,
  filterByCategory,
  filterByQuery,
  findById,
} from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ParseError, ServiceError } from './errors.js';
import type { GameService } from './game-service.js';
import { isReview, isVideoGame, parseList, parseOne } from './parse.js';
import { PER_PAGE, type CatalogQuery, type Page } from './types/catalog-query.js';
import type { Category, NewVideoGame, Platform, VideoGame } from './types/game.js';
import type { GamePatch } from './types/game-patch.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
  generateId?: () => string;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
  generateId: () => crypto.randomUUID(),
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
    generateId: DEFAULT_MOCK_OPTIONS.generateId,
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
  const store: VideoGame[] = items.map((item) => ({ ...item }));
  const nextId = options.generateId ?? (() => crypto.randomUUID());

  return {
    async getItems(signal?: AbortSignal): Promise<readonly VideoGame[]> {
      const json = await respond(store, options, signal);
      return parseList(json, isVideoGame);
    },

    async getPage(
      query: CatalogQuery,
      signal?: AbortSignal,
    ): Promise<Page<VideoGame>> {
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

    async getItem(id: string, signal?: AbortSignal): Promise<VideoGame> {
      const found = findById(store, id);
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
      const filtered = filterByCategory(store, category);
      const json = await respond(filtered, options, signal);
      return parseList(json, isVideoGame);
    },

    async getItemsByPlatforms(
      platforms: readonly Platform[],
      signal?: AbortSignal,
    ): Promise<readonly VideoGame[]> {
      const filtered = store.filter((item) =>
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
      const filtered = filterByQuery(store, query);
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

    async createItem(
      item: NewVideoGame,
      signal?: AbortSignal,
    ): Promise<VideoGame> {
      const created: VideoGame = {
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

    async updateItem(
      id: string,
      patch: GamePatch,
      signal?: AbortSignal,
    ): Promise<VideoGame> {
      const index = store.findIndex((item) => item.id === id);
      const existing = index === -1 ? undefined : store[index];
      if (existing === undefined) {
        await respond(null, options, signal);
        throw new NotFoundError(id);
      }
      const updated: VideoGame = {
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

    async deleteItem(id: string, signal?: AbortSignal): Promise<void> {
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
