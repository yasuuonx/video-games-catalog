# Video Games Catalog - Лабораторна робота № 14

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Читання даних з REST API: fetch, стани завантаження, обробка помилок і повторна спроба  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  

## Результат інтеграції з REST API (ЛР № 14)
- Встановлено `json-server` (`1.0.0-beta.15`, фіксована версія у `package.json`), додано сценарій `npm run api` та експортовано колекції `games` (16 ігор) і `reviews` (8 відгуків) у `api/db.json`.
- Реалізовано клієнт REST API `createHttpService` (`src/http-service.ts`) на основі `fetch` із побудовою адрес через `URL`, серверним пошуком `_where` (`or` + `contains` за `title` і `description`), читанням відповіді через `response.text()` і суворим розбором JSON (`parseJsonList` / `parseJsonOne`), а також перетворенням помилок у `NetworkError`, `HttpError`, `NotFoundError` та `ParseError`.
- Додано автоматичну повторну спробу з експоненційною затримкою та jitter (`src/retry.ts`: 3 спроби, базова затримка 500 мс, тайм-аут `5000 мс` на кожну спробу).
- Реалізовано розрізнювані стани інтерфейсу (`src/load-state.ts`, `src/catalog-view.ts`, `src/details-view.ts`): 6 скелетних карток із підтримкою `prefers-reduced-motion: reduce`, порожній стан із текстом запиту та скиданням фільтрів, стан «Позицію не знайдено» без кнопки повтору та блок помилки `role="alert"` із кнопкою «Спробувати ще раз».
- Додано автоматичний вибір джерела даних (`src/config.ts`, `src/create-service.ts`): `api` для `localhost` / `127.0.0.1`, `mock` для GitHub Pages, із можливістю ручного перевизначення через `?source=api` або `?source=mock`.
