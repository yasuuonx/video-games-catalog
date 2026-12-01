# Словник полів моделі каталогу (VideoGame) та правила валідації

| Поле (`name` / ключ) | Тип даних | Вбудовані обмеження HTML | Власні правила JS та перетворення |
| :--- | :--- | :--- | :--- |
| `id` | `string` | `input[type="hidden"]` | Генерується `crypto.randomUUID()` для нової гри; використовується як `currentId` при редагуванні |
| `title` | `string` | `required`, `minlength="2"`, `maxlength="100"` | `validateTrimmedLength(2, 100)`, `validateTitleUnique` (нормалізація, ігнорує `currentId`) |
| `gameCode` | `string` | `required`, `pattern="[A-Z]{2,4}-[0-9]{3}"` | Пояснення формату через `data-pattern-message`; нормалізація у верхній регістр |
| `category` | `string` | `required` (`<select>`) | Значення зі словника `CATEGORY_LABELS` |
| `platforms` *(ЛР № 10)* | `Array<string>` | Група прапорців у `<fieldset>` | `validatePlatformsGroup`: щонайменше одна платформа має бути обрана |
| `platform` | `string` | `required` (`<select>`) | `validatePrimaryPlatform` (залежне поле): має входити до обраних `platforms` |
| `playtimeHours` | `number` | `type="number"`, `required`, `min="1"`, `max="2000"`, `step="1"` | Повідомлення з атрибутів `min`/`max`/`step`; перетворення на `Number` |
| `price` | `number \| null` | `type="number"`, `min="0"`, `max="10000"`, `step="1"` | Необов'язкове поле: порожній рядок перетворюється на `null`, інакше `Number(value)` |
| `releaseDate` | `string` | `type="date"`, `required`, `min="1980-01-01"`, `max="2027-12-31"` | `validateNotInFuture(value, context)`: дата не пізніше `context.today` |
| `developer` | `string` | `maxlength="80"` | Необов'язкове поле: нормалізація пробілів, типово «Незалежна студія» |
| `description` | `string` | `required`, `minlength="10"`, `maxlength="500"` | `validateTrimmedLength(10, 500)`: текст із самих пробілів не проходить |
| `isCompleted` | `boolean` | `input[type="checkbox"]` | `formData.has('isCompleted')` (`false`, якщо не відмічено) |
| `isAvailable` | `boolean` | `input[type="checkbox"]` | `formData.has('isAvailable')` (`false`, якщо не відмічено) |
| `playedPlatform` *(Відгук)* | `string` | `required`, `list="platforms-datalist"` | `validatePlayedPlatform`: платформа має входити до `platforms` поточної гри |
| `rating` *(Відгук)* | `string` | `required` на групі `radio` | Повідомлення біля `<fieldset>`: «Оберіть оцінку гри від 1 до 5» |
| `rulesAccepted` *(Відгук)* | `boolean` | `required` на `checkbox` | `data-required-message` пояснює згоду з правилами публікації відгуку |