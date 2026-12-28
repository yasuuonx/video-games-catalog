import { createCard } from './card.js';
import { renderCatalogState } from './catalog-view.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import { updateWithTransition } from './motion.js';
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
    const cards = items.map((item, index) => createCard(item, template, baseHref, query, index, index < 2));
    container.replaceChildren(...cards);
    return cards.length;
}
export async function loadCatalog(service, view, query, signal, options = {}) {
    const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
    renderCatalogState(view, { status: 'loading' }, query);
    try {
        const pageResult = await retry(() => service.getPage(query, withTimeout(signal, timeoutMs)), {
            attempts: DEFAULT_RETRY_ATTEMPTS,
            baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
            signal,
        });
        const normalizedQuery = pageResult.total > 0 && pageResult.page !== query.page
            ? { ...query, page: pageResult.page }
            : query;
        if (normalizedQuery.page !== query.page) {
            options.onPageNormalized?.(normalizedQuery.page);
        }
        await updateWithTransition(() => {
            if (pageResult.data.length === 0) {
                renderCatalogState(view, { status: 'empty' }, normalizedQuery);
            }
            else {
                renderCatalogState(view, { status: 'success', data: pageResult }, normalizedQuery);
            }
        });
        if (options.focusHeading) {
            view.heading.focus();
        }
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        const info = describeError(error);
        renderCatalogState(view, { status: 'error', message: info.message, canRetry: info.canRetry }, query);
        console.error(error);
    }
}
//# sourceMappingURL=catalog.js.map