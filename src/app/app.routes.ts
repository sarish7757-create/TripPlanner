import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Home } from './features/layout/home/home';
import { Welcome } from './features/layout/welcome/welcome';
import { authGuard } from './core/auth.guard';
import { TripDetails } from './features/bookings/trip-details/trip-details';
import { MyTrips } from './features/bookings/my-trips/my-trips';
import { AllTrips } from './features/trips/all-trips/all-trips';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'home', 
    component: Home, 
    canActivate: [authGuard],
    children: [
      { path: '', component: Welcome },
       { path: 'all-trips', component: AllTrips },
       { path: 'my-trips', component: MyTrips },                 // you, later
       { path: 'trip-details/:id', component: TripDetails },     // you, later
    ], },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];
