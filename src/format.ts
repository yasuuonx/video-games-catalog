import type { Category, Platform } from './types/game.js';

const priceFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
});

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

const pluralRules = new Intl.PluralRules('uk-UA');

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

export const GAME_FORMS: PluralForms = {
  one: 'гра',
  few: 'гри',
  many: 'ігор',
  other: 'гри',
};

export const HOUR_FORMS: PluralForms = {
  one: 'година',
  few: 'години',
  many: 'годин',
  other: 'години',
};

export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
    case 'few':
    case 'many':
      return forms[rule];
    default:
      return forms.other;
  }
}

export function formatPrice(price: number | null): string {
  if (price === null) {
    return 'Ціну не вказано';
  }
  if (price === 0) {
    return 'Безкоштовно';
  }
  return priceFormatter.format(price);
}

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

export function formatHours(hours: number | null): string {
  if (hours === null) {
    return 'Без обмежень';
  }
  return `${String(hours)} ${pluralize(hours, HOUR_FORMS)}`;
}

export function formatFavoritesCount(count: number): string {
  return `У вибраному ${String(count)} ${pluralize(count, GAME_FORMS)}`;
}

export function buildDetailsUrl(
  id: string,
  baseHref = 'http://localhost/',
): string {
  const url = new URL('details.html', baseHref);
  url.searchParams.set('id', id);
  return url.toString();
}

export function categoryLabel(category: Category): string {
  switch (category) {
    case 'arpg':
      return 'Action RPG';
    case 'rpg':
      return 'RPG';
    case 'strategy':
      return 'Стратегія';
    case 'shooter':
      return 'Шутер';
    case 'moba':
      return 'MOBA';
    case 'simulator':
      return 'Симулятор';
    default: {
      const exhaustive: never = category;
      return exhaustive;
    }
  }
}

export function platformLabel(platform: Platform): string {
  switch (platform) {
    case 'pc-windows':
      return 'Windows (PC)';
    case 'pc-linux':
      return 'Linux / SteamOS';
    case 'pc-macos':
      return 'macOS';
    case 'ps5':
      return 'PlayStation 5';
    case 'xbox-series':
      return 'Xbox Series X/S';
    case 'nintendo-switch':
      return 'Nintendo Switch';
    default: {
      const exhaustive: never = platform;
      return exhaustive;
    }
  }
}
