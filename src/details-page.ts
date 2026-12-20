import { GAMES } from './data.js';
import { openDetails, readItemId, type DetailsView } from './details.js';
import { requireElement } from './dom.js';
import { attachFeedbackForm } from './feedback.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { REVIEWS } from './reviews-data.js';
import type { VideoGame } from './types/game.js';

const detailsRoot = requireElement('#details-root', HTMLDivElement);
const breadcrumbCurrent = requireElement('#breadcrumb-current', HTMLLIElement);
const reviewSection = requireElement('#review', HTMLElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);
const reviewForm = requireElement('#review-form', HTMLFormElement);
const reviewSummary = requireElement('#review-form-errors', HTMLDivElement);
const reviewStatus = requireElement('#review-status', HTMLParagraphElement);

const service = createMockService(
  GAMES,
  REVIEWS,
  readMockOptions(window.location.search),
);

let loadedGame: VideoGame | null = null;

attachFeedbackForm(reviewForm, reviewSummary, reviewStatus, () => loadedGame);

const view: DetailsView = {
  container: detailsRoot,
  breadcrumb: breadcrumbCurrent,
  reviewSection,
  template: cardTemplate,
  baseHref: window.location.href,
  onGameLoaded(item) {
    loadedGame = item;
  },
};

void openDetails(service, view, readItemId(window.location.search));
