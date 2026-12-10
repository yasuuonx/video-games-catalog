const titleCollator = new Intl.Collator('uk-UA');
export function normalize(text) {
    return String(text ?? '').trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, normalizedQuery) {
    if (normalizedQuery === '') {
        return true;
    }
    return (normalize(item.title).includes(normalizedQuery) ||
        normalize(item.description).includes(normalizedQuery));
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return [...items];
    }
    return items.filter((item) => matchesQuery(item, needle));
}
export function filterByCategory(items, category) {
    if (!category || category === 'all') {
        return [...items];
    }
    return items.filter((item) => item.category === category);
}
export function filterByCompleted(items, completedOnly) {
    if (!completedOnly) {
        return [...items];
    }
    return items.filter((item) => Boolean(item.isCompleted));
}
export function compareByTitle(a, b) {
    return titleCollator.compare(a.title, b.title);
}
export function compareByHoursAsc(a, b) {
    return a.playtimeHours - b.playtimeHours;
}
export function compareByHoursDesc(a, b) {
    return b.playtimeHours - a.playtimeHours;
}
export function compareByDateDesc(a, b) {
    return b.releaseDate.localeCompare(a.releaseDate);
}
export const COMPARATORS = {
    'title-asc': compareByTitle,
    'hours-asc': compareByHoursAsc,
    'hours-desc': compareByHoursDesc,
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
export function applyFilters(items, state) {
    const afterQuery = filterByQuery(items, state.query);
    const afterCategory = filterByCategory(afterQuery, state.category);
    const afterCompleted = filterByCompleted(afterCategory, state.completedOnly);
    return afterCompleted.toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = {
        count: 0,
        totalHours: 0,
        minHours: Infinity,
        maxHours: -Infinity,
        completedCount: 0,
        availableCount: 0,
    };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        totalHours: result.totalHours + item.playtimeHours,
        minHours: Math.min(result.minHours, item.playtimeHours),
        maxHours: Math.max(result.maxHours, item.playtimeHours),
        completedCount: result.completedCount + (item.isCompleted ? 1 : 0),
        availableCount: result.availableCount + (item.isAvailable ? 1 : 0),
    }), initial);
    return {
        count: acc.count,
        totalHours: acc.totalHours,
        averageHours: acc.count === 0 ? null : acc.totalHours / acc.count,
        minHours: acc.count === 0 ? null : acc.minHours,
        maxHours: acc.count === 0 ? null : acc.maxHours,
        completedCount: acc.completedCount,
        availableCount: acc.availableCount,
    };
}
export function countByCategory(items, categoryKeys = []) {
    const initial = Object.fromEntries(categoryKeys.map((key) => [key, 0]));
    return items.reduce((counts, item) => {
        const current = counts[item.category] ?? 0;
        return { ...counts, [item.category]: current + 1 };
    }, initial);
}
export function countByPlatform(items, platformKeys = []) {
    const initial = Object.fromEntries(platformKeys.map((key) => [key, 0]));
    return items.reduce((counts, item) => {
        const current = counts[item.platform] ?? 0;
        return { ...counts, [item.platform]: current + 1 };
    }, initial);
}
//# sourceMappingURL=collection.js.map