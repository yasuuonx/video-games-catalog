export const CATEGORIES = [
  'arpg',
  'rpg',
  'strategy',
  'shooter',
  'moba',
  'simulator',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const PLATFORMS = [
  'pc-windows',
  'pc-linux',
  'pc-macos',
  'ps5',
  'xbox-series',
  'nintendo-switch',
] as const;

export type Platform = (typeof PLATFORMS)[number];

export interface Requirement {
  parameter: string;
  minimum: string;
  recommended: string;
}

export interface VideoGame {
  readonly id: string;
  title: string;
  gameCode: string;
  category: Category;
  platform: Platform;
  platforms: readonly Platform[];
  playtimeHours: number | null;
  price: number | null;
  releaseDate: string;
  coverImage: string;
  imageAlt: string;
  developer: string;
  description: string;
  isCompleted: boolean;
  isAvailable: boolean;
  storeUrl?: string;
  requirements: readonly Requirement[];
}

export type NewVideoGame = Omit<VideoGame, 'id'>;
