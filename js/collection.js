const titleCollator = new Intl.Collator('uk-UA');
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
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
    if (category === 'all') {
        return [...items];
    }
    return items.filter((item) => item.category === category);
}
export function filterByCompleted(items, completedOnly) {
    if (!completedOnly) {
        return [...items];
    }
    return items.filter((item) => item.isCompleted);
}
export function compareByTitle(a, b) {
    return titleCollator.compare(a.title, b.title);
}
export function compareByHoursAsc(a, b) {
    const hoursA = a.playtimeHours ?? Infinity;
    const hoursB = b.playtimeHours ?? Infinity;
    if (hoursA === hoursB) {
        return 0;
    }
    return hoursA - hoursB;
}
export function compareByHoursDesc(a, b) {
    const hoursA = a.playtimeHours ?? -Infinity;
    const hoursB = b.playtimeHours ?? -Infinity;
    if (hoursA === hoursB) {
        return 0;
    }
    return hoursB - hoursA;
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
    return COMPARATORS[sortKey];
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
        timedCount: 0,
        totalHours: 0,
        minHours: Infinity,
        maxHours: -Infinity,
        completedCount: 0,
        availableCount: 0,
    };
    const acc = items.reduce((result, item) => {
        const hours = item.playtimeHours;
        if (hours === null) {
            return {
                ...result,
                count: result.count + 1,
                completedCount: result.completedCount + (item.isCompleted ? 1 : 0),
                availableCount: result.availableCount + (item.isAvailable ? 1 : 0),
            };
        }
        return {
            count: result.count + 1,
            timedCount: result.timedCount + 1,
            totalHours: result.totalHours + hours,
            minHours: Math.min(result.minHours, hours),
            maxHours: Math.max(result.maxHours, hours),
            completedCount: result.completedCount + (item.isCompleted ? 1 : 0),
            availableCount: result.availableCount + (item.isAvailable ? 1 : 0),
        };
    }, initial);
    return {
        count: acc.count,
        totalHours: acc.totalHours,
        averageHours: acc.timedCount === 0 ? null : acc.totalHours / acc.timedCount,
        minHours: acc.timedCount === 0 ? null : acc.minHours,
        maxHours: acc.timedCount === 0 ? null : acc.maxHours,
        completedCount: acc.completedCount,
        availableCount: acc.availableCount,
    };
}
function createEmptyCategoryCounts() {
    return {
        arpg: 0,
        rpg: 0,
        strategy: 0,
        shooter: 0,
        moba: 0,
        simulator: 0,
    };
}
export function countByCategory(items) {
    const counts = createEmptyCategoryCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
function createEmptyPlatformCounts() {
    return {
        'pc-windows': 0,
        'pc-linux': 0,
        'pc-macos': 0,
        ps5: 0,
        'xbox-series': 0,
        'nintendo-switch': 0,
    };
}
export function countByPlatform(items) {
    const counts = createEmptyPlatformCounts();
    for (const item of items) {
        for (const platform of item.platforms) {
            counts[platform] += 1;
        }
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
//# sourceMappingURL=collection.js.map