const MESSAGES = {
    valueMissing: (field) => {
        if (field.dataset.requiredMessage) {
            return field.dataset.requiredMessage;
        }
        if (field.type === 'checkbox') {
            return 'Позначте цей прапорець для продовження';
        }
        if (field.tagName === 'SELECT') {
            return 'Оберіть значення зі списку';
        }
        return 'Заповніть це поле';
    },
    typeMismatch: (field) => {
        if (field.type === 'email') {
            return 'Введіть адресу електронної пошти у форматі name@example.com';
        }
        if (field.type === 'url') {
            return 'Введіть коректне посилання, що починається з https://';
        }
        return 'Введіть значення у правильному форматі';
    },
    patternMismatch: (field) => field.dataset.patternMessage || 'Значення не відповідає очікуваному формату',
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів (зараз ${field.value.length})`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів (зараз ${field.value.length})`,
    rangeUnderflow: (field) => field.type === 'date'
        ? `Дата має бути не раніше ${field.min}`
        : `Значення має бути не менше ${field.min}`,
    rangeOverflow: (field) => field.type === 'date'
        ? `Дата має бути не пізніше ${field.max}`
        : `Значення має бути не більше ${field.max}`,
    stepMismatch: (field) => `Значення має відповідати кроку ${field.step}`,
    badInput: (field) => field.type === 'number'
        ? 'Введіть коректне число'
        : 'Введіть коректне значення',
};
export function getNativeMessage(field) {
    const failedKey = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failedKey === undefined ? '' : MESSAGES[failedKey](field);
}
//# sourceMappingURL=messages.js.map