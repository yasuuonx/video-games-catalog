import { updateFavoritesCounter } from './actions.js';
import { createCard } from './card.js';
import { GAME_FORMS, pluralize } from './format.js';
import type { LoadState } from './load-state.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import type { Category, Platform, VideoGame } from './types/game.js';

export const SKELETON_COUNT = 6;

export interface CatalogView {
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
  baseHref: string;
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
  filter: FilterState,
  categoryLabels: Readonly<Record<Category, string>>,
): string {
  const conditions: string[] = [];
  const trimmedQuery = filter.query.trim();
  if (trimmedQuery !== '') {
    conditions.push(`за запитом «${trimmedQuery}»`);
  }
  if (filter.category !== 'all') {
    conditions.push(`у категорії «${categoryLabels[filter.category]}»`);
  }
  if (filter.completedOnly) {
    conditions.push('зі статусом «Пройдено»');
  }
  return conditions.length > 0
    ? `Нічого не знайдено ${conditions.join(' ')}.`
    : 'У каталозі наразі немає жодної гри.';
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<readonly VideoGame[]>,
  filter: FilterState,
): void {
  switch (state.status) {
    case 'loading': {
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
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
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.list.hidden = false;
      view.list.removeAttribute('aria-busy');

      const cards = state.data.map((item) =>
        createCard(item, view.template, view.baseHref, filter.query),
      );
      view.list.replaceChildren(...cards);

      renderStats(
        state.data,
        view.stats,
        view.categoryLabels,
        view.platformLabels,
      );
      view.status.textContent = `Знайдено ${state.data.length} ${pluralize(
        state.data.length,
        GAME_FORMS,
      )}`;
      updateFavoritesCounter(view.list, view.favoritesCounter);
      break;
    }

    case 'empty': {
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      view.list.hidden = true;
      view.errorBox.hidden = true;

      const message = formatEmptyMessage(filter, view.categoryLabels);
      view.emptyMessage.textContent = message;
      view.emptyBox.hidden = false;
      view.status.textContent = message;

      renderStats([], view.stats, view.categoryLabels, view.platformLabels);
      updateFavoritesCounter(view.list, view.favoritesCounter);
      break;
    }

    case 'error': {
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      view.list.hidden = true;
      view.emptyBox.hidden = true;

      view.errorMessage.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      view.errorBox.hidden = false;
      view.status.textContent = '';

      view.stats.replaceChildren();
      updateFavoritesCounter(view.list, view.favoritesCounter);
      break;
    }

    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан завантаження ${String(unreachable)}`);
    }
  }
}
