import { describe, expect, it } from 'vitest';
import { GAMES } from '../src/data.js';
import { diffItem, isEmptyPatch } from '../src/item-diff.js';
import type { NewVideoGame, VideoGame } from '../src/types/game.js';

function toNewVideoGame(game: VideoGame): NewVideoGame {
  return {
    title: game.title,
    gameCode: game.gameCode,
    category: game.category,
    platform: game.platform,
    platforms: game.platforms,
    playtimeHours: game.playtimeHours,
    price: game.price,
    releaseDate: game.releaseDate,
    coverImage: game.coverImage,
    imageAlt: game.imageAlt,
    developer: game.developer,
    description: game.description,
    isCompleted: game.isCompleted,
    isAvailable: game.isAvailable,
    requirements: game.requirements,
  };
}

describe('item-diff', () => {
  const original = GAMES[0];

  it('returns empty patch when no fields changed', () => {
    expect(original).toBeDefined();
    if (original === undefined) {
      return;
    }
    const patch = diffItem(original, toNewVideoGame(original));
    expect(isEmptyPatch(patch)).toBe(true);
  });

  it('returns only changed fields', () => {
    expect(original).toBeDefined();
    if (original === undefined) {
      return;
    }
    const edited: NewVideoGame = {
      ...toNewVideoGame(original),
      title: 'Updated Game Title',
      price: 999,
    };
    const patch = diffItem(original, edited);
    expect(isEmptyPatch(patch)).toBe(false);
    expect(patch).toEqual({
      title: 'Updated Game Title',
      price: 999,
    });
  });
});
