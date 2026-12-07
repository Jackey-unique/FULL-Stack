import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { AuthResponse, User } from '../../models/models';
/** Manages account access and exposes the active browser session as Angular signals. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly tokenKey = 'brainage_access_token';
  private readonly userKey = 'brainage_user';
  readonly user = signal<User | null>(this.readUser());
  readonly isAuthenticated = signal(Boolean(localStorage.getItem(this.tokenKey)));
  /**
   * Signs in and stores the token and profile returned by the API.
   * @param username Account login name.
   * @param password Account password.
   * @returns Observable of the API response.
   */
  login(username: string, password: string) {
    return this.api
      .post<AuthResponse>('/auth/login', { username, password })
      .pipe(tap((data) => this.setSession(data)));
  }
  /**
   * Requests a researcher account for administrator approval.
   * @param username Account login name.
   * @param display_name Name shown to other users.
   * @param password Account password.
   * @returns Observable of the API response.
   */
  register(username: string, display_name: string, password: string) {
    return this.api.post<{ data: User }>('/auth/register', { username, display_name, password });
  }
  /**
   * Reloads the profile for the current session.
   * @returns Observable of the API response.
   */
  refreshProfile() {
    return this.api.get<{ data: User }>('/auth/me').pipe(tap(({ data }) => this.setUser(data)));
  }
  /**
   * Revokes the token and clears local session state.
   * @returns Observable that completes after the operation.
   */
  logout() {
    return this.api.post<void>('/auth/logout', {}).pipe(
      tap(() => this.clearSession()),
      catchError((error) => {
        this.clearSession();
        return throwError(() => error);
      }),
    );
  }
  /**
   * Reads the current bearer token from browser storage.
   * @returns The stored bearer token, or null.
   */
  token() {
    return localStorage.getItem(this.tokenKey);
  }
  /**
   * Compares the active user's role with the requested role.
   * @param role Role to check.
   * @returns Whether the current user holds the role.
   */
  hasRole(role: string) {
    return this.user()?.role === role;
  }
  /**
   * Removes the stored profile and token and resets session signals.
   */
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
