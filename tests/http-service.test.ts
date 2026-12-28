import { describe, expect, it } from 'vitest';
import { GAMES } from '../src/data.js';
import {
  HttpError,
  NetworkError,
  NotFoundError,
  ParseError,
} from '../src/errors.js';
import {
  buildSearchParams,
  buildUrl,
  createHttpService,
  type FetchFn,
} from '../src/http-service.js';
import { REVIEWS } from '../src/reviews-data.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import type { NewVideoGame } from '../src/types/game.js';

interface RecordedRequest {
  url: string;
  method: string;
  body: string | undefined;
  contentType: string | undefined;
}

function readContentType(headers: HeadersInit | undefined): string | undefined {
  if (headers === undefined) {
    return undefined;
  }
  if (headers instanceof Headers) {
    return headers.get('Content-Type') ?? undefined;
  }
  if (Array.isArray(headers)) {
    const found = headers.find(([key]) => key.toLowerCase() === 'content-type');
    return found?.[1];
  }
  return headers['Content-Type'];
}

function createMockFetch(
  handler: (req: RecordedRequest) => Response | Promise<Response>,
): { fetchFn: FetchFn; requests: RecordedRequest[] } {
  const requests: RecordedRequest[] = [];
  const fetchFn: FetchFn = async (input, init) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const record: RecordedRequest = {
      url,
      method: init?.method ?? 'GET',
      body: typeof init?.body === 'string' ? init.body : undefined,
      contentType: readContentType(init?.headers),
    };
    requests.push(record);
    return handler(record);
  };
  return { fetchFn, requests };
}

describe('http-service', () => {
  const baseUrl = 'http://localhost:3000/';
  const sampleGame = GAMES[0];

  it('builds URLs and search params', () => {
    expect(buildUrl(baseUrl, 'games', { category: 'rpg' }).toString()).toBe(
      'http://localhost:3000/games?category=rpg',
    );
    expect(buildSearchParams('   ')).toEqual({});
    expect(buildSearchParams('Skyrim')._where).toContain('skyrim');
  });

  it('fetches items, categories, platforms, search, and reviews', async () => {
    const { fetchFn, requests } = createMockFetch((req) => {
      if (req.url.includes('/reviews')) {
        return new Response(JSON.stringify(REVIEWS), { status: 200 });
      }
      return new Response(JSON.stringify(GAMES.slice(0, 3)), { status: 200 });
    });

    const service = createHttpService(baseUrl, fetchFn);
    expect(await service.getItems()).toHaveLength(3);
    expect(await service.getItemsByCategory('arpg')).toHaveLength(3);
    expect(await service.searchItems('Skyrim')).toHaveLength(3);
    expect(await service.getItemsByPlatforms(['pc-windows'])).toHaveLength(3);
    expect(await service.getReviews('game-poe2')).toHaveLength(REVIEWS.length);
    expect(requests.map((r) => r.method)).toEqual([
      'GET',
      'GET',
      'GET',
      'GET',
      'GET',
    ]);
  });

  it('fetches paginated response and throws ParseError on non-page payload', async () => {
    const pagePayload = {
      first: 1,
      prev: null,
      next: 2,
      last: 3,
      pages: 3,
      items: 16,
      data: GAMES.slice(0, 2),
    };
    const ok = createMockFetch(
      () => new Response(JSON.stringify(pagePayload), { status: 200 }),
    );
    const service = createHttpService(baseUrl, ok.fetchFn);
    const page = await service.getPage(DEFAULT_QUERY);
    expect(page.page).toBe(1);
    expect(page.pages).toBe(3);
    expect(page.total).toBe(16);
    expect(page.data).toHaveLength(2);

    const broken = createMockFetch(() => new Response('[]', { status: 200 }));
    await expect(
      createHttpService(baseUrl, broken.fetchFn).getPage(DEFAULT_QUERY),
    ).rejects.toThrow(ParseError);
  });

  it('handles getItem success and 404 -> NotFoundError', async () => {
    const { fetchFn } = createMockFetch((req) => {
      if (req.url.endsWith('/games/missing')) {
        return new Response('Not Found', { status: 404 });
      }
      return new Response(JSON.stringify(sampleGame), { status: 200 });
    });
    const service = createHttpService(baseUrl, fetchFn);
    expect((await service.getItem('game-poe2')).id).toBe(sampleGame?.id);
    await expect(service.getItem('missing')).rejects.toThrow(NotFoundError);
  });

  it('sends POST, PATCH, and DELETE with proper headers and bodies', async () => {
    expect(sampleGame).toBeDefined();
    if (sampleGame === undefined) {
      return;
    }
    const { fetchFn, requests } = createMockFetch((req) => {
      if (req.method === 'DELETE') {
        if (req.url.endsWith('/games/missing')) {
          return new Response('', { status: 404 });
        }
        return new Response('', { status: 200 });
      }
      if (req.method === 'PATCH' && req.url.endsWith('/games/missing')) {
        return new Response('', { status: 404 });
      }
      return new Response(JSON.stringify(sampleGame), { status: 200 });
    });

    const service = createHttpService(baseUrl, fetchFn);
    const newGame: NewVideoGame = {
      title: sampleGame.title,
      gameCode: sampleGame.gameCode,
      category: sampleGame.category,
      platform: sampleGame.platform,
      platforms: sampleGame.platforms,
      playtimeHours: sampleGame.playtimeHours,
      price: sampleGame.price,
      releaseDate: sampleGame.releaseDate,
      coverImage: sampleGame.coverImage,
      imageAlt: sampleGame.imageAlt,
      developer: sampleGame.developer,
      description: sampleGame.description,
      isCompleted: sampleGame.isCompleted,
      isAvailable: sampleGame.isAvailable,
      requirements: sampleGame.requirements,
    };

    await service.createItem(newGame);
    await service.updateItem('game-poe2', { price: 1500 });
    await service.deleteItem('game-poe2');
    await expect(service.updateItem('missing', { price: 1 })).rejects.toThrow(
      NotFoundError,
    );
    await expect(service.deleteItem('missing')).rejects.toThrow(NotFoundError);

    expect(requests[0]?.method).toBe('POST');
    expect(requests[0]?.contentType).toBe('application/json');
    expect(requests[1]?.method).toBe('PATCH');
    expect(requests[1]?.body).toBe('{"price":1500}');
    expect(requests[2]?.method).toBe('DELETE');
    expect(requests[2]?.body).toBeUndefined();
    expect(requests[2]?.contentType).toBeUndefined();
  });

  it('wraps network failures in NetworkError and non-OK in HttpError', async () => {
    const netFail = createMockFetch(() =>
      Promise.reject(new TypeError('offline')),
    );
    await expect(
      createHttpService(baseUrl, netFail.fetchFn).getItems(),
    ).rejects.toThrow(NetworkError);

    const serverErr = createMockFetch(
      () => new Response('Server error', { status: 503 }),
    );
    await expect(
      createHttpService(baseUrl, serverErr.fetchFn).getItems(),
    ).rejects.toThrow(HttpError);
  });
});
