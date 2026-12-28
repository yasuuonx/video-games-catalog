import { requireElement } from './dom.js';
import { initFavoritesBadge, initThemeSwitcher } from './theme.js';
const themeSwitcher = requireElement('#theme-switcher', HTMLFieldSetElement);
const favoritesCounter = requireElement('#favorites-counter', HTMLParagraphElement);
initThemeSwitcher(themeSwitcher);
initFavoritesBadge(favoritesCounter);
//# sourceMappingURL=about-page.js.map