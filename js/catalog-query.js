import { normalize } from './collection.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY, PER_PAGE, } from './types/catalog-query.js';
const SORT_PARAMS = {
    'title-asc': 'title',
    'hours-asc': 'playtimeHours',
    'hours-desc': '-playtimeHours',
    'date-desc': '-releaseDate',
};
function parsePage(raw) {
    if (raw === null) {
        return DEFAULT_QUERY.page;
    }
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) {
        return DEFAULT_QUERY.page;
    }
    const value = Number(trimmed);
    return Number.isSafeInteger(value) && value >= 1 ? value : DEFAULT_QUERY.page;
}
export function readCatalogQuery(params) {
    const category = params.get('category') ?? '';
    const sort = params.get('sort') ?? '';
    const rawQuery = params.get('q') ?? params.get('query') ?? DEFAULT_QUERY.query;
    const completedOnly = params.get('completedOnly') === 'true';
    const result = {
        query: rawQuery,
        category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
        sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        page: parsePage(params.get('page')),
    };
    if (completedOnly) {
        result.completedOnly = true;
    }
    return result;
}
export function writeCatalogQuery(query) {
    const params = new URLSearchParams();
    const trimmedQuery = query.query.trim();
    if (trimmedQuery !== '') {
        params.set('q', trimmedQuery);
    }
    if (query.category !== DEFAULT_QUERY.category) {
        params.set('category', query.category);
    }
    if (query.sort !== DEFAULT_QUERY.sort) {
        params.set('sort', query.sort);
    }
    if (query.completedOnly) {
        params.set('completedOnly', 'true');
    }
    if (query.page > DEFAULT_QUERY.page) {
        params.set('page', String(query.page));
    }
    return params.toString();
}
export function buildWhere(query) {
    const where = {};
    if (query.category !== 'all') {
        where.category = { eq: query.category };
    }
    if (query.completedOnly) {
        where.isCompleted = { eq: true };
    }
    const needle = normalize(query.query);
    if (needle !== '') {
        where.or = [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ];
    }
    return Object.keys(where).length === 0 ? null : where;
}
export function buildCatalogParams(query, perPage = PER_PAGE) {
    const params = {
        _sort: SORT_PARAMS[query.sort],
        _page: String(query.page),
        _per_page: String(perPage),
    };
    const where = buildWhere(query);
    if (where !== null) {
        params._where = JSON.stringify(where);
    }
    return params;
}
//# sourceMappingURL=catalog-query.js.map