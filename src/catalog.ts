import { updateFavoritesCounter } from './actions.js';
import { createCard } from './card.js';
import {
  filterByCategory,
  filterByCompleted,
  getComparator,
} from './collection.js';
import { isAbortError, ServiceError } from './errors.js';
import { GAME_FORMS, pluralize } from './format.js';
import type { GameService } from './game-service.js';
import { withTimeout } from './latest-request.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import type { Category, Platform, VideoGame } from './types/game.js';

export const CATALOG_TIMEOUT_MS = 5000;

export interface EmptyStateOptions {
  hasData?: boolean;
  query?: string;
  categoryLabel?: string;
  completedOnly?: boolean;
}

export interface CatalogView {
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  stats: HTMLElement;
  favoritesCounter: HTMLElement;
  baseHref: string;
  categoryLabels: Readonly<Record<Category, string>>;
  platformLabels: Readonly<Record<Platform, string>>;
}

export function createEmptyState({
  hasData = false,
  query = '',
  categoryLabel = '',
  completedOnly = false,
}: EmptyStateOptions = {}): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'catalog-list__empty';

  const messageEl = document.createElement('p');
  messageEl.className = 'catalog-list__empty-text';

  if (!hasData) {
    messageEl.textContent = 'У каталозі наразі немає жодної гри.';
    item.append(messageEl);
    return item;
  }

  const conditions: string[] = [];
  const trimmedQuery = query.trim();
  if (trimmedQuery !== '') {
    conditions.push(`за запитом «${trimmedQuery}»`);
  }
  if (categoryLabel !== '') {
    conditions.push(`у категорії «${categoryLabel}»`);
  }
  if (completedOnly) {
    conditions.push('зі статусом «Пройдено»');
  }

  messageEl.textContent =
    conditions.length > 0
      ? `Нічого не знайдено ${conditions.join(' ')}.`
      : 'За заданими умовами фільтрації нічого не знайдено.';

  const actions = document.createElement('p');
  actions.className = 'catalog-list__empty-actions';

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'button button--primary';
  resetBtn.dataset.action = 'reset-filters';
  resetBtn.textContent = 'Скинути фільтри';

  actions.append(resetBtn);
  item.append(messageEl, actions);
  return item;
}

export function renderCatalog(
  items: readonly VideoGame[],
  container: HTMLElement,
  template: HTMLTemplateElement,
  baseHref: string,
  options: EmptyStateOptions = {},
): number {
  if (items.length === 0) {
    container.replaceChildren(createEmptyState(options));
    return 0;
  }

  const query = options.query ?? '';
  const cards = items.map((item) =>
    createCard(item, template, baseHref, query),
  );
  container.replaceChildren(...cards);
  return cards.length;
}

export function showCatalogLoading(view: CatalogView): void {
  view.status.textContent = 'Завантаження…';
  view.list.setAttribute('aria-busy', 'true');

  const item = document.createElement('li');
  item.className = 'catalog-list__state';
  item.textContent = 'Завантаження…';
  view.list.replaceChildren(item);
}

export function showCatalogError(view: CatalogView, message: string): void {
  view.list.removeAttribute('aria-busy');
  view.status.textContent = message;

  const item = document.createElement('li');
  item.className = 'catalog-list__state catalog-list__error';

  const text = document.createElement('p');
  text.className = 'catalog-list__empty-text';
  text.textContent = message;

  item.append(text);
  view.list.replaceChildren(item);
  view.stats.replaceChildren();
  updateFavoritesCounter(view.list, view.favoritesCounter);
}

export function showCatalogItems(
  view: CatalogView,
  state: FilterState,
  items: readonly VideoGame[],
): void {
  const afterCategory = filterByCategory(items, state.category);
  const afterCompleted = filterByCompleted(afterCategory, state.completedOnly);
  const filteredGames = afterCompleted.toSorted(getComparator(state.sort));

  const categoryLabel =
    state.category === 'all' ? '' : view.categoryLabels[state.category];
  const hasFilters =
    state.query.trim() !== '' ||
    state.category !== 'all' ||
    state.completedOnly;

  view.list.removeAttribute('aria-busy');

  const renderedCount = renderCatalog(
    filteredGames,
    view.list,
    view.template,
    view.baseHref,
    {
      hasData: items.length > 0 || hasFilters,
      query: state.query,
      categoryLabel,
      completedOnly: state.completedOnly,
    },
  );

  renderStats(
    filteredGames,
    view.stats,
    view.categoryLabels,
    view.platformLabels,
  );
  view.status.textContent = `Знайдено ${renderedCount} ${pluralize(
    renderedCount,
    GAME_FORMS,
  )}`;
  updateFavoritesCounter(view.list, view.favoritesCounter);
}

export async function loadCatalog(
  service: GameService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
  timeoutMs = CATALOG_TIMEOUT_MS,
): Promise<void> {
  showCatalogLoading(view);
  const timedSignal = withTimeout(signal, timeoutMs);

  try {
    const items = await service.searchItems(state.query, timedSignal);
    showCatalogItems(view, state, items);
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }

    if (error instanceof DOMException && error.name === 'TimeoutError') {
      showCatalogError(
        view,
        'Час очікування відповіді сервісу вичерпано. Спробуйте повторити запит пізніше.',
      );
    } else if (error instanceof ServiceError) {
      showCatalogError(
        view,
        `${error.message}. Оновіть сторінку або спробуйте ще раз.`,
      );
    } else {
      showCatalogError(
        view,
        'Не вдалося завантажити каталог ігор. Оновіть сторінку або спробуйте ще раз.',
      );
    }
    console.error(error);
  }
}
