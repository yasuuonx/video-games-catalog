import { normalize } from './collection.js';
import type { NewVideoGame } from './types/game.js';
import type {
  FeedbackValidationContext,
  FeedbackValidator,
  ValidationContext,
  Validator,
} from './types/validation.js';

export function normalizeSpaces(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

export function validateTrimmedLength(
  min: number,
  max?: number,
): (value: string) => string {
  return (value: string): string => {
    const cleaned = normalizeSpaces(value);
    if (cleaned.length < min) {
      return `Введіть щонайменше ${String(min)} символів (без урахування зайвих пробілів)`;
    }
    if (max !== undefined && cleaned.length > max) {
      return `Введіть не більше ${String(max)} символів (без урахування зайвих пробілів)`;
    }
    return '';
  };
}

export const validateTitleUnique: Validator = (
  value: string,
  context: ValidationContext,
): string => {
  const needle = normalize(value);
  if (needle === '') {
    return '';
  }
  const duplicate = context.items.some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle,
  );
  return duplicate ? 'Гра з такою назвою вже є в каталозі' : '';
};

export const validateNotInFuture: Validator = (
  value: string,
  context: ValidationContext,
): string => {
  if (value === '') {
    return '';
  }
  return value > context.today ? 'Дата не може бути в майбутньому' : '';
};

export const validateReleaseDate: Validator = (
  value: string,
  context: ValidationContext,
): string => {
  if (value === '') {
    return '';
  }
  const currentYear = Number(context.today.slice(0, 4));
  const maxAllowedYear = currentYear + 1;
  const enteredYear = Number(value.slice(0, 4));

  if (enteredYear > maxAllowedYear) {
    return `Рік виходу не може бути пізніше ${String(maxAllowedYear)} року`;
  }

  if (context.isCompleted && value > context.today) {
    return 'Пройдена гра не може мати дату виходу в майбутньому';
  }

  return '';
};

export function validatePlatformsRequired(
  selectedPlatforms: readonly string[],
): string {
  return selectedPlatforms.length > 0
    ? ''
    : 'Оберіть щонайменше одну платформу гри';
}

export const validatePlayedPlatform: FeedbackValidator = (
  value: string,
  context: FeedbackValidationContext,
): string => {
  const cleaned = normalize(value);
  if (cleaned === '') {
    return '';
  }
  if (context.allowedPlatformLabels.length === 0) {
    return '';
  }
  const isAllowed = context.allowedPlatformLabels.some(
    (label) => normalize(label) === cleaned,
  );
  return isAllowed
    ? ''
    : `Оберіть платформу зі списку доступних для цієї гри: ${context.allowedPlatformLabels.join(', ')}`;
};

export const ADMIN_FIELD_RULES = {
  title: [validateTrimmedLength(2, 100), validateTitleUnique],
  releaseDate: [validateReleaseDate],
  description: [validateTrimmedLength(10, 500)],
} satisfies Partial<Record<keyof NewVideoGame, readonly Validator[]>>;

export const FEEDBACK_FIELD_RULES = {
  reviewerName: [validateTrimmedLength(2, 60)],
  playedPlatform: [validateTrimmedLength(2, 60), validatePlayedPlatform],
  comment: [validateTrimmedLength(10, 500)],
} satisfies Record<string, readonly FeedbackValidator[]>;
