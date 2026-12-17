import { Component, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Trip } from '../../core/models/trip.model';

// One trip card. Used by "All Trips" and by "My Trips".
// The card only shows the trip it gets and reports clicks - it never calls the server.
@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-trip-card',
  styleUrl: './trip-card.css',
  templateUrl: './trip-card.html',
})
export class TripCard {
  // the trip comes from the parent page: <app-trip-card [trip]="trip" />
  trip = input.required<Trip>();

  // only "All Trips" sets it to true, and only for an admin. default: false
  showAdminActions = input(false);

  // רק ב-My Trips: כמה אנשים המשתמש רשם לטיול. null = לא מציגים
  people = input<number | null>(null);

  // tell the parent page which trip the admin wants to edit / delete
  edit = output<Trip>();
  remove = output<Trip>();

  // edit / delete are allowed only if nobody registered to the trip
  canModify = computed(() => this.trip().registeredCount === 0);
}
