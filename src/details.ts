import type { LookupResult } from './collection.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { loadDetails } from './details-loader.js';
import {
  renderDetails,
  renderDetailsState,
  renderNotFound,
  type DetailsView,
} from './details-view.js';
import { isAbortError, NotFoundError } from './errors.js';
import type { GameService } from './game-service.js';
import { withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import {
  DEFAULT_RETRY_ATTEMPTS,
  DEFAULT_RETRY_BASE_DELAY_MS,
  retry,
} from './retry.js';
import type { VideoGame } from './types/game.js';

export { renderDetails, renderNotFound, type DetailsView };

export function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

export function renderDetailsResult(
  result: LookupResult,
  container: HTMLElement,
  breadcrumb: HTMLElement,
  reviewSection: HTMLElement,
): void {
  switch (result.status) {
    case 'found':
      renderDetails(result.item, container);
      reviewSection.hidden = false;
      document.title = `${result.item.title} - Video Games Catalog`;
      breadcrumb.textContent = result.item.title;
      break;
    case 'not-found':
      renderNotFound(result.id, container);
      reviewSection.hidden = true;
      document.title = 'Позицію не знайдено - Video Games Catalog';
      breadcrumb.textContent = 'Позицію не знайдено';
      break;
    default: {
      const unreachable: never = result;
      throw new Error(`Невідомий статус пошуку ${String(unreachable)}`);
    }
  }
}

function buildAttemptSignal(
  signal: AbortSignal | undefined,
  timeoutMs: number,
): AbortSignal {
  return signal === undefined
    ? AbortSignal.timeout(timeoutMs)
    : withTimeout(signal, timeoutMs);
}

export async function openDetails(
  service: GameService,
  view: DetailsView,
  requestedId: string | null,
  signal?: AbortSignal,
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<void> {
  if (requestedId === null || requestedId.trim() === '') {
    renderDetailsState(view, { status: 'not-found', id: null });
    return;
  }

  renderDetailsState(view, { status: 'loading' });
  const startedAt = performance.now();

  try {
    const data = await retry(
      () =>
        loadDetails(
          service,
          requestedId,
          buildAttemptSignal(signal, timeoutMs),
        ),
      {
        attempts: DEFAULT_RETRY_ATTEMPTS,
        baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
        signal,
      },
    );
    const elapsed = performance.now() - startedAt;
    console.log(`Завантаження сторінки деталей: ${Math.round(elapsed)} мс`);
    renderDetailsState(view, { status: 'success', data });
  } catch (error: unknown) {
    const elapsed = performance.now() - startedAt;
    console.log(`Завантаження сторінки деталей: ${Math.round(elapsed)} мс`);

    if (isAbortError(error) && signal?.aborted) {
      return;
    }

    if (error instanceof NotFoundError) {
      renderDetailsState(view, { status: 'not-found', id: error.id });
      return;
    }

    const info = describeError(error);
    renderDetailsState(view, {
      status: 'error',
      message: info.message,
      canRetry: info.canRetry,
    });
    console.error(error);
  }
}

export async function removeItem(
  service: GameService,
  view: DetailsView,
  item: VideoGame,
): Promise<void> {
  view.deleteButton.disabled = true;
  view.noticeBox.textContent = 'Видалення…';
  view.noticeBox.hidden = false;

  try {
    await service.deleteItem(item.id, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
    const url = new URL('./index.html', view.baseHref);
    url.searchParams.set('notice', 'deleted');
    const currentSource = new URL(view.baseHref).searchParams.get('source');
    if (currentSource !== null) {
      url.searchParams.set('source', currentSource);
    }
    window.location.assign(url.toString());
  } catch (error: unknown) {
    if (error instanceof NotFoundError) {
      view.noticeBox.textContent = '';
      view.noticeBox.hidden = true;
      renderDetailsState(view, { status: 'not-found', id: error.id });
      return;
    }
    const info = describeError(error);
    view.noticeBox.textContent = info.message;
    view.noticeBox.hidden = false;
    console.error(error);
  } finally {
    view.deleteButton.disabled = false;
  }
}
