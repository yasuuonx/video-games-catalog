# Video Games Catalog - Лабораторна робота № 13

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Асинхронний сервіс даних: проміси, async/await, скасування та обробка помилок  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  

## Результат впровадження асинхронного сервісу даних (ЛР № 13)
- Додано інтерфейс `GameService` (`src/game-service.ts`), імітацію сервісу (`src/mock-service.ts`), відгуки гравців (`src/types/review.ts`, `src/reviews-data.ts`), класи помилок (`src/errors.ts`), скасовувану затримку (`src/delay.ts`), парсери JSON (`src/parse.ts`), помічники скасування й тайм-ауту (`src/latest-request.ts`) та асинхронний завантажувач деталей (`src/details-loader.ts`).
- Каталог (`index.html`, `src/catalog.ts`, `src/main.ts`) завантажує ігри через `GameService` зі станами завантаження (`role="status"`, `aria-busy="true"`), обробкою збоїв і тайм-ауту (5 с) та скасуванням застарілих запитів пошуку через `createLatestRequest`.
- Сторінка деталей (`details.html`, `src/details.ts`, `src/details-page.ts`) паралельно завантажує гру й відгуки гравців через `Promise.allSettled`, а після отримання гри виконує залежний запит схожих ігор за спільними платформами (`getItemsByPlatforms`, до 3 карток через `createCard`).
- Підтримано параметри налагодження в адресному рядку: `?delay=<мс>` та `?failureRate=<0..1>`.
- Усі 36 модулів у `src/` зібрано у чистий каталог `js/` без `any`, `as` (крім `as const`), `!` та `@ts-ignore`.
