import { AbstractControl, ValidationErrors } from '@angular/forms';

export function phoneValidator(control: AbstractControl<string>): ValidationErrors | null {
  const compact = control.value.replace(/[\s.\-()]/g, '').replace(/^\+84/, '0');
  return /^0\d{9}$/.test(compact) ? null : { phone: true };
}

export function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { required: true };
}
