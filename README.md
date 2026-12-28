# Video Games Catalog

Персональний вебкаталог відеоігор із серверним пошуком, фільтрацією, сортуванням, пагінацією, повним CRUD, збереженням налаштувань користувача, адаптивною версткою, доступністю WCAG 2.2 AA, SEO-розміткою `schema.org/VideoGame`, плавними View Transitions і багаторівневим захистом від XSS (ESLint + `toSafeUrl` + Content Security Policy).

- **Опублікований сайт:** https://yasuuonx.github.io/video-games-catalog/
- **Репозиторій:** https://github.com/yasuuonx/video-games-catalog
- **Попередній перегляд інтерфейсу:** `public/images/og-cover.webp`

![Video Games Catalog — попередній перегляд каталогу](public/images/og-cover.webp)

## Можливості застосунку

- **Каталог і пошук:** серверний пошук за назвою та описом (з `debounce`), фільтрація за жанрами (чипи) і статусом проходження, сортування за назвою, тривалістю та датою виходу, пагінація (6 карток на сторінку), статистика відібраних ігор.
- **Синхронізація з URL та історією:** прямі посилання на будь-який стан каталогу (`?q=...&category=...&sort=...&page=...`), навігація «Назад» / «Вперед» (`pushState`, `replaceState`, `popstate`), безпечні сповіщення `?notice=created|updated|deleted` та власна сторінка `404.html`.
- **Сторінка деталей гри:** адаптивне мистецьке кадрування (`<picture>` з WebP), характеристики, перевірене посилання на офіційний магазин (`toSafeStoreUrl`), адаптивна таблиця системних вимог, паралельне завантаження гри й відгуків (`Promise.allSettled`), схожі ігри на тих самих платформах, форма відгуку з валідацією платформи, видалення через нативний `<dialog>`.
- **Адміністрування (CRUD):** створення нової гри (`POST`), редагування з відправленням лише змінених полів (`PATCH` через `diffItem`), перевірка унікальності назви й обов'язковості платформ, стани завантаження, помилки та повторної спроби (`retry` з експоненційною затримкою для `GET`).
- **Персоналізація (`localStorage`):** вибране (`video-games-catalog:favorites:v1`), особисті статуси ігор — «Граю» / «Пройдено» / «Відкладено» (`video-games-catalog:statuses:v1`), трьохпозиційна тема («Як у системі» / «Світла» / «Темна», `video-games-catalog:theme:v1`) без блимання та синхронізація між вкладками через подію `storage`.
- **Адаптивність і анімації:** mobile first (320 px+), навігація на базі нативного `popover` без JS, контейнерні запити `@container` для компактних карток, плинні розміри `clamp()`, тема `light-dark()`, токени руху з підтримкою `prefers-reduced-motion`, `@starting-style` і View Transitions.

## Стек технологій

| Технологія / інструмент                   | Версія               | Призначення                                                                                                 |
| ----------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------- |
| Node.js                                   | `v26.13.1`           | Середовище розробки, збірки та тестів                                                                       |
| TypeScript (`@typescript/native` / `tsc`) | `7.1.2`              | Сувора перевірка типів (`strict`, `noUncheckedIndexedAccess`, `erasableSyntaxOnly`, `verbatimModuleSyntax`) |
| TypeScript 6 (`typescript` / `tsc6`)      | `6.0.3`              | Підтримка типізованих правил `typescript-eslint`                                                            |
| Vite                                      | `8.4.6`              | Dev-сервер, виробнича збірка 6 HTML-сторінок, кастомні плагіни                                              |
| Vitest + `@vitest/coverage-v8` + `jsdom`  | `5.1.2` / `31.3.0`   | Модульні тести (103 тести у 20 файлах) і звіт покриття                                                      |
| ESLint + `typescript-eslint`              | `10.17.0` / `8.77.0` | Статичний аналіз, `strictTypeChecked`, правила проти XSS                                                    |
| Prettier                                  | `3.10.3`             | Єдине форматування коду                                                                                     |
| `json-server`                             | `1.0.0-beta.15`      | Локальний REST API для розробки та CRUD                                                                     |
| GitHub Actions + GitHub Pages             | —                    | CI-перевірка (`lint`, `format:check`, `test`, `build`) і публікація `dist/`                                 |

## Локальний запуск

```bash
# 1. Встановлення залежностей
npm ci

# 2. Підготовка локальної бази API (копіює api/db.seed.json -> api/db.json)
npm run api:reset

# 3. Запуск локального REST API на http://localhost:3000
npm run api

# 4. В іншому терміналі — запуск dev-сервера Vite (http://localhost:5173/video-games-catalog/)
npm run dev
```

Для перевірки виробничої збірки (включно з CSP та сторінкою `404.html`):

```bash
npm run build
npm run preview
```

## Сценарії npm

| Команда                | Призначення                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `npm run dev`          | Запуск dev-сервера Vite із гарячим оновленням і підстановкою фрагментів `partials/` |
| `npm run build`        | Перевірка типів (`typecheck`) і виробнича збірка всіх 6 сторінок у `dist/` із CSP   |
| `npm run preview`      | Локальний перегляд зібраного сайту з `dist/`                                        |
| `npm run typecheck`    | Перевірка типів клієнтського (`tsconfig.json`) і Node-коду (`tsconfig.node.json`)   |
| `npm run lint`         | Перевірка ESLint (`strictTypeChecked` + `no-restricted-syntax`)                     |
| `npm run format`       | Автоматичне форматування файлів через Prettier                                      |
| `npm run format:check` | Перевірка форматування без внесення змін                                            |
| `npm test`             | Одноразовий запуск усіх модульних тестів Vitest                                     |
| `npm run test:watch`   | Запуск тестів у режимі спостереження                                                |
| `npm run coverage`     | Запуск тестів із генерацією звіту покриття `coverage/`                              |
| `npm run api`          | Запуск локального REST API (`json-server api/db.json --port 3000`)                  |
| `npm run api:reset`    | Відновлення `api/db.json` з еталонного набору `api/db.seed.json`                    |

## Структура проєкту

```text
video-games-catalog/
├── .github/workflows/deploy.yml   # CI-перевірки та публікація dist/ на GitHub Pages
├── api/db.seed.json               # Еталонний набір даних (16 відеоігор, 8 відгуків)
├── docs/
│   ├── audit/                     # Звіти Lighthouse та журнал зауважень ЛР № 17
│   ├── model.md                   # Опис моделі предметної області
│   └── security.md                # Аналіз джерел/місць виводу, CSP, npm audit та обмеження
├── partials/                      # Спільні HTML-фрагменти (theme-script, site-header, site-footer)
├── public/                        # Статичні ресурси (images/*.webp, favicon.svg, robots.txt, sitemap.xml)
├── src/
│   ├── styles/main.css            # Каскадні шари @layer, mobile first, @container, clamp(), light-dark(), анімації
│   ├── types/                     # Типи предметної області (VideoGame, Review, CatalogQuery, GamePatch)
│   ├── main.ts / details-page.ts / create-page.ts / edit-page.ts / about-page.ts  # Точки входу
│   ├── http-service.ts / mock-service.ts / create-service.ts / retry.ts           # Шар даних і повторів
│   ├── parse.ts / guards.ts / safe-url.ts / validators.ts / item-diff.ts          # Валідація й безпека даних
│   ├── card.ts / catalog-view.ts / details-view.ts / pagination-view.ts / seo.ts  # Рендеринг DOM і SEO
│   └── storage.ts / theme.ts / motion.ts / notice.ts / format.ts                  # Сховище, тема, рух
├── tests/                         # 103 модульні тести Vitest (jsdom та tests/node/)
├── csp-plugin.ts                  # Плагін Vite для генерації CSP з SHA-256 хешами вбудованих скриптів
├── html-partials.ts               # Плагін Vite для підстановки partials/ і aria-current="page"
├── vite.config.ts                 # Конфігурація Vite/Vitest із base: '/video-games-catalog/'
└── index.html / details.html / admin.html / admin-edit.html / about.html / 404.html
```

## Безпека клієнта

Детальний аудит джерел даних і місць виводу наведено у [docs/security.md](docs/security.md).

- **Захист від XSS на кількох рівнях (defense in depth):**
  - Усі дані з API, URL, `localStorage` і форм проходять типізовану перевірку (`src/parse.ts`, `src/storage.ts`, `src/catalog-query.ts`, `src/notice.ts`).
  - Вивід у DOM виконується виключно через `textContent`, `createElement` і `<template>` (0 використань `innerHTML`/`insertAdjacentHTML`/`eval` у `src/`).
  - Усі посилання й джерела зображень із даних проходять `toSafeUrl`, а посилання на магазини ігор — `toSafeStoreUrl` (лише `https:` і перелік дозволених доменів `ALLOWED_STORE_HOSTS` із `rel="noopener"`); при відхиленні адреси елемент `<a>` не створюється.
  - ESLint (`no-restricted-syntax` і `@typescript-eslint/no-implied-eval`) автоматично блокує небезпечні конструкції на етапі розробки й CI.
  - Плагін `csp-plugin.ts` під час `npm run build` додає `<meta http-equiv="Content-Security-Policy">` першим тегом у `<head>` з автоматичним `'sha256-...'` хешем вбудованого скрипту теми, без `'unsafe-inline'` у `script-src` і без `'unsafe-eval'`.
  - Аудит залежностей `npm audit`: `found 0 vulnerabilities`.
- **Відомі обмеження:**
  - GitHub Pages не дозволяє задавати власні HTTP-заголовки відповіді, тому CSP передається через `<meta>`, а директива `frame-ancestors` недоступна.
  - Навчальний сервер `json-server` не виконує серверної валідації чи авторизації.

## Доступність та продуктивність

- Семантичні орієнтири (`<header>`, `<nav>`, `<main>`, `<footer>`), `skip-link` на всіх сторінках, унікальні `aria-label` для посилань «Детальніше» та значків платформ, не-кольорові позначки для активних станів і помилок, керування фокусом у пагінації та `<dialog>`.
- Оптимізація LCP/CLS: WebP-зображення кількох ширин (`srcset`/`sizes`, `<picture>`), `loading="eager"` + `fetchpriority="high"` для перших видимих карток, композитні анімації (`transform`/`opacity`) з підтримкою `prefers-reduced-motion`.
- За результатами аудиту Lighthouse (ЛР № 17–18, режим Mobile): 100/100/100/100 (Performance, Accessibility, Best Practices, SEO), `CLS <= 0.1`, `0` некомпозитних анімацій; валідація `html-validate` для всіх 6 зібраних сторінок у `dist/` проходить без помилок.

## Автор

**Демченко Станіслав**, група ІН 42/1  
Дисципліна: «Клієнтські технології вебпрограмування», Сумський державний університет.
