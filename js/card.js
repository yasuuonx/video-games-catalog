import { CATEGORY_LABELS, PLATFORM_LABELS } from './data.js';
import { buildDetailsUrl, formatDate, formatHours, formatPrice, } from './format.js';
import { createHighlightedText } from './highlight.js';
function getStatusInfo(item) {
    if (!item.isAvailable) {
        return { code: 'unavailable', label: 'Недоступно' };
    }
    if (item.isCompleted) {
        return { code: 'completed', label: 'Пройдено' };
    }
    return { code: 'in-progress', label: 'У процесі' };
}
export function createCard(item, template, baseHref, query = '') {
    const fragment = template.content.cloneNode(true);
    const listItem = fragment.firstElementChild;
    const card = listItem.querySelector('.card');
    const detailsUrl = buildDetailsUrl(item.id, baseHref);
    const descriptionId = `description-${item.id}`;
    const statusInfo = getStatusInfo(item);
    card.dataset.id = item.id;
    card.dataset.available = String(item.isAvailable);
    const titleLink = card.querySelector('.card__title-link');
    titleLink.href = detailsUrl;
    titleLink.replaceChildren(...createHighlightedText(item.title, query));
    const image = card.querySelector('.card__image');
    image.src = item.coverImage;
    image.alt = item.imageAlt;
    const description = card.querySelector('.card__description');
    description.id = descriptionId;
    description.textContent = item.description;
    description.hidden = true;
    const categoryBadge = card.querySelector('[data-field="category"]');
    categoryBadge.dataset.category = item.category;
    categoryBadge.textContent = CATEGORY_LABELS[item.category] ?? item.category;
    const platformBadge = card.querySelector('[data-field="platform"]');
    platformBadge.dataset.platform = item.platform;
    platformBadge.textContent = PLATFORM_LABELS[item.platform] ?? item.platform;
    const statusBadge = card.querySelector('[data-field="status"]');
    statusBadge.dataset.status = statusInfo.code;
    statusBadge.textContent = statusInfo.label;
    const priceEl = card.querySelector('[data-field="price"]');
    priceEl.value = item.price === null || item.price === undefined ? '' : String(item.price);
    priceEl.textContent = formatPrice(item.price);
    const hoursEl = card.querySelector('[data-field="hours"]');
    hoursEl.value = String(item.playtimeHours);
    hoursEl.textContent = formatHours(item.playtimeHours);
    const dateEl = card.querySelector('[data-field="date"]');
    dateEl.dateTime = item.releaseDate;
    dateEl.textContent = formatDate(item.releaseDate);
    const detailsLink = card.querySelector('.card__details-link');
    detailsLink.href = detailsUrl;
    const favoriteBtn = card.querySelector('[data-action="favorite"]');
    favoriteBtn.setAttribute('aria-pressed', 'false');
    favoriteBtn.textContent = 'У вибране';
    const descBtn = card.querySelector('[data-action="toggle-description"]');
    descBtn.setAttribute('aria-expanded', 'false');
    descBtn.setAttribute('aria-controls', descriptionId);
    descBtn.textContent = 'Показати опис';
    return listItem;
}
//# sourceMappingURL=card.js.map