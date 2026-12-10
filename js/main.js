import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import { renderCatalog } from './catalog.js';
import { COMPARATORS, applyFilters } from './collection.js';
import { CATEGORY_LABELS, GAMES, PLATFORM_LABELS } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { DEFAULT_STATE, applyStateToForm, readFilterState, readStateFromUrl, syncStateToUrl, } from './filters.js';
import { GAME_FORMS, pluralize } from './format.js';
import { renderStats } from './stats.js';
const gamesList = requireElement('#games-list', HTMLUListElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);
const favoritesCounter = requireElement('#favorites-counter', HTMLParagraphElement);
const filterForm = requireElement('#filter-form', HTMLFormElement);
const resultsCount = requireElement('#results-count', HTMLParagraphElement);
const statsContainer = requireElement('#catalog-stats', HTMLDListElement);
let state = readStateFromUrl(window.location.search, Object.keys(CATEGORY_LABELS), Object.keys(COMPARATORS));
applyStateToForm(filterForm, state);
function updatePage() {
    const filteredGames = applyFilters(GAMES, state);
    const categoryLabel = state.category === 'all'
        ? ''
        : CATEGORY_LABELS[state.category] ?? state.category;
    const renderedCount = renderCatalog(filteredGames, gamesList, cardTemplate, window.location.href, {
        hasData: GAMES.length > 0,
        query: state.query,
        categoryLabel,
        completedOnly: state.completedOnly,
    });
    renderStats(filteredGames, statsContainer, CATEGORY_LABELS, PLATFORM_LABELS);
    resultsCount.textContent = `Знайдено ${renderedCount} ${pluralize(renderedCount, GAME_FORMS)} із ${GAMES.length}`;
    updateFavoritesCounter(gamesList, favoritesCounter);
    syncStateToUrl(state);
}
const debouncedQueryUpdate = debounce(() => {
    state = readFilterState(filterForm);
    updatePage();
}, 250);
filterForm.addEventListener('input', (event) => {
    if (event.target.name === 'query') {
        debouncedQueryUpdate();
    }
});
filterForm.addEventListener('change', (event) => {
    if (event.target.name === 'query') {
        return;
    }
    debouncedQueryUpdate.cancel();
    state = readFilterState(filterForm);
    updatePage();
});
filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    debouncedQueryUpdate.cancel();
    state = readFilterState(filterForm);
    updatePage();
});
filterForm.addEventListener('reset', () => {
    debouncedQueryUpdate.cancel();
    state = { ...DEFAULT_STATE };
    updatePage();
});
const handleCardActions = createCatalogClickHandler(gamesList, favoritesCounter);
gamesList.addEventListener('click', (event) => {
    const resetBtn = event.target.closest('[data-action="reset-filters"]');
    if (resetBtn !== null && gamesList.contains(resetBtn)) {
        filterForm.reset();
        return;
    }
    handleCardActions(event);
});
updatePage();
//# sourceMappingURL=main.js.map