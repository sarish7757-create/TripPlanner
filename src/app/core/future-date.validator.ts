import { formatDate } from '@angular/common';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// תאריך הטיול לא יכול להיות בעבר (אותה בדיקה שהשרת עושה)
export const futureDateValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  if (!control.value) {
    return null; // שדה ריק - את זה בודק required
  }
  // היום בפורמט של input type="date", לפי השעון המקומי
  const today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  return control.value >= today ? null : { pastDate: true };
};
