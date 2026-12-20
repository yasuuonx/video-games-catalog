export const EDITABLE_FIELDS = [
    'title',
    'gameCode',
    'category',
    'platform',
    'platforms',
    'playtimeHours',
    'price',
    'releaseDate',
    'coverImage',
    'imageAlt',
    'developer',
    'description',
    'isCompleted',
    'isAvailable',
    'requirements',
];
function isSameValue(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}
function copyField(patch, source, key) {
    patch[key] = source[key];
}
export function diffItem(original, edited) {
    const patch = {};
    for (const key of EDITABLE_FIELDS) {
        if (!isSameValue(original[key], edited[key])) {
            copyField(patch, edited, key);
        }
    }
    return patch;
}
export function isEmptyPatch(patch) {
    return Object.keys(patch).length === 0;
}
//# sourceMappingURL=item-diff.js.map