import { createCard } from './card.js';
import { renderCatalogState, type CatalogView } from './catalog-view.js';
import {
  filterByCategory,
  filterByCompleted,
  getComparator,
} from './collection.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { isAbortError } from './errors.js';
import type { GameService } from './game-service.js';
import { withTimeout } from './latest-request.js';
import { describeError, toListState } from './load-state.js';
import {
  DEFAULT_RETRY_ATTEMPTS,
  DEFAULT_RETRY_BASE_DELAY_MS,
  retry,
} from './retry.js';
import type { FilterState } from './types/filter-state.js';
import type { VideoGame } from './types/game.js';

export type { CatalogView };

export interface EmptyStateOptions {
  hasData?: boolean;
  query?: string;
  categoryLabel?: string;
  completedOnly?: boolean;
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

function applyLocalCatalogFilters(
  items: readonly VideoGame[],
  state: FilterState,
): VideoGame[] {
  const afterCategory = filterByCategory(items, state.category);
  const afterCompleted = filterByCompleted(afterCategory, state.completedOnly);
  return afterCompleted.toSorted(getComparator(state.sort));
}

export async function loadCatalog(
  service: GameService,
  view: CatalogView,
  filter: FilterState,
  signal: AbortSignal,
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<void> {
  renderCatalogState(view, { status: 'loading' }, filter);

  try {
    const items = await retry(
      () => service.searchItems(filter.query, withTimeout(signal, timeoutMs)),
      {
        attempts: DEFAULT_RETRY_ATTEMPTS,
        baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
        signal,
      },
    );
    const filteredGames = applyLocalCatalogFilters(items, filter);
    renderCatalogState(view, toListState(filteredGames), filter);
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    const info = describeError(error);
    renderCatalogState(
      view,
      { status: 'error', message: info.message, canRetry: info.canRetry },
      filter,
    );
    console.error(error);
  }
}
