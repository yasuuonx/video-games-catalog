import { lookupItem } from './collection.js';
import { GAMES, PLATFORM_LABELS } from './data.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { attachFormValidation, getFeedbackRules } from './form-validation.js';
import { readText } from './form-values.js';
import type { FeedbackValidationContext } from './types/validation.js';
import { normalizeSpaces } from './validators.js';

const reviewForm = requireElement('#review-form', HTMLFormElement);
const summaryEl = requireElement('#review-form-errors', HTMLDivElement);
const statusEl = requireElement('#review-status', HTMLParagraphElement);

const lookup = lookupItem(GAMES, readItemId(window.location.search));
const allowedPlatformLabels: readonly string[] =
  lookup.status === 'found'
    ? lookup.item.platforms.map((code) => PLATFORM_LABELS[code])
    : [];

attachFormValidation<FeedbackValidationContext>(reviewForm, summaryEl, {
  getFieldRules: getFeedbackRules,
  buildContext() {
    return {
      allowedPlatformLabels,
    };
  },
  onValidSubmit(formData, form) {
    const reviewerName = normalizeSpaces(readText(formData, 'reviewerName'));
    const rating = readText(formData, 'rating');
    statusEl.textContent = `Дякуємо, ${reviewerName}! Ваш відгук з оцінкою ${rating}/5 успішно прийнято.`;
    form.reset();
  },
});
