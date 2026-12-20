import { createCard } from './card.js';
import type { LookupResult } from './collection.js';
import { loadDetails, type DetailsData } from './details-loader.js';
import { isAbortError, NotFoundError, ServiceError } from './errors.js';
import {
  categoryLabel,
  formatDate,
  formatHours,
  formatPrice,
  platformLabel,
} from './format.js';
import type { GameService } from './game-service.js';
import type { Requirement, VideoGame } from './types/game.js';
import type { Review } from './types/review.js';

const TOC_LINKS = [
  ['#characteristics', 'Основні характеристики'],
  ['#overview', 'Огляд гри'],
  ['#requirements', 'Системні вимоги'],
  ['#player-reviews', 'Відгуки гравців'],
  ['#related-games', 'Схожі ігри'],
  ['#review', 'Залишити відгук'],
] as const;

export interface DetailsView {
  container: HTMLElement;
  breadcrumb: HTMLElement;
  reviewSection: HTMLElement;
  template: HTMLTemplateElement;
  baseHref: string;
  onGameLoaded?: (item: VideoGame) => void;
}

export function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

function createCharacteristicRow(label: string, contentNode: Node): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'details-list__row';

  const dt = document.createElement('dt');
  dt.className = 'details-list__term';
  dt.textContent = label;

  const dd = document.createElement('dd');
  dd.className = 'details-list__value';
  dd.append(contentNode);

  row.append(dt, dd);
  return row;
}

function createRequirementsTable(
  requirements: readonly Requirement[],
): HTMLDivElement {
  const wrap = document.createElement('div');
  wrap.className = 'table-wrap';

  const table = document.createElement('table');
  table.className = 'data-table';

  const caption = document.createElement('caption');
  caption.className = 'data-table__caption';
  caption.textContent = 'Мінімальні та рекомендовані системні вимоги';

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  for (const heading of ['Параметр', 'Мінімальні', 'Рекомендовані']) {
    const th = document.createElement('th');
    th.className = 'data-table__head-cell';
    th.scope = 'col';
    th.textContent = heading;
    headRow.append(th);
  }
  thead.append(headRow);

  const tbody = document.createElement('tbody');
  for (const req of requirements) {
    const tr = document.createElement('tr');

    const th = document.createElement('th');
    th.className = 'data-table__row-head';
    th.scope = 'row';
    th.textContent = req.parameter;

    const tdMin = document.createElement('td');
    tdMin.className = 'data-table__cell';
    tdMin.textContent = req.minimum;

    const tdRec = document.createElement('td');
    tdRec.className = 'data-table__cell';
    tdRec.textContent = req.recommended;

    tr.append(th, tdMin, tdRec);
    tbody.append(tr);
  }

  table.append(caption, thead, tbody);
  wrap.append(table);
  return wrap;
}

function createReviewsSection(reviews: readonly Review[] | null): HTMLElement {
  const section = document.createElement('section');
  section.id = 'player-reviews';
  section.className = 'page-section details-grid__full';
  section.setAttribute('aria-labelledby', 'player-reviews-heading');

  const heading = document.createElement('h2');
  heading.id = 'player-reviews-heading';
  heading.textContent = 'Відгуки гравців';
  section.append(heading);

  if (reviews === null) {
    const unavailable = document.createElement('p');
    unavailable.className = 'details-state';
    unavailable.textContent = 'Відгуки тимчасово недоступні';
    section.append(unavailable);
    return section;
  }

  if (reviews.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'details-state';
    empty.textContent = 'Відгуків поки немає';
    section.append(empty);
    return section;
  }

  const list = document.createElement('ul');
  list.className = 'reviews-list';

  for (const review of reviews) {
    const item = document.createElement('li');
    item.className = 'review-card';

    const header = document.createElement('div');
    header.className = 'review-card__header';

    const author = document.createElement('span');
    author.className = 'review-card__author';
    author.textContent = `${review.author}, оцінка ${review.rating} із 5`;

    const meta = document.createElement('div');
    meta.className = 'review-card__meta';

    if (review.platform !== undefined) {
      const badge = document.createElement('span');
      badge.className = 'badge badge--platform';
      badge.dataset.platform = review.platform;
      badge.textContent = platformLabel(review.platform);
      meta.append(badge);
    }

    const time = document.createElement('time');
    time.className = 'review-card__date';
    time.dateTime = review.date;
    time.textContent = formatDate(review.date);
    meta.append(time);

    header.append(author, meta);

    const comment = document.createElement('p');
    comment.className = 'review-card__comment';
    comment.textContent = review.comment;

    item.append(header, comment);
    list.append(item);
  }

  section.append(list);
  return section;
}

function createRelatedSection(
  related: readonly VideoGame[],
  template: HTMLTemplateElement,
  baseHref: string,
): HTMLElement {
  const section = document.createElement('section');
  section.id = 'related-games';
  section.className = 'page-section details-grid__full';
  section.setAttribute('aria-labelledby', 'related-games-heading');

  const heading = document.createElement('h2');
  heading.id = 'related-games-heading';
  heading.textContent = 'Схожі ігри';
  section.append(heading);

  if (related.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'details-state';
    empty.textContent = 'Схожих ігор на цих платформах поки немає.';
    section.append(empty);
    return section;
  }

  const list = document.createElement('ul');
  list.className = 'catalog-list';
  for (const game of related) {
    list.append(createCard(game, template, baseHref));
  }

  section.append(list);
  return section;
}

export function renderDetails(
  item: VideoGame,
  container: HTMLElement,
  extraSections: readonly HTMLElement[] = [],
): void {
  const heading = document.createElement('h1');
  heading.className = 'details-grid__full';
  heading.textContent = item.title;

  const toc = document.createElement('nav');
  toc.className = 'page-toc details-grid__full';
  toc.setAttribute('aria-label', 'На цій сторінці');
  const tocTitle = document.createElement('p');
  tocTitle.className = 'page-toc__title';
  tocTitle.textContent = 'На цій сторінці:';
  const tocList = document.createElement('ul');
  tocList.className = 'page-toc__list';
  for (const [href, text] of TOC_LINKS) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    li.append(a);
    tocList.append(li);
  }
  toc.append(tocTitle, tocList);

  const figure = document.createElement('figure');
  figure.className = 'game-hero details-grid__media';
  const img = document.createElement('img');
  img.className = 'game-hero__image';
  img.src = item.coverImage;
  img.alt = item.imageAlt;
  img.width = 800;
  img.height = 450;
  const figcaption = document.createElement('figcaption');
  figcaption.className = 'game-hero__caption';
  figcaption.textContent = item.imageAlt;
  figure.append(img, figcaption);

  const charSection = document.createElement('section');
  charSection.id = 'characteristics';
  charSection.className = 'page-section details-grid__info';
  charSection.setAttribute('aria-labelledby', 'characteristics-heading');
  const charHeading = document.createElement('h2');
  charHeading.id = 'characteristics-heading';
  charHeading.textContent = 'Основні характеристики';

  const dl = document.createElement('dl');
  dl.className = 'details-list';

  const catBadge = document.createElement('span');
  catBadge.className = 'badge';
  catBadge.dataset.category = item.category;
  catBadge.textContent = categoryLabel(item.category);

  const platBadge = document.createElement('span');
  platBadge.className = 'badge badge--platform';
  platBadge.dataset.platform = item.platform;
  platBadge.textContent = platformLabel(item.platform);

  const dateEl = document.createElement('time');
  dateEl.dateTime = item.releaseDate;
  dateEl.textContent = formatDate(item.releaseDate);

  const priceEl = document.createElement('data');
  priceEl.className = 'card__metric';
  priceEl.value = item.price === null ? '' : String(item.price);
  priceEl.textContent = formatPrice(item.price);

  const hoursEl = document.createElement('data');
  hoursEl.className = 'card__metric';
  hoursEl.value = item.playtimeHours === null ? '' : String(item.playtimeHours);
  hoursEl.textContent = formatHours(item.playtimeHours);

  const statusBadge = document.createElement('span');
  statusBadge.className = 'badge';
  if (!item.isAvailable) {
    statusBadge.dataset.status = 'unavailable';
    statusBadge.textContent = 'Недоступно';
  } else if (item.isCompleted) {
    statusBadge.dataset.status = 'completed';
    statusBadge.textContent = 'Пройдено';
  } else {
    statusBadge.dataset.status = 'in-progress';
    statusBadge.textContent = 'У процесі';
  }

  dl.append(
    createCharacteristicRow(
      'Код у каталозі',
      document.createTextNode(item.gameCode),
    ),
    createCharacteristicRow('Жанр (категорія)', catBadge),
    createCharacteristicRow('Платформа', platBadge),
    createCharacteristicRow('Дата виходу', dateEl),
    createCharacteristicRow('Ціна', priceEl),
    createCharacteristicRow('Час проходження', hoursEl),
    createCharacteristicRow('Статус', statusBadge),
    createCharacteristicRow('Розробник', document.createTextNode(item.developer)),
  );
  charSection.append(charHeading, dl);

  const overviewSection = document.createElement('section');
  overviewSection.id = 'overview';
  overviewSection.className = 'page-section text-measure details-grid__full';
  overviewSection.setAttribute('aria-labelledby', 'overview-heading');
  const overviewHeading = document.createElement('h2');
  overviewHeading.id = 'overview-heading';
  overviewHeading.textContent = 'Огляд гри';
  const overviewText = document.createElement('p');
  overviewText.textContent = item.description;
  overviewSection.append(overviewHeading, overviewText);

  const reqSection = document.createElement('section');
  reqSection.id = 'requirements';
  reqSection.className = 'page-section details-grid__full';
  reqSection.setAttribute('aria-labelledby', 'requirements-heading');
  const reqHeading = document.createElement('h2');
  reqHeading.id = 'requirements-heading';
  reqHeading.textContent = 'Системні вимоги';
  reqSection.append(reqHeading, createRequirementsTable(item.requirements));

  container.replaceChildren(
    heading,
    toc,
    figure,
    charSection,
    overviewSection,
    reqSection,
    ...extraSections,
  );
}

export function renderDetailsData(
  data: DetailsData,
  view: DetailsView,
): void {
  const reviewsSection = createReviewsSection(data.reviews);
  const relatedSection = createRelatedSection(
    data.related,
    view.template,
    view.baseHref,
  );
  renderDetails(data.item, view.container, [reviewsSection, relatedSection]);
  view.reviewSection.hidden = false;
  document.title = `${data.item.title} - Video Games Catalog`;
  view.breadcrumb.textContent = data.item.title;
}

export function renderNotFound(
  requestedId: string | null,
  container: HTMLElement,
): void {
  const box = document.createElement('section');
  box.className = 'not-found details-grid__full';

  const heading = document.createElement('h1');
  heading.textContent = 'Позицію не знайдено';

  const text = document.createElement('p');
  text.textContent = requestedId
    ? `Гру з ідентифікатором «${requestedId}» не знайдено в каталозі. Перевірте адресу або поверніться до списку ігор.`
    : 'Ідентифікатор гри не вказано в адресному рядку. Оберіть гру в каталозі.';

  const backParagraph = document.createElement('p');
  const backLink = document.createElement('a');
  backLink.className = 'button button--primary';
  backLink.href = './index.html';
  backLink.textContent = 'Повернутися до каталогу';
  backParagraph.append(backLink);

  box.append(heading, text, backParagraph);
  container.replaceChildren(box);
}

export function renderDetailsLoading(view: DetailsView): void {
  view.reviewSection.hidden = true;
  view.breadcrumb.textContent = 'Завантаження…';

  const box = document.createElement('section');
  box.className = 'details-state details-grid__full';
  box.setAttribute('role', 'status');

  const heading = document.createElement('h1');
  heading.className = 'details-state__title';
  heading.textContent = 'Завантаження…';

  const text = document.createElement('p');
  text.textContent = 'Завантажуємо інформацію про гру, відгуки та схожі ігри…';

  box.append(heading, text);
  view.container.replaceChildren(box);
}

export function renderDetailsError(message: string, view: DetailsView): void {
  view.reviewSection.hidden = true;
  view.breadcrumb.textContent = 'Помилка';
  document.title = 'Помилка завантаження - Video Games Catalog';

  const box = document.createElement('section');
  box.className = 'details-state details-state--error details-grid__full';

  const heading = document.createElement('h1');
  heading.className = 'details-state__title';
  heading.textContent = 'Не вдалося завантажити позицію';

  const text = document.createElement('p');
  text.textContent = message;

  const backParagraph = document.createElement('p');
  const backLink = document.createElement('a');
  backLink.className = 'button button--primary';
  backLink.href = './index.html';
  backLink.textContent = 'Повернутися до каталогу';
  backParagraph.append(backLink);

  box.append(heading, text, backParagraph);
  view.container.replaceChildren(box);
}

export function renderDetailsResult(
  result: LookupResult,
  container: HTMLElement,
  breadcrumb: HTMLElement,
  reviewSection: HTMLElement,
): void {
  switch (result.status) {
    case 'found':
      renderDetails(result.item, container);
      reviewSection.hidden = false;
      document.title = `${result.item.title} - Video Games Catalog`;
      breadcrumb.textContent = result.item.title;
      break;
    case 'not-found':
      renderNotFound(result.id, container);
      reviewSection.hidden = true;
      document.title = 'Позицію не знайдено - Video Games Catalog';
      breadcrumb.textContent = 'Позицію не знайдено';
      break;
    default: {
      const unreachable: never = result;
      throw new Error(`Невідомий статус пошуку ${String(unreachable)}`);
    }
  }
}

export async function openDetails(
  service: GameService,
  view: DetailsView,
  requestedId: string | null,
  signal?: AbortSignal,
): Promise<void> {
  if (requestedId === null || requestedId.trim() === '') {
    renderNotFound(null, view.container);
    view.reviewSection.hidden = true;
    document.title = 'Позицію не знайдено - Video Games Catalog';
    view.breadcrumb.textContent = 'Позицію не знайдено';
    return;
  }

  renderDetailsLoading(view);
  const startedAt = performance.now();

  try {
    const data = await loadDetails(service, requestedId, signal);
    const elapsed = performance.now() - startedAt;
    console.log(`Завантаження сторінки деталей: ${Math.round(elapsed)} мс`);
    renderDetailsData(data, view);
    view.onGameLoaded?.(data.item);
  } catch (error: unknown) {
    const elapsed = performance.now() - startedAt;
    console.log(`Завантаження сторінки деталей: ${Math.round(elapsed)} мс`);

    if (isAbortError(error) && signal?.aborted) {
      return;
    }

    if (error instanceof NotFoundError) {
      renderNotFound(error.id, view.container);
      view.reviewSection.hidden = true;
      document.title = 'Позицію не знайдено - Video Games Catalog';
      view.breadcrumb.textContent = 'Позицію не знайдено';
      return;
    }

    if (error instanceof DOMException && error.name === 'TimeoutError') {
      renderDetailsError(
        'Час очікування відповіді сервісу вичерпано. Спробуйте оновити сторінку.',
        view,
      );
    } else if (error instanceof ServiceError) {
      renderDetailsError(
        `${error.message}. Оновіть сторінку або поверніться до каталогу.`,
        view,
      );
    } else {
      renderDetailsError(
        'Сталася непередбачена помилка під час завантаження. Оновіть сторінку або поверніться до каталогу.',
        view,
      );
    }
    console.error(error);
  }
}
