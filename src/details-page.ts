import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import {
  openDetails,
  readItemId,
  removeItem,
  type DetailsView,
} from './details.js';
import { requireElement } from './dom.js';
import { attachFeedbackForm } from './feedback.js';
import { createLatestRequest } from './latest-request.js';
import { showPageNotice } from './notice.js';
import type { VideoGame } from './types/game.js';

const detailsRoot = requireElement('#details-root', HTMLDivElement);
const relatedContainer = requireElement('#details-related', HTMLElement);
const breadcrumbCurrent = requireElement('#breadcrumb-current', HTMLLIElement);
const reviewSection = requireElement('#review', HTMLElement);
const actionsBox = requireElement('#details-actions', HTMLDivElement);
const editLink = requireElement('#edit-game-link', HTMLAnchorElement);
const deleteButton = requireElement('#delete-game-btn', HTMLButtonElement);
const deleteDialog = requireElement('#delete-dialog', HTMLDialogElement);
const deleteDialogText = requireElement('#delete-dialog-text', HTMLParagraphElement);
const noticeBox = requireElement('#details-notice', HTMLParagraphElement);
const errorBox = requireElement('#details-error', HTMLDivElement);
const errorMessage = requireElement('#details-error-message', HTMLParagraphElement);
const retryButton = requireElement('#details-retry-btn', HTMLButtonElement);
const cardTemplate = requireElement('#game-card-template', HTMLTemplateElement);
const reviewForm = requireElement('#review-form', HTMLFormElement);
const reviewSummary = requireElement('#review-form-errors', HTMLDivElement);
const reviewStatus = requireElement('#review-status', HTMLParagraphElement);

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);

let loadedGame: VideoGame | null = null;
const nextSignal = createLatestRequest();
const requestedId = readItemId(window.location.search);

attachFeedbackForm(reviewForm, reviewSummary, reviewStatus, () => loadedGame);

const view: DetailsView = {
  container: detailsRoot,
  relatedContainer,
  breadcrumb: breadcrumbCurrent,
  reviewSection,
  actionsBox,
  editLink,
  deleteButton,
  noticeBox,
  errorBox,
  errorMessage,
  retryButton,
  template: cardTemplate,
  baseHref: window.location.href,
  onGameLoaded(item) {
    loadedGame = item;
  },
};

function requestDetails(): void {
  void openDetails(service, view, requestedId, nextSignal());
}

retryButton.addEventListener('click', () => {
  showPageNotice(noticeBox, window.location.href);
requestDetails();
});

deleteButton.addEventListener('click', () => {
  if (loadedGame === null) {
    return;
  }
  deleteDialogText.textContent = `Ви дійсно хочете видалити гру «${loadedGame.title}»? Цю дію не можна скасувати.`;
  deleteDialog.showModal();
});

deleteDialog.addEventListener('close', () => {
  if (deleteDialog.returnValue === 'confirm' && loadedGame !== null) {
    void removeItem(service, view, loadedGame);
  }
});

showPageNotice(noticeBox, window.location.href);
requestDetails();
