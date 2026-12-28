import { CATEGORY_LABELS, PLATFORM_LABELS } from './data.js';
import { requireElement } from './dom.js';
import {
  buildDetailsUrl,
  formatDate,
  formatHours,
  formatPrice,
} from './format.js';
import { createHighlightedText } from './highlight.js';
import {
  buildImagePath,
  buildSrcset,
  CARD_SIZES,
  IMAGE_WIDTHS,
} from './images.js';
import { setTransitionName } from './motion.js';
import type { VideoGame } from './types/game.js';

export type StatusCode = 'unavailable' | 'completed' | 'in-progress';

export interface StatusInfo {
  code: StatusCode;
  label: string;
}

export function getStatusInfo(
  isAvailable: boolean,
  isCompleted: boolean,
): StatusInfo {
  if (!isAvailable) {
    return { code: 'unavailable', label: 'Недоступно' };
  }
  if (isCompleted) {
    return { code: 'completed', label: 'Пройдено' };
  }
  return { code: 'in-progress', label: 'У процесі' };
}

export function getCompletedButtonText(isCompleted: boolean): string {
  return isCompleted ? 'Пройдено' : 'У процесі';
}

export function applyStatus(badge: HTMLElement, status: StatusInfo): void {
  badge.dataset.status = status.code;
  badge.textContent = status.label;
}

export function createCard(
  item: VideoGame,
  template: HTMLTemplateElement,
  baseHref: string,
  query = '',
  index = 0,
  priority = false,
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement('.catalog-list__item', HTMLLIElement, fragment);
  listItem.style.setProperty('--index', String(Math.min(index, 8)));
  const card = requireElement('.card', HTMLElement, listItem);

  const detailsUrl = buildDetailsUrl(item.id, baseHref);
  const descriptionId = `description-${item.id}`;

  card.dataset.id = item.id;
  card.dataset.available = String(item.isAvailable);
  card.dataset.completed = String(item.isCompleted);

  const titleLink = requireElement('.card__title-link', HTMLAnchorElement, card);
  titleLink.href = detailsUrl;
  titleLink.replaceChildren(...createHighlightedText(item.title, query));

  const image = requireElement('.card__image', HTMLImageElement, card);
  image.srcset = buildSrcset(item.id, IMAGE_WIDTHS);
  image.sizes = CARD_SIZES;
  image.width = 640;
  image.height = 480;
  if (priority) {
    image.loading = 'eager';
    image.setAttribute('fetchpriority', 'high');
  } else {
    image.loading = 'lazy';
    image.removeAttribute('fetchpriority');
  }
  image.src = buildImagePath(item.id, 640);
  image.alt = item.imageAlt;
  setTransitionName(image, item.id);

  const description = requireElement(
    '.card__description',
    HTMLParagraphElement,
    card,
  );
  description.id = descriptionId;
  description.textContent = item.description;
  description.hidden = true;

  const categoryBadge = requireElement(
    '[data-field="category"]',
    HTMLSpanElement,
    card,
  );
  categoryBadge.dataset.category = item.category;
  categoryBadge.textContent = CATEGORY_LABELS[item.category];

  const platformBadge = requireElement(
    '[data-field="platform"]',
    HTMLSpanElement,
    card,
  );
  platformBadge.dataset.platform = item.platform;
  platformBadge.textContent = PLATFORM_LABELS[item.platform];
  platformBadge.setAttribute(
    'aria-label',
    `Платформа: ${PLATFORM_LABELS[item.platform]}`,
  );

  const statusBadge = requireElement('[data-field="status"]', HTMLSpanElement, card);
  applyStatus(statusBadge, getStatusInfo(item.isAvailable, item.isCompleted));

  const priceEl = requireElement('[data-field="price"]', HTMLDataElement, card);
  priceEl.value = item.price === null ? '' : String(item.price);
  priceEl.textContent = formatPrice(item.price);

  const hoursEl = requireElement('[data-field="hours"]', HTMLDataElement, card);
  hoursEl.value = item.playtimeHours === null ? '' : String(item.playtimeHours);
  hoursEl.textContent = formatHours(item.playtimeHours);

  const dateEl = requireElement('[data-field="date"]', HTMLTimeElement, card);
  dateEl.dateTime = item.releaseDate;
  dateEl.textContent = formatDate(item.releaseDate);

  const detailsLink = requireElement('.card__details-link', HTMLAnchorElement, card);
  detailsLink.href = detailsUrl;
  detailsLink.setAttribute('aria-label', `Детальніше про ${item.title}`);

  const favoriteBtn = requireElement(
    '[data-action="favorite"]',
    HTMLButtonElement,
    card,
  );
  favoriteBtn.setAttribute('aria-pressed', 'false');
  favoriteBtn.textContent = 'У вибране';

  const descBtn = requireElement(
    '[data-action="toggle-description"]',
    HTMLButtonElement,
    card,
  );
  descBtn.setAttribute('aria-expanded', 'false');
  descBtn.setAttribute('aria-controls', descriptionId);
  descBtn.textContent = 'Показати опис';

  const completedBtn = requireElement(
    '[data-action="mark-completed"]',
    HTMLButtonElement,
    card,
  );
  completedBtn.setAttribute('aria-pressed', String(item.isCompleted));
  completedBtn.textContent = getCompletedButtonText(item.isCompleted);

  return listItem;
}
