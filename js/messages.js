export function getNativeMessage(field) {
    const { validity } = field;
    if (validity.valueMissing) {
        if (field.dataset.requiredMessage) {
            return field.dataset.requiredMessage;
        }
        if (field instanceof HTMLInputElement && field.type === 'checkbox') {
            return 'Позначте цей прапорець для продовження';
        }
        if (field instanceof HTMLSelectElement) {
            return 'Оберіть значення зі списку';
        }
        return 'Заповніть це поле';
    }
    if (validity.typeMismatch && field instanceof HTMLInputElement) {
        if (field.type === 'email') {
            return 'Введіть адресу електронної пошти у форматі name@example.com';
        }
        if (field.type === 'url') {
            return 'Введіть коректне посилання, що починається з https://';
        }
        return 'Введіть значення у правильному форматі';
    }
    if (validity.patternMismatch) {
        return (field.dataset.patternMessage ||
            'Значення не відповідає очікуваному формату');
    }
    if (validity.tooShort && !(field instanceof HTMLSelectElement)) {
        return `Введіть щонайменше ${field.minLength} символів (зараз ${field.value.length})`;
    }
    if (validity.tooLong && !(field instanceof HTMLSelectElement)) {
        return `Введіть не більше ${field.maxLength} символів (зараз ${field.value.length})`;
    }
    if (validity.rangeUnderflow && field instanceof HTMLInputElement) {
        return field.type === 'date'
            ? `Дата має бути не раніше ${field.min}`
            : `Значення має бути не менше ${field.min}`;
    }
    if (validity.rangeOverflow && field instanceof HTMLInputElement) {
        return field.type === 'date'
            ? `Дата має бути не пізніше ${field.max}`
            : `Значення має бути не більше ${field.max}`;
    }
    if (validity.stepMismatch && field instanceof HTMLInputElement) {
        return `Значення має відповідати кроку ${field.step}`;
    }
    if (validity.badInput) {
        return field instanceof HTMLInputElement && field.type === 'number'
            ? 'Введіть коректне число'
            : 'Введіть коректне значення';
    }
    return '';
}
//# sourceMappingURL=messages.js.map