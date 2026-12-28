import { applyStatus, getStatusButtonText, getStatusInfo } from './card.js';
import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';
import {
  GAME_STATUS_LABELS,
  isGameStatus,
  nextGameStatus,
  saveFavorites,
  saveGameStatuses,
  setGameStatus,
  toggleFavorite as toggleFavoriteInSet,
  type GameUserStatus,
} from './storage.js';

export const CARD_ACTIONS = [
  'favorite',
  'toggle-description',
  'mark-completed',
] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export interface UserStateStore {
  storage: Storage;
  getFavorites: () => ReadonlySet<string>;
  setFavorites: (next: ReadonlySet<string>) => void;
  getStatuses: () => Readonly<Record<string, GameUserStatus>>;
  setStatuses: (next: Record<string, GameUserStatus>) => void;
  onStorageError?: () => void;
}

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

export function applyFavoriteButton(
  button: HTMLButtonElement,
  isFavorite: boolean,
): void {
  button.setAttribute('aria-pressed', String(isFavorite));
  button.textContent = isFavorite ? 'У вибраному' : 'У вибране';
}

export function applyCardStatus(
  card: HTMLElement,
  button: HTMLButtonElement,
  status: GameUserStatus,
): void {
  button.dataset.gameStatus = status;
  button.setAttribute('aria-pressed', String(status === 'completed'));
  const titleLink = card.querySelector('.card__title-link');
  const title = titleLink?.textContent.trim() ?? '';
  if (title !== '') {
    button.setAttribute(
      'aria-label',
      `Статус гри ${title}: ${GAME_STATUS_LABELS[status]}. Натисніть, щоб змінити`,
    );
  }
  button.textContent = getStatusButtonText(status);
  card.dataset.completed = String(status === 'completed');
  card.dataset.userStatus = status;

  const statusBadge = requireElement(
    '[data-field="status"]',
    HTMLSpanElement,
    card,
  );
  const isAvailable = card.dataset.available === 'true';
  applyStatus(statusBadge, getStatusInfo(isAvailable, status));
}

export function toggleFavorite(
  button: HTMLButtonElement,
  card: HTMLElement,
  store?: UserStateStore,
): void {
  const id = card.dataset.id;
  if (store !== undefined && id !== undefined && id !== '') {
    const nextFavorites = toggleFavoriteInSet(store.getFavorites(), id);
    store.setFavorites(nextFavorites);
    applyFavoriteButton(button, nextFavorites.has(id));
    if (!saveFavorites(store.storage, nextFavorites)) {
      store.onStorageError?.();
    }
    return;
  }
  const nextState = button.getAttribute('aria-pressed') !== 'true';
  applyFavoriteButton(button, nextState);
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
  store?: UserStateStore,
): void {
  const currentRaw = button.dataset.gameStatus;
  const currentStatus: GameUserStatus = isGameStatus(currentRaw)
    ? currentRaw
    : card.dataset.completed === 'true'
      ? 'completed'
      : 'playing';
  const nextStatus = nextGameStatus(currentStatus);

  applyCardStatus(card, button, nextStatus);

  const id = card.dataset.id;
  if (store !== undefined && id !== undefined && id !== '') {
    const nextStatuses = setGameStatus(store.getStatuses(), id, nextStatus);
    store.setStatuses(nextStatuses);
    if (!saveGameStatuses(store.storage, nextStatuses)) {
      store.onStorageError?.();
    }
  }
}

export function updateFavoritesCounter(
  list: ParentNode,
  counter: HTMLElement,
  favorites?: ReadonlySet<string>,
): void {
  const count =
    favorites !== undefined
      ? favorites.size
      : list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]')
          .length;
  counter.textContent = formatFavoritesCount(count);
}

export function syncCardsFromStorage(
  list: ParentNode,
  favorites: ReadonlySet<string>,
  statuses: Readonly<Record<string, GameUserStatus>>,
): void {
  for (const card of list.querySelectorAll('.card')) {
    if (!(card instanceof HTMLElement)) {
      continue;
    }
    const id = card.dataset.id;
    if (id === undefined || id === '') {
      continue;
    }
    const favButton = card.querySelector('[data-action="favorite"]');
    if (favButton instanceof HTMLButtonElement) {
      applyFavoriteButton(favButton, favorites.has(id));
    }
    const savedStatus = statuses[id];
    const statusButton = card.querySelector('[data-action="mark-completed"]');
    if (
      savedStatus !== undefined &&
      statusButton instanceof HTMLButtonElement
    ) {
      applyCardStatus(card, statusButton, savedStatus);
    }
  }
}

function runAction(
  action: CardAction,
  button: HTMLButtonElement,
  card: HTMLElement,
  store?: UserStateStore,
): void {
  switch (action) {
    case 'favorite':
      toggleFavorite(button, card, store);
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    case 'mark-completed':
      toggleCompleted(button, card, store);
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
  store?: UserStateStore,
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
  runAction(action, button, card, store);
  updateFavoritesCounter(list, counter, store?.getFavorites());
}

export function isResetFiltersClick(
  event: MouseEvent,
  list: HTMLElement,
): boolean {
  if (!(event.target instanceof Element)) {
    return false;
  }
  const button = event.target.closest('[data-action="reset-filters"]');
  return button instanceof HTMLButtonElement && list.contains(button);
}
