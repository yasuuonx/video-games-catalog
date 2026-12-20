import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Category, NewVideoGame, Platform, VideoGame } from './types/game.js';
import type { GamePatch } from './types/game-patch.js';
import type { Review } from './types/review.js';

export interface GameService {
  getItems(signal?: AbortSignal): Promise<readonly VideoGame[]>;
  getPage(
    query: CatalogQuery,
    signal?: AbortSignal,
  ): Promise<Page<VideoGame>>;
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
  createItem(
    item: NewVideoGame,
    signal?: AbortSignal,
  ): Promise<VideoGame>;
  updateItem(
    id: string,
    patch: GamePatch,
    signal?: AbortSignal,
  ): Promise<VideoGame>;
  deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}
