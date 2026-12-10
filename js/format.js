const priceFormatter = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
});
const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'long',
    timeZone: 'UTC',
});
const pluralRules = new Intl.PluralRules('uk-UA');
export const GAME_FORMS = {
    one: 'гра',
    few: 'гри',
    many: 'ігор',
    other: 'гри',
};
export const HOUR_FORMS = {
    one: 'година',
    few: 'години',
    many: 'годин',
    other: 'години',
};
export function pluralize(count, forms) {
    const category = pluralRules.select(count);
    return forms[category] ?? forms.other;
}
export function formatPrice(price) {
    if (price === null || price === undefined) {
        return 'Ціну не вказано';
    }
    if (price === 0) {
        return 'Безкоштовно';
    }
    return priceFormatter.format(price);
}
export function formatDate(isoDate) {
    return dateFormatter.format(new Date(isoDate));
}
export function formatHours(hours) {
    return `${hours} ${pluralize(hours, HOUR_FORMS)}`;
}
export function formatFavoritesCount(count) {
    return `У вибраному ${count} ${pluralize(count, GAME_FORMS)}`;
}
export function buildDetailsUrl(id, baseHref = 'http://localhost/') {
    const url = new URL('details.html', baseHref);
    url.searchParams.set('id', id);
    return url.toString();
}
//# sourceMappingURL=format.js.map