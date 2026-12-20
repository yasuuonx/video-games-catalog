import { isCategoryFilter, isSortKey } from './guards.js';
import { readText } from './form-values.js';
import { DEFAULT_STATE } from './types/filter-state.js';
export { DEFAULT_STATE };
export function readFilterState(data) {
    const category = readText(data, 'category');
    const sort = readText(data, 'sort');
    return {
        query: readText(data, 'query'),
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
        completedOnly: readText(data, 'completedOnly') === 'true',
    };
}
export function readStateFromUrl(search) {
    const params = new URLSearchParams(search);
    const category = params.get('category') ?? DEFAULT_STATE.category;
    const sort = params.get('sort') ?? DEFAULT_STATE.sort;
    return {
        query: params.get('query') ?? DEFAULT_STATE.query,
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
        completedOnly: params.get('completedOnly') === 'true',
    };
}
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput instanceof HTMLInputElement) {
        queryInput.value = state.query;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect instanceof HTMLSelectElement) {
        sortSelect.value = state.sort;
    }
    const completedCheckbox = form.elements.namedItem('completedOnly');
    if (completedCheckbox instanceof HTMLInputElement) {
        completedCheckbox.checked = state.completedOnly;
    }
    const categoryRadios = form.elements.namedItem('category');
    if (categoryRadios instanceof RadioNodeList) {
        categoryRadios.value = state.category;
    }
}
export function isQueryField(target) {
    return target instanceof HTMLInputElement && target.name === 'query';
}
export function syncStateToUrl(state) {
    const url = new URL(window.location.href);
    const debugSource = url.searchParams.get('source');
    const debugDelay = url.searchParams.get('delay');
    const debugFailureRate = url.searchParams.get('failureRate');
    url.search = '';
    const query = state.query.trim();
    if (query !== '') {
        url.searchParams.set('query', query);
    }
    if (state.category !== DEFAULT_STATE.category) {
        url.searchParams.set('category', state.category);
    }
    if (state.sort !== DEFAULT_STATE.sort) {
        url.searchParams.set('sort', state.sort);
    }
    if (state.completedOnly) {
        url.searchParams.set('completedOnly', 'true');
    }
    if (debugSource !== null) {
        url.searchParams.set('source', debugSource);
    }
    if (debugDelay !== null) {
        url.searchParams.set('delay', debugDelay);
    }
    if (debugFailureRate !== null) {
        url.searchParams.set('failureRate', debugFailureRate);
    }
    window.history.replaceState(null, '', url);
}
//# sourceMappingURL=filters.js.map