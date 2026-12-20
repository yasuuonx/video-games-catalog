export const NOTICES = {
  created: 'Позицію додано',
  updated: 'Зміни збережено',
  deleted: 'Позицію видалено',
} as const;

export type Notice = keyof typeof NOTICES;

const NOTICE_KEYS: readonly Notice[] = ['created', 'updated', 'deleted'];

export function isNotice(value: string): value is Notice {
  return NOTICE_KEYS.some((key) => key === value);
}

export function readNotice(params: URLSearchParams): string | null {
  const raw = params.get('notice');
  if (raw === null || !isNotice(raw)) {
    return null;
  }
  return NOTICES[raw];
}

export function showPageNotice(
  noticeEl: HTMLElement,
  locationHref: string,
): void {
  const url = new URL(locationHref);
  const message = readNotice(url.searchParams);
  if (message === null) {
    noticeEl.textContent = '';
    noticeEl.hidden = true;
    return;
  }
  noticeEl.textContent = message;
  noticeEl.hidden = false;
  url.searchParams.delete('notice');
  window.history.replaceState(null, '', url);
}
