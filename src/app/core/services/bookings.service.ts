import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { Booking } from '../models/booking.model';
import { AuthService } from './auth.service';

@Service()
export class BookingsService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private url = `${API_URL}/bookings`;

  private get userId(): string {
    return this.authService.currentUser()?.id ?? '';
  }

    getMyBookings(): Observable<Booking[]> {
    return this.http
      .get<Booking[]>(this.url, { params: { userId: this.userId } })
      .pipe(map(bookings => bookings.filter(b => b.userId === this.userId)));
  }

  create(tripId: number, people: number): Observable<Booking> {
    return this.http.post<Booking>(this.url, { userId: this.userId, tripId, people });
  }

  cancel(bookingId: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${bookingId}`, { params: { userId: this.userId } });
  }
}