import { createCard } from './card.js';
import { lookupItem } from './collection.js';
import { GAMES } from './data.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { fillForm, formDataToItem, getTodayIsoDate } from './form-data.js';
import { attachFormValidation } from './form-validation.js';
import { ADMIN_RULES, validatePlatformsGroup } from './validators.js';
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
const requestedId = readItemId(window.location.search);
const lookup = lookupItem(GAMES, requestedId);
const currentGame = lookup.status === 'found' ? lookup.item : null;
if (currentGame === null) {
    editSection.hidden = true;
    previewSection.hidden = true;
    notFoundBox.hidden = false;
    editHeading.textContent = 'Позицію не знайдено';
    breadcrumbCurrent.textContent = 'Позицію не знайдено';
    document.title = 'Позицію не знайдено - Video Games Catalog';
    notFoundText.textContent = requestedId
        ? `Гру з ідентифікатором «${requestedId}» не знайдено в каталозі.`
        : 'Ідентифікатор гри для редагування не вказано в адресному рядку.';
}
else {
    const titleText = `Редагування: ${currentGame.title}`;
    editHeading.textContent = titleText;
    breadcrumbCurrent.textContent = titleText;
    document.title = `${titleText} - Video Games Catalog`;
    fillForm(editForm, currentGame);
    attachFormValidation(editForm, summaryEl, {
        rules: ADMIN_RULES,
        groupValidators: {
            platforms: validatePlatformsGroup,
        },
        dependencies: {
            platforms: ['platform'],
        },
        buildContext(form) {
            const data = new FormData(form);
            return {
                items: GAMES,
                currentId: currentGame.id,
                today: getTodayIsoDate(),
                values: {
                    platforms: data.getAll('platforms').map(String),
                },
            };
        },
        onValidSubmit(formData) {
            const updatedItem = formDataToItem(formData, currentGame);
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
}
//# sourceMappingURL=admin-edit-page.js.map