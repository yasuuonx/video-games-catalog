export const DEFAULT_STATE = {
    query: '',
    category: 'all',
    sort: 'title-asc',
    completedOnly: false,
};
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        category: String(data.get('category') ?? DEFAULT_STATE.category),
        sort: String(data.get('sort') ?? DEFAULT_STATE.sort),
        completedOnly: data.get('completedOnly') === 'true',
    };
}
export function readStateFromUrl(search, validCategories, validSorts) {
    const params = new URLSearchParams(search);
    const rawQuery = params.get('query') ?? DEFAULT_STATE.query;
    const rawCategory = params.get('category') ?? DEFAULT_STATE.category;
    const rawSort = params.get('sort') ?? DEFAULT_STATE.sort;
    const rawCompleted = params.get('completedOnly');
    return {
        query: rawQuery,
        category: rawCategory === 'all' || validCategories.includes(rawCategory)
            ? rawCategory
            : DEFAULT_STATE.category,
        sort: validSorts.includes(rawSort) ? rawSort : DEFAULT_STATE.sort,
        completedOnly: rawCompleted === 'true',
    };
}
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput) {
        queryInput.value = state.query;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect) {
        sortSelect.value = state.sort;
    }
    const completedCheckbox = form.elements.namedItem('completedOnly');
    if (completedCheckbox) {
        completedCheckbox.checked = Boolean(state.completedOnly);
    }
    const categoryRadios = form.querySelectorAll('input[name="category"]');
    for (const radio of categoryRadios) {
        radio.checked = radio.value === state.category;
    }
}
export function syncStateToUrl(state) {
    const url = new URL(window.location.href);
    url.search = '';
    if (state.query.trim() !== '') {
        url.searchParams.set('query', state.query.trim());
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
    window.history.replaceState(null, '', url);
}
//# sourceMappingURL=filters.js.map