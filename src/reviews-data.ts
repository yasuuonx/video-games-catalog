import type { Review } from './types/review.js';

export const REVIEWS: readonly Review[] = [
  {
    id: 'rev-1',
    itemId: 'game-poe2',
    author: 'Олексій',
    rating: 5,
    comment:
      'Глибока бойова система та перероблені боси тримають у напрузі кожен акт.',
    date: '2026-02-14',
    platform: 'pc-windows',
  },
  {
    id: 'rev-2',
    itemId: 'game-poe2',
    author: 'Марина',
    rating: 4,
    comment:
      'Чудова атмосфера й гнучке дерево пасивних умінь, але поріг входу доволі високий.',
    date: '2026-03-08',
    platform: 'ps5',
  },
  {
    id: 'rev-3',
    itemId: 'game-skyrim',
    author: 'Дмитро',
    rating: 5,
    comment:
      'Класика відкритого світу: навіть через роки приємно досліджувати підземелля й виконувати побічні квести.',
    date: '2026-01-22',
    platform: 'pc-windows',
  },
  {
    id: 'rev-4',
    itemId: 'game-skyrim',
    author: 'Ірина',
    rating: 5,
    comment:
      'Неймовірний саундтрек та свобода розвитку персонажа, зручно грати й у портативному режимі.',
    date: '2026-02-27',
    platform: 'nintendo-switch',
  },
  {
    id: 'rev-5',
    itemId: 'game-civ6',
    author: 'Тарас',
    rating: 5,
    comment:
      'Система районів додає стратегічної глибини, партія легко затягує ще на один хід до ранку.',
    date: '2026-03-19',
    platform: 'pc-windows',
  },
  {
    id: 'rev-6',
    itemId: 'game-civ6',
    author: 'Софія',
    rating: 4,
    comment:
      'Добре працює на macOS і пропонує безліч лідерів із різними стилями перемоги.',
    date: '2026-04-02',
    platform: 'pc-macos',
  },
  {
    id: 'rev-7',
    itemId: 'game-witcher3',
    author: 'Богдан',
    rating: 5,
    comment:
      'Оновлена графіка та сюжетні доповнення роблять цю RPG однією з найкращих у жанрі.',
    date: '2026-03-25',
    platform: 'ps5',
  },
  {
    id: 'rev-8',
    itemId: 'game-witcher3',
    author: 'Наталія',
    rating: 5,
    comment:
      'Кожен другорядний контракт прописаний як окрема історія з неочікуваним вибором.',
    date: '2026-04-11',
    platform: 'pc-windows',
  },
];
