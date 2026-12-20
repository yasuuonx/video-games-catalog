import type { GameService } from './game-service.js';
import type { VideoGame } from './types/game.js';
import type { Review } from './types/review.js';

export const MAX_RELATED_GAMES = 3;

export interface DetailsData {
  item: VideoGame;
  reviews: readonly Review[] | null;
  related: readonly VideoGame[];
}

export async function loadDetails(
  service: GameService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [itemResult, reviewsResult] = await Promise.allSettled([
    service.getItem(id, signal),
    service.getReviews(id, signal),
  ]);

  if (itemResult.status === 'rejected') {
    throw itemResult.reason;
  }

  const item = itemResult.value;
  const samePlatforms = await service.getItemsByPlatforms(
    item.platforms,
    signal,
  );

  return {
    item,
    reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
    related: samePlatforms
      .filter((other) => other.id !== item.id)
      .slice(0, MAX_RELATED_GAMES),
  };
}
