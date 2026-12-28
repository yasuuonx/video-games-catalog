import { ParseError } from './errors.js';
import { isCategory, isPlatform } from './guards.js';
import type { Page } from './types/catalog-query.js';
import type { Platform, Requirement, VideoGame } from './types/game.js';
import type { Review } from './types/review.js';

export interface PageResponse {
  first: number;
  prev: number | null;
  next: number | null;
  last: number;
  pages: number;
  items: number;
  data: readonly unknown[];
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNullableNumber(value: unknown): value is number | null {
  return (
    value === null || (typeof value === 'number' && Number.isFinite(value))
  );
}

function isPlatformValue(value: unknown): value is Platform {
  return typeof value === 'string' && isPlatform(value);
}

export function isRequirement(value: unknown): value is Requirement {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.parameter === 'string' &&
    typeof value.minimum === 'string' &&
    typeof value.recommended === 'string'
  );
}

export function isVideoGame(value: unknown): value is VideoGame {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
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
    (value.storeUrl === undefined || typeof value.storeUrl === 'string') &&
    Array.isArray(value.requirements) &&
    value.requirements.every(isRequirement)
  );
}

export function isReview(value: unknown): value is Review {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.itemId === 'string' &&
    typeof value.author === 'string' &&
    typeof value.rating === 'number' &&
    Number.isFinite(value.rating) &&
    typeof value.comment === 'string' &&
    typeof value.date === 'string' &&
    (value.platform === undefined || isPlatformValue(value.platform))
  );
}

function safeJsonParse(json: string): unknown {
  try {
    const parsed: unknown = JSON.parse(json);
    return parsed;
  } catch {
    return undefined;
  }
}

export function parseList<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const data = safeJsonParse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T | null {
  const data = safeJsonParse(json);
  return isItem(data) ? data : null;
}

function parseJsonOrThrow(json: string): unknown {
  try {
    const parsed: unknown = JSON.parse(json);
    return parsed;
  } catch (error: unknown) {
    throw new ParseError({ cause: error });
  }
}

export function parseJsonList<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const data = parseJsonOrThrow(json);
  if (!Array.isArray(data)) {
    throw new ParseError();
  }
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseJsonOne<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T {
  const data = parseJsonOrThrow(json);
  if (!isItem(data)) {
    throw new ParseError();
  }
  return data;
}

export function isPageResponse(value: unknown): value is PageResponse {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.first === 'number' &&
    Number.isFinite(value.first) &&
    isNullableNumber(value.prev) &&
    isNullableNumber(value.next) &&
    typeof value.last === 'number' &&
    Number.isFinite(value.last) &&
    typeof value.pages === 'number' &&
    Number.isFinite(value.pages) &&
    typeof value.items === 'number' &&
    Number.isFinite(value.items) &&
    Array.isArray(value.data)
  );
}

export function parsePageResponse<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): Page<T> | null {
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
