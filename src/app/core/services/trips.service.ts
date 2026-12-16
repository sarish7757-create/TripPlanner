import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { Trip, TripPage } from '../models/trip.model';
import { TripFilter } from '../models/trip-filter.model';

@Service()
export class TripsService {
  private http = inject(HttpClient);
  private url = `${API_URL}/trips`;

  // GET api/trips?page=1&pageSize=6&destination=Eilat&sortBy=price ...
  // brings one "page" of trips, not all of them at once,
  // already filtered and sorted by the server
  getPage(page: number, pageSize: number, filter: TripFilter): Observable<TripPage> {
    // HttpParams can't be changed - set() returns a NEW object,
    // so we always save the result back into params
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
}
