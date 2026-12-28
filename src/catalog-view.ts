import { updateFavoritesCounter } from './actions.js';
import { createCard } from './card.js';
import { GAME_FORMS, pluralize } from './format.js';
import type { LoadState } from './load-state.js';
import { renderPagination } from './pagination-view.js';
import { renderStats } from './stats.js';
import type { GameUserStatus } from './storage.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Category, Platform, VideoGame } from './types/game.js';

export const SKELETON_COUNT = 6;

export interface CatalogView {
  heading: HTMLElement;
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  stats: HTMLElement;
  favoritesCounter: HTMLElement;
  emptyBox: HTMLElement;
  emptyMessage: HTMLElement;
  errorBox: HTMLElement;
  errorMessage: HTMLElement;
  retryButton: HTMLButtonElement;
  pagination: HTMLElement;
  baseHref: string;
  getSearch: () => string;
  getFavorites?: () => ReadonlySet<string>;
  getStatuses?: () => Readonly<Record<string, GameUserStatus>>;
  categoryLabels: Readonly<Record<Category, string>>;
  platformLabels: Readonly<Record<Platform, string>>;
}

function createSkeletonBox(modifier: string): HTMLDivElement {
  const box = document.createElement('div');
  box.className = `skeleton-box skeleton-box--${modifier}`;
  return box;
}

export function createSkeletonCard(): HTMLLIElement {
  const listItem = document.createElement('li');
  listItem.className = 'catalog-list__item';
  listItem.setAttribute('aria-hidden', 'true');

  const card = document.createElement('article');
  card.className = 'card card--skeleton';

  const footer = document.createElement('div');
  footer.className = 'card__footer';
  footer.append(
    createSkeletonBox('line'),
    createSkeletonBox('line skeleton-box--short'),
  );

  card.append(
    createSkeletonBox('title'),
    createSkeletonBox('image'),
    createSkeletonBox('desc'),
    footer,
  );

  listItem.append(card);
  return listItem;
}

function formatEmptyMessage(
  query: CatalogQuery,
  categoryLabels: Readonly<Record<Category, string>>,
): string {
  const conditions: string[] = [];
  const trimmedQuery = query.query.trim();
  if (trimmedQuery !== '') {
    conditions.push(`за запитом «${trimmedQuery}»`);
  }
  if (query.category !== 'all') {
    conditions.push(`у категорії «${categoryLabels[query.category]}»`);
  }
  if (query.completedOnly) {
    conditions.push('зі статусом «Пройдено»');
  }
  return conditions.length > 0
    ? `Нічого не знайдено ${conditions.join(' ')}.`
    : 'У каталозі наразі немає жодної гри.';
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<Page<VideoGame>>,
  query: CatalogQuery,
): void {
  switch (state.status) {
    case 'loading': {
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.pagination.hidden = true;
      view.pagination.replaceChildren();
      view.list.hidden = false;
      view.list.setAttribute('aria-busy', 'true');
      view.status.textContent = 'Завантаження…';

      const skeletons = Array.from({ length: SKELETON_COUNT }, () =>
        createSkeletonCard(),
      );
      view.list.replaceChildren(...skeletons);
      break;
    }

    case 'success': {
      const pageData = state.data;
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.list.hidden = false;
      view.list.removeAttribute('aria-busy');

      const favorites = view.getFavorites?.() ?? new Set<string>();
      const statuses = view.getStatuses?.() ?? {};
      const cards = pageData.data.map((item, index) =>
        createCard(
          item,
          view.template,
          view.baseHref,
          query.query,
          index,
          index < 2,
          favorites.has(item.id),
          statuses[item.id],
        ),
      );
      view.list.replaceChildren(...cards);

      renderStats(
        pageData.data,
        view.stats,
        view.categoryLabels,
        view.platformLabels,
      );
      const countText = `Знайдено ${String(pageData.total)} ${pluralize(
        pageData.total,
        GAME_FORMS,
      )}`;
      view.status.textContent =
        pageData.pages > 1
          ? `${countText} (сторінка ${String(pageData.page)} із ${String(pageData.pages)})`
          : countText;
      renderPagination(
        view.pagination,
        pageData.page,
        pageData.pages,
        query,
        view.getSearch(),
      );
      updateFavoritesCounter(
        view.list,
        view.favoritesCounter,
        view.getFavorites?.(),
      );
      break;
    }

    case 'empty': {
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      view.list.hidden = true;
      view.errorBox.hidden = true;
      view.pagination.replaceChildren();
      view.pagination.hidden = true;

      const message = formatEmptyMessage(query, view.categoryLabels);
      view.emptyMessage.textContent = message;
      view.emptyBox.hidden = false;
      view.status.textContent = message;

      renderStats([], view.stats, view.categoryLabels, view.platformLabels);
      updateFavoritesCounter(
        view.list,
        view.favoritesCounter,
        view.getFavorites?.(),
      );
      break;
    }

    case 'error': {
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      view.list.hidden = true;
      view.emptyBox.hidden = true;
      view.pagination.replaceChildren();
      view.pagination.hidden = true;

      view.errorMessage.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      view.errorBox.hidden = false;
      view.status.textContent = '';

      view.stats.replaceChildren();
      updateFavoritesCounter(
        view.list,
        view.favoritesCounter,
        view.getFavorites?.(),
      );
      break;
    }

    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан завантаження ${String(unreachable)}`);
    }
  }
}
