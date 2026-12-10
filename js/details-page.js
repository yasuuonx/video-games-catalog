import { GAMES } from './data.js';
import { findGameById, renderDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
const detailsRoot = requireElement('#details-root');
const breadcrumbCurrent = requireElement('#breadcrumb-current');
const reviewSection = requireElement('#review');
const params = new URLSearchParams(window.location.search);
const requestedId = params.get('id');
const game = findGameById(GAMES, requestedId);
if (game === null) {
    renderNotFound(requestedId, detailsRoot);
    reviewSection.hidden = true;
    document.title = 'Позицію не знайдено - Video Games Catalog';
    breadcrumbCurrent.textContent = 'Позицію не знайдено';
}
else {
    renderDetails(game, detailsRoot);
    reviewSection.hidden = false;
    document.title = `${game.title} - Video Games Catalog`;
    breadcrumbCurrent.textContent = game.title;
}
//# sourceMappingURL=details-page.js.map