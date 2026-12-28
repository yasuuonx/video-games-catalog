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
import { toSafeUrl } from './safe-url.js';
import { GAME_STATUS_LABELS, type GameUserStatus } from './storage.js';
import type { VideoGame } from './types/game.js';

export type StatusCode = 'unavailable' | GameUserStatus;

export interface StatusInfo {
  code: StatusCode;
  label: string;
}

export function resolveGameStatus(
  item: Pick<VideoGame, 'isCompleted'>,
  savedStatus?: GameUserStatus,
): GameUserStatus {
  if (savedStatus !== undefined) {
    return savedStatus;
  }
  return item.isCompleted ? 'completed' : 'playing';
}

export function getStatusInfo(
  isAvailable: boolean,
  status: GameUserStatus,
): StatusInfo {
  if (!isAvailable) {
    return { code: 'unavailable', label: 'Недоступно' };
  }
  return { code: status, label: GAME_STATUS_LABELS[status] };
}

export function getStatusButtonText(status: GameUserStatus): string {
  return `Статус: ${GAME_STATUS_LABELS[status]}`;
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
  isFavorite = false,
  savedStatus?: GameUserStatus,
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement(
    '.catalog-list__item',
    HTMLLIElement,
    fragment,
  );
  listItem.style.setProperty('--index', String(Math.min(index, 8)));
  const card = requireElement('.card', HTMLElement, listItem);

  const detailsUrl = toSafeUrl(buildDetailsUrl(item.id, baseHref), baseHref);
  const descriptionId = `description-${item.id}`;
  const effectiveStatus = resolveGameStatus(item, savedStatus);

  card.dataset.id = item.id;
  card.dataset.available = String(item.isAvailable);
  card.dataset.completed = String(effectiveStatus === 'completed');
  card.dataset.userStatus = effectiveStatus;

  const titleLink = requireElement(
    '.card__title-link',
    HTMLAnchorElement,
    card,
  );
  if (detailsUrl !== null) {
    titleLink.href = detailsUrl;
  } else {
    titleLink.removeAttribute('href');
  }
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
  const safeImageSrc = toSafeUrl(buildImagePath(item.id, 640), baseHref);
  if (safeImageSrc !== null) {
    image.src = safeImageSrc;
  }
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

  const statusBadge = requireElement(
    '[data-field="status"]',
    HTMLSpanElement,
    card,
  );
  applyStatus(statusBadge, getStatusInfo(item.isAvailable, effectiveStatus));

  const priceEl = requireElement('[data-field="price"]', HTMLDataElement, card);
  priceEl.value = item.price === null ? '' : String(item.price);
  priceEl.textContent = formatPrice(item.price);

  const hoursEl = requireElement('[data-field="hours"]', HTMLDataElement, card);
  hoursEl.value = item.playtimeHours === null ? '' : String(item.playtimeHours);
  hoursEl.textContent = formatHours(item.playtimeHours);

  const dateEl = requireElement('[data-field="date"]', HTMLTimeElement, card);
  dateEl.dateTime = item.releaseDate;
  dateEl.textContent = formatDate(item.releaseDate);

  const detailsLink = requireElement(
    '.card__details-link',
    HTMLAnchorElement,
    card,
  );
  if (detailsUrl !== null) {
    detailsLink.href = detailsUrl;
  } else {
    detailsLink.removeAttribute('href');
  }
  detailsLink.setAttribute('aria-label', `Детальніше про ${item.title}`);

  const favoriteBtn = requireElement(
    '[data-action="favorite"]',
    HTMLButtonElement,
    card,
  );
  favoriteBtn.setAttribute('aria-pressed', String(isFavorite));
  favoriteBtn.textContent = isFavorite ? 'У вибраному' : 'У вибране';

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
  completedBtn.dataset.gameStatus = effectiveStatus;
  completedBtn.setAttribute(
    'aria-pressed',
    String(effectiveStatus === 'completed'),
  );
  completedBtn.setAttribute(
    'aria-label',
    `Статус гри ${item.title}: ${GAME_STATUS_LABELS[effectiveStatus]}. Натисніть, щоб змінити`,
  );
  completedBtn.textContent = getStatusButtonText(effectiveStatus);

  return listItem;
}
