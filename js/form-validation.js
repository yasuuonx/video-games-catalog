import { getFields, isFormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
import { ADMIN_FIELD_RULES, FEEDBACK_FIELD_RULES } from './validators.js';
const ADMIN_RULE_MAP = new Map(Object.entries(ADMIN_FIELD_RULES));
const FEEDBACK_RULE_MAP = new Map(Object.entries(FEEDBACK_FIELD_RULES));
export function getRules(name) {
    return ADMIN_RULE_MAP.get(name) ?? [];
}
export function getFeedbackRules(name) {
    return FEEDBACK_RULE_MAP.get(name) ?? [];
}
export function validateField(field, getFieldRules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = getFieldRules(field.name);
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
    const errorEl = form.querySelector(`[data-error-for="${CSS.escape(field.name)}"]`);
    if (errorEl instanceof HTMLElement) {
        errorEl.textContent = message;
    }
    field.setAttribute('aria-invalid', 'true');
}
export function showFieldErrorByName(fieldName, message, form) {
    const control = form.elements.namedItem(fieldName);
    if (control instanceof Element && isFormField(control)) {
        showFieldError(control, message, form);
        return;
    }
    showGroupError(fieldName, message, form);
}
export function clearFieldError(field, form) {
    const errorEl = form.querySelector(`[data-error-for="${CSS.escape(field.name)}"]`);
    if (errorEl instanceof HTMLElement) {
        errorEl.textContent = '';
    }
    field.removeAttribute('aria-invalid');
}
export function showGroupError(groupName, message, form) {
    const errorEl = form.querySelector(`[data-error-for="${CSS.escape(groupName)}"]`);
    if (errorEl instanceof HTMLElement) {
        errorEl.textContent = message;
    }
    const fieldset = form.querySelector(`[data-group="${CSS.escape(groupName)}"]`);
    if (fieldset instanceof HTMLElement) {
        fieldset.setAttribute('aria-invalid', 'true');
    }
}
export function clearGroupError(groupName, form) {
    const errorEl = form.querySelector(`[data-error-for="${CSS.escape(groupName)}"]`);
    if (errorEl instanceof HTMLElement) {
        errorEl.textContent = '';
    }
    const fieldset = form.querySelector(`[data-group="${CSS.escape(groupName)}"]`);
    if (fieldset instanceof HTMLElement) {
        fieldset.removeAttribute('aria-invalid');
    }
}
export function clearErrorSummary(summaryEl) {
    summaryEl.replaceChildren();
    summaryEl.hidden = true;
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
function getFieldLabel(field, form) {
    if (field.id !== '') {
        const label = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (label instanceof HTMLLabelElement) {
            return (label.textContent ?? '').replace(/:$/, '').trim();
        }
    }
    return field.name;
}
function getNamedInputs(form, inputType, name) {
    return getFields(form).filter((field) => field instanceof HTMLInputElement &&
        field.type === inputType &&
        field.name === name);
}
export function validateForm(form, config, context) {
    const errors = [];
    const handledGroups = new Set();
    for (const field of getFields(form)) {
        if (field.name === '' || field.disabled) {
            continue;
        }
        if (field instanceof HTMLInputElement &&
            (field.type === 'hidden' ||
                field.type === 'submit' ||
                field.type === 'reset' ||
                field.type === 'button')) {
            continue;
        }
        if (field instanceof HTMLInputElement && field.type === 'radio') {
            if (handledGroups.has(field.name)) {
                continue;
            }
            handledGroups.add(field.name);
            const radios = getNamedInputs(form, 'radio', field.name);
            const firstRadio = radios[0];
            if (firstRadio === undefined) {
                continue;
            }
            const checked = radios.some((radio) => radio.checked);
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
        const groupValidator = config.groupValidators?.get(field.name);
        if (field instanceof HTMLInputElement &&
            field.type === 'checkbox' &&
            groupValidator !== undefined) {
            if (handledGroups.has(field.name)) {
                continue;
            }
            handledGroups.add(field.name);
            const checkboxes = getNamedInputs(form, 'checkbox', field.name);
            const firstCheckbox = checkboxes[0];
            if (firstCheckbox === undefined) {
                continue;
            }
            const selected = checkboxes
                .filter((box) => box.checked)
                .map((box) => box.value);
            const message = groupValidator(selected, context);
            if (message !== '') {
                showGroupError(field.name, message, form);
                errors.push({
                    targetId: firstCheckbox.id,
                    label: firstCheckbox.dataset.groupLabel || field.name,
                    message,
                });
            }
            else {
                clearGroupError(field.name, form);
            }
            continue;
        }
        const message = validateField(field, config.getFieldRules, context);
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
    function getContext() {
        return config.buildContext(form);
    }
    function runSingleValidation(field) {
        if (field.name === '') {
            return;
        }
        if (field instanceof HTMLInputElement && field.type === 'hidden') {
            return;
        }
        if (field instanceof HTMLInputElement && field.type === 'radio') {
            const radios = getNamedInputs(form, 'radio', field.name);
            const firstRadio = radios[0];
            const checked = radios.some((radio) => radio.checked);
            if (checked) {
                clearGroupError(field.name, form);
            }
            else if (firstRadio !== undefined && firstRadio.required) {
                showGroupError(field.name, firstRadio.dataset.requiredMessage || 'Оберіть один із варіантів', form);
            }
            return;
        }
        const groupValidator = config.groupValidators?.get(field.name);
        if (field instanceof HTMLInputElement &&
            field.type === 'checkbox' &&
            groupValidator !== undefined) {
            const checkboxes = getNamedInputs(form, 'checkbox', field.name);
            const selected = checkboxes
                .filter((box) => box.checked)
                .map((box) => box.value);
            const message = groupValidator(selected, getContext());
            if (message !== '') {
                showGroupError(field.name, message, form);
            }
            else {
                clearGroupError(field.name, form);
            }
            return;
        }
        const message = validateField(field, config.getFieldRules, getContext());
        if (message !== '') {
            showFieldError(field, message, form);
        }
        else {
            clearFieldError(field, form);
        }
    }
    function revalidateDependents(sourceName) {
        const dependentNames = config.dependencies?.get(sourceName) ?? [];
        for (const depName of dependentNames) {
            const depField = form.elements.namedItem(depName);
            if (depField instanceof Element &&
                isFormField(depField) &&
                depField.getAttribute('aria-invalid') === 'true') {
                runSingleValidation(depField);
            }
        }
    }
    form.addEventListener('focusout', (event) => {
        if (!(event.target instanceof Element) || !isFormField(event.target)) {
            return;
        }
        if (event.target instanceof HTMLInputElement &&
            (event.target.type === 'checkbox' || event.target.type === 'radio')) {
            return;
        }
        runSingleValidation(event.target);
        revalidateDependents(event.target.name);
    });
    form.addEventListener('input', (event) => {
        if (!(event.target instanceof HTMLInputElement ||
            event.target instanceof HTMLTextAreaElement)) {
            return;
        }
        if (event.target instanceof HTMLInputElement &&
            (event.target.type === 'checkbox' || event.target.type === 'radio')) {
            return;
        }
        if (event.target.getAttribute('aria-invalid') === 'true') {
            runSingleValidation(event.target);
        }
        revalidateDependents(event.target.name);
    });
    form.addEventListener('change', (event) => {
        if (!(event.target instanceof HTMLInputElement ||
            event.target instanceof HTMLSelectElement)) {
            return;
        }
        if (event.target instanceof HTMLSelectElement ||
            event.target.type === 'checkbox' ||
            event.target.type === 'radio' ||
            event.target.type === 'date') {
            runSingleValidation(event.target);
            revalidateDependents(event.target.name);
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
        for (const field of getFields(form)) {
            field.setCustomValidity('');
            clearFieldError(field, form);
        }
        for (const groupEl of form.querySelectorAll('[data-group]')) {
            if (groupEl instanceof HTMLElement && groupEl.dataset.group) {
                clearGroupError(groupEl.dataset.group, form);
            }
        }
        if (config.onReset) {
            config.onReset(event, form);
        }
    });
}
//# sourceMappingURL=form-validation.js.map