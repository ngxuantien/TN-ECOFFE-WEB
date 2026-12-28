import { AbstractControl, ValidationErrors } from '@angular/forms';

export const normalizePhone = (value: string) => value.replace(/[\s.\-()]/g, '').replace(/^\+84/, '0');

export function phoneValidator(control: AbstractControl<string>): ValidationErrors | null {
  return /^0\d{9}$/.test(normalizePhone(control.value)) ? null : { phone: true };
}

export function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { required: true };
}
