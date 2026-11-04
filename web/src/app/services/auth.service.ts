
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import {
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  CurrentUserResponse
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:5093/api/auth';

  private readonly tokenKey = 'onlinecourses_token';
  private readonly userKey = 'onlinecourses_user';

  readonly currentUser = signal<CurrentUserResponse | null>(
    this.readStoredUser()
  );

  // Регистрация пользователя
  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        `${this.apiUrl}/register`,
        request
      )
      .pipe(
        tap(response => this.saveSession(response))
      );
  }

  // Вход пользователя
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        `${this.apiUrl}/login`,
        request
      )
      .pipe(
        tap(response => this.saveSession(response))
      );
  }

  // Получение информации о текущем пользователе
  getCurrentUser(): Observable<CurrentUserResponse> {
    const token = this.getToken();

    const headers = token
      ? new HttpHeaders({
          Authorization: `Bearer ${token}`
        })
      : new HttpHeaders();

    return this.http
      .get<CurrentUserResponse>(
        `${this.apiUrl}/me`,
        { headers }
      )
      .pipe(
        tap(user => this.currentUser.set(user))
      );
  }

  // Получение JWT
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  // Проверка авторизации
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Выход из аккаунта
  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);

    this.currentUser.set(null);
  }

  // Сохранение сессии после входа или регистрации
  private saveSession(response: AuthResponse): void {
    const user: CurrentUserResponse = {
      id: response.userId,
      email: response.email,
      displayName: response.displayName
    };

    localStorage.setItem(
      this.tokenKey,
      response.accessToken
    );

    localStorage.setItem(
      this.userKey,
      JSON.stringify(user)
    );

    this.currentUser.set(user);
  }

  // Восстановление пользователя после перезагрузки страницы
  private readStoredUser(): CurrentUserResponse | null {
    const storedUser = localStorage.getItem(this.userKey);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as CurrentUserResponse;
    } catch {
      localStorage.removeItem(this.userKey);
      return null;
    }
  }
}
