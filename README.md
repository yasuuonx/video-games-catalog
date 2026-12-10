# Video Games Catalog - Лабораторна робота № 11

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Переведення клієнтського коду на TypeScript: компілятор, модель даних і чисті функції  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  

## Структура проєкту у ЛР № 11
- `package.json`, `tsconfig.json` - npm-проєкт із `typescript` (`devDependencies`), суворим режимом (`strict`, `noUncheckedIndexedAccess`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `sourceMap`) та підтримкою змішаної міграції (`allowJs: true`, `checkJs: false`).
- `src/types/game.ts`, `src/types/filter-state.ts`, `src/types/validation.ts` - переліки `CATEGORIES`, `PLATFORMS`, `SORT_KEYS` (`as const`), інтерфейси `Requirement`, `VideoGame`, `FilterState`, `ValidationContext` і похідний тип `NewVideoGame = Omit<VideoGame, 'id'>`.
- `src/data.ts`, `src/format.ts`, `src/collection.ts`, `src/debounce.ts`, `src/validators.ts` - чисті модулі, переведені на TypeScript.
- `src/*.js` - модулі DOM і точки входу (залишаються на JS до ЛР № 12).
- `js/` - скомпільований результат `npm run build` із картами коду `.js.map` (тимчасово зберігається в репозиторії для роботи GitHub Pages).