import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { TripsService } from '../../../core/services/trips.service';
import { AuthService } from '../../../core/services/auth.service';
import { Trip } from '../../../core/models/trip.model';
import { TripFilter } from '../../../core/models/trip-filter.model';
import { TripCard } from '../../../components/trip-card/trip-card';
import { TripFilters } from '../../../components/trip-filters/trip-filters';

// how many trips to bring from the server each time
const PAGE_SIZE = 6;

@Component({
  imports: [TripCard, TripFilters],
  selector: 'app-all-trips',
  styleUrl: './all-trips.css',
  templateUrl: './all-trips.html',
})
export class AllTrips implements OnInit {
  private tripsService = inject(TripsService);
  private authService = inject(AuthService);

  // true when the logged-in user is an admin (a computed signal from the friend's AuthService)
  isAdmin = this.authService.isAdmin;

  // all the trips loaded so far (page 1 + page 2 + ...)
  trips = signal<Trip[]>([]);

  // the last page we loaded, and how many pages the server has
  private page = signal(0);
  private totalPages = signal(0);

  // the filter + sort the user chose. {} = no filter
  private filter = signal<TripFilter>({});

  isLoading = signal(false);
  errorMessage = signal('');

  // computed = calculated automatically from other signals.
  // every time page or totalPages changes, hasMore is updated by itself
  hasMore = computed(() => this.page() < this.totalPages());

  // the request that is running now (so we can cancel it if a new one starts)
  private loadSubscription?: Subscription;

  // Angular runs this once, when the page opens
  ngOnInit(): void {
    this.loadPage(1);
  }

  // called by <app-trip-filters> (output) when the user clicks Apply / Clear
  onFilterChange(filter: TripFilter): void {
    this.filter.set(filter);
    this.loadPage(1); // a new filter -> start again from the first page
  }

  // the "Load more trips" button
  loadMore(): void {
    this.loadPage(this.page() + 1);
  }

  private loadPage(page: number): void {
    // if the previous request did not finish yet (e.g. the user changed the filter fast),
    // cancel it - otherwise its old answer could arrive last and show the wrong trips
    this.loadSubscription?.unsubscribe();

    this.isLoading.set(true);
    this.errorMessage.set('');

    // the same filter is sent for every page, so "Load more" keeps filtering
    this.loadSubscription = this.tripsService.getPage(page, PAGE_SIZE, this.filter()).subscribe({
      // the server answered
      next: result => {
        if (page === 1) {
          // first page - the list is only the new trips
          this.trips.set(result.items);
        } else {
          this.trips.set([...this.trips(), ...result.items]);
        }

        this.page.set(result.page);
        this.totalPages.set(result.totalPages);
        this.isLoading.set(false);
      },
      // the request failed
      error: () => {
        this.errorMessage.set('Could not load trips, please try again later');
        this.isLoading.set(false);
      },
    });
  }
}
