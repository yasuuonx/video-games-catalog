# Video Games Catalog - Лабораторна робота № 12

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Типізація роботи з DOM і подіями: завершення переведення проєкту на TypeScript  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  

## Результат повної міграції на TypeScript (ЛР № 12)
- Усі 27 модулів у `src/` переведено на `.ts` без `any`, `as` (крім `as const`), `!`, `@ts-ignore` та узагальненого `querySelector<T>()`.
- У `tsconfig.json` вилучено `allowJs` і `checkJs`, увімкнено `noEmitOnError: true`; каталог `js/` перезібрано з нуля (27 модулів `.js` та `.js.map`).
- Додано `src/guards.ts`, `src/form-values.ts`, `src/form-fields.ts`; типізовано `requireElement`, клонування шаблону через `document.importNode`, делегування подій із новою дією картки `mark-completed`, розбір форми через `ParseResult` та всі 5 точок входу сторінок.