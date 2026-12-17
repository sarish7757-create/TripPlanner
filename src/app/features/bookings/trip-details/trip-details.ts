import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe, Location } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ConfirmDialog } from '../../../components/confirm-dialog/confirm-dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TripsService } from '../../../core/services/trips.service';
import { BookingsService } from '../../../core/services/bookings.service';
import { Trip } from '../../../core/models/trip.model';
import { Booking } from '../../../core/models/booking.model';


@Component({
  imports: [ReactiveFormsModule, DatePipe, RouterLink, ConfirmDialog],
  selector: 'app-trip-details',
  styleUrl: './trip-details.css',
  templateUrl: './trip-details.html',
})
export class TripDetails implements OnInit{
  private tripsService = inject(TripsService);
  private bookingsService = inject(BookingsService);
  private location = inject(Location);

  // trip id from the URL: /home/trip-details/:id
  id = input.required<string>();

  // ?from=my-trips בכתובת - הגענו מ-My Trips, אז מציגים את האזור האישי המלא
  from = input<string>();

  trip = signal<Trip | null>(null);
  myBooking = signal<Booking | null>(null);
  errorMessage = signal('');
  isSending = signal(false);

   people = new FormControl(1, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1), Validators.max(10)],
  });

  ngOnInit(): void {
    this.loadTrip();
    this.loadMyBooking();
  }

  register(): void {
    if (this.people.invalid) {
      return;
    }
    this.errorMessage.set('');
    //נעילת הכפתור שלא יווצר הזמנה כפולה
    this.isSending.set(true);

    this.bookingsService.create(this.tripId(), this.people.value).subscribe({
      next: booking => {
        this.myBooking.set(booking);
        this.loadTrip();
        this.isSending.set(false);
      },
      error: (err: HttpErrorResponse) => this.handleError(err),
    });
  }

  // האם חלון "בטוח?" של ביטול ההרשמה פתוח
  showCancelConfirm = signal(false);

  // לחצו Confirm בחלון - סוגרים אותו ומבטלים באמת
  confirmCancel(): void {
    this.showCancelConfirm.set(false);
    this.cancel();
  }

  cancel(): void {
    const booking = this.myBooking();
    if (!booking) {
      return;
    }
    this.errorMessage.set('');
    this.isSending.set(true);

    this.bookingsService.cancel(booking.id).subscribe({
      next: () => {
        this.myBooking.set(null);
        this.people.setValue(1);
        this.loadTrip();
        this.isSending.set(false);
      },
      error: (err: HttpErrorResponse) => this.handleError(err),
    });
  }

  goBack(): void {
    this.location.back();
  }

  private tripId(): number {
    return Number(this.id());
  }

  private loadTrip(): void {
    this.tripsService.getById(this.tripId()).subscribe({
      next: trip => this.trip.set(trip),
      error: () => this.errorMessage.set('Trip not found'),
    });
  }

  private loadMyBooking(): void {
    this.bookingsService.getMyBookings().subscribe({
      next: bookings =>
        this.myBooking.set(bookings.find(b => b.tripId === this.tripId()) ?? null),
    });
  }

  private handleError(err: HttpErrorResponse): void {
    this.isSending.set(false);
    if (err.status === 0) {
      this.errorMessage.set('Server is not available, please try again later');
    } else if (typeof err.error === 'string') {
      this.errorMessage.set(err.error);
    } else {
      this.errorMessage.set('Something went wrong, please try again');
    }
  }
  

}
