import { createCard } from './card.js';
import { renderCatalogState } from './catalog-view.js';
import { filterByCategory, filterByCompleted, getComparator, } from './collection.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { describeError, toListState } from './load-state.js';
import { DEFAULT_RETRY_ATTEMPTS, DEFAULT_RETRY_BASE_DELAY_MS, retry, } from './retry.js';
export function createEmptyState({ hasData = false, query = '', categoryLabel = '', completedOnly = false, } = {}) {
    const item = document.createElement('li');
    item.className = 'catalog-list__empty';
    const messageEl = document.createElement('p');
    messageEl.className = 'catalog-list__empty-text';
    if (!hasData) {
        messageEl.textContent = 'У каталозі наразі немає жодної гри.';
        item.append(messageEl);
        return item;
    }
    const conditions = [];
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
export function renderCatalog(items, container, template, baseHref, options = {}) {
    if (items.length === 0) {
        container.replaceChildren(createEmptyState(options));
        return 0;
    }
    const query = options.query ?? '';
    const cards = items.map((item) => createCard(item, template, baseHref, query));
    container.replaceChildren(...cards);
    return cards.length;
}
function applyLocalCatalogFilters(items, state) {
    const afterCategory = filterByCategory(items, state.category);
    const afterCompleted = filterByCompleted(afterCategory, state.completedOnly);
    return afterCompleted.toSorted(getComparator(state.sort));
}
export async function loadCatalog(service, view, filter, signal, timeoutMs = REQUEST_TIMEOUT_MS) {
    renderCatalogState(view, { status: 'loading' }, filter);
    try {
        const items = await retry(() => service.searchItems(filter.query, withTimeout(signal, timeoutMs)), {
            attempts: DEFAULT_RETRY_ATTEMPTS,
            baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
            signal,
        });
        const filteredGames = applyLocalCatalogFilters(items, filter);
        renderCatalogState(view, toListState(filteredGames), filter);
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        const info = describeError(error);
        renderCatalogState(view, { status: 'error', message: info.message, canRetry: info.canRetry }, filter);
        console.error(error);
    }
}
//# sourceMappingURL=catalog.js.map