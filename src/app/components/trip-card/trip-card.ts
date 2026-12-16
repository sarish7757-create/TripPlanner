import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Trip } from '../../core/models/trip.model';

// One trip card. Used by "All Trips" and by "My Trips".
// The card only shows the trip it gets - it never calls the server.
@Component({
  imports: [RouterLink],
  selector: 'app-trip-card',
  styleUrl: './trip-card.css',
  templateUrl: './trip-card.html',
})
export class TripCard {
  // the trip comes from the parent page: <app-trip-card [trip]="trip" />
  trip = input.required<Trip>();
}
