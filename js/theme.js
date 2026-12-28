import { formatFavoritesCount } from './format.js';
import { FAVORITES_KEY, isThemePreference, loadFavorites, loadTheme, saveTheme, THEME_KEY, } from './storage.js';
export function applyTheme(theme, root = document.documentElement) {
    if (theme === 'system') {
        delete root.dataset.theme;
        return;
    }
    root.dataset.theme = theme;
}
export function syncThemeControls(container, theme) {
    for (const input of container.querySelectorAll('input[name="theme"]')) {
        if (input instanceof HTMLInputElement && input.type === 'radio') {
            input.checked = input.value === theme;
        }
    }
}
export function initThemeSwitcher(fieldset, storage = window.localStorage, onStorageError) {
    const initial = loadTheme(storage);
    applyTheme(initial);
    syncThemeControls(fieldset, initial);
    const handleChange = (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement) || target.type !== 'radio') {
            return;
        }
        if (!isThemePreference(target.value)) {
            return;
        }
        applyTheme(target.value);
        if (!saveTheme(storage, target.value)) {
            onStorageError?.();
        }
    };
    const handleStorage = (event) => {
        if (event.key !== null && event.key !== THEME_KEY) {
            return;
        }
        const updated = loadTheme(storage);
        applyTheme(updated);
        syncThemeControls(fieldset, updated);
    };
    fieldset.addEventListener('change', handleChange);
    window.addEventListener('storage', handleStorage);
    return () => {
        fieldset.removeEventListener('change', handleChange);
        window.removeEventListener('storage', handleStorage);
    };
}
export function initFavoritesBadge(counter, storage = window.localStorage) {
    const render = () => {
        counter.textContent = formatFavoritesCount(loadFavorites(storage).size);
    };
    render();
    const handleStorage = (event) => {
        if (event.key !== null && event.key !== FAVORITES_KEY) {
            return;
        }
        render();
    };
    window.addEventListener('storage', handleStorage);
    return () => {
        window.removeEventListener('storage', handleStorage);
    };
}
//# sourceMappingURL=theme.js.map