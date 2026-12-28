import {
  handleCatalogClick,
  isResetFiltersClick,
  syncCardsFromStorage,
  updateFavoritesCounter,
  type UserStateStore,
} from './actions.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { loadCatalog, type CatalogView } from './catalog.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { CATEGORY_LABELS, PLATFORM_LABELS } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { isQueryField } from './filters.js';
import { createLatestRequest } from './latest-request.js';
import { showPageNotice } from './notice.js';
import { readLinkTarget } from './pagination-view.js';
import {
  FAVORITES_KEY,
  GAME_STATUSES_KEY,
  loadFavorites,
  loadGameStatuses,
  type GameUserStatus,
} from './storage.js';
import { initThemeSwitcher } from './theme.js';
import { DEFAULT_QUERY, type CatalogQuery } from './types/catalog-query.js';

const themeSwitcher = requireElement('#theme-switcher', HTMLFieldSetElement);
const catalogNotice = requireElement('#catalog-notice', HTMLParagraphElement);
const catalogHeading = requireElement('#catalog-heading', HTMLHeadingElement);
const gamesList = requireElement('#games-list', HTMLUListElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);
const favoritesCounter = requireElement(
  '#favorites-counter',
  HTMLParagraphElement,
);
const filterForm = requireElement('#filter-form', HTMLFormElement);
const resultsCount = requireElement('#results-count', HTMLParagraphElement);
const statsContainer = requireElement('#catalog-stats', HTMLDListElement);
const emptyBox = requireElement('#catalog-empty', HTMLDivElement);
const emptyMessage = requireElement(
  '#catalog-empty-message',
  HTMLParagraphElement,
);
const resetButton = requireElement('#catalog-reset-btn', HTMLButtonElement);
const errorBox = requireElement('#catalog-error', HTMLDivElement);
const errorMessage = requireElement(
  '#catalog-error-message',
  HTMLParagraphElement,
);
const retryButton = requireElement('#catalog-retry-btn', HTMLButtonElement);
const paginationNav = requireElement('#pagination', HTMLElement);

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);

let favorites: ReadonlySet<string> = loadFavorites(window.localStorage);
let gameStatuses: Record<string, GameUserStatus> = loadGameStatuses(
  window.localStorage,
);

function showStorageWarning(): void {
  catalogNotice.textContent =
    'Не вдалося зберегти налаштування у сховищі браузера. Зміни діятимуть до перезавантаження сторінки.';
  catalogNotice.hidden = false;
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

updateFavoritesCounter(gamesList, favoritesCounter, favorites);
initThemeSwitcher(themeSwitcher, window.localStorage, showStorageWarning);

const view: CatalogView = {
  heading: catalogHeading,
  list: gamesList,
  template: cardTemplate,
  status: resultsCount,
  stats: statsContainer,
  favoritesCounter,
  emptyBox,
  emptyMessage,
  errorBox,
  errorMessage,
  retryButton,
  pagination: paginationNav,
  baseHref: window.location.href,
  getSearch: () => window.location.search,
  getFavorites: () => favorites,
  getStatuses: () => gameStatuses,
  categoryLabels: CATEGORY_LABELS,
  platformLabels: PLATFORM_LABELS,
};

const nextSignal = createLatestRequest();
let state: CatalogQuery = readCatalogQuery(
  new URLSearchParams(window.location.search),
);

function buildCatalogUrl(query: CatalogQuery): URL {
  const url = new URL(window.location.href);
  const preserved: [string, string][] = [];
  for (const key of ['source', 'delay', 'failureRate']) {
    const value = url.searchParams.get(key);
    if (value !== null) {
      preserved.push([key, value]);
    }
  }

  const nextParams = new URLSearchParams(writeCatalogQuery(query));
  for (const [key, value] of preserved) {
    nextParams.set(key, value);
  }
  const serialized = nextParams.toString();
  url.search = serialized === '' ? '' : `?${serialized}`;
  return url;
}

function syncHistory(
  query: CatalogQuery,
  mode: 'push' | 'replace' | 'none',
): void {
  if (mode === 'none') {
    return;
  }
  const url = buildCatalogUrl(query);
  if (mode === 'push') {
    window.history.pushState(null, '', url);
  } else {
    window.history.replaceState(null, '', url);
  }
}

function requestCatalog(
  historyMode: 'push' | 'replace' | 'none',
  focusHeading = false,
): void {
  syncHistory(state, historyMode);
  void loadCatalog(service, view, state, nextSignal(), {
    focusHeading,
    onPageNormalized(normalizedPage) {
      state = { ...state, page: normalizedPage };
      syncHistory(state, 'replace');
    },
  });
}

showPageNotice(catalogNotice, window.location.href);
fillFilterForm(filterForm, state);

const debouncedQueryUpdate = debounce(() => {
  state = readQueryFromForm(filterForm);
  requestCatalog('replace');
}, 250);

filterForm.addEventListener('input', (event) => {
  if (isQueryField(event.target)) {
    debouncedQueryUpdate();
  }
});

filterForm.addEventListener('change', (event) => {
  if (isQueryField(event.target)) {
    return;
  }
  debouncedQueryUpdate.cancel();
  state = readQueryFromForm(filterForm);
  requestCatalog('push');
});

filterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  debouncedQueryUpdate.cancel();
  state = readQueryFromForm(filterForm);
  requestCatalog('push');
});

filterForm.addEventListener('reset', () => {
  debouncedQueryUpdate.cancel();
  state = { ...DEFAULT_QUERY };
  requestCatalog('push');
});

resetButton.addEventListener('click', () => {
  filterForm.reset();
});

retryButton.addEventListener('click', () => {
  requestCatalog('none');
});

paginationNav.addEventListener('click', (event) => {
  const targetPage = readLinkTarget(event, paginationNav);
  if (targetPage === null) {
    return;
  }
  event.preventDefault();
  debouncedQueryUpdate.cancel();
  state = { ...state, page: targetPage };
  requestCatalog('push', true);
});

window.addEventListener('popstate', () => {
  debouncedQueryUpdate.cancel();
  state = readCatalogQuery(new URLSearchParams(window.location.search));
  showPageNotice(catalogNotice, window.location.href);
  fillFilterForm(filterForm, state);
  requestCatalog('none');
});

gamesList.addEventListener('click', (event) => {
  if (isResetFiltersClick(event, gamesList)) {
    filterForm.reset();
    return;
  }
  handleCatalogClick(event, gamesList, favoritesCounter, userStateStore);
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
  updateFavoritesCounter(gamesList, favoritesCounter, favorites);
  initThemeSwitcher(themeSwitcher, window.localStorage, showStorageWarning);
  syncCardsFromStorage(gamesList, favorites, gameStatuses);
});

requestCatalog('replace');
