import { categoryLabel, platformLabel } from './format.js';
import { buildVariantImagePath } from './images.js';
import type { VideoGame } from './types/game.js';

export const SITE_BASE_URL = 'https://yasuuonx.github.io/video-games-catalog/';
const GAME_JSONLD_ID = 'game-jsonld';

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

export function buildGameJsonLd(
  item: VideoGame,
  _pageUrl: string,
): Record<string, unknown> {
  const imageUrl = new URL(
    buildVariantImagePath(item.id, 'wide', 960),
    SITE_BASE_URL,
  ).toString();

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: item.title,
    description: item.description,
    genre: categoryLabel(item.category),
    gamePlatform: item.platforms.map((platform) => platformLabel(platform)),
    datePublished: item.releaseDate,
    author: {
      '@type': 'Organization',
      name: item.developer,
    },
    publisher: {
      '@type': 'Organization',
      name: item.developer,
    },
    image: imageUrl,
    url: buildCanonicalDetailsUrl(item.id),
  };

  if (item.price !== null) {
    data.offers = {
      '@type': 'Offer',
      price: String(item.price),
      priceCurrency: 'UAH',
      availability: item.isAvailable
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    };
  }

  return data;
}

export function updateGameJsonLd(item: VideoGame, pageUrl: string): void {
  const existing = document.getElementById(GAME_JSONLD_ID);
  const scriptEl =
    existing instanceof HTMLScriptElement
      ? existing
      : document.createElement('script');

  scriptEl.id = GAME_JSONLD_ID;
  scriptEl.type = 'application/ld+json';
  scriptEl.textContent = JSON.stringify(buildGameJsonLd(item, pageUrl));

  if (scriptEl.parentNode === null) {
    document.head.append(scriptEl);
  }
}
