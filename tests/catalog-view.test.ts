import { describe, expect, it } from 'vitest';
import {
  renderCatalogState,
  SKELETON_COUNT,
  type CatalogView,
} from '../src/catalog-view.js';
import { CATEGORY_LABELS, GAMES, PLATFORM_LABELS } from '../src/data.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';

const CARD_TEMPLATE_HTML = `
  <li class="catalog-list__item">
    <article class="card">
      <h3 class="card__title"><a class="card__title-link" href="./details.html"></a></h3>
      <img class="card__image" src="" alt="" width="640" height="480" loading="lazy">
      <div class="card__desc-box"><p class="card__description" hidden></p></div>
      <div class="card__footer">
        <div class="card__meta">
          <span class="badge" data-field="category"></span>
          <span class="badge badge--platform" data-field="platform"></span>
          <span class="badge" data-field="status"></span>
        </div>
        <div class="card__bottom">
          <data class="card__metric" data-field="price" value="0"></data>
          <data class="card__metric" data-field="hours" value="0"></data>
          <time class="card__year" data-field="date" datetime="2026-01-01"></time>
        </div>
        <div class="card__actions">
          <button class="button button--secondary card__action-btn" type="button" data-action="favorite" aria-pressed="false">У вибране</button>
          <button class="button button--secondary card__action-btn" type="button" data-action="toggle-description" aria-expanded="false">Показати опис</button>
          <button class="button button--secondary card__action-btn" type="button" data-action="mark-completed" aria-pressed="false">У процесі</button>
          <a class="card__details-link" href="./details.html">Детальніше</a>
        </div>
      </div>
    </article>
  </li>
`;

function createTestView(
  favorites: ReadonlySet<string> = new Set(),
): CatalogView {
  const template = document.createElement('template');
  template.innerHTML = CARD_TEMPLATE_HTML;

  return {
    heading: document.createElement('h2'),
    list: document.createElement('ul'),
    template,
    status: document.createElement('p'),
    stats: document.createElement('dl'),
    favoritesCounter: document.createElement('p'),
    emptyBox: document.createElement('div'),
    emptyMessage: document.createElement('p'),
    errorBox: document.createElement('div'),
    errorMessage: document.createElement('p'),
    retryButton: document.createElement('button'),
    pagination: document.createElement('nav'),
    baseHref: 'https://example.com/index.html',
    getSearch: () => '',
    getFavorites: () => favorites,
    getStatuses: () => ({}),
    categoryLabels: CATEGORY_LABELS,
    platformLabels: PLATFORM_LABELS,
  };
}

describe('catalog-view (jsdom)', () => {
  it('renders loading state with 6 hidden skeleton cards and aria-busy', () => {
    const view = createTestView();
    renderCatalogState(view, { status: 'loading' }, DEFAULT_QUERY);

    expect(view.list.getAttribute('aria-busy')).toBe('true');
    expect(view.list.children).toHaveLength(SKELETON_COUNT);
    expect(view.list.children[0]?.getAttribute('aria-hidden')).toBe('true');
    expect(view.status.textContent).toBe('Завантаження…');
    expect(view.emptyBox.hidden).toBe(true);
    expect(view.errorBox.hidden).toBe(true);
  });

  it('renders success state with cards and saved favorites count', () => {
    const favorites = new Set(['game-poe2', 'game-skyrim']);
    const view = createTestView(favorites);

    renderCatalogState(
      view,
      {
        status: 'success',
        data: { data: GAMES.slice(0, 3), page: 1, pages: 2, total: 9 },
      },
      DEFAULT_QUERY,
    );

    expect(view.list.hasAttribute('aria-busy')).toBe(false);
    expect(view.list.children).toHaveLength(3);
    expect(view.favoritesCounter.textContent).toBe('У вибраному 2 гри');
    expect(view.status.textContent).toContain('Знайдено 9 ігор');
  });

  it('renders empty state safely via textContent and error state with retry toggle', () => {
    const view = createTestView();
    renderCatalogState(
      view,
      { status: 'empty' },
      { ...DEFAULT_QUERY, query: '<img src=x onerror=alert(1)>' },
    );
    expect(view.emptyBox.hidden).toBe(false);
    expect(view.emptyMessage.textContent).toContain(
      '<img src=x onerror=alert(1)>',
    );
    expect(view.emptyMessage.querySelector('img')).toBeNull();

    renderCatalogState(
      view,
      { status: 'error', message: 'Помилка мережі', canRetry: false },
      DEFAULT_QUERY,
    );
    expect(view.errorBox.hidden).toBe(false);
    expect(view.errorMessage.textContent).toBe('Помилка мережі');
    expect(view.retryButton.hidden).toBe(true);
  });
});
