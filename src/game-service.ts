import type { Category, Platform, VideoGame } from './types/game.js';
import type { Review } from './types/review.js';

export interface GameService {
  getItems(signal?: AbortSignal): Promise<readonly VideoGame[]>;
  getItem(id: string, signal?: AbortSignal): Promise<VideoGame>;
  getItemsByCategory(
    category: Category,
    signal?: AbortSignal,
  ): Promise<readonly VideoGame[]>;
  getItemsByPlatforms(
    platforms: readonly Platform[],
    signal?: AbortSignal,
  ): Promise<readonly VideoGame[]>;
  searchItems(
    query: string,
    signal?: AbortSignal,
  ): Promise<readonly VideoGame[]>;
  getReviews(
    itemId: string,
    signal?: AbortSignal,
  ): Promise<readonly Review[]>;
}
