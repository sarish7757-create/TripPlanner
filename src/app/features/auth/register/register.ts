import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { passwordMatchValidator } from '../../../core/password-match.validator';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private authService = inject(AuthService);
  private router = inject(Router);

  errorMessage = signal('');
  submitted = signal(false);

  registerForm = new FormGroup(
    {
      id: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/^\d{9}$/)],
      }),
      name: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(20),
          Validators.pattern(/^[A-Za-z0-9_]+$/),
        ],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(8),
          // לפי הדרישה: לפחות אות אחת באנגלית וספרה אחת
          Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/),
        ],
      }),
      verifyPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: [passwordMatchValidator] }
  );

  onSubmit(): void {
    this.submitted.set(true);

    if (this.registerForm.invalid) {
      return;
    }

    this.errorMessage.set('');

    const { id, name, password } = this.registerForm.getRawValue();

    this.authService.register({ id, name, password }).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err: HttpErrorResponse) => {
        if (err.status === 0) {
          this.errorMessage.set('Server is not available, please try again later');
        } else if (err.status === 409) {
          this.errorMessage.set(err.error);
        } else {
          this.errorMessage.set('Registration failed, please check your details');
        }
      },
    });
  }
}
