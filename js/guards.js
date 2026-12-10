import { SORT_KEYS } from './types/filter-state.js';
import { CATEGORIES, PLATFORMS, } from './types/game.js';
export function isCategory(value) {
    return CATEGORIES.some((category) => category === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isCategory(value);
}
export function isPlatform(value) {
    return PLATFORMS.some((platform) => platform === value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
//# sourceMappingURL=guards.js.map