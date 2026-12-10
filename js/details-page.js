import { lookupItem } from './collection.js';
import { GAMES } from './data.js';
import { readItemId, renderDetailsResult } from './details.js';
import { requireElement } from './dom.js';
const detailsRoot = requireElement('#details-root', HTMLDivElement);
const breadcrumbCurrent = requireElement('#breadcrumb-current', HTMLLIElement);
const reviewSection = requireElement('#review', HTMLElement);
const result = lookupItem(GAMES, readItemId(window.location.search));
renderDetailsResult(result, detailsRoot, breadcrumbCurrent, reviewSection);
//# sourceMappingURL=details-page.js.map