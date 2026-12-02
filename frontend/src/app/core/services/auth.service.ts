import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { AuthResponse, User } from '../../models/models';
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly tokenKey = 'brainage_access_token';
  private readonly userKey = 'brainage_user';
  readonly user = signal<User | null>(this.readUser());
  readonly isAuthenticated = signal(Boolean(localStorage.getItem(this.tokenKey)));
  login(username: string, password: string) {
    return this.api
      .post<AuthResponse>('/auth/login', { username, password })
      .pipe(tap((data) => this.setSession(data)));
  }
  register(username: string, display_name: string, password: string) {
    return this.api.post<{ data: User }>('/auth/register', { username, display_name, password });
  }
  refreshProfile() {
    return this.api.get<{ data: User }>('/auth/me').pipe(tap(({ data }) => this.setUser(data)));
  }
  logout() {
    return this.api.post<void>('/auth/logout', {}).pipe(
      tap(() => this.clearSession()),
      catchError((error) => {
        this.clearSession();
        return throwError(() => error);
      }),
    );
  }
  token() {
    return localStorage.getItem(this.tokenKey);
  }
  hasRole(role: string) {
    return this.user()?.role === role;
  }
  clearSession() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.user.set(null);
    this.isAuthenticated.set(false);
  }
  private setSession(data: AuthResponse) {
    localStorage.setItem(this.tokenKey, data.access_token);
    this.setUser(data.user);
    this.isAuthenticated.set(true);
  }
  private setUser(user: User) {
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.user.set(user);
  }
  private readUser(): User | null {
    try {
      const value = localStorage.getItem(this.userKey);
      return value ? (JSON.parse(value) as User) : null;
    } catch {
      return null;
    }
  }
}
