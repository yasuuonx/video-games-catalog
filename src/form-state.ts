import { fillForm } from './form-data.js';
import type { VideoGame } from './types/game.js';

export function setPending(
  form: HTMLFormElement,
  pending: boolean,
  statusEl?: HTMLElement,
  message?: string,
): void {
  if (pending) {
    form.setAttribute('aria-busy', 'true');
  } else {
    form.removeAttribute('aria-busy');
  }

  for (const element of Array.from(form.elements)) {
    if (element instanceof HTMLButtonElement) {
      element.disabled = pending;
    }
  }

  if (statusEl !== undefined && message !== undefined) {
    statusEl.textContent = message;
    statusEl.hidden = message === '';
  }
}

export function fillItemForm(form: HTMLFormElement, item: VideoGame): void {
  fillForm(form, item);
}
