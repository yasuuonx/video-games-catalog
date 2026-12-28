import { getFields, isFormField } from './form-fields.js';
import { parseOptionalNumber, readText } from './form-values.js';
import { isCategory, isPlatform } from './guards.js';
import type { NewVideoGame, Platform, VideoGame } from './types/game.js';
import { normalizeSpaces } from './validators.js';

export type ParseResult =
  { ok: true; item: NewVideoGame } | { ok: false; field: keyof NewVideoGame };

export function getParseErrorMessage(field: keyof NewVideoGame): string {
  switch (field) {
    case 'category':
      return 'Оберіть коректний жанр зі списку';
    case 'platform':
      return 'Оберіть коректну основну платформу зі списку';
    case 'platforms':
      return 'Оберіть коректні доступні платформи зі списку';
    case 'playtimeHours':
      return 'Введіть коректну кількість годин проходження';
    case 'price':
      return 'Введіть коректну ціну або залиште поле порожнім';
    default:
      return 'Перевірте коректність значення поля';
  }
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${String(year)}-${month}-${day}`;
}

export function createGameId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `game-${String(Date.now())}`;
}

export function formDataToItem(
  data: FormData,
  existingItem: VideoGame | null = null,
): ParseResult {
  const category = readText(data, 'category');
  if (!isCategory(category)) {
    return { ok: false, field: 'category' };
  }

  const platform = readText(data, 'platform');
  if (!isPlatform(platform)) {
    return { ok: false, field: 'platform' };
  }

  const platforms: Platform[] = [];
  for (const entry of data.getAll('platforms')) {
    if (typeof entry !== 'string' || !isPlatform(entry)) {
      return { ok: false, field: 'platforms' };
    }
    platforms.push(entry);
  }
  if (platforms.length === 0) {
    return { ok: false, field: 'platforms' };
  }

  const playtimeHours = parseOptionalNumber(readText(data, 'playtimeHours'));
  if (playtimeHours === null) {
    return { ok: false, field: 'playtimeHours' };
  }

  const rawPrice = readText(data, 'price').trim();
  const price = parseOptionalNumber(rawPrice);
  if (rawPrice !== '' && price === null) {
    return { ok: false, field: 'price' };
  }

  const title = normalizeSpaces(readText(data, 'title'));

  return {
    ok: true,
    item: {
      title,
      gameCode: normalizeSpaces(readText(data, 'gameCode')).toUpperCase(),
      category,
      platform,
      platforms,
      playtimeHours,
      price,
      releaseDate: readText(data, 'releaseDate'),
      coverImage: existingItem?.coverImage ?? './assets/img/poe2-800.jpg',
      imageAlt: existingItem?.imageAlt ?? `Обкладинка гри ${title}`,
      developer:
        normalizeSpaces(readText(data, 'developer')) || 'Незалежна студія',
      description: normalizeSpaces(readText(data, 'description')),
      isCompleted: data.has('isCompleted'),
      isAvailable: data.has('isAvailable'),
      requirements: existingItem?.requirements ?? [],
    },
  };
}

function setFieldValue(
  form: HTMLFormElement,
  name: string,
  value: string,
): void {
  const control = form.elements.namedItem(name);
  if (control instanceof RadioNodeList) {
    control.value = value;
  } else if (control instanceof Element && isFormField(control)) {
    control.value = value;
  }
}

function setCheckboxValue(
  form: HTMLFormElement,
  name: string,
  checked: boolean,
): void {
  const control = form.elements.namedItem(name);
  if (control instanceof HTMLInputElement && control.type === 'checkbox') {
    control.checked = checked;
  }
}

export function fillForm(form: HTMLFormElement, item: VideoGame): void {
  setFieldValue(form, 'id', item.id);
  setFieldValue(form, 'title', item.title);
  setFieldValue(form, 'gameCode', item.gameCode);
  setFieldValue(form, 'category', item.category);
  setFieldValue(form, 'platform', item.platform);
  setFieldValue(
    form,
    'playtimeHours',
    item.playtimeHours === null ? '' : String(item.playtimeHours),
  );
  setFieldValue(form, 'price', item.price === null ? '' : String(item.price));
  setFieldValue(form, 'releaseDate', item.releaseDate);
  setFieldValue(form, 'developer', item.developer);
  setFieldValue(form, 'description', item.description);
  setCheckboxValue(form, 'isCompleted', item.isCompleted);
  setCheckboxValue(form, 'isAvailable', item.isAvailable);

  for (const field of getFields(form)) {
    if (
      field instanceof HTMLInputElement &&
      field.type === 'checkbox' &&
      field.name === 'platforms'
    ) {
      field.checked = item.platforms.some(
        (platform) => platform === field.value,
      );
    }
  }
}
