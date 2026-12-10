import { CATEGORY_LABELS, PLATFORM_LABELS } from './data.js';
import { formatDate, formatHours, formatPrice } from './format.js';
const TOC_LINKS = [
    ['#characteristics', 'Основні характеристики'],
    ['#overview', 'Огляд гри'],
    ['#requirements', 'Системні вимоги'],
    ['#review', 'Відгук'],
];
export function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
function createCharacteristicRow(label, contentNode) {
    const row = document.createElement('div');
    row.className = 'details-list__row';
    const dt = document.createElement('dt');
    dt.className = 'details-list__term';
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.className = 'details-list__value';
    dd.append(contentNode);
    row.append(dt, dd);
    return row;
}
function createRequirementsTable(requirements) {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    const table = document.createElement('table');
    table.className = 'data-table';
    const caption = document.createElement('caption');
    caption.className = 'data-table__caption';
    caption.textContent = 'Мінімальні та рекомендовані системні вимоги';
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    for (const heading of ['Параметр', 'Мінімальні', 'Рекомендовані']) {
        const th = document.createElement('th');
        th.className = 'data-table__head-cell';
        th.scope = 'col';
        th.textContent = heading;
        headRow.append(th);
    }
    thead.append(headRow);
    const tbody = document.createElement('tbody');
    for (const req of requirements) {
        const tr = document.createElement('tr');
        const th = document.createElement('th');
        th.className = 'data-table__row-head';
        th.scope = 'row';
        th.textContent = req.parameter;
        const tdMin = document.createElement('td');
        tdMin.className = 'data-table__cell';
        tdMin.textContent = req.minimum;
        const tdRec = document.createElement('td');
        tdRec.className = 'data-table__cell';
        tdRec.textContent = req.recommended;
        tr.append(th, tdMin, tdRec);
        tbody.append(tr);
    }
    table.append(caption, thead, tbody);
    wrap.append(table);
    return wrap;
}
export function renderDetails(item, container) {
    const heading = document.createElement('h1');
    heading.className = 'details-grid__full';
    heading.textContent = item.title;
    const toc = document.createElement('nav');
    toc.className = 'page-toc details-grid__full';
    toc.setAttribute('aria-label', 'На цій сторінці');
    const tocTitle = document.createElement('p');
    tocTitle.className = 'page-toc__title';
    tocTitle.textContent = 'На цій сторінці:';
    const tocList = document.createElement('ul');
    tocList.className = 'page-toc__list';
    for (const [href, text] of TOC_LINKS) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = href;
        a.textContent = text;
        li.append(a);
        tocList.append(li);
    }
    toc.append(tocTitle, tocList);
    const figure = document.createElement('figure');
    figure.className = 'game-hero details-grid__media';
    const img = document.createElement('img');
    img.className = 'game-hero__image';
    img.src = item.coverImage;
    img.alt = item.imageAlt;
    img.width = 800;
    img.height = 450;
    const figcaption = document.createElement('figcaption');
    figcaption.className = 'game-hero__caption';
    figcaption.textContent = item.imageAlt;
    figure.append(img, figcaption);
    const charSection = document.createElement('section');
    charSection.id = 'characteristics';
    charSection.className = 'page-section details-grid__info';
    charSection.setAttribute('aria-labelledby', 'characteristics-heading');
    const charHeading = document.createElement('h2');
    charHeading.id = 'characteristics-heading';
    charHeading.textContent = 'Основні характеристики';
    const dl = document.createElement('dl');
    dl.className = 'details-list';
    const catBadge = document.createElement('span');
    catBadge.className = 'badge';
    catBadge.dataset.category = item.category;
    catBadge.textContent = CATEGORY_LABELS[item.category];
    const platBadge = document.createElement('span');
    platBadge.className = 'badge badge--platform';
    platBadge.dataset.platform = item.platform;
    platBadge.textContent = PLATFORM_LABELS[item.platform];
    const dateEl = document.createElement('time');
    dateEl.dateTime = item.releaseDate;
    dateEl.textContent = formatDate(item.releaseDate);
    const priceEl = document.createElement('data');
    priceEl.className = 'card__metric';
    priceEl.value = item.price === null ? '' : String(item.price);
    priceEl.textContent = formatPrice(item.price);
    const hoursEl = document.createElement('data');
    hoursEl.className = 'card__metric';
    hoursEl.value = item.playtimeHours === null ? '' : String(item.playtimeHours);
    hoursEl.textContent = formatHours(item.playtimeHours);
    const statusBadge = document.createElement('span');
    statusBadge.className = 'badge';
    if (!item.isAvailable) {
        statusBadge.dataset.status = 'unavailable';
        statusBadge.textContent = 'Недоступно';
    }
    else if (item.isCompleted) {
        statusBadge.dataset.status = 'completed';
        statusBadge.textContent = 'Пройдено';
    }
    else {
        statusBadge.dataset.status = 'in-progress';
        statusBadge.textContent = 'У процесі';
    }
    dl.append(createCharacteristicRow('Код у каталозі', document.createTextNode(item.gameCode)), createCharacteristicRow('Жанр (категорія)', catBadge), createCharacteristicRow('Платформа', platBadge), createCharacteristicRow('Дата виходу', dateEl), createCharacteristicRow('Ціна', priceEl), createCharacteristicRow('Час проходження', hoursEl), createCharacteristicRow('Статус', statusBadge), createCharacteristicRow('Розробник', document.createTextNode(item.developer)));
    charSection.append(charHeading, dl);
    const overviewSection = document.createElement('section');
    overviewSection.id = 'overview';
    overviewSection.className = 'page-section text-measure details-grid__full';
    overviewSection.setAttribute('aria-labelledby', 'overview-heading');
    const overviewHeading = document.createElement('h2');
    overviewHeading.id = 'overview-heading';
    overviewHeading.textContent = 'Огляд гри';
    const overviewText = document.createElement('p');
    overviewText.textContent = item.description;
    overviewSection.append(overviewHeading, overviewText);
    const reqSection = document.createElement('section');
    reqSection.id = 'requirements';
    reqSection.className = 'page-section details-grid__full';
    reqSection.setAttribute('aria-labelledby', 'requirements-heading');
    const reqHeading = document.createElement('h2');
    reqHeading.id = 'requirements-heading';
    reqHeading.textContent = 'Системні вимоги';
    reqSection.append(reqHeading, createRequirementsTable(item.requirements));
    container.replaceChildren(heading, toc, figure, charSection, overviewSection, reqSection);
}
export function renderNotFound(requestedId, container) {
    const box = document.createElement('section');
    box.className = 'not-found details-grid__full';
    const heading = document.createElement('h1');
    heading.textContent = 'Позицію не знайдено';
    const text = document.createElement('p');
    text.textContent = requestedId
        ? `Гру з ідентифікатором «${requestedId}» не знайдено в каталозі. Перевірте адресу або поверніться до списку ігор.`
        : 'Ідентифікатор гри не вказано в адресному рядку. Оберіть гру в каталозі.';
    const backParagraph = document.createElement('p');
    const backLink = document.createElement('a');
    backLink.className = 'button button--primary';
    backLink.href = './index.html';
    backLink.textContent = 'Повернутися до каталогу';
    backParagraph.append(backLink);
    box.append(heading, text, backParagraph);
    container.replaceChildren(box);
}
export function renderDetailsResult(result, container, breadcrumb, reviewSection) {
    switch (result.status) {
        case 'found':
            renderDetails(result.item, container);
            reviewSection.hidden = false;
            document.title = `${result.item.title} - Video Games Catalog`;
            breadcrumb.textContent = result.item.title;
            break;
        case 'not-found':
            renderNotFound(result.id, container);
            reviewSection.hidden = true;
            document.title = 'Позицію не знайдено - Video Games Catalog';
            breadcrumb.textContent = 'Позицію не знайдено';
            break;
        default: {
            const unreachable = result;
            throw new Error(`Невідомий статус пошуку ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=details.js.map