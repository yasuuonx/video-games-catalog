import { fillForm } from './form-data.js';
export function setPending(form, pending, statusEl, message) {
    if (pending) {
        form.setAttribute('aria-busy', 'true');
    }
    else {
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
export function fillItemForm(form, item) {
    fillForm(form, item);
}
//# sourceMappingURL=form-state.js.map