import { writeCatalogQuery } from './catalog-query.js';
import { toSafeUrl } from './safe-url.js';
import type { CatalogQuery } from './types/catalog-query.js';

function buildPageHref(
  query: CatalogQuery,
  targetPage: number,
  currentSearch: string,
): string {
  const current = new URLSearchParams(currentSearch);
  const next = new URLSearchParams(
    writeCatalogQuery({ ...query, page: targetPage }),
  );

  for (const key of ['source', 'delay', 'failureRate']) {
    const value = current.get(key);
    if (value !== null) {
      next.set(key, value);
    }
  }

  const serialized = next.toString();
  return serialized === '' ? './index.html' : `?${serialized}`;
}

function createPageLink(
  label: string,
  targetPage: number,
  query: CatalogQuery,
  currentSearch: string,
): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'pagination__item';

  const link = document.createElement('a');
  link.className = 'pagination__link';
  const rawHref = buildPageHref(query, targetPage, currentSearch);
  const safeHref = toSafeUrl(rawHref, window.location.href);
  if (safeHref !== null) {
    link.href = safeHref;
  }
  link.dataset.page = String(targetPage);
  link.textContent = label;

  li.append(link);
  return li;
}

export function renderPagination(
  container: HTMLElement,
  page: number,
  pages: number,
  query: CatalogQuery,
  currentSearch = '',
): void {
  if (pages <= 1) {
    container.replaceChildren();
    container.hidden = true;
    return;
  }

  const list = document.createElement('ul');
  list.className = 'pagination__list';

  if (page > 1) {
    list.append(createPageLink('Попередня', page - 1, query, currentSearch));
  }

  for (let current = 1; current <= pages; current += 1) {
    if (current === page) {
      const li = document.createElement('li');
      li.className = 'pagination__item';

      const span = document.createElement('span');
      span.className = 'pagination__current';
      span.setAttribute('aria-current', 'page');
      span.textContent = String(current);

      li.append(span);
      list.append(li);
    } else {
      list.append(
        createPageLink(String(current), current, query, currentSearch),
      );
    }
  }

  if (page < pages) {
    list.append(createPageLink('Наступна', page + 1, query, currentSearch));
  }

  container.replaceChildren(list);
  container.hidden = false;
}

export function readLinkTarget(
  event: MouseEvent,
  container: HTMLElement,
): number | null {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null;
  }

  if (!(event.target instanceof Element)) {
    return null;
  }

  const link = event.target.closest('a[data-page]');
  if (!(link instanceof HTMLAnchorElement) || !container.contains(link)) {
    return null;
  }

  const rawPage = link.dataset.page;
  if (rawPage === undefined || !/^\d+$/.test(rawPage)) {
    return null;
  }

  const targetPage = Number(rawPage);
  return Number.isSafeInteger(targetPage) && targetPage >= 1
    ? targetPage
    : null;
}
