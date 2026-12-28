import { describe, expect, it } from 'vitest';
import { createCard } from '../src/card.js';
import { GAMES } from '../src/data.js';

const CARD_TEMPLATE_HTML = `
  <li class="catalog-list__item">
    <article class="card">
      <h3 class="card__title"><a class="card__title-link" href="./details.html"></a></h3>
      <img class="card__image" src="" alt="" width="640" height="480" loading="lazy">
      <div class="card__desc-box">
        <p class="card__description" hidden></p>
      </div>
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

function buildTemplate(markup = CARD_TEMPLATE_HTML): HTMLTemplateElement {
  const template = document.createElement('template');
  template.innerHTML = markup;
  return template;
}

describe('createCard (jsdom)', () => {
  const sampleGame = GAMES[0];

  it('renders accessible card with LCP priority, stagger index, favorite and saved status', () => {
    expect(sampleGame).toBeDefined();
    if (sampleGame === undefined) {
      return;
    }

    const template = buildTemplate();
    const listItem = createCard(
      sampleGame,
      template,
      'https://example.com/index.html',
      'Path',
      0,
      true,
      true,
      'postponed',
    );

    expect(listItem.style.getPropertyValue('--index')).toBe('0');

    const img = listItem.querySelector('.card__image');
    expect(img instanceof HTMLImageElement).toBe(true);
    if (img instanceof HTMLImageElement) {
      expect(img.loading).toBe('eager');
      expect(img.getAttribute('fetchpriority')).toBe('high');
      expect(img.srcset).toContain(`images/${sampleGame.id}-320.webp 320w`);
    }

    const detailsLink = listItem.querySelector('.card__details-link');
    expect(detailsLink?.getAttribute('aria-label')).toBe(
      `Детальніше про ${sampleGame.title}`,
    );

    const platformBadge = listItem.querySelector('[data-field="platform"]');
    expect(platformBadge?.getAttribute('aria-label')).toContain('Платформа:');

    const favBtn = listItem.querySelector('[data-action="favorite"]');
    expect(favBtn?.getAttribute('aria-pressed')).toBe('true');
    expect(favBtn?.textContent).toBe('У вибраному');

    const statusBtn = listItem.querySelector('[data-action="mark-completed"]');
    expect(statusBtn?.textContent).toBe('Статус: Відкладено');
    expect(statusBtn?.getAttribute('aria-pressed')).toBe('false');
  });

  it('caps --index at 8 and uses lazy loading for non-priority cards', () => {
    expect(sampleGame).toBeDefined();
    if (sampleGame === undefined) {
      return;
    }
    const listItem = createCard(
      sampleGame,
      buildTemplate(),
      'https://example.com/',
      '',
      12,
      false,
    );
    expect(listItem.style.getPropertyValue('--index')).toBe('8');

    const img = listItem.querySelector('.card__image');
    expect(img instanceof HTMLImageElement).toBe(true);
    if (img instanceof HTMLImageElement) {
      expect(img.loading).toBe('lazy');
      expect(img.hasAttribute('fetchpriority')).toBe(false);
    }
  });

  it('throws descriptive error from requireElement when template is incomplete', () => {
    expect(sampleGame).toBeDefined();
    if (sampleGame === undefined) {
      return;
    }
    const brokenTemplate = buildTemplate(
      '<li class="catalog-list__item"><article class="card"></article></li>',
    );
    expect(() =>
      createCard(sampleGame, brokenTemplate, 'https://example.com/'),
    ).toThrow('.card__title-link');
  });
});
