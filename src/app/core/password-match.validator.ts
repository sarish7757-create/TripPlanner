import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const passwordMatchValidator: ValidatorFn = (
  form: AbstractControl
): ValidationErrors | null => {
  const password = form.get('password')?.value;
  const verifyPassword = form.get('verifyPassword')?.value;

  return password === verifyPassword ? null : { passwordMismatch: true };
};