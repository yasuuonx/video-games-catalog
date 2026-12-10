export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function readTextList(data, name) {
    const values = [];
    for (const value of data.getAll(name)) {
        if (typeof value === 'string') {
            values.push(value);
        }
    }
    return values;
}
export function parseOptionalNumber(text) {
    const trimmed = text.trim();
    if (trimmed === '') {
        return null;
    }
    const value = Number(trimmed);
    return Number.isFinite(value) ? value : null;
}
//# sourceMappingURL=form-values.js.map