# Аналіз безпеки клієнтської частини (Video Games Catalog)

Документ фіксує джерела зовнішніх даних, місця виводу в DOM, багаторівневий захист від XSS (defense in depth), політику безпеки вмісту (CSP) та відомі обмеження навчального застосунку.

## 1. Аудит небезпечних конструкцій у `src/`

Повний пошук по всіх `.ts`-файлах у `src/` за патернами `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `document.writeln`, `eval(`, `new Function`, `setTimeout("...")` дав **0 збігів**.

У HTML-шаблонах та стилях відсутні вбудовані обробники подій (`onclick=...`, `onerror=...`), атрибути `style="..."` та виклики `setAttribute('style', ...)`.

## 2. Джерела даних ззовні (Sources)

| Джерело даних                                                                                                                                              | Модуль                                                                                            | Функція-перевірка / розбір                                                                                                                                                                                    | Місця виводу                                                                                                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Відповіді REST API `GET /games`, `GET /games/:id`, `POST /games`, `PATCH /games/:id`                                                                       | `src/http-service.ts`, `src/parse.ts`                                                             | `parseJsonList`, `parseJsonOne`, `parsePageResponse`, `isVideoGame`, `isRequirement`, `isCategory`, `isPlatform`                                                                                              | Картки каталогу (`src/card.ts`), сторінка деталей (`src/details-view.ts`), статистика (`src/stats.ts`), форма редагування (`src/form-state.ts`), JSON-LD та метатеги (`src/seo.ts`)                                               |
| Відповіді REST API `GET /reviews?itemId=...`                                                                                                               | `src/http-service.ts`, `src/parse.ts`                                                             | `parseJsonList`, `isReview`, `isPlatform`                                                                                                                                                                     | Блок відгуків гравців на сторінці деталей (`src/details-view.ts`)                                                                                                                                                                 |
| Параметри адресного рядка (`location.search`: `q`, `query`, `category`, `sort`, `completedOnly`, `page`, `id`, `notice`, `source`, `delay`, `failureRate`) | `src/catalog-query.ts`, `src/details.ts`, `src/notice.ts`, `src/config.ts`, `src/mock-service.ts` | `readCatalogQuery`, `isCategoryFilter`, `isSortKey`, `parsePage`, `readItemId`, `readNotice` (`isNotice` за скінченним переліком `NOTICES`), `readDataSource`, `readMockOptions`                              | Поля форми фільтрів (`src/filter-form.ts`), повідомлення порожнього стану (`src/catalog-view.ts`), підсвітка збігів (`src/highlight.ts`), банер `role="status"` (`src/notice.ts`), посилання пагінації (`src/pagination-view.ts`) |
| Сховище браузера `localStorage` (`video-games-catalog:favorites:v1`, `video-games-catalog:theme:v1`, `video-games-catalog:statuses:v1`)                    | `src/storage.ts`, `src/theme.ts`, `partials/theme-script.html`                                    | `parseFavorites`, `parseTheme` (`isThemePreference`), `parseGameStatuses` (`isGameStatus`), `try/catch` у `readItem`/`writeItem`                                                                              | Лічильник вибраного (`src/actions.ts`, `src/theme.ts`), кнопки «У вибране» та статус гри у картці й деталях (`src/card.ts`, `src/details-page.ts`), атрибут `data-theme` на `<html>` (`src/theme.ts`)                             |
| Дані форм адміністрування (`admin.html`, `admin-edit.html`) та форми відгуку (`details.html`)                                                              | `src/form-values.ts`, `src/form-data.ts`, `src/validators.ts`, `src/feedback.ts`                  | `readText`, `parseOptionalNumber`, `formDataToItem`, `isCategory`, `isPlatform`, `validateTrimmedLength`, `validateTitleUnique`, `validateReleaseDate`, `validatePlatformsRequired`, `validatePlayedPlatform` | Повідомлення про помилки валідації (`src/form-validation.ts`), статус відгуку (`src/feedback.ts`), тіло JSON-запитів `POST`/`PATCH` (`src/http-service.ts`)                                                                       |

## 3. Місця виводу даних (Sinks)

| Місце виводу / API                                                                | Модулі                                                                                                                                   | Чому це безпечно                                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `element.textContent`                                                             | `src/card.ts`, `src/catalog-view.ts`, `src/details-view.ts`, `src/stats.ts`, `src/notice.ts`, `src/form-validation.ts`, `src/actions.ts` | Браузер трактує рядок виключно як текст, без розбору HTML-тегів і атрибутів.                                                                                                                                                                                            |
| `document.createElement` + `document.createTextNode` + `replaceChildren`          | `src/highlight.ts`, `src/details-view.ts`, `src/stats.ts`, `src/pagination-view.ts`, `src/form-validation.ts`                            | DOM-вузли створюються програмно; користувацький текст потрапляє лише у текстові вузли.                                                                                                                                                                                  |
| `<template>` + `document.importNode(template.content, true)`                      | `src/card.ts`                                                                                                                            | Статична розмітка картки клонується з шаблону документа, а динамічні поля заповнюються через `textContent` і перевірені атрибути.                                                                                                                                       |
| `toSafeUrl` та `toSafeStoreUrl` для `href` і `src`                                | `src/safe-url.ts`, `src/card.ts`, `src/details-view.ts`, `src/pagination-view.ts`                                                        | Розбір через `new URL(...)` нормалізує протокол у будь-якому регістрі чи з пробілами; дозволяються лише `https:`/`http:` (для зовнішніх магазинів — лише `https:` і точний збіг домену з `ALLOWED_STORE_HOSTS`). Якщо адреса відхилена, посилання `<a>` не створюється. |
| `JSON.stringify` у `<script type="application/ld+json">`                          | `src/seo.ts`                                                                                                                             | Серіалізує об'єкт у валідний JSON, призначений лише для парсера структурованих даних, а не для виконання як JS.                                                                                                                                                         |
| `element.style.setProperty('--index', ...)` та `element.style.viewTransitionName` | `src/card.ts`, `src/motion.ts`                                                                                                           | Змінюють CSSOM напряму без атрибута `style="..."` і без `setAttribute('style', ...)`; значення ідентифікатора екранується через `CSS.escape`.                                                                                                                           |

## 4. Багаторівневий захист (Defense in Depth)

1. **Контроль на межі програми:** усі зовнішні дані з API, URL, `localStorage` і форм проходять типізовані функції-перевірки (`isVideoGame`, `isReview`, `readCatalogQuery`, `parseFavorites`, `parseTheme`, `parseGameStatuses`, `isNotice`).
2. **Безпечний вивід у DOM:** відсутність `innerHTML`/`insertAdjacentHTML`, використання `textContent`, `<template>`, `toSafeUrl` / `toSafeStoreUrl` і `rel="noopener"` для зовнішніх посилань.
3. **Автоматичний контроль лінтером (ESLint):** правило `no-restricted-syntax` забороняє присвоєння `innerHTML`/`outerHTML` і виклики `insertAdjacentHTML`/`write`/`writeln` у `src/**/*.ts`, а `@typescript-eslint/no-implied-eval` (зі `strictTypeChecked`) блокує рядки у `setTimeout`/`setInterval`/`new Function`.
4. **Content Security Policy (CSP):** плагін Vite `csp-plugin.ts` під час виробничої збірки додає `<meta http-equiv="Content-Security-Policy">` першим елементом у `<head>` з автоматично обчисленим `'sha256-...'` хешем вбудованого скрипту теми, без `'unsafe-inline'` у `script-src` і без `'unsafe-eval'`.

## 5. Політика безпеки вмісту (CSP)

Політика формується автоматично під час `npm run build` у модулі `csp-plugin.ts` (`apply: 'build'`, `order: 'post'`, `injectTo: 'head-prepend'`) і вставляється першим тегом у `<head>` кожної з 6 зібраних HTML-сторінок (`index.html`, `details.html`, `admin.html`, `admin-edit.html`, `about.html`, `404.html`) до виконання скрипту теми.

**Фактичний рядок CSP у зібраних сторінках `dist/*.html`:**

```text
default-src 'self'; script-src 'self' 'sha256-xmvgKr6pqMAPA4I+K8XWp3kP5o2b8uO10hlzEJEY+1k='; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' http://localhost:3000; object-src 'none'; base-uri 'self'; form-action 'self'
```

- **SHA-256 хеш вбудованого скрипту теми (`partials/theme-script.html`):** `'sha256-xmvgKr6pqMAPA4I+K8XWp3kP5o2b8uO10hlzEJEY+1k='`
- Директиви `'unsafe-inline'` (у `script-src`) та `'unsafe-eval'` повністю відсутні.
- Статичний скрипт `<script type="application/ld+json">` не хешується, оскільки не є виконуваним JavaScript.

### Аудит залежностей (`npm audit`)

Результат `npm audit` для поточного дерева залежностей (`package-lock.json`):

```text
found 0 vulnerabilities
```

### Очікувані зауваження аудиту Lighthouse (`Ensure CSP is effective against XSS attacks`)

Для суворої політики в `<meta>` з хешем вбудованого скрипту інформаційний аудит Lighthouse у категорії Best Practices видає два зауваження середньої важливості:

1. **Пропозиція додати `'unsafe-inline'` для сумісності зі старими браузерами:** сучасні браузери, що підтримують CSP Level 2/3 і хеші, ігнорують `'unsafe-inline'` за наявності `'sha256-...'`, однак у застарілих браузерах без підтримки хешів `'unsafe-inline'` повністю зняв би захист від впроваджених скриптів. У проєкті свідомо відмовленося від `'unsafe-inline'`, щоб гарантувати жорстку заборону довільного вбудованого коду.
2. **Перенесення політики з `<meta>` у заголовок HTTP `Content-Security-Policy`:** на GitHub Pages неможливо налаштовувати власні HTTP-заголовки відповіді, тому `<meta http-equiv="Content-Security-Policy">` є єдиним доступним способом доставки політики на цьому хостингу.

## 6. Відомі обмеження

- **Обмеження GitHub Pages щодо HTTP-заголовків:** статичний хостинг GitHub Pages не дозволяє задавати власні HTTP-заголовки відповіді, тому CSP передається через `<meta http-equiv="Content-Security-Policy">`. У такому режимі не працює директива `frame-ancestors` (захист від clickjacking через вбудовування в `<iframe>`) та механізми звітування `report-uri` / `report-to`.
- **Обмеження навчального бекенда `json-server`:** локальний `json-server` не виконує серверної валідації, санітизації чи авторизації, тому будь-який `POST`/`PATCH` може записати довільні рядки в `api/db.json`. Клієнтський код трактує всі дані з API як недовірені.
- **Секрети та `localStorage`:** у клієнтському коді та `localStorage` не зберігаються паролі, токени чи ключі API; зберігаються лише користувацькі налаштування (вибране, тема, особисті статуси ігор).
