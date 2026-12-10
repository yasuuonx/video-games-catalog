import { createCard } from './card.js';
import { GAMES } from './data.js';
import { requireElement } from './dom.js';
import {
  createGameId,
  formDataToItem,
  getParseErrorMessage,
  getTodayIsoDate,
} from './form-data.js';
import {
  attachFormValidation,
  getRules,
  renderErrorSummary,
  showFieldErrorByName,
  type GroupValidator,
} from './form-validation.js';
import type { VideoGame } from './types/game.js';
import type { ValidationContext } from './types/validation.js';
import { validatePlatformsRequired } from './validators.js';

const addForm = requireElement('#add-game-form', HTMLFormElement);
const summaryEl = requireElement('#add-form-errors', HTMLDivElement);
const previewSection = requireElement('#preview-section', HTMLElement);
const previewCardList = requireElement('#preview-card-list', HTMLUListElement);
const previewJson = requireElement('#preview-json', HTMLPreElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);

const groupValidators: ReadonlyMap<string, GroupValidator<ValidationContext>> =
  new Map([['platforms', (selected) => validatePlatformsRequired(selected)]]);

const dependencies: ReadonlyMap<string, readonly string[]> = new Map([
  ['isCompleted', ['releaseDate']],
]);

attachFormValidation<ValidationContext>(addForm, summaryEl, {
  getFieldRules: getRules,
  groupValidators,
  dependencies,
  buildContext(form) {
    const data = new FormData(form);
    return {
      items: GAMES,
      currentId: null,
      today: getTodayIsoDate(),
      isCompleted: data.has('isCompleted'),
    };
  },
  onValidSubmit(formData, form) {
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

    const newItem: VideoGame = {
      id: createGameId(),
      ...result.item,
    };
    const cardNode = createCard(newItem, cardTemplate, window.location.href);
    previewCardList.replaceChildren(cardNode);
    previewJson.textContent = JSON.stringify(newItem, null, 2);
    previewSection.hidden = false;
  },
  onReset() {
    previewCardList.replaceChildren();
    previewJson.textContent = '';
    previewSection.hidden = true;
  },
});
