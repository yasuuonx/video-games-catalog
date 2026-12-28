import {
  applyStatus,
  createCard,
  getStatusInfo,
  resolveGameStatus,
} from './card.js';
import type { DetailsData } from './details-loader.js';
import {
  categoryLabel,
  formatDate,
  formatHours,
  formatPrice,
  platformLabel,
} from './format.js';
import {
  buildVariantImagePath,
  buildVariantSrcset,
  DETAILS_SQUARE_SIZES,
  DETAILS_WIDE_SIZES,
  SQUARE_IMAGE_WIDTHS,
  WIDE_IMAGE_WIDTHS,
} from './images.js';
import { setTransitionName } from './motion.js';
import { toSafeStoreUrl, toSafeUrl } from './safe-url.js';
import { updateGameJsonLd, updatePageMeta } from './seo.js';
import type { GameUserStatus } from './storage.js';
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

export type DetailsState =
  | { status: 'loading' }
  | { status: 'success'; data: DetailsData }
  | { status: 'not-found'; id: string | null }
  | { status: 'error'; message: string; canRetry: boolean };

export interface DetailsView {
  container: HTMLElement;
  relatedContainer: HTMLElement;
  breadcrumb: HTMLElement;
  reviewSection: HTMLElement;
  actionsBox: HTMLElement;
  editLink: HTMLAnchorElement;
  deleteButton: HTMLButtonElement;
  noticeBox: HTMLElement;
  errorBox: HTMLElement;
  errorMessage: HTMLElement;
  retryButton: HTMLButtonElement;
  template: HTMLTemplateElement;
  baseHref: string;
  getFavorites?: () => ReadonlySet<string>;
  getStatuses?: () => Readonly<Record<string, GameUserStatus>>;
  onGameLoaded?: (item: VideoGame) => void;
}

function createCharacteristicRow(
  label: string,
  contentNode: Node,
): HTMLDivElement {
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
  table.className = 'data-table data-table--requirements';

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
    tdMin.dataset.label = 'Мінімальні';
    tdMin.textContent = req.minimum;

    const tdRec = document.createElement('td');
    tdRec.className = 'data-table__cell';
    tdRec.dataset.label = 'Рекомендовані';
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
    author.textContent = `${review.author}, оцінка ${String(review.rating)} із 5`;

    const meta = document.createElement('div');
    meta.className = 'review-card__meta';

    if (review.platform !== undefined) {
      const badge = document.createElement('span');
      badge.className = 'badge badge--platform';
      badge.dataset.platform = review.platform;
      badge.textContent = platformLabel(review.platform);
      badge.setAttribute(
        'aria-label',
        `Платформа: ${platformLabel(review.platform)}`,
      );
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
  favorites: ReadonlySet<string>,
  statuses: Readonly<Record<string, GameUserStatus>>,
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
  for (const [index, game] of related.entries()) {
    list.append(
      createCard(
        game,
        template,
        baseHref,
        '',
        index,
        false,
        favorites.has(game.id),
        statuses[game.id],
      ),
    );
  }

  section.append(list);
  return section;
}

export function renderDetails(
  item: VideoGame,
  container: HTMLElement,
  extraSections: readonly HTMLElement[] = [],
  savedStatus?: GameUserStatus,
  baseHref = 'https://yasuuonx.github.io/video-games-catalog/',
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

  const picture = document.createElement('picture');

  const wideSource = document.createElement('source');
  wideSource.media = '(width >= 40rem)';
  wideSource.type = 'image/webp';
  wideSource.srcset = buildVariantSrcset(item.id, 'wide', WIDE_IMAGE_WIDTHS);
  wideSource.sizes = DETAILS_WIDE_SIZES;
  wideSource.width = 960;
  wideSource.height = 540;

  const squareSource = document.createElement('source');
  squareSource.type = 'image/webp';
  squareSource.srcset = buildVariantSrcset(
    item.id,
    'square',
    SQUARE_IMAGE_WIDTHS,
  );
  squareSource.sizes = DETAILS_SQUARE_SIZES;
  squareSource.width = 480;
  squareSource.height = 480;

  const img = document.createElement('img');
  img.className = 'game-hero__image';
  const safeHeroSrc = toSafeUrl(
    buildVariantImagePath(item.id, 'square', 480),
    baseHref,
  );
  if (safeHeroSrc !== null) {
    img.src = safeHeroSrc;
  }
  img.alt = item.imageAlt;
  img.width = 480;
  img.height = 480;
  img.setAttribute('fetchpriority', 'high');
  setTransitionName(img, item.id);

  picture.append(wideSource, squareSource, img);

  const figcaption = document.createElement('figcaption');
  figcaption.className = 'game-hero__caption';
  figcaption.textContent = item.imageAlt;
  figure.append(picture, figcaption);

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
  platBadge.setAttribute(
    'aria-label',
    `Платформа: ${platformLabel(item.platform)}`,
  );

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
  statusBadge.dataset.detailsStatus = 'true';
  applyStatus(
    statusBadge,
    getStatusInfo(item.isAvailable, resolveGameStatus(item, savedStatus)),
  );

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
    createCharacteristicRow(
      'Розробник',
      document.createTextNode(item.developer),
    ),
  );
  if (item.storeUrl !== undefined) {
    const safeStoreUrl = toSafeStoreUrl(item.storeUrl);
    if (safeStoreUrl !== null) {
      const storeLink = document.createElement('a');
      storeLink.href = safeStoreUrl;
      storeLink.target = '_blank';
      storeLink.rel = 'noopener';
      storeLink.textContent = 'Відкрити в офіційному магазині';
      dl.append(createCharacteristicRow('Сторінка в магазині', storeLink));
    } else {
      const fallback = document.createElement('span');
      fallback.textContent = 'Посилання недоступне (недовірена адреса)';
      dl.append(createCharacteristicRow('Сторінка в магазині', fallback));
    }
  }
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

export function renderDetailsState(
  view: DetailsView,
  state: DetailsState,
): void {
  switch (state.status) {
    case 'loading': {
      view.errorBox.hidden = true;
      view.actionsBox.hidden = true;
      view.relatedContainer.hidden = true;
      view.relatedContainer.replaceChildren();
      view.container.hidden = false;
      view.reviewSection.hidden = true;
      view.breadcrumb.textContent = 'Завантаження…';

      const box = document.createElement('section');
      box.className = 'details-state details-state--loading details-grid__full';
      box.setAttribute('role', 'status');

      const heading = document.createElement('h1');
      heading.className = 'details-state__title';
      heading.textContent = 'Завантаження…';

      const text = document.createElement('p');
      text.textContent =
        'Завантажуємо інформацію про гру, відгуки та схожі ігри…';

      box.append(heading, text);
      view.container.replaceChildren(box);
      break;
    }

    case 'success': {
      view.errorBox.hidden = true;
      view.container.hidden = false;

      const favorites = view.getFavorites?.() ?? new Set<string>();
      const statuses = view.getStatuses?.() ?? {};
      const reviewsSection = createReviewsSection(state.data.reviews);
      const relatedSection = createRelatedSection(
        state.data.related,
        view.template,
        view.baseHref,
        favorites,
        statuses,
      );
      renderDetails(
        state.data.item,
        view.container,
        [reviewsSection],
        statuses[state.data.item.id],
        view.baseHref,
      );
      view.relatedContainer.replaceChildren(relatedSection);
      view.relatedContainer.hidden = false;

      const editUrl = new URL('./admin-edit.html', view.baseHref);
      editUrl.searchParams.set('id', state.data.item.id);
      const currentSource = new URL(view.baseHref).searchParams.get('source');
      if (currentSource !== null) {
        editUrl.searchParams.set('source', currentSource);
      }
      const safeEditUrl = toSafeUrl(editUrl.toString(), view.baseHref);
      if (safeEditUrl !== null) {
        view.editLink.href = safeEditUrl;
      } else {
        view.editLink.removeAttribute('href');
      }
      view.actionsBox.hidden = false;
      view.reviewSection.hidden = false;
      updatePageMeta(state.data.item, view.baseHref);
      updateGameJsonLd(state.data.item, view.baseHref);
      view.breadcrumb.textContent = state.data.item.title;
      view.onGameLoaded?.(state.data.item);
      break;
    }

    case 'not-found': {
      view.errorBox.hidden = true;
      view.actionsBox.hidden = true;
      view.relatedContainer.hidden = true;
      view.relatedContainer.replaceChildren();
      view.container.hidden = false;
      renderNotFound(state.id, view.container);
      view.reviewSection.hidden = true;
      document.title = 'Позицію не знайдено - Video Games Catalog';
      view.breadcrumb.textContent = 'Позицію не знайдено';
      break;
    }

    case 'error': {
      view.container.replaceChildren();
      view.container.hidden = true;
      view.actionsBox.hidden = true;
      view.relatedContainer.hidden = true;
      view.relatedContainer.replaceChildren();
      view.reviewSection.hidden = true;
      view.errorMessage.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      view.errorBox.hidden = false;
      view.breadcrumb.textContent = 'Помилка';
      document.title = 'Помилка завантаження - Video Games Catalog';
      break;
    }

    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан сторінки деталей ${String(unreachable)}`);
    }
  }
}
