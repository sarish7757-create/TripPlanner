import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Trip } from '../../core/models/trip.model';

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
