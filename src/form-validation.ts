import { getFields, isFormField, type FormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
import type { FeedbackValidator, Validator } from './types/validation.js';
import { ADMIN_FIELD_RULES, FEEDBACK_FIELD_RULES } from './validators.js';

export type FieldValidator<C> = (value: string, context: C) => string;

export type GroupValidator<C> = (
  selected: readonly string[],
  context: C,
) => string;

export interface FormError {
  targetId: string;
  label: string;
  message: string;
}

export interface FormValidationConfig<C> {
  getFieldRules: (name: string) => readonly FieldValidator<C>[];
  groupValidators?: ReadonlyMap<string, GroupValidator<C>>;
  dependencies?: ReadonlyMap<string, readonly string[]>;
  buildContext: (form: HTMLFormElement) => C;
  onValidSubmit: (formData: FormData, form: HTMLFormElement) => void;
  onReset?: (event: Event, form: HTMLFormElement) => void;
}

const ADMIN_RULE_MAP: ReadonlyMap<string, readonly Validator[]> = new Map(
  Object.entries(ADMIN_FIELD_RULES),
);

const FEEDBACK_RULE_MAP: ReadonlyMap<string, readonly FeedbackValidator[]> =
  new Map(Object.entries(FEEDBACK_FIELD_RULES));

export function getRules(name: string): readonly Validator[] {
  return ADMIN_RULE_MAP.get(name) ?? [];
}

export function getFeedbackRules(name: string): readonly FeedbackValidator[] {
  return FEEDBACK_RULE_MAP.get(name) ?? [];
}

export function validateField<C>(
  field: FormField,
  getFieldRules: (name: string) => readonly FieldValidator<C>[],
  context: C,
): string {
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

export function showFieldError(
  field: FormField,
  message: string,
  form: HTMLFormElement,
): void {
  const errorEl = form.querySelector(
    `[data-error-for="${CSS.escape(field.name)}"]`,
  );
  if (errorEl instanceof HTMLElement) {
    errorEl.textContent = message;
  }
  field.setAttribute('aria-invalid', 'true');
}

export function showFieldErrorByName(
  fieldName: string,
  message: string,
  form: HTMLFormElement,
): void {
  const control = form.elements.namedItem(fieldName);
  if (control instanceof Element && isFormField(control)) {
    showFieldError(control, message, form);
    return;
  }
  showGroupError(fieldName, message, form);
}

export function clearFieldError(
  field: FormField,
  form: HTMLFormElement,
): void {
  const errorEl = form.querySelector(
    `[data-error-for="${CSS.escape(field.name)}"]`,
  );
  if (errorEl instanceof HTMLElement) {
    errorEl.textContent = '';
  }
  field.removeAttribute('aria-invalid');
}

export function showGroupError(
  groupName: string,
  message: string,
  form: HTMLFormElement,
): void {
  const errorEl = form.querySelector(
    `[data-error-for="${CSS.escape(groupName)}"]`,
  );
  if (errorEl instanceof HTMLElement) {
    errorEl.textContent = message;
  }
  const fieldset = form.querySelector(
    `[data-group="${CSS.escape(groupName)}"]`,
  );
  if (fieldset instanceof HTMLElement) {
    fieldset.setAttribute('aria-invalid', 'true');
  }
}

export function clearGroupError(
  groupName: string,
  form: HTMLFormElement,
): void {
  const errorEl = form.querySelector(
    `[data-error-for="${CSS.escape(groupName)}"]`,
  );
  if (errorEl instanceof HTMLElement) {
    errorEl.textContent = '';
  }
  const fieldset = form.querySelector(
    `[data-group="${CSS.escape(groupName)}"]`,
  );
  if (fieldset instanceof HTMLElement) {
    fieldset.removeAttribute('aria-invalid');
  }
}

export function clearErrorSummary(summaryEl: HTMLElement): void {
  summaryEl.replaceChildren();
  summaryEl.hidden = true;
}

export function renderErrorSummary(
  errors: readonly FormError[],
  summaryEl: HTMLElement,
): void {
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

function getFieldLabel(field: FormField, form: HTMLFormElement): string {
  if (field.id !== '') {
    const label = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
    if (label instanceof HTMLLabelElement) {
      return (label.textContent ?? '').replace(/:$/, '').trim();
    }
  }
  return field.name;
}

function getNamedInputs(
  form: HTMLFormElement,
  inputType: 'radio' | 'checkbox',
  name: string,
): HTMLInputElement[] {
  return getFields(form).filter(
    (field): field is HTMLInputElement =>
      field instanceof HTMLInputElement &&
      field.type === inputType &&
      field.name === name,
  );
}

export function validateForm<C>(
  form: HTMLFormElement,
  config: FormValidationConfig<C>,
  context: C,
): FormError[] {
  const errors: FormError[] = [];
  const handledGroups = new Set<string>();

  for (const field of getFields(form)) {
    if (field.name === '' || field.disabled) {
      continue;
    }

    if (
      field instanceof HTMLInputElement &&
      (field.type === 'hidden' ||
        field.type === 'submit' ||
        field.type === 'reset' ||
        field.type === 'button')
    ) {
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
        const message =
          firstRadio.dataset.requiredMessage || 'Оберіть один із варіантів';
        showGroupError(field.name, message, form);
        errors.push({
          targetId: firstRadio.id,
          label: firstRadio.dataset.groupLabel || field.name,
          message,
        });
      } else {
        clearGroupError(field.name, form);
      }
      continue;
    }

    const groupValidator = config.groupValidators?.get(field.name);
    if (
      field instanceof HTMLInputElement &&
      field.type === 'checkbox' &&
      groupValidator !== undefined
    ) {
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
      } else {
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
    } else {
      clearFieldError(field, form);
    }
  }

  return errors;
}

export function attachFormValidation<C>(
  form: HTMLFormElement,
  summaryEl: HTMLElement,
  config: FormValidationConfig<C>,
): void {
  form.noValidate = true;

  function getContext(): C {
    return config.buildContext(form);
  }

  function runSingleValidation(field: FormField): void {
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
      } else if (firstRadio !== undefined && firstRadio.required) {
        showGroupError(
          field.name,
          firstRadio.dataset.requiredMessage || 'Оберіть один із варіантів',
          form,
        );
      }
      return;
    }

    const groupValidator = config.groupValidators?.get(field.name);
    if (
      field instanceof HTMLInputElement &&
      field.type === 'checkbox' &&
      groupValidator !== undefined
    ) {
      const checkboxes = getNamedInputs(form, 'checkbox', field.name);
      const selected = checkboxes
        .filter((box) => box.checked)
        .map((box) => box.value);
      const message = groupValidator(selected, getContext());
      if (message !== '') {
        showGroupError(field.name, message, form);
      } else {
        clearGroupError(field.name, form);
      }
      return;
    }

    const message = validateField(field, config.getFieldRules, getContext());
    if (message !== '') {
      showFieldError(field, message, form);
    } else {
      clearFieldError(field, form);
    }
  }

  function revalidateDependents(sourceName: string): void {
    const dependentNames = config.dependencies?.get(sourceName) ?? [];
    for (const depName of dependentNames) {
      const depField = form.elements.namedItem(depName);
      if (
        depField instanceof Element &&
        isFormField(depField) &&
        depField.getAttribute('aria-invalid') === 'true'
      ) {
        runSingleValidation(depField);
      }
    }
  }

  form.addEventListener('focusout', (event) => {
    if (!(event.target instanceof Element) || !isFormField(event.target)) {
      return;
    }
    if (
      event.target instanceof HTMLInputElement &&
      (event.target.type === 'checkbox' || event.target.type === 'radio')
    ) {
      return;
    }
    runSingleValidation(event.target);
    revalidateDependents(event.target.name);
  });

  form.addEventListener('input', (event) => {
    if (
      !(
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      )
    ) {
      return;
    }
    if (
      event.target instanceof HTMLInputElement &&
      (event.target.type === 'checkbox' || event.target.type === 'radio')
    ) {
      return;
    }
    if (event.target.getAttribute('aria-invalid') === 'true') {
      runSingleValidation(event.target);
    }
    revalidateDependents(event.target.name);
  });

  form.addEventListener('change', (event) => {
    if (
      !(
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      )
    ) {
      return;
    }
    if (
      event.target instanceof HTMLSelectElement ||
      event.target.type === 'checkbox' ||
      event.target.type === 'radio' ||
      event.target.type === 'date'
    ) {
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
