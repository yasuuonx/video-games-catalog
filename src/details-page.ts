import {
  applyFavoriteButton,
  handleCatalogClick,
  syncCardsFromStorage,
  type UserStateStore,
} from './actions.js';
import { applyStatus, getStatusInfo, resolveGameStatus } from './card.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import {
  openDetails,
  readItemId,
  removeItem,
  type DetailsView,
} from './details.js';
import { requireElement } from './dom.js';
import { attachFeedbackForm } from './feedback.js';
import { formatFavoritesCount } from './format.js';
import { createLatestRequest } from './latest-request.js';
import { showPageNotice } from './notice.js';
import {
  FAVORITES_KEY,
  GAME_STATUSES_KEY,
  isGameStatus,
  loadFavorites,
  loadGameStatuses,
  saveFavorites,
  saveGameStatuses,
  setGameStatus,
  toggleFavorite,
  type GameUserStatus,
} from './storage.js';
import { initFavoritesBadge, initThemeSwitcher } from './theme.js';
import type { VideoGame } from './types/game.js';

const themeSwitcher = requireElement('#theme-switcher', HTMLFieldSetElement);
const favoritesCounter = requireElement(
  '#favorites-counter',
  HTMLParagraphElement,
);
const detailsRoot = requireElement('#details-root', HTMLDivElement);
const relatedContainer = requireElement('#details-related', HTMLElement);
const breadcrumbCurrent = requireElement('#breadcrumb-current', HTMLLIElement);
const reviewSection = requireElement('#review', HTMLElement);
const actionsBox = requireElement('#details-actions', HTMLDivElement);
const favoriteButton = requireElement(
  '#details-favorite-btn',
  HTMLButtonElement,
);
const statusSelect = requireElement(
  '#details-status-select',
  HTMLSelectElement,
);
const editLink = requireElement('#edit-game-link', HTMLAnchorElement);
const deleteButton = requireElement('#delete-game-btn', HTMLButtonElement);
const deleteDialog = requireElement('#delete-dialog', HTMLDialogElement);
const deleteDialogText = requireElement(
  '#delete-dialog-text',
  HTMLParagraphElement,
);
const noticeBox = requireElement('#details-notice', HTMLParagraphElement);
const errorBox = requireElement('#details-error', HTMLDivElement);
const errorMessage = requireElement(
  '#details-error-message',
  HTMLParagraphElement,
);
const retryButton = requireElement('#details-retry-btn', HTMLButtonElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);
const reviewForm = requireElement('#review-form', HTMLFormElement);
const reviewSummary = requireElement('#review-form-errors', HTMLDivElement);
const reviewStatus = requireElement('#review-status', HTMLParagraphElement);

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);

let loadedGame: VideoGame | null = null;
let favorites: ReadonlySet<string> = loadFavorites(window.localStorage);
let gameStatuses: Record<string, GameUserStatus> = loadGameStatuses(
  window.localStorage,
);

const nextSignal = createLatestRequest();
const requestedId = readItemId(window.location.search);

initThemeSwitcher(themeSwitcher, window.localStorage, showStorageWarning);
initFavoritesBadge(favoritesCounter, window.localStorage);

function showStorageWarning(): void {
  noticeBox.textContent =
    'Не вдалося зберегти налаштування у сховищі браузера. Зміни діятимуть до перезавантаження сторінки.';
  noticeBox.hidden = false;
}

const userStateStore: UserStateStore = {
  storage: window.localStorage,
  getFavorites: () => favorites,
  setFavorites(next) {
    favorites = next;
  },
  getStatuses: () => gameStatuses,
  setStatuses(next) {
    gameStatuses = next;
  },
  onStorageError: showStorageWarning,
};

function syncDetailsControls(): void {
  if (loadedGame === null) {
    return;
  }
  applyFavoriteButton(favoriteButton, favorites.has(loadedGame.id));
  const effectiveStatus = resolveGameStatus(
    loadedGame,
    gameStatuses[loadedGame.id],
  );
  statusSelect.value = effectiveStatus;
  const badge = detailsRoot.querySelector('[data-details-status="true"]');
  if (badge instanceof HTMLElement) {
    applyStatus(badge, getStatusInfo(loadedGame.isAvailable, effectiveStatus));
  }
}

attachFeedbackForm(reviewForm, reviewSummary, reviewStatus, () => loadedGame);

const view: DetailsView = {
  container: detailsRoot,
  relatedContainer,
  breadcrumb: breadcrumbCurrent,
  reviewSection,
  actionsBox,
  editLink,
  deleteButton,
  noticeBox,
  errorBox,
  errorMessage,
  retryButton,
  template: cardTemplate,
  baseHref: window.location.href,
  getFavorites: () => favorites,
  getStatuses: () => gameStatuses,
  onGameLoaded(item) {
    loadedGame = item;
    syncDetailsControls();
  },
};

function requestDetails(): void {
  void openDetails(service, view, requestedId, nextSignal());
}

favoriteButton.addEventListener('click', () => {
  if (loadedGame === null) {
    return;
  }
  favorites = toggleFavorite(favorites, loadedGame.id);
  syncDetailsControls();
  favoritesCounter.textContent = formatFavoritesCount(favorites.size);
  if (!saveFavorites(window.localStorage, favorites)) {
    showStorageWarning();
  }
});

statusSelect.addEventListener('change', () => {
  if (loadedGame === null || !isGameStatus(statusSelect.value)) {
    return;
  }
  gameStatuses = setGameStatus(gameStatuses, loadedGame.id, statusSelect.value);
  syncDetailsControls();
  if (!saveGameStatuses(window.localStorage, gameStatuses)) {
    showStorageWarning();
  }
});

relatedContainer.addEventListener('click', (event) => {
  const counterEl = document.querySelector('#favorites-counter');
  const counter =
    counterEl instanceof HTMLElement ? counterEl : document.createElement('p');
  handleCatalogClick(event, relatedContainer, counter, userStateStore);
});

window.addEventListener('storage', (event) => {
  if (
    event.key !== null &&
    event.key !== FAVORITES_KEY &&
    event.key !== GAME_STATUSES_KEY
  ) {
    return;
  }
  favorites = loadFavorites(window.localStorage);
  gameStatuses = loadGameStatuses(window.localStorage);
  syncDetailsControls();
  syncCardsFromStorage(relatedContainer, favorites, gameStatuses);
});

retryButton.addEventListener('click', () => {
  showPageNotice(noticeBox, window.location.href);
  requestDetails();
});

deleteButton.addEventListener('click', () => {
  if (loadedGame === null) {
    return;
  }
  deleteDialogText.textContent = `Ви дійсно хочете видалити гру «${loadedGame.title}»? Цю дію не можна скасувати.`;
  deleteDialog.showModal();
});

deleteDialog.addEventListener('close', () => {
  if (deleteDialog.returnValue === 'confirm' && loadedGame !== null) {
    void removeItem(service, view, loadedGame);
  }
});

showPageNotice(noticeBox, window.location.href);
requestDetails();
