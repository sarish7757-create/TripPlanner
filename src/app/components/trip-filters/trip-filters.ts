import { Component, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TripFilter } from '../../core/models/trip-filter.model';

// שורת סינון ומיון. משמשת ב-All Trips וב-My Trips.
// לא מסננת ולא פונה לשרת - רק שולחת לדף מה המשתמש בחר, והדף מחליט מה לעשות
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-trip-filters',
  styleUrl: './trip-filters.css',
  templateUrl: './trip-filters.html',
})
export class TripFilters {
  // הדף ההורה מאזין לזה ומקבל את הסינון
  filterChange = output<TripFilter>();

  errorMessage = signal('');

  // FormControl לכל שדה. nonNullable: אחרי reset() הערך חוזר ל-'' ולא ל-null
  filterForm = new FormGroup({
    destination: new FormControl('', { nonNullable: true }),
    fromDate: new FormControl('', { nonNullable: true }),
    toDate: new FormControl('', { nonNullable: true }),
    minPrice: new FormControl<number | null>(null),
    maxPrice: new FormControl<number | null>(null),
    sortBy: new FormControl<'' | 'date' | 'price'>('', { nonNullable: true }),
    sortDir: new FormControl<'asc' | 'desc'>('asc', { nonNullable: true }),
  });

  // כפתור Apply
  apply(): void {
    // לוקח את כל הערכים מהטופס לאובייקט אחד
    const v = this.filterForm.getRawValue();

    // the same checks the server does - so the user gets a clear message
    if (v.minPrice != null && v.maxPrice != null && v.minPrice > v.maxPrice) {
      this.errorMessage.set('Min price cannot be greater than max price');
      return;
    }
    if (v.fromDate && v.toDate && v.fromDate > v.toDate) {
      this.errorMessage.set('From date cannot be after to date');
      return;
    }
    this.errorMessage.set('');

    // an empty field = "don't filter by it" -> undefined
    const filter: TripFilter = {
      destination: v.destination.trim() || undefined,
      fromDate: v.fromDate || undefined,
      toDate: v.toDate || undefined,
      minPrice: v.minPrice ?? undefined,
      maxPrice: v.maxPrice ?? undefined,
      sortBy: v.sortBy || undefined,
      sortDir: v.sortBy ? v.sortDir : undefined, // a direction only if there is a sort
    };

    this.filterChange.emit(filter);
  }

  // the "Clear" button - empty form, and tell the page: no filter
  clear(): void {
    this.filterForm.reset();
    this.errorMessage.set('');
    this.filterChange.emit({});
  }
}
