import {
  applyStatus,
  getCompletedButtonText,
  getStatusInfo,
} from './card.js';
import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';

export const CARD_ACTIONS = [
  'favorite',
  'toggle-description',
  'mark-completed',
] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

export function toggleFavorite(button: HTMLButtonElement): void {
  const nextState = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(nextState));
  button.textContent = nextState ? 'У вибраному' : 'У вибране';
}

export function toggleDescription(
  button: HTMLButtonElement,
  card: HTMLElement,
): void {
  const descriptionId = button.getAttribute('aria-controls');
  if (descriptionId === null || descriptionId === '') {
    return;
  }
  const description = requireElement(
    `#${CSS.escape(descriptionId)}`,
    HTMLParagraphElement,
    card,
  );
  const nextState = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(nextState));
  description.hidden = !nextState;
  button.textContent = nextState ? 'Сховати опис' : 'Показати опис';
}

export function toggleCompleted(
  button: HTMLButtonElement,
  card: HTMLElement,
): void {
  const nextState = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(nextState));
  button.textContent = getCompletedButtonText(nextState);
  card.dataset.completed = String(nextState);

  const statusBadge = requireElement('[data-field="status"]', HTMLSpanElement, card);
  const isAvailable = card.dataset.available === 'true';
  applyStatus(statusBadge, getStatusInfo(isAvailable, nextState));
}

export function updateFavoritesCounter(
  list: ParentNode,
  counter: HTMLElement,
): void {
  const count = list.querySelectorAll(
    '[data-action="favorite"][aria-pressed="true"]',
  ).length;
  counter.textContent = formatFavoritesCount(count);
}

function runAction(
  action: CardAction,
  button: HTMLButtonElement,
  card: HTMLElement,
): void {
  switch (action) {
    case 'favorite':
      toggleFavorite(button);
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    case 'mark-completed':
      toggleCompleted(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

export function handleCatalogClick(
  event: MouseEvent,
  list: HTMLElement,
  counter: HTMLElement,
): void {
  if (!(event.target instanceof Element)) {
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
    return;
  }
  const card = button.closest('.card');
  const action = button.dataset.action;
  if (!(card instanceof HTMLElement) || !isCardAction(action)) {
    return;
  }
  runAction(action, button, card);
  updateFavoritesCounter(list, counter);
}

export function isResetFiltersClick(event: MouseEvent, list: HTMLElement): boolean {
  if (!(event.target instanceof Element)) {
    return false;
  }
  const button = event.target.closest('[data-action="reset-filters"]');
  return button instanceof HTMLButtonElement && list.contains(button);
}
