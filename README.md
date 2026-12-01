# Video Games Catalog - Лабораторна робота № 10

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Валідація даних користувача засобами JavaScript  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  

## Нові та оновлені модулі у ЛР № 10
- `docs/model.md` - оновлений словник моделі з вбудованими обмеженнями HTML і власними правилами JS для кожного поля.
- `js/messages.js` - локалізовані українські повідомлення для всіх властивостей `ValidityState`, сформовані з атрибутів поля.
- `js/validators.js` - чисті правила валідації: `validateTrimmedLength`, `validateTitleUnique`, `validateNotInFuture`, `validatePlatformsGroup`, `validatePrimaryPlatform`, `validatePlayedPlatform`.
- `js/form-validation.js` - `validateField` (`setCustomValidity`), доступний показ помилок (`aria-describedby`, `aria-invalid`), делегована перевірка «пізно повідомити, швидко зняти», зведення помилок із фокусом (`tabindex="-1"`).
- `js/form-data.js` - нормалізація та перетворення `formDataToItem`, заповнення форми редагування `fillForm`.
- `js/admin-page.js`, `js/admin-edit-page.js`, `js/feedback.js` - точки входу форм додавання, редагування та відгуку.