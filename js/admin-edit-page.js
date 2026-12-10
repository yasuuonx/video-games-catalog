import { createCard } from './card.js';
import { lookupItem } from './collection.js';
import { GAMES } from './data.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { fillForm, formDataToItem, getParseErrorMessage, getTodayIsoDate, } from './form-data.js';
import { attachFormValidation, getRules, renderErrorSummary, showFieldErrorByName, } from './form-validation.js';
import { validatePlatformsRequired } from './validators.js';
const editSection = requireElement('#edit-game', HTMLElement);
const editHeading = requireElement('#edit-page-title', HTMLHeadingElement);
const breadcrumbCurrent = requireElement('#breadcrumb-current', HTMLLIElement);
const notFoundBox = requireElement('#edit-not-found', HTMLElement);
const notFoundText = requireElement('#edit-not-found-text', HTMLParagraphElement);
const editForm = requireElement('#edit-game-form', HTMLFormElement);
const summaryEl = requireElement('#edit-form-errors', HTMLDivElement);
const previewSection = requireElement('#preview-section', HTMLElement);
const previewCardList = requireElement('#preview-card-list', HTMLUListElement);
const previewJson = requireElement('#preview-json', HTMLPreElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);
const groupValidators = new Map([['platforms', (selected) => validatePlatformsRequired(selected)]]);
const dependencies = new Map([
    ['isCompleted', ['releaseDate']],
]);
const lookup = lookupItem(GAMES, readItemId(window.location.search));
switch (lookup.status) {
    case 'not-found':
        editSection.hidden = true;
        previewSection.hidden = true;
        notFoundBox.hidden = false;
        editHeading.textContent = 'Позицію не знайдено';
        breadcrumbCurrent.textContent = 'Позицію не знайдено';
        document.title = 'Позицію не знайдено - Video Games Catalog';
        notFoundText.textContent = lookup.id
            ? `Гру з ідентифікатором «${lookup.id}» не знайдено в каталозі.`
            : 'Ідентифікатор гри для редагування не вказано в адресному рядку.';
        break;
    case 'found': {
        const currentGame = lookup.item;
        const titleText = `Редагування: ${currentGame.title}`;
        editHeading.textContent = titleText;
        breadcrumbCurrent.textContent = titleText;
        document.title = `${titleText} - Video Games Catalog`;
        fillForm(editForm, currentGame);
        attachFormValidation(editForm, summaryEl, {
            getFieldRules: getRules,
            groupValidators,
            dependencies,
            buildContext(form) {
                const data = new FormData(form);
                return {
                    items: GAMES,
                    currentId: currentGame.id,
                    today: getTodayIsoDate(),
                    isCompleted: data.has('isCompleted'),
                };
            },
            onValidSubmit(formData, form) {
                const result = formDataToItem(formData, currentGame);
                if (!result.ok) {
                    const message = getParseErrorMessage(result.field);
                    showFieldErrorByName(result.field, message, form);
                    renderErrorSummary([{ targetId: form.id, label: result.field, message }], summaryEl);
                    return;
                }
                const updatedItem = {
                    id: currentGame.id,
                    ...result.item,
                };
                const cardNode = createCard(updatedItem, cardTemplate, window.location.href);
                previewCardList.replaceChildren(cardNode);
                previewJson.textContent = JSON.stringify(updatedItem, null, 2);
                previewSection.hidden = false;
            },
            onReset(event) {
                event.preventDefault();
                fillForm(editForm, currentGame);
                previewCardList.replaceChildren();
                previewJson.textContent = '';
                previewSection.hidden = true;
            },
        });
        break;
    }
    default: {
        const unreachable = lookup;
        throw new Error(`Невідомий статус пошуку ${String(unreachable)}`);
    }
}
//# sourceMappingURL=admin-edit-page.js.map