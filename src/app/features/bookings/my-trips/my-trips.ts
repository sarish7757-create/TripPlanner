import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BookingsService } from '../../../core/services/bookings.service';
import { TripsService } from '../../../core/services/trips.service';
import { Trip } from '../../../core/models/trip.model';
import { TripFilter } from '../../../core/models/trip-filter.model';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-my-trips',
  styleUrl: './my-trips.css',
  templateUrl: './my-trips.html',
})
export class MyTrips {
  private bookingsService = inject(BookingsService);
  private tripsService = inject(TripsService);

  private myTrips = signal<Trip[]>([]);
  filter = signal<TripFilter>({});
  isLoading = signal(true);
  errorMessage = signal('');

  // what the page shows: my trips after filter + sort
  shownTrips = computed(() => this.applyFilter(this.myTrips(), this.filter()));

  ngOnInit(): void {
    this.bookingsService.getMyBookings().subscribe({
      next: bookings => {
        if (bookings.length === 0) {
          this.isLoading.set(false);
          return;
        }
        const requests = bookings.map(b => this.tripsService.getById(b.tripId));
        forkJoin(requests).subscribe({
          next: trips => {
            this.myTrips.set(trips);
            //כשהטיולים הגיעו, השורה מסמנת "סיימנו לטעון". ההודעה נעלמת, והרשימה מופיעה.
            this.isLoading.set(false);
          },
          error: () => this.showError(),
        });
      },
      error: () => this.showError(),
    });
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
