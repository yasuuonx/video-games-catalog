# Video Games Catalog - Лабораторна робота № 17

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Доступність, SEO та продуктивність: аудит інтерфейсу й усунення зауважень  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  
**Опублікована сторінка:** https://yasuuonx.github.io/video-games-catalog/

## Результат аудиту та виправлень (ЛР № 17)
- Виконано початковий і повторний аудит у **Lighthouse 13.9.1** (Mobile) для `index.html?source=mock` (медіана 3 запусків), `details.html?id=game-poe2&source=mock` та `admin.html?source=mock`; звіти збережено у `docs/audit/` (`before-*`, `after-*`) і зведено в журналі `docs/audit/issues.md`.
- **Доступність (WCAG 2.2 AA):** додано `skip-link` на всі 5 сторінок, унікальні `aria-label` для посилань «Детальніше про …» і значків платформ «Платформа: …», не-кольорові маркери (`✓`, підкреслення, `⚠`) для активного чипа, кнопок `aria-pressed="true"` і помилок форм (ахроматопсія).
- **SEO та структуровані дані:** додано `favicon.svg`, `images/og-cover.webp` (1200×630), `canonical`, Open Graph (`og:*`), `robots.txt`, `sitemap.xml` (19 URL), статичний JSON-LD (`CollectionPage` / `ItemList` з 3 іграми `VideoGame`) на `index.html` та модуль `src/seo.ts` (`updatePageMeta`, `updateGameJsonLd` через `JSON.stringify`) для динамічної сторінки деталей.
- **Продуктивність (Core Web Vitals):** перші 2 видимі картки каталогу отримують `loading="eager"` і `fetchpriority="high"`; зарезервовано висоту для асинхронного рендеру на `details.html`, що знизило `CLS` з `0.434` до `0` і підняло оцінку `Performance` з `81` до `100`.
