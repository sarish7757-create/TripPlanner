import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { Trip } from '../models/trip.model';

@Service()
export class TripsService {
  private http = inject(HttpClient);
  private url = `${API_URL}/trips`;

  getById(id: number): Observable<Trip> {
    return this.http.get<Trip>(`${this.url}/${id}`);
  }
}
