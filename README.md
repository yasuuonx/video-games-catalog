# Video Games Catalog - Лабораторна робота № 18

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Візуальні ефекти та стани інтерфейсу: переходи, анімації появи, скелетони, наведення й фокус, зменшений рух  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  
**Опублікована сторінка:** https://yasuuonx.github.io/video-games-catalog/

## Результат впровадження станів, анімацій та View Transitions (ЛР № 18)

- Додано токени руху в `:root` (`--duration-fast`, `--duration-normal`, `--duration-slow`, `--ease-out`, `--ease-in-out`, `--stagger-step`) із єдиним обнуленням у `@media (prefers-reduced-motion: reduce)`.
- Оформлено стани всіх інтерактивних елементів через ARIA-селектори (`[aria-pressed="true"]`, `[aria-current="page"]`, `[aria-expanded="true"]`, `[aria-busy="true"]`, `:user-invalid`, `:active`, `:disabled`, `:focus-within` / `:has(:focus-visible)`) з явними переходами без `transition: all`.
- Додано поступову появу карток (`@keyframes card-in` з `--index` до 8 у `createCard`) і композитну анімацію блиску скелетона через `::after` + `translate` (0 некомпозитних анімацій у Lighthouse).
- Анімовано появу й зникнення `<dialog>`, `.site-nav[popover]` та блоків стану з `[hidden]` через `@starting-style` і `allow-discrete`.
- Створено модуль `src/motion.ts` (`prefersReducedMotion`, `canUseViewTransitions`, `updateWithTransition`, `formatTransitionName`, `setTransitionName`), підключено View Transitions для оновлення каталогу (`match-element`) та крос-документний перехід (`@view-transition { navigation: auto; }`) зі спільною обкладинкою гри між каталогом і сторінкою деталей.
