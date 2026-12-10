import { createCard } from './card.js';
import { GAMES } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem, getTodayIsoDate } from './form-data.js';
import { attachFormValidation } from './form-validation.js';
import { ADMIN_RULES, validatePlatformsGroup } from './validators.js';
const addForm = requireElement('#add-game-form', HTMLFormElement);
const summaryEl = requireElement('#add-form-errors', HTMLDivElement);
const previewSection = requireElement('#preview-section', HTMLElement);
const previewCardList = requireElement('#preview-card-list', HTMLUListElement);
const previewJson = requireElement('#preview-json', HTMLPreElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);
attachFormValidation(addForm, summaryEl, {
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
            currentId: null,
            today: getTodayIsoDate(),
            values: {
                platforms: data.getAll('platforms').map(String),
            },
        };
    },
    onValidSubmit(formData) {
        const newItem = formDataToItem(formData);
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
//# sourceMappingURL=admin-page.js.map