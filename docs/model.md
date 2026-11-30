# Словник полів моделі каталогу (VideoGame)

| Поле (`name` / ключ) | Тип даних | Опис та обмеження |
| :--- | :--- | :--- |
| `id` | `string` | Унікальний ідентифікатор гри для `data-id` і параметра URL `?id=...` |
| `title` | `string` | Назва відеогри (`required`, `minlength="2"`, `maxlength="100"`) |
| `gameCode` | `string` | Код запису (`required`, `pattern="[A-Z]{2,4}-[0-9]{3}"`) |
| `category` | `string` | Код жанру: `arpg`, `rpg`, `strategy`, `shooter`, `moba` |
| `platform` | `string` | Код основної платформи (`pc-windows`, `ps5` тощо) |
| `playtimeHours` | `number` | Орієнтовний час проходження в годинах (`1..2000`) |
| `price` *(ЛР № 8)* | `number` | Ціна гри в гривнях (`0` для безкоштовних); форматується через `Intl.NumberFormat` |
| `releaseDate` | `string` | Дата релізу у форматі `YYYY-MM-DD`; форматується через `Intl.DateTimeFormat` (`UTC`) |
| `coverImage` | `string` | Відносний шлях до зображення обкладинки |
| `imageAlt` *(ЛР № 8)* | `string` | Альтернативний текст, що описує зміст зображення обкладинки |
| `developer` *(ЛР № 8)* | `string` | Студія-розробник гри |
| `description` | `string` | Опис гри (`10..500` символів) |
| `isCompleted` | `boolean` | Ознака проходження (`true` - «Пройдено», `false` - «У процесі») |
| `isAvailable` *(ЛР № 8)* | `boolean` | Наявність у колекції (`false` - стан «Недоступно», `data-available="false"`) |
| `requirements` *(ЛР № 8)* | `Array<Object>` | Системні вимоги: `{ parameter, minimum, recommended }` |