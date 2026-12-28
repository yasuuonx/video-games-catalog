# Словник полів моделі каталогу (VideoGame)

| Поле (`name` / ключ) | Тип TypeScript           | Вбудовані обмеження HTML5                                         | Власні правила JS та нормалізація                                                      |
| :------------------- | :----------------------- | :---------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| `id`                 | `readonly string`        | `type="hidden"`                                                   | Існуючий `id` при редагуванні або `crypto.randomUUID()` при додаванні                  |
| `title`              | `string`                 | `required`, `minlength="2"`, `maxlength="100"`                    | `validateTrimmedLength(2, 100)`, `validateTitleUnique` (з `normalize` і `currentId`)   |
| `gameCode`           | `string`                 | `required`, `pattern="[A-Z]{2,4}-[0-9]{3}"`                       | Повідомлення з `data-pattern-message`, верхній регістр                                 |
| `category`           | `Category`               | `required` (`select`)                                             | Значення з `CATEGORIES` (`arpg`, `rpg`, `strategy`, `shooter`, `moba`, `simulator`)    |
| `platform`           | `Platform`               | Формується з `platforms[0]`                                       | Основна платформа гри з переліку `PLATFORMS`                                           |
| `platforms`          | `readonly Platform[]`    | Група `checkbox` (`name="platforms"`)                             | `validatePlatformsRequired` (щонайменше 1 платформа)                                   |
| `playtimeHours`      | `number \| null`         | `type="number"`, `min="1"`, `max="2000"`, `step="1"`              | `null` для ігор без фіксованої кампанії, інакше `Number`                               |
| `price`              | `number \| null`         | `type="number"`, `min="0"`, `max="10000"`, `step="0.01"`          | Порожнє значення -> `null` (не `0`), `0` -> безкоштовно                                |
| `releaseDate`        | `string`                 | `type="date"`, `required`, `min="1980-01-01"`, `max="2027-12-31"` | `validateReleaseDate`: рік не пізніше наступного; для пройденої гри - не в майбутньому |
| `coverImage`         | `string`                 | Файл обкладинки необов'язковий                                    | Відносний шлях до зображення                                                           |
| `imageAlt`           | `string`                 | -                                                                 | Альтернативний текст, що описує зображення обкладинки                                  |
| `developer`          | `string`                 | `maxlength="80"`                                                  | Нормалізація пробілів                                                                  |
| `description`        | `string`                 | `required`, `minlength="10"`, `maxlength="500"`                   | `validateTrimmedLength(10, 500)`                                                       |
| `isCompleted`        | `boolean`                | `type="checkbox"`                                                 | `formData.has('isCompleted')`; зміна перевіряє `releaseDate`                           |
| `isAvailable`        | `boolean`                | `type="checkbox"`                                                 | `formData.has('isAvailable')`                                                          |
| `requirements`       | `readonly Requirement[]` | -                                                                 | Масив `{ parameter: string; minimum: string; recommended: string }`                    |
