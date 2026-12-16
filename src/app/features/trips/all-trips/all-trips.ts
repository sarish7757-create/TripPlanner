import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { TripsService } from '../../../core/services/trips.service';
import { AuthService } from '../../../core/services/auth.service';
import { Trip } from '../../../core/models/trip.model';
import { TripFilter } from '../../../core/models/trip-filter.model';
import { TripCard } from '../../../components/trip-card/trip-card';
import { TripFilters } from '../../../components/trip-filters/trip-filters';
import { ConfirmDialog } from '../../../components/confirm-dialog/confirm-dialog';
import { TripForm } from '../trip-form/trip-form';
import { HttpErrorResponse } from '@angular/common/http';

// how many trips to bring from the server each time
const PAGE_SIZE = 10;

@Component({
  imports: [TripCard, TripFilters, ConfirmDialog, TripForm],
  selector: 'app-all-trips',
  styleUrl: './all-trips.css',
  templateUrl: './all-trips.html',
})
export class AllTrips implements OnInit {
  private tripsService = inject(TripsService);
  private authService = inject(AuthService);

  // true when the logged-in user is an admin (a computed signal from the friend's AuthService)
  isAdmin = this.authService.isAdmin;

  // כל הטיולים שנטענו עד עכשיו (עמוד 1 + עמוד 2 + ...)
  trips = signal<Trip[]>([]);

  // העמוד האחרון שנטען, וכמה עמודים יש בשרת
  private page = signal(0);
  private totalPages = signal(0);

  // הסינון והמיון שהמשתמש בחר. {} = בלי סינון
  private filter = signal<TripFilter>({});

  isLoading = signal(false);
  errorMessage = signal('');

  // computed מתעדכן לבד כש-page או totalPages משתנים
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

  // ---------- הוספה ועריכה ----------

  // האם טופס הטיול פתוח
  isFormOpen = signal(false);
  // הטיול שעורכים. null = הוספה של טיול חדש
  tripToEdit = signal<Trip | null>(null);

  // כפתור "+ Add trip"
  openAdd(): void {
    this.tripToEdit.set(null);
    this.isFormOpen.set(true);
  }

  // לחיצה על Edit בכרטיס (output בשם edit)
  openEdit(trip: Trip): void {
    this.tripToEdit.set(trip);
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    this.isFormOpen.set(false);
  }

  // הטופס שמר בהצלחה - סוגרים וטוענים מחדש
  onSaved(): void {
    this.closeForm();
    this.loadPage(1);
  }

  // ---------- מחיקה ----------

  // הטיול שהמנהל רוצה למחוק. null = החלון סגור
  tripToDelete = signal<Trip | null>(null);

  // לחיצה על Delete בכרטיס (output בשם remove) - פותח את החלון
  askDelete(trip: Trip): void {
    this.errorMessage.set('');
    this.tripToDelete.set(trip);
  }

  // Cancel בחלון - סוגר בלי למחוק
  cancelDelete(): void {
    this.tripToDelete.set(null);
  }

  // Confirm בחלון - מוחק בשרת וטוען את הרשימה מחדש
  confirmDelete(): void {
    const trip = this.tripToDelete();
    if (!trip) {
      return;
    }
    this.tripToDelete.set(null); // סוגרים את החלון מיד

    this.tripsService.delete(trip.id).subscribe({
      next: () => this.loadPage(1),
      // 409 = יש הרשמות, 403 = לא מנהל. השרת שולח טקסט, מציגים אותו
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(
          typeof err.error === 'string' ? err.error : 'Could not delete the trip, please try again'
        );
      },
    });
  }

  private loadPage(page: number): void {
    // מבטל בקשה קודמת שעוד לא חזרה, כדי שתשובה ישנה לא תדרוס סינון חדש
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
