import { normalize } from './collection.js';
export function validateTrimmedLength(min, max) {
    return function checkTrimmedLength(value) {
        const trimmed = String(value ?? '').trim();
        if (trimmed.length < min) {
            return `Введіть щонайменше ${min} символів без урахування пробілів на краях`;
        }
        if (max !== undefined && trimmed.length > max) {
            return `Введіть не більше ${max} символів без урахування пробілів на краях`;
        }
        return '';
    };
}
export function validateTitleUnique(value, context) {
    const needle = normalize(value);
    if (needle === '') {
        return '';
    }
    const items = context.items ?? [];
    const duplicate = items.some((item) => item.id !== context.currentId && normalize(item.title) === needle);
    return duplicate ? 'Гра з такою назвою вже існує в каталозі' : '';
}
export function validateNotInFuture(value, context) {
    if (!value || !context.today) {
        return '';
    }
    return value > context.today
        ? `Дата виходу не може бути пізніше сьогоднішньої (${context.today})`
        : '';
}
export function validatePlatformsGroup(selectedPlatforms) {
    return Array.isArray(selectedPlatforms) && selectedPlatforms.length > 0
        ? ''
        : 'Оберіть щонайменше одну платформу зі списку';
}
export function validatePrimaryPlatform(value, context) {
    const selected = context.values?.platforms ?? [];
    if (!value || selected.length === 0) {
        return '';
    }
    return selected.includes(value)
        ? ''
        : 'Основна платформа має входити до позначених доступних платформ гри';
}
export function validatePlayedPlatform(value, context) {
    const needle = normalize(value);
    if (needle === '') {
        return '';
    }
    const allowedLabels = context.allowedPlatformLabels ?? [];
    if (allowedLabels.length === 0) {
        return '';
    }
    const matches = allowedLabels.some((label) => normalize(label) === needle);
    return matches
        ? ''
        : `Оберіть платформу серед підтримуваних для цієї гри: ${allowedLabels.join(', ')}`;
}
export const ADMIN_RULES = {
    title: [validateTrimmedLength(2, 100), validateTitleUnique],
    platform: [validatePrimaryPlatform],
    releaseDate: [validateNotInFuture],
    description: [validateTrimmedLength(10, 500)],
};
export const FEEDBACK_RULES = {
    reviewerName: [validateTrimmedLength(2, 60)],
    playedPlatform: [validatePlayedPlatform],
    comment: [validateTrimmedLength(10, 500)],
};
//# sourceMappingURL=validators.js.map