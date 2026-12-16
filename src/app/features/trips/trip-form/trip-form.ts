import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { TripsService } from '../../../core/services/trips.service';
import { CreateTripRequest, Trip } from '../../../core/models/trip.model';
import { TAGS } from '../../../core/models/tag.model';
import { futureDateValidator } from '../../../core/future-date.validator';

// טופס הוספה ועריכה של טיול (מנהל בלבד). נפתח כחלון מעל All Trips.
// trip = null -> הוספה. trip = טיול -> עריכה של הטיול הזה
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-trip-form',
  styleUrl: './trip-form.css',
  templateUrl: './trip-form.html',
})
export class TripForm implements OnInit {
  private tripsService = inject(TripsService);

  trip = input<Trip | null>(null);

  // מודיעים להורה: נשמר / ביטלו
  saved = output<void>();
  cancelled = output<void>();

  isEdit = computed(() => this.trip() !== null);

  tags = TAGS;
  submitted = signal(false);
  isSending = signal(false);
  errorMessage = signal('');

  // אותן מגבלות כמו CreateTripDto בשרת
  tripForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    destination: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    date: new FormControl('', { nonNullable: true, validators: [Validators.required, futureDateValidator] }),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100000)]),
    maxPeople: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(500)]),
    description: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(1000)] }),
    imageUrl: new FormControl('', { nonNullable: true }),
    tagIds: new FormControl<number[]>([], { nonNullable: true }),
  });

  // בעריכה - ממלאים את הטופס בנתוני הטיול
  ngOnInit(): void {
    const t = this.trip();
    if (!t) {
      return;
    }
    this.tripForm.patchValue({
      name: t.name,
      destination: t.destination,
      date: t.date.slice(0, 10), // '2027-03-10T00:00:00' -> '2027-03-10'
      price: t.price,
      maxPeople: t.maxPeople,
      description: t.description ?? '',
      imageUrl: t.imageUrl ?? '',
      // השרת שולח שמות של תגיות, והטופס צריך מספרים
      tagIds: TAGS.filter(tag => t.tags.includes(tag.name)).map(tag => tag.id),
    });
  }

  // שדה עם שגיאה - רק אחרי לחיצה על Save
  hasError(field: keyof typeof this.tripForm.controls): boolean {
    return this.submitted() && this.tripForm.controls[field].invalid;
  }

  hasTag(id: number): boolean {
    return this.tripForm.controls.tagIds.value.includes(id);
  }

  // תיבת סימון של תגית: מוסיף או מוריד מהרשימה
  toggleTag(id: number): void {
    const ids = this.tripForm.controls.tagIds.value;
    this.tripForm.controls.tagIds.setValue(
      ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]
    );
  }

  save(): void {
    this.submitted.set(true);
    if (this.tripForm.invalid) {
      return;
    }
    this.errorMessage.set('');
    this.isSending.set(true);

    const v = this.tripForm.getRawValue();
    const data: CreateTripRequest = {
      name: v.name.trim(),
      destination: v.destination.trim(),
      date: v.date,
      price: v.price!, // ! - required כבר בדק שזה לא null
      maxPeople: v.maxPeople!,
      description: v.description.trim() || null,
      imageUrl: v.imageUrl.trim() || null,
      tagIds: v.tagIds,
    };

    // עריכה -> PUT, הוספה -> POST
    const t = this.trip();
    const request$: Observable<unknown> = t
      ? this.tripsService.update(t.id, data)
      : this.tripsService.create(data);

    request$.subscribe({
      next: () => {
        this.isSending.set(false);
        this.saved.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.isSending.set(false);
        this.errorMessage.set(
          typeof err.error === 'string' ? err.error : 'Could not save the trip, please check the details'
        );
      },
    });
  }
}
