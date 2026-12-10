export function normalizeSpaces(text) {
    return String(text ?? '').trim().replace(/\s+/g, ' ');
}
export function getTodayIsoDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
export function formDataToItem(formData, existingItem = null) {
    const rawPrice = String(formData.get('price') ?? '').trim();
    const rawId = String(formData.get('id') ?? '').trim();
    const selectedPlatforms = formData.getAll('platforms').map(String);
    const primaryPlatform = String(formData.get('platform') ?? '');
    const title = normalizeSpaces(formData.get('title'));
    return {
        id: rawId ||
            existingItem?.id ||
            (typeof crypto !== 'undefined' && crypto.randomUUID
                ? crypto.randomUUID()
                : `game-${Date.now()}`),
        title,
        gameCode: normalizeSpaces(formData.get('gameCode')).toUpperCase(),
        category: String(formData.get('category') ?? ''),
        platform: primaryPlatform,
        platforms: selectedPlatforms.length > 0 ? selectedPlatforms : [primaryPlatform],
        playtimeHours: Number(formData.get('playtimeHours')),
        price: rawPrice === '' ? null : Number(rawPrice),
        releaseDate: String(formData.get('releaseDate') ?? ''),
        coverImage: existingItem?.coverImage ?? './assets/img/poe2-800.jpg',
        imageAlt: existingItem?.imageAlt ?? `Обкладинка гри ${title}`,
        developer: normalizeSpaces(formData.get('developer')) || 'Незалежна студія',
        description: normalizeSpaces(formData.get('description')),
        isCompleted: formData.has('isCompleted'),
        isAvailable: formData.has('isAvailable'),
        requirements: existingItem?.requirements ?? [],
    };
}
export function fillForm(form, item) {
    const simpleFields = [
        'id',
        'title',
        'gameCode',
        'category',
        'platform',
        'playtimeHours',
        'price',
        'releaseDate',
        'developer',
        'description',
    ];
    for (const name of simpleFields) {
        const field = form.elements.namedItem(name);
        if (field && 'value' in field) {
            field.value = item[name] === null || item[name] === undefined ? '' : String(item[name]);
        }
    }
    const completedField = form.elements.namedItem('isCompleted');
    if (completedField) {
        completedField.checked = Boolean(item.isCompleted);
    }
    const availableField = form.elements.namedItem('isAvailable');
    if (availableField) {
        availableField.checked = Boolean(item.isAvailable);
    }
    const itemPlatforms = item.platforms ?? (item.platform ? [item.platform] : []);
    const platformBoxes = form.querySelectorAll('input[type="checkbox"][name="platforms"]');
    for (const box of platformBoxes) {
        box.checked = itemPlatforms.includes(box.value);
    }
}
//# sourceMappingURL=form-data.js.map