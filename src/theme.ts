import { formatFavoritesCount } from './format.js';
import {
  FAVORITES_KEY,
  isThemePreference,
  loadFavorites,
  loadTheme,
  saveTheme,
  THEME_KEY,
  type ThemePreference,
} from './storage.js';

export function applyTheme(
  theme: ThemePreference,
  root: HTMLElement = document.documentElement,
): void {
  if (theme === 'system') {
    delete root.dataset.theme;
    return;
  }
  root.dataset.theme = theme;
}

export function syncThemeControls(
  container: ParentNode,
  theme: ThemePreference,
): void {
  for (const input of container.querySelectorAll('input[name="theme"]')) {
    if (input instanceof HTMLInputElement && input.type === 'radio') {
      input.checked = input.value === theme;
    }
  }
}

export function initThemeSwitcher(
  fieldset: HTMLFieldSetElement,
  storage: Storage = window.localStorage,
  onStorageError?: () => void,
): () => void {
  const initial = loadTheme(storage);
  applyTheme(initial);
  syncThemeControls(fieldset, initial);

  const handleChange = (event: Event): void => {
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

  const handleStorage = (event: StorageEvent): void => {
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

export function initFavoritesBadge(
  counter: HTMLElement,
  storage: Storage = window.localStorage,
): () => void {
  const render = (): void => {
    counter.textContent = formatFavoritesCount(loadFavorites(storage).size);
  };
  render();

  const handleStorage = (event: StorageEvent): void => {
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
