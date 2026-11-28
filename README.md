# Video Games Catalog - Лабораторна робота № 4

**Дисципліна:** Клієнтські технології вебпрограмування  
**Тема:** Вебформи та елементи керування  
**Виконавець:** Демченко Станіслав, група ІН 42/1  
**Репозиторій:** https://github.com/yasuuonx/video-games-catalog  

## Структура проєкту
- `index.html` - головна сторінка каталогу відеоігор.
- `details.html` - сторінка деталей гри з таблицею системних вимог та формою відгуку відвідувача.
- `about.html` - сторінка «Про проєкт» із медіавмістом та FAQ.
- `admin.html` - навчальна сторінка адміністрування з таблицею ігор та формою додавання.
- `admin-edit.html` - форма редагування обраної гри з початковими значеннями.
- `assets/img/` - зображення обкладинок ігор (JPG, WebP).
- `media/` - відео ігрового процесу (`mp4`, `webm`), постер та субтитри WebVTT.

## Словник полів моделі (VideoGame)
| Поле (`name`) | Тип даних | Елемент керування | Обмеження |
| :--- | :--- | :--- | :--- |
| `id` | `string` | `input[type="hidden"]` | Лише при редагуванні |
| `title` | `string` | `input[type="text"]` | `required`, `minlength="2"`, `maxlength="100"` |
| `gameCode` | `string` | `input[type="text"]` | `required`, `pattern="[A-Z]{2,4}-[0-9]{3}"` |
| `category` | `string` | `select` | `required`, порожній перший пункт |
| `platform` | `string` | `select` з `optgroup` | `required`, порожній перший пункт |
| `playtimeHours` | `number` | `input[type="number"]` | `required`, `min="1"`, `max="2000"`, `step="1"` |
| `releaseDate` | `string` | `input[type="date"]` | `required`, `min="1980-01-01"`, `max="2027-12-31"` |
| `coverImage` | `File` | `input[type="file"]` | `accept="image/jpeg,image/png,image/webp"` |
| `description` | `string` | `textarea` | `required`, `minlength="10"`, `maxlength="500"` |
| `isCompleted` | `boolean` | `input[type="checkbox"]` | `value="true"` |

## Виконані етапи
- **ЛР № 2:** семантична розмітка каталогу відеоігор.
- **ЛР № 3:** багатосторінкова структура, таблиці, медіа, `<details>`, навігація та доступність.
- **ЛР № 4:** вебформи адміністрування, редагування та відгуку, вбудована валідація HTML5, словник полів моделі.