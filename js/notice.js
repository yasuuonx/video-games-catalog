export const NOTICES = {
    created: 'Позицію додано',
    updated: 'Зміни збережено',
    deleted: 'Позицію видалено',
};
const NOTICE_KEYS = ['created', 'updated', 'deleted'];
export function isNotice(value) {
    return NOTICE_KEYS.some((key) => key === value);
}
export function readNotice(params) {
    const raw = params.get('notice');
    if (raw === null || !isNotice(raw)) {
        return null;
    }
    return NOTICES[raw];
}
export function showPageNotice(noticeEl, locationHref) {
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
//# sourceMappingURL=notice.js.map