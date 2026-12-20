# Video Games Catalog - Лабораторна робота № 15

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Повний CRUD із сервером: створення, редагування й видалення, серверні пошук, фільтрація та пагінація  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  

## Результат реалізації повного CRUD та серверної пагінації (ЛР № 15)
- Додано файл початкових даних `api/db.seed.json` (16 ігор і 8 відгуків), вилучено робочий `api/db.json` з відстеження Git через `.gitignore` та додано сценарій відновлення даних `npm run api:reset`.
- Розширено інтерфейс `GameService` (`src/game-service.ts`), клієнт REST API (`src/http-service.ts`) та імітацію в пам'яті (`src/mock-service.ts`) методами `getPage`, `createItem` (`POST` без `id`), `updateItem` (`PATCH` лише змінених полів) і `deleteItem` (`DELETE` без тіла).
- Перенесено пошук (`title`, `description`), фільтр за жанром (`category`) в один `_where`, сортування (`_sort`) і пагінацію (`_page`, `_per_page=6`) на сервер (`src/catalog-query.ts`, `src/paginate.ts`, `src/parse.ts`).
- Реалізовано доступну пагінацію (`src/pagination-view.ts`: `<nav>`, справжні посилання, `aria-current="page"`, фокус на заголовок каталогу) та синхронізацію стану каталогу з History API (`pushState`, `replaceState`, `popstate`).
- Реалізовано сторінки створення (`src/create-page.ts`), редагування з обчисленням різниці (`src/item-diff.ts`, `src/edit-page.ts`), видалення з підтвердженням у нативному `<dialog>` (`details.html`, `src/details.ts`, `src/details-page.ts`) та безпечний показ повідомлень `notice` (`src/notice.ts`).
