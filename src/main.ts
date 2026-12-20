import { handleCatalogClick, isResetFiltersClick } from './actions.js';
import { loadCatalog, type CatalogView } from './catalog.js';
import { CATEGORY_LABELS, GAMES, PLATFORM_LABELS } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import {
  DEFAULT_STATE,
  applyStateToForm,
  isQueryField,
  readFilterState,
  readStateFromUrl,
  syncStateToUrl,
} from './filters.js';
import { createLatestRequest } from './latest-request.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { REVIEWS } from './reviews-data.js';
import type { FilterState } from './types/filter-state.js';

const gamesList = requireElement('#games-list', HTMLUListElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);
const favoritesCounter = requireElement('#favorites-counter', HTMLParagraphElement);
const filterForm = requireElement('#filter-form', HTMLFormElement);
const resultsCount = requireElement('#results-count', HTMLParagraphElement);
const statsContainer = requireElement('#catalog-stats', HTMLDListElement);

const service = createMockService(
  GAMES,
  REVIEWS,
  readMockOptions(window.location.search),
);

const view: CatalogView = {
  list: gamesList,
  template: cardTemplate,
  status: resultsCount,
  stats: statsContainer,
  favoritesCounter,
  baseHref: window.location.href,
  categoryLabels: CATEGORY_LABELS,
  platformLabels: PLATFORM_LABELS,
};

const nextSignal = createLatestRequest();
let state: FilterState = readStateFromUrl(window.location.search);

applyStateToForm(filterForm, state);

function requestCatalog(): void {
  syncStateToUrl(state);
  void loadCatalog(service, view, state, nextSignal());
}

function refreshFromForm(): void {
  state = readFilterState(new FormData(filterForm));
  requestCatalog();
}

const debouncedQueryUpdate = debounce(refreshFromForm, 250);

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
  refreshFromForm();
});

filterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  debouncedQueryUpdate.cancel();
  refreshFromForm();
});

filterForm.addEventListener('reset', () => {
  debouncedQueryUpdate.cancel();
  state = { ...DEFAULT_STATE };
  requestCatalog();
});

gamesList.addEventListener('click', (event) => {
  if (isResetFiltersClick(event, gamesList)) {
    filterForm.reset();
    return;
  }
  handleCatalogClick(event, gamesList, favoritesCounter);
});

requestCatalog();
