import { lookupItem } from './collection.js';
import { GAMES } from './data.js';
import { renderDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
const detailsRoot = requireElement('#details-root', HTMLDivElement);
const breadcrumbCurrent = requireElement('#breadcrumb-current', HTMLLIElement);
const reviewSection = requireElement('#review', HTMLElement);
const params = new URLSearchParams(window.location.search);
const lookup = lookupItem(GAMES, params.get('id'));
if (lookup.status === 'not-found') {
    renderNotFound(lookup.id, detailsRoot);
    reviewSection.hidden = true;
    document.title = 'Позицію не знайдено - Video Games Catalog';
    breadcrumbCurrent.textContent = 'Позицію не знайдено';
}
else {
    renderDetails(lookup.item, detailsRoot);
    reviewSection.hidden = false;
    document.title = `${lookup.item.title} - Video Games Catalog`;
    breadcrumbCurrent.textContent = lookup.item.title;
}
//# sourceMappingURL=details-page.js.map