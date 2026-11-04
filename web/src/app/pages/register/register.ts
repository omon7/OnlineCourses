
import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [
      Validators.required,
      Validators.email,
      Validators.maxLength(200)
    ]],

    displayName: ['', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(100)
    ]],

    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(128)
    ]]
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.authService.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/');
      },

      error: (err: HttpErrorResponse) => {
        console.error('Ошибка регистрации:', err);

        this.loading.set(false);

        const validationErrors =
          err.error?.errors as Record<string, string[]> | undefined;

        if (validationErrors) {
          this.error.set(
            Object.values(validationErrors).flat().join(' ')
          );
          return;
        }

        if (err.status === 0) {
          this.error.set('Нет подключения к серверу.');
          return;
        }

        this.error.set(
          err.error?.detail ||
          err.error?.title ||
          'Не удалось зарегистрироваться. Попробуй другой Email.'
        );
      }
    });
  }
}
