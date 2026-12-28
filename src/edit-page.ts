import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { createService } from './create-service.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import {
  formDataToItem,
  getParseErrorMessage,
  getTodayIsoDate,
} from './form-data.js';
import { fillItemForm, setPending } from './form-state.js';
import {
  attachFormValidation,
  clearErrorSummary,
  getRules,
  renderErrorSummary,
  showFieldErrorByName,
  type GroupValidator,
} from './form-validation.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { describeError } from './load-state.js';
import {
  DEFAULT_RETRY_ATTEMPTS,
  DEFAULT_RETRY_BASE_DELAY_MS,
  retry,
} from './retry.js';
import { initFavoritesBadge, initThemeSwitcher } from './theme.js';
import type { VideoGame } from './types/game.js';
import type { ValidationContext } from './types/validation.js';
import { validatePlatformsRequired } from './validators.js';

const themeSwitcher = requireElement('#theme-switcher', HTMLFieldSetElement);
const favoritesCounter = requireElement(
  '#favorites-counter',
  HTMLParagraphElement,
);
const editSection = requireElement('#edit-game', HTMLElement);
const editHeading = requireElement('#edit-page-title', HTMLHeadingElement);
const breadcrumbCurrent = requireElement('#breadcrumb-current', HTMLLIElement);
const loadingBox = requireElement('#edit-loading', HTMLParagraphElement);
const loadErrorBox = requireElement('#edit-load-error', HTMLDivElement);
const loadErrorText = requireElement('#edit-load-error-text', HTMLParagraphElement);
const loadRetryButton = requireElement('#edit-retry-btn', HTMLButtonElement);
const notFoundBox = requireElement('#edit-not-found', HTMLElement);
const notFoundText = requireElement('#edit-not-found-text', HTMLParagraphElement);
const editForm = requireElement('#edit-game-form', HTMLFormElement);
const summaryEl = requireElement('#edit-form-errors', HTMLDivElement);
const statusEl = requireElement('#edit-form-status', HTMLParagraphElement);

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);

const groupValidators: ReadonlyMap<string, GroupValidator<ValidationContext>> =
  new Map([['platforms', (selected) => validatePlatformsRequired(selected)]]);

const dependencies: ReadonlyMap<string, readonly string[]> = new Map([
  ['isCompleted', ['releaseDate']],
]);

const requestedId = readItemId(window.location.search);
let currentGame: VideoGame | null = null;
let existingItems: readonly VideoGame[] = [];
let isSubmitting = false;

function showNotFound(id: string | null): void {
  loadingBox.hidden = true;
  loadErrorBox.hidden = true;
  editSection.hidden = true;
  notFoundBox.hidden = false;
  editHeading.textContent = 'Позицію не знайдено';
  breadcrumbCurrent.textContent = 'Позицію не знайдено';
  document.title = 'Позицію не знайдено - Video Games Catalog';
  notFoundText.textContent = id
    ? `Гру з ідентифікатором «${id}» не знайдено в каталозі.`
    : 'Ідентифікатор гри для редагування не вказано в адресному рядку.';
}

function showLoadError(message: string, canRetry: boolean): void {
  loadingBox.hidden = true;
  notFoundBox.hidden = true;
  editSection.hidden = true;
  loadErrorText.textContent = message;
  loadRetryButton.hidden = !canRetry;
  loadErrorBox.hidden = false;
}

function showLoadedGame(game: VideoGame): void {
  currentGame = game;
  loadingBox.hidden = true;
  loadErrorBox.hidden = true;
  notFoundBox.hidden = true;
  editSection.hidden = false;

  const titleText = `Редагування: ${game.title}`;
  editHeading.textContent = titleText;
  breadcrumbCurrent.textContent = titleText;
  document.title = `${titleText} - Video Games Catalog`;

  fillItemForm(editForm, game);
}

async function loadGameForEdit(): Promise<void> {
  if (requestedId === null || requestedId.trim() === '') {
    showNotFound(null);
    return;
  }

  loadingBox.hidden = false;
  loadErrorBox.hidden = true;
  notFoundBox.hidden = true;
  editSection.hidden = true;

  try {
    const [game, allItems] = await Promise.all([
      retry(
        () =>
          service.getItem(requestedId, AbortSignal.timeout(REQUEST_TIMEOUT_MS)),
        {
          attempts: DEFAULT_RETRY_ATTEMPTS,
          baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
        },
      ),
      retry(
        () => service.getItems(AbortSignal.timeout(REQUEST_TIMEOUT_MS)),
        {
          attempts: DEFAULT_RETRY_ATTEMPTS,
          baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
        },
      ).catch((error: unknown): readonly VideoGame[] => {
        console.error(error);
        return [];
      }),
    ]);

    existingItems = allItems;
    showLoadedGame(game);
  } catch (error: unknown) {
    if (error instanceof NotFoundError) {
      showNotFound(error.id);
      return;
    }
    const info = describeError(error);
    showLoadError(info.message, info.canRetry);
    console.error(error);
  }
}

async function submitEditedGame(
  formData: FormData,
  form: HTMLFormElement,
): Promise<void> {
  if (isSubmitting || currentGame === null) {
    return;
  }

  const result = formDataToItem(formData, currentGame);
  if (!result.ok) {
    const message = getParseErrorMessage(result.field);
    showFieldErrorByName(result.field, message, form);
    renderErrorSummary(
      [{ targetId: form.id, label: result.field, message }],
      summaryEl,
    );
    return;
  }

  const patch = diffItem(currentGame, result.item);
  if (isEmptyPatch(patch)) {
    clearErrorSummary(summaryEl);
    statusEl.textContent = 'Змін немає';
    statusEl.hidden = false;
    return;
  }

  isSubmitting = true;
  clearErrorSummary(summaryEl);
  setPending(form, true, statusEl, 'Збереження…');

  try {
    const updated = await service.updateItem(
      currentGame.id,
      patch,
      AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    );
    showLoadedGame(updated);
    existingItems = existingItems.map((item) =>
      item.id === updated.id ? updated : item,
    );
    statusEl.textContent = 'Зміни збережено';
    statusEl.hidden = false;
  } catch (error: unknown) {
    if (error instanceof NotFoundError) {
      showNotFound(error.id);
      return;
    }
    const info = describeError(error);
    statusEl.textContent = info.message;
    statusEl.hidden = false;
    renderErrorSummary(
      [{ targetId: form.id, label: 'Збереження', message: info.message }],
      summaryEl,
    );
    console.error(error);
  } finally {
    setPending(form, false);
    isSubmitting = false;
  }
}

attachFormValidation<ValidationContext>(editForm, summaryEl, {
  getFieldRules: getRules,
  groupValidators,
  dependencies,
  buildContext(form) {
    const data = new FormData(form);
    return {
      items: existingItems,
      currentId: currentGame?.id ?? null,
      today: getTodayIsoDate(),
      isCompleted: data.has('isCompleted'),
    };
  },
  onValidSubmit(formData, form) {
    void submitEditedGame(formData, form);
  },
  onReset(event) {
    event.preventDefault();
    if (currentGame !== null) {
      fillItemForm(editForm, currentGame);
    }
    statusEl.textContent = '';
    statusEl.hidden = true;
  },
});

loadRetryButton.addEventListener('click', () => {
  void loadGameForEdit();
initThemeSwitcher(themeSwitcher);
initFavoritesBadge(favoritesCounter);
});

void loadGameForEdit();
initThemeSwitcher(themeSwitcher);
initFavoritesBadge(favoritesCounter);
