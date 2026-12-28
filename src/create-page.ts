import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import {
  formDataToItem,
  getParseErrorMessage,
  getTodayIsoDate,
} from './form-data.js';
import { setPending } from './form-state.js';
import {
  attachFormValidation,
  clearErrorSummary,
  getRules,
  renderErrorSummary,
  showFieldErrorByName,
  type GroupValidator,
} from './form-validation.js';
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
const addForm = requireElement('#add-game-form', HTMLFormElement);
const summaryEl = requireElement('#add-form-errors', HTMLDivElement);
const statusEl = requireElement('#add-form-status', HTMLParagraphElement);

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);

const groupValidators: ReadonlyMap<
  string,
  GroupValidator<ValidationContext>
> = new Map([['platforms', (selected) => validatePlatformsRequired(selected)]]);

const dependencies: ReadonlyMap<string, readonly string[]> = new Map([
  ['isCompleted', ['releaseDate']],
]);

let existingItems: readonly VideoGame[] = [];
let isSubmitting = false;

async function loadExistingItems(): Promise<void> {
  try {
    existingItems = await retry(
      () => service.getItems(AbortSignal.timeout(REQUEST_TIMEOUT_MS)),
      {
        attempts: DEFAULT_RETRY_ATTEMPTS,
        baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
      },
    );
  } catch (error: unknown) {
    console.error(error);
  }
}

function buildCreatedDetailsUrl(id: string): string {
  const url = new URL('./details.html', window.location.href);
  url.searchParams.set('id', id);
  url.searchParams.set('notice', 'created');
  const currentSource = new URLSearchParams(window.location.search).get(
    'source',
  );
  if (currentSource !== null) {
    url.searchParams.set('source', currentSource);
  }
  return url.toString();
}

async function submitNewGame(
  formData: FormData,
  form: HTMLFormElement,
): Promise<void> {
  if (isSubmitting) {
    return;
  }

  const result = formDataToItem(formData);
  if (!result.ok) {
    const message = getParseErrorMessage(result.field);
    showFieldErrorByName(result.field, message, form);
    renderErrorSummary(
      [{ targetId: form.id, label: result.field, message }],
      summaryEl,
    );
    return;
  }

  isSubmitting = true;
  clearErrorSummary(summaryEl);
  setPending(form, true, statusEl, 'Збереження…');

  try {
    const created = await service.createItem(
      result.item,
      AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    );
    window.location.assign(buildCreatedDetailsUrl(created.id));
  } catch (error: unknown) {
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

attachFormValidation<ValidationContext>(addForm, summaryEl, {
  getFieldRules: getRules,
  groupValidators,
  dependencies,
  buildContext(form) {
    const data = new FormData(form);
    return {
      items: existingItems,
      currentId: null,
      today: getTodayIsoDate(),
      isCompleted: data.has('isCompleted'),
    };
  },
  onValidSubmit(formData, form) {
    void submitNewGame(formData, form);
  },
  onReset() {
    statusEl.textContent = '';
    statusEl.hidden = true;
  },
});

void loadExistingItems();
initThemeSwitcher(themeSwitcher);
initFavoritesBadge(favoritesCounter);
