import { readText } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
export function readQueryFromForm(form) {
    const data = new FormData(form);
    const category = readText(data, 'category');
    const sort = readText(data, 'sort');
    const completedOnly = readText(data, 'completedOnly') === 'true';
    const result = {
        query: readText(data, 'query'),
        category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
        sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        page: DEFAULT_QUERY.page,
    };
    if (completedOnly) {
        result.completedOnly = true;
    }
    return result;
}
export function fillFilterForm(form, query) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput instanceof HTMLInputElement) {
        queryInput.value = query.query;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect instanceof HTMLSelectElement) {
        sortSelect.value = query.sort;
    }
    const completedCheckbox = form.elements.namedItem('completedOnly');
    if (completedCheckbox instanceof HTMLInputElement) {
        completedCheckbox.checked = Boolean(query.completedOnly);
    }
    const categoryRadios = form.elements.namedItem('category');
    if (categoryRadios instanceof RadioNodeList) {
        categoryRadios.value = query.category;
    }
}
//# sourceMappingURL=filter-form.js.map