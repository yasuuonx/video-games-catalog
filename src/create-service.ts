import { API_BASE_URL, type DataSource } from './config.js';
import { GAMES } from './data.js';
import type { GameService } from './game-service.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { REVIEWS } from './reviews-data.js';

export function createService(source: DataSource, search = ''): GameService {
  switch (source) {
    case 'api':
      return createHttpService(API_BASE_URL);
    case 'mock':
      return createMockService(GAMES, REVIEWS, readMockOptions(search));
    default: {
      const unreachable: never = source;
      throw new Error(`Невідоме джерело даних ${String(unreachable)}`);
    }
  }
}
