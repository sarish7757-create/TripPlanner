import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { CreateTripRequest, Trip, TripPage } from '../models/trip.model';
import { TripFilter } from '../models/trip-filter.model';
import { AuthService } from './auth.service';

@Service()
export class TripsService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private url = `${API_URL}/trips`;

  // ה-ID של המשתמש המחובר. השרת בודק לפיו שזה מנהל
  private get userId(): string {
    return this.authService.currentUser()?.id ?? '';
  }

  // GET api/trips?page=1&pageSize=10&destination=... - מביא עמוד אחד של טיולים, מסונן וממוין בשרת
  getPage(page: number, pageSize: number, filter: TripFilter): Observable<TripPage> {
    // HttpParams לא משתנה - set() מחזיר אובייקט חדש, לכן שומרים בחזרה ב-params
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);

    // add only the fields the user filled in
    if (filter.destination) {
      params = params.set('destination', filter.destination);
    }
    if (filter.fromDate) {
      params = params.set('fromDate', filter.fromDate);
    }
    if (filter.toDate) {
      params = params.set('toDate', filter.toDate);
    }
    // != null and not just "if (filter.minPrice)" - because a price of 0 is a real value
    if (filter.minPrice != null) {
      params = params.set('minPrice', filter.minPrice);
    }
    if (filter.maxPrice != null) {
      params = params.set('maxPrice', filter.maxPrice);
    }
    if (filter.sortBy) {
      params = params.set('sortBy', filter.sortBy);
    }
    if (filter.sortDir) {
      params = params.set('sortDir', filter.sortDir);
    }

    return this.http.get<TripPage>(this.url, { params });
  }

  getById(id: number): Observable<Trip> {
    return this.http.get<Trip>(`${this.url}/${id}`);
  }

  // POST api/trips?userId=... - הוספת טיול (מנהל בלבד)
  create(data: CreateTripRequest): Observable<Trip> {
    return this.http.post<Trip>(this.url, data, { params: { userId: this.userId } });
  }

  // PUT api/trips/5?userId=... - עריכת טיול (מנהל בלבד, ורק בלי הרשמות)
  update(id: number, data: CreateTripRequest): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}`, data, { params: { userId: this.userId } });
  }

  // DELETE api/trips/5?userId=... - מנהל בלבד (אחרת 403), ורק טיול בלי הרשמות (אחרת 409)
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`, { params: { userId: this.userId } });
  }
}
