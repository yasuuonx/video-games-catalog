import type { Platform } from './game.js';

export interface Review {
  readonly id: string;
  itemId: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  platform?: Platform;
}
