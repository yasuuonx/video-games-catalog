import { getNativeMessage } from './messages.js';
export function validateField(field, rules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const message = rule(field.value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
export function showFieldError(field, message, form) {
    const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
    if (errorEl !== null) {
        errorEl.textContent = message;
    }
    field.setAttribute('aria-invalid', 'true');
}
export function clearFieldError(field, form) {
    const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
    if (errorEl !== null) {
        errorEl.textContent = '';
    }
    field.removeAttribute('aria-invalid');
}
export function showGroupError(groupName, message, form) {
    const errorEl = form.querySelector(`[data-error-for="${groupName}"]`);
    if (errorEl !== null) {
        errorEl.textContent = message;
    }
    const fieldset = form.querySelector(`[data-group="${groupName}"]`);
    if (fieldset !== null) {
        fieldset.setAttribute('aria-invalid', 'true');
    }
}
export function clearGroupError(groupName, form) {
    const errorEl = form.querySelector(`[data-error-for="${groupName}"]`);
    if (errorEl !== null) {
        errorEl.textContent = '';
    }
    const fieldset = form.querySelector(`[data-group="${groupName}"]`);
    if (fieldset !== null) {
        fieldset.removeAttribute('aria-invalid');
    }
}
export function renderErrorSummary(errors, summaryEl) {
    if (errors.length === 0) {
        clearErrorSummary(summaryEl);
        return;
    }
    const heading = document.createElement('h3');
    heading.className = 'error-summary__title';
    heading.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.className = 'error-summary__list';
    for (const err of errors) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${err.targetId}`;
        link.textContent = err.label
            ? `${err.label}: ${err.message}`
            : err.message;
        li.append(link);
        list.append(li);
    }
    summaryEl.replaceChildren(heading, list);
    summaryEl.hidden = false;
    summaryEl.focus();
}
export function clearErrorSummary(summaryEl) {
    summaryEl.replaceChildren();
    summaryEl.hidden = true;
}
function getFieldLabel(field, form) {
    if (field.id) {
        const label = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (label !== null) {
            return label.textContent.replace(/:$/, '').trim();
        }
    }
    return field.name;
}
export function validateForm(form, config, context) {
    const errors = [];
    const rules = config.rules ?? {};
    const groupValidators = config.groupValidators ?? {};
    const handledGroups = new Set();
    for (const field of Array.from(form.elements)) {
        if (!field.name ||
            field.disabled ||
            field.type === 'hidden' ||
            field.type === 'submit' ||
            field.type === 'reset' ||
            field.type === 'button') {
            continue;
        }
        if (field.type === 'radio') {
            if (handledGroups.has(field.name)) {
                continue;
            }
            handledGroups.add(field.name);
            const radios = Array.from(form.querySelectorAll(`input[type="radio"][name="${CSS.escape(field.name)}"]`));
            const checked = radios.find((r) => r.checked);
            const firstRadio = radios[0];
            if (!checked && firstRadio.required) {
                const message = firstRadio.dataset.requiredMessage || 'Оберіть один із варіантів';
                showGroupError(field.name, message, form);
                errors.push({
                    targetId: firstRadio.id,
                    label: firstRadio.dataset.groupLabel || field.name,
                    message,
                });
            }
            else {
                clearGroupError(field.name, form);
            }
            continue;
        }
        if (field.type === 'checkbox' && groupValidators[field.name]) {
            if (handledGroups.has(field.name)) {
                continue;
            }
            handledGroups.add(field.name);
            const checkboxes = Array.from(form.querySelectorAll(`input[type="checkbox"][name="${CSS.escape(field.name)}"]`));
            const selected = checkboxes.filter((c) => c.checked).map((c) => c.value);
            const message = groupValidators[field.name](selected, context);
            if (message !== '') {
                showGroupError(field.name, message, form);
                errors.push({
                    targetId: checkboxes[0].id,
                    label: checkboxes[0].dataset.groupLabel || field.name,
                    message,
                });
            }
            else {
                clearGroupError(field.name, form);
            }
            continue;
        }
        const message = validateField(field, rules, context);
        if (message !== '') {
            showFieldError(field, message, form);
            errors.push({
                targetId: field.id,
                label: getFieldLabel(field, form),
                message,
            });
        }
        else {
            clearFieldError(field, form);
        }
    }
    return errors;
}
export function attachFormValidation(form, summaryEl, config) {
    form.noValidate = true;
    const rules = config.rules ?? {};
    const groupValidators = config.groupValidators ?? {};
    const dependencies = config.dependencies ?? {};
    function getContext() {
        return config.buildContext(form);
    }
    function runSingleValidation(field) {
        if (!field || !field.name || field.type === 'hidden') {
            return;
        }
        if (field.type === 'radio') {
            const radios = Array.from(form.querySelectorAll(`input[type="radio"][name="${CSS.escape(field.name)}"]`));
            const checked = radios.some((r) => r.checked);
            if (checked) {
                clearGroupError(field.name, form);
            }
            else if (radios[0]?.required) {
                showGroupError(field.name, radios[0].dataset.requiredMessage || 'Оберіть один із варіантів', form);
            }
            return;
        }
        if (field.type === 'checkbox' && groupValidators[field.name]) {
            const checkboxes = Array.from(form.querySelectorAll(`input[type="checkbox"][name="${CSS.escape(field.name)}"]`));
            const selected = checkboxes.filter((c) => c.checked).map((c) => c.value);
            const message = groupValidators[field.name](selected, getContext());
            if (message !== '') {
                showGroupError(field.name, message, form);
            }
            else {
                clearGroupError(field.name, form);
            }
            return;
        }
        const message = validateField(field, rules, getContext());
        if (message !== '') {
            showFieldError(field, message, form);
        }
        else {
            clearFieldError(field, form);
        }
    }
    function revalidateDependents(sourceName) {
        const dependentNames = dependencies[sourceName] ?? [];
        for (const depName of dependentNames) {
            const depField = form.elements.namedItem(depName);
            if (depField instanceof Element && depField.getAttribute('aria-invalid') === 'true') {
                runSingleValidation(depField);
            }
        }
    }
    form.addEventListener('focusout', (event) => {
        const field = event.target;
        if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) {
            return;
        }
        if (field.type === 'checkbox' || field.type === 'radio') {
            return;
        }
        runSingleValidation(field);
        revalidateDependents(field.name);
    });
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
            return;
        }
        if (field.type === 'checkbox' || field.type === 'radio') {
            return;
        }
        if (field.getAttribute('aria-invalid') === 'true') {
            runSingleValidation(field);
        }
        revalidateDependents(field.name);
    });
    form.addEventListener('change', (event) => {
        const field = event.target;
        if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement)) {
            return;
        }
        if (field.tagName === 'SELECT' ||
            field.type === 'checkbox' ||
            field.type === 'radio' ||
            field.type === 'date') {
            runSingleValidation(field);
            revalidateDependents(field.name);
        }
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, config, getContext());
        if (errors.length > 0) {
            renderErrorSummary(errors, summaryEl);
            return;
        }
        clearErrorSummary(summaryEl);
        config.onValidSubmit(new FormData(form), form);
    });
    form.addEventListener('reset', (event) => {
        clearErrorSummary(summaryEl);
        for (const field of Array.from(form.elements)) {
            if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) {
                field.setCustomValidity('');
                clearFieldError(field, form);
            }
        }
        for (const groupEl of form.querySelectorAll('[data-group]')) {
            clearGroupError(groupEl.dataset.group, form);
        }
        if (config.onReset) {
            config.onReset(event, form);
        }
    });
}
//# sourceMappingURL=form-validation.js.map