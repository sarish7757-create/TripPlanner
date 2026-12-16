import { Component, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TripFilter } from '../../core/models/trip-filter.model';

// Filter + sort bar. Used by "All Trips" and by "My Trips".
// It does NOT filter and does NOT call the server -
// it only tells the parent page what the user chose (output),
// and the page decides what to do with it.
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-trip-filters',
  styleUrl: './trip-filters.css',
  templateUrl: './trip-filters.html',
})
export class TripFilters {
  // the parent page listens to this output, and gets the filter the user chose
  // TODO: an output named filterChange, that sends a TripFilter to the parent page.
  //       Hint: it looks like the input in trip-card, only with output<...>()
  filterChange = output<TripFilter>();

  errorMessage = signal('');

  // one FormControl for every field in the form.
  // nonNullable: after reset() the value goes back to '' and not to null
  filterForm = new FormGroup({
    destination: new FormControl('', { nonNullable: true }),
    fromDate: new FormControl('', { nonNullable: true }),
    toDate: new FormControl('', { nonNullable: true }),
    minPrice: new FormControl<number | null>(null),
    maxPrice: new FormControl<number | null>(null),
    sortBy: new FormControl<'' | 'date' | 'price'>('', { nonNullable: true }),
    sortDir: new FormControl<'asc' | 'desc'>('asc', { nonNullable: true }),
  });

  // the "Apply" button
  apply(): void {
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
