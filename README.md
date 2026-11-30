# Video Games Catalog - Лабораторна робота № 9

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Обробка колекцій та маніпуляції DOM: пошук, фільтрація, сортування та статистика каталогу  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  

## Нові та оновлені модулі у ЛР № 9
- `js/data.js` - розширено до 16 відеоігор (включно з назвами на «Г, Ґ, Д, Е, Є, Ж, І, Ї», однаковими значеннями часу проходження та порожньою категорією `simulator`).
- `js/collection.js` - чисті функції `normalize`, `filterByQuery`, `filterByCategory`, `filterByCompleted`, `COMPARATORS` з `Intl.Collator('uk-UA')`, `applyFilters` (`toSorted`), `calculateStats` (`reduce`), `countByCategory`, `countByPlatform`.
- `js/filters.js` - `DEFAULT_STATE`, зчитування `FormData`, відновлення стану з URL і синхронізація через `history.replaceState`.
- `js/debounce.js` - відкладена обробка введення пошуку (250 мс) на замиканні.
- `js/highlight.js` - безпечне виділення збігів у назвах елементом `<mark>` без `innerHTML`.
- `js/stats.js` - рендер панелі статистики `<dl>` для відібраних позицій.
- `js/catalog.js`, `js/card.js`, `js/main.js` - контекстний порожній стан із кнопкою скидання, підсвічування назв та єдиний потік оновлення інтерфейсу.