import { lookupItem } from './collection.js';
import { GAMES, PLATFORM_LABELS } from './data.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { normalizeSpaces } from './form-data.js';
import { attachFormValidation } from './form-validation.js';
import { FEEDBACK_RULES } from './validators.js';
const reviewForm = requireElement('#review-form', HTMLFormElement);
const summaryEl = requireElement('#review-form-errors', HTMLDivElement);
const statusEl = requireElement('#review-status', HTMLParagraphElement);
const lookup = lookupItem(GAMES, readItemId(window.location.search));
const currentGame = lookup.status === 'found' ? lookup.item : null;
const allowedPlatformLabels = currentGame
    ? (currentGame.platforms ?? [currentGame.platform]).map((code) => PLATFORM_LABELS[code] ?? code)
    : [];
attachFormValidation(reviewForm, summaryEl, {
    rules: FEEDBACK_RULES,
    buildContext() {
        return {
            allowedPlatformLabels,
        };
    },
    onValidSubmit(formData, form) {
        const reviewerName = normalizeSpaces(formData.get('reviewerName'));
        const rating = formData.get('rating');
        statusEl.textContent = `Дякуємо, ${reviewerName}! Ваш відгук з оцінкою ${rating}/5 успішно прийнято.`;
        form.reset();
    },
});
//# sourceMappingURL=feedback.js.map