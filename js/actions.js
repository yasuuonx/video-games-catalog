import { formatFavoritesCount } from './format.js';
export function toggleFavorite(button) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    const nextState = !isPressed;
    button.setAttribute('aria-pressed', String(nextState));
    button.textContent = nextState ? 'У вибраному' : 'У вибране';
}
export function toggleDescription(button, card) {
    const descriptionId = button.getAttribute('aria-controls');
    if (!descriptionId) {
        return;
    }
    const description = card.querySelector(`#${CSS.escape(descriptionId)}`);
    if (description === null) {
        return;
    }
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;
    button.setAttribute('aria-expanded', String(nextState));
    description.hidden = !nextState;
    button.textContent = nextState ? 'Сховати опис' : 'Показати опис';
}
export function updateFavoritesCounter(listElement, counterElement) {
    const count = listElement.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
    counterElement.textContent = formatFavoritesCount(count);
}
export function createCatalogClickHandler(listElement, counterElement) {
    return function handleCatalogClick(event) {
        const button = event.target.closest('[data-action]');
        if (button === null || !event.currentTarget.contains(button)) {
            return;
        }
        const card = button.closest('.card');
        if (card === null) {
            return;
        }
        if (button.dataset.action === 'favorite') {
            toggleFavorite(button);
            updateFavoritesCounter(listElement, counterElement);
        }
        else if (button.dataset.action === 'toggle-description') {
            toggleDescription(button, card);
        }
    };
}
//# sourceMappingURL=actions.js.map