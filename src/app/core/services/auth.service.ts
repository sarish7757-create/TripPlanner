import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../api.config';
import { LoginRequest, RegisterRequest, User } from '../models/user.model';

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private url = `${API_URL}/users`;

  // the logged-in user (null = nobody is logged in)
  private currentUserSignal = signal<User | null>(null);

  //שומר את נתוני המשתמש הנוכחי ומאפשר גישה אליו בצורה קריאה בלבד
  currentUser = this.currentUserSignal.asReadonly();
  isLoggedIn = computed(() => this.currentUserSignal() !== null);
  isAdmin = computed(() => this.currentUserSignal()?.role === 'Admin');

  login(data: LoginRequest): Observable<User> {
    return this.http.post<User>(`${this.url}/login`, data).pipe(
      tap(user => this.currentUserSignal.set(user))
    );
  }

  register(data: RegisterRequest): Observable<User> {
    return this.http.post<User>(this.url, data).pipe(
      tap(user => this.currentUserSignal.set(user))
    );
  }

  logout(): void {
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }
}