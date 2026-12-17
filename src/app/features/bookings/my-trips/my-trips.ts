import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BookingsService } from '../../../core/services/bookings.service';
import { TripsService } from '../../../core/services/trips.service';
import { Trip } from '../../../core/models/trip.model';
import { Booking } from '../../../core/models/booking.model';
import { BookingHistory } from '../../../core/models/history.model';
import { TripFilter } from '../../../core/models/trip-filter.model';
import { TripCard } from '../../../components/trip-card/trip-card';
import { TripFilters } from '../../../components/trip-filters/trip-filters';

// My Trips: שתי לשוניות
// 1. My Trips - הטיולים שאני רשומה אליהם, באותו פורמט כמו All Trips (trip-card + trip-filters)
// 2. History  - טיולים שעברו והזמנות שבוטלו (לצפייה בלבד)
@Component({
  imports: [DatePipe, RouterLink, TripCard, TripFilters],
  selector: 'app-my-trips',
  styleUrl: './my-trips.css',
  templateUrl: './my-trips.html',
})
export class MyTrips implements OnInit {
  private bookingsService = inject(BookingsService);
  private tripsService = inject(TripsService);

  // איזו לשונית פתוחה
  tab = signal<'my' | 'history'>('my');

  // ---------- לשונית 1: הטיולים שלי ----------

  private myBookings = signal<Booking[]>([]); // ההזמנות הפעילות שלי
  private myTrips = signal<Trip[]>([]);        // הטיולים המלאים של ההזמנות (בשביל trip-card)
  filter = signal<TripFilter>({});
  isLoading = signal(true);
  errorMessage = signal('');

  // מה שמוצג: הטיולים שלי אחרי סינון ומיון (בדפדפן - יש מעט טיולים)
  shownTrips = computed(() => this.applyFilter(this.myTrips(), this.filter()));

  // ---------- לשונית 2: היסטוריה ----------

  private history = signal<BookingHistory[]>([]);
  historyError = signal('');

  // רק מה שעבר או בוטל. הטיולים הפעילים כבר מוצגים בלשונית הראשונה
  pastOrCancelled = computed(() =>
    this.history().filter(h => h.status === 'Cancelled' || h.isPast)
  );

  ngOnInit(): void {
    this.loadMyTrips();
    this.loadHistory();
  }

  // ההזמנות הפעילות -> לכל הזמנה מביאים את הטיול המלא (עם תמונה) -> trip-card
  private loadMyTrips(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.bookingsService.getMyBookings().subscribe({
      next: bookings => {
        this.myBookings.set(bookings);
        if (bookings.length === 0) {
          this.myTrips.set([]);
          this.isLoading.set(false);
          return;
        }
        // forkJoin: שולח את כל הבקשות במקביל ומחכה שכולן יחזרו
        forkJoin(bookings.map(b => this.tripsService.getById(b.tripId))).subscribe({
          next: trips => {
            this.myTrips.set(trips);
            this.isLoading.set(false);
          },
          error: () => this.showError(),
        });
      },
      error: () => this.showError(),
    });
  }

  private loadHistory(): void {
    this.bookingsService.getHistory().subscribe({
      next: items => this.history.set(items),
      error: () => this.historyError.set('Could not load your history'),
    });
  }

  // כמה אנשים רשמתי לטיול הזה (מוצג בכרטיס)
  peopleFor(tripId: number): number | null {
    return this.myBookings().find(b => b.tripId === tripId)?.people ?? null;
  }

  onFilterChange(filter: TripFilter): void {
    this.filter.set(filter);
  }

  private showError(): void {
    this.isLoading.set(false);
    this.errorMessage.set('Could not load your trips, please try again later');
  }

  private applyFilter(trips: Trip[], f: TripFilter): Trip[] {
    let result = trips.filter(t =>
      (!f.destination || t.destination.toLowerCase().includes(f.destination.toLowerCase())) &&
      (!f.fromDate || t.date >= f.fromDate) &&
      (!f.toDate || t.date <= f.toDate + 'T23:59:59') &&
      (f.minPrice == null || t.price >= f.minPrice) &&
      (f.maxPrice == null || t.price <= f.maxPrice)
    );

    if (f.sortBy) {
      const dir = f.sortDir === 'desc' ? -1 : 1;
      result = [...result].sort((a, b) =>
        f.sortBy === 'price'
          ? (a.price - b.price) * dir
          : a.date.localeCompare(b.date) * dir
      );
    }
    return result;
  }
}
