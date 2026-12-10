import { calculateStats, countByCategory, countByPlatform, } from './collection.js';
import { formatHours } from './format.js';
import { CATEGORIES, PLATFORMS, } from './types/game.js';
const averageFormatter = new Intl.NumberFormat('uk-UA', {
    maximumFractionDigits: 1,
});
function createStatItem(label, valueText) {
    const wrapper = document.createElement('div');
    wrapper.className = 'stats-grid__item';
    const dt = document.createElement('dt');
    dt.className = 'stats-grid__term';
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.className = 'stats-grid__value';
    dd.textContent = valueText;
    wrapper.append(dt, dd);
    return wrapper;
}
function formatBreakdown(keys, counts, labels) {
    const parts = keys
        .filter((key) => counts[key] > 0)
        .map((key) => `${labels[key]}: ${counts[key]}`);
    return parts.length > 0 ? parts.join(', ') : '-';
}
export function renderStats(items, container, categoryLabels, platformLabels) {
    const stats = calculateStats(items);
    const byCategory = countByCategory(items);
    const byPlatform = countByPlatform(items);
    const averageText = stats.averageHours === null
        ? '-'
        : `${averageFormatter.format(stats.averageHours)} год`;
    const rangeText = stats.minHours === null || stats.maxHours === null
        ? '-'
        : `${stats.minHours} - ${stats.maxHours} год`;
    const nodes = [
        createStatItem('Відібрано ігор', String(stats.count)),
        createStatItem('Сумарний час проходження', formatHours(stats.totalHours)),
        createStatItem('Середній час проходження', averageText),
        createStatItem('Мін. / Макс. тривалість', rangeText),
        createStatItem('Пройдено ігор', String(stats.completedCount)),
        createStatItem('Доступно в колекції', String(stats.availableCount)),
        createStatItem('За жанрами', formatBreakdown(CATEGORIES, byCategory, categoryLabels)),
        createStatItem('За платформами', formatBreakdown(PLATFORMS, byPlatform, platformLabels)),
    ];
    container.replaceChildren(...nodes);
}
//# sourceMappingURL=stats.js.map