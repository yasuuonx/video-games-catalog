import type { VideoGame } from './types/game.js';

export const SITE_BASE_URL = 'https://yasuuonx.github.io/video-games-catalog/';

export function buildCanonicalDetailsUrl(id: string): string {
  const url = new URL('details.html', SITE_BASE_URL);
  url.searchParams.set('id', id);
  return url.toString();
}

export function updatePageMeta(item: VideoGame, _pageUrl: string): void {
  document.title = `${item.title} — Video Games Catalog`;

  const descriptionMeta = document.querySelector('meta[name="description"]');
  if (descriptionMeta instanceof HTMLMetaElement) {
    descriptionMeta.setAttribute('content', item.description);
  }

  const canonicalLink = document.querySelector('link[rel="canonical"]');
  if (canonicalLink instanceof HTMLLinkElement) {
    canonicalLink.setAttribute('href', buildCanonicalDetailsUrl(item.id));
  }
}
