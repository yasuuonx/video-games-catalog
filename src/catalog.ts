import { createCard } from './card.js';
import type { VideoGame } from './types/game.js';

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
