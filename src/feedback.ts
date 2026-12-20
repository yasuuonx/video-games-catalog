import { attachFormValidation, getFeedbackRules } from './form-validation.js';
import { readText } from './form-values.js';
import { platformLabel } from './format.js';
import type { VideoGame } from './types/game.js';
import type { FeedbackValidationContext } from './types/validation.js';
import { normalizeSpaces } from './validators.js';

export function attachFeedbackForm(
  reviewForm: HTMLFormElement,
  summaryEl: HTMLDivElement,
  statusEl: HTMLParagraphElement,
  getCurrentGame: () => VideoGame | null,
): void {
  attachFormValidation<FeedbackValidationContext>(reviewForm, summaryEl, {
    getFieldRules: getFeedbackRules,
    buildContext() {
      const currentGame = getCurrentGame();
      const allowedPlatformLabels: readonly string[] =
        currentGame === null
          ? []
          : currentGame.platforms.map((code) => platformLabel(code));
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
}
