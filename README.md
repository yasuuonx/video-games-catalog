# Video Games Catalog - Лабораторна робота № 19

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Збереження, збірка та якість коду: `localStorage`, Vite, ESLint, Prettier і модульні тести  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  
**Опублікована сторінка:** https://yasuuonx.github.io/video-games-catalog/

## Результати ЛР № 19

- **Збереження стану в `localStorage` (`src/storage.ts`, `src/theme.ts`):**
  - Версіоновані ключі з префіксом проєкту: `video-games-catalog:favorites:v1`, `video-games-catalog:theme:v1` (`system` / `light` / `dark`), `video-games-catalog:statuses:v1` (`playing` / `completed` / `postponed`).
  - Валідація прочитаних даних функціями-перевірками, безпечна обробка `QuotaExceededError` і недоступності сховища з повідомленням у `role="status"`, синхронізація між вкладками через подію `storage`.
  - Трьохпозиційний перемикач теми в шапці (`<fieldset>` із трьома радіокнопками) і синхронний вбудований скрипт у `<head>` для уникнення блимання теми.
- **Збірка Vite і шаблонізація HTML (`vite.config.ts`, `html-partials.ts`, `partials/`):**
  - Усі 5 сторінок (`index.html`, `details.html`, `admin.html`, `admin-edit.html`, `about.html`) використовують спільні фрагменти `partials/theme-script.html`, `partials/site-header.html`, `partials/site-footer.html` з автоматичним виставленням `aria-current="page"`.
  - Статичні ресурси перенесено в `public/`, стилі — в `src/styles/main.css`, застарілий каталог `js/` видалено; додано робочий процес `.github/workflows/deploy.yml` для перевірки й публікації `dist/` на GitHub Pages.
- **Якість коду та модульні тести (`eslint.config.js`, `.prettierrc.json`, `tests/`):**
  - Налаштовано ESLint 10 (`strictTypeChecked`, окремі профілі для браузера і Node.js) та Prettier — 0 помилок, 0 попереджень, 0 коментарів `eslint-disable`.
  - Реалізовано 86 модульних тестів Vitest у 18 файлах (чисті функції, `localStorage`, HTTP-клієнт, `retry` і `debounce` з фейковими таймерами, jsdom-тести карток і каталогу, Node-тести `html-partials.ts`) із покриттям понад 80%.

## Основні команди

- `npm run dev` — запуск dev-сервера Vite
- `npm run build` — перевірка типів і виробнича збірка в `dist/`
- `npm run preview` — перегляд зібраного сайту з `dist/`
- `npm run typecheck` — перевірка типів клієнтського та Node-коду
- `npm run lint` — перевірка ESLint
- `npm run format:check` — перевірка форматування Prettier
- `npm test` — запуск модульних тестів Vitest
- `npm run coverage` — звіт покриття коду тестами
- `npm run api` / `npm run api:reset` — запуск та скидання локального REST API (`json-server`)
