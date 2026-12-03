import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { RoleNames } from '../constants/permissions';
import { ApiResponse } from '../models/api.model';
import {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  MfaSetupResponse,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateBrandingRequest,
  UserProfile,
  VerifyEmailRequest,
  VerifyMfaRequest,
} from '../models/auth.model';
import { ThemeService } from '../services/theme.service';

const ACCESS_TOKEN_KEY = 'hrms_access_token';
const REFRESH_TOKEN_KEY = 'hrms_refresh_token';
const USER_PROFILE_KEY = 'hrms_user_profile';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly themeService = inject(ThemeService);
  private readonly baseUrl = '/api/v1/auth';

  private readonly _accessToken = signal<string | null>(this.readStorage(ACCESS_TOKEN_KEY));
  private readonly _refreshToken = signal<string | null>(this.readStorage(REFRESH_TOKEN_KEY));
  private readonly _user = signal<UserProfile | null>(this.readUserStorage());
  private refreshInFlight$: Observable<AuthResponse> | null = null;

  constructor() {
    const existing = this._user();
    if (existing) {
      this.themeService.applyBrandTheme(existing.brandPrimaryColor, existing.brandSecondaryColor);
    }
  }

  readonly user = this._user.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly isAuthenticated = computed(() => !!this._accessToken() && !!this._user());
  readonly isSuperAdmin = computed(() => {
    const roles = this._user()?.roles ?? [];
    return roles.includes(RoleNames.SUPER_ADMIN);
  });
  readonly isEmployeeOnly = computed(() => {
    const roles = this._user()?.roles ?? [];
    return roles.length > 0 && roles.every((r) => r === RoleNames.EMPLOYEE);
  });

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/login`, payload).pipe(
      map((res) => res.data),
      tap((auth) => this.persistSession(auth)),
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/register`, payload).pipe(
      map((res) => res.data),
      tap((auth) => this.persistSession(auth)),
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = this._refreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }
    if (this.refreshInFlight$) {
      return this.refreshInFlight$;
    }
    this.refreshInFlight$ = this.http
      .post<ApiResponse<AuthResponse>>(`${this.baseUrl}/refresh`, { refreshToken })
      .pipe(
        map((res) => res.data),
        tap((auth) => this.persistSession(auth)),
        catchError((err) => {
          this.clearSession();
          return throwError(() => err);
        }),
        finalize(() => {
          this.refreshInFlight$ = null;
        }),
        shareReplay(1),
      );
    return this.refreshInFlight$;
  }

  fetchProfile(): Observable<UserProfile> {
    return this.http.get<ApiResponse<UserProfile>>(`${this.baseUrl}/me`).pipe(
      map((res) => res.data),
      tap((profile) => {
        this._user.set(profile);
        this.writeStorage(USER_PROFILE_KEY, JSON.stringify(profile));
        this.themeService.applyBrandTheme(profile.brandPrimaryColor, profile.brandSecondaryColor);
      }),
    );
  }

  updateBranding(payload: UpdateBrandingRequest): Observable<UserProfile> {
    return this.http.put<ApiResponse<UserProfile>>(`${this.baseUrl}/branding`, payload).pipe(
      map((res) => res.data),
      tap((profile) => {
        this._user.set(profile);
        this.writeStorage(USER_PROFILE_KEY, JSON.stringify(profile));
        this.themeService.applyBrandTheme(profile.brandPrimaryColor, profile.brandSecondaryColor);
      }),
    );
  }

  logout(redirectToLogin = true): Observable<void> {
    const refreshToken = this._refreshToken();
    const request$ = refreshToken
      ? this.http
          .post<ApiResponse<void>>(`${this.baseUrl}/logout`, { refreshToken })
          .pipe(
            map(() => void 0),
            catchError(() => of(void 0)),
          )
      : of(void 0);

    return request$.pipe(
      tap(() => {
        this.clearSession();
        if (redirectToLogin) {
          void this.router.navigate(['/login']);
        }
      }),
    );
  }

  forgotPassword(payload: ForgotPasswordRequest): Observable<string> {
    return this.http
      .post<ApiResponse<void>>(`${this.baseUrl}/forgot-password`, payload)
      .pipe(map((res) => res.message));
  }

  resetPassword(payload: ResetPasswordRequest): Observable<string> {
    return this.http
      .post<ApiResponse<void>>(`${this.baseUrl}/reset-password`, payload)
      .pipe(map((res) => res.message));
  }

  verifyEmail(payload: VerifyEmailRequest): Observable<string> {
    return this.http
      .post<ApiResponse<void>>(`${this.baseUrl}/verify-email`, payload)
      .pipe(map((res) => res.message));
  }

  enableMfa(): Observable<MfaSetupResponse> {
    return this.http
      .post<ApiResponse<MfaSetupResponse>>(`${this.baseUrl}/enable-mfa`, {})
      .pipe(map((res) => res.data));
  }

  verifyMfa(payload: VerifyMfaRequest): Observable<string> {
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/verify-mfa`, payload).pipe(
      map((res) => res.message),
      tap(() => {
        const current = this._user();
        if (current) {
          const updated = { ...current, mfaEnabled: true };
          this._user.set(updated);
          this.writeStorage(USER_PROFILE_KEY, JSON.stringify(updated));
        }
      }),
    );
  }

  hasPermission(permission: string): boolean {
    const user = this._user();
    if (!user) return false;
    return user.permissions.includes(permission) || user.roles.includes(RoleNames.SUPER_ADMIN);
  }

  hasAnyPermission(permissions: string[]): boolean {
    if (!permissions.length) return true;
    return permissions.some((p) => this.hasPermission(p));
  }

  hasRole(role: string): boolean {
    return this._user()?.roles.includes(role) ?? false;
  }

  defaultLandingRoute(): string {
    const user = this._user();
    if (!user) return '/login';
    if (user.roles.includes(RoleNames.SUPER_ADMIN)) {
      return '/super-admin/dashboard';
    }
    if (user.roles.length > 0 && user.roles.every((r) => r === RoleNames.EMPLOYEE)) {
      return '/employee/dashboard';
    }
    return '/app/dashboard';
  }

  clearSession(): void {
    this._accessToken.set(null);
    this._refreshToken.set(null);
    this._user.set(null);
    this.removeStorage(ACCESS_TOKEN_KEY);
    this.removeStorage(REFRESH_TOKEN_KEY);
    this.removeStorage(USER_PROFILE_KEY);
    this.themeService.resetTheme();
  }

  private persistSession(auth: AuthResponse): void {
    this._accessToken.set(auth.accessToken);
    this._refreshToken.set(auth.refreshToken);
    this._user.set(auth.user);
    this.writeStorage(ACCESS_TOKEN_KEY, auth.accessToken);
    this.writeStorage(REFRESH_TOKEN_KEY, auth.refreshToken);
    this.writeStorage(USER_PROFILE_KEY, JSON.stringify(auth.user));
    this.themeService.applyBrandTheme(auth.user.brandPrimaryColor, auth.user.brandSecondaryColor);
  }

  private readStorage(key: string): string | null {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch {
      // Ignore storage quota / SSR unavailability
    }
  }

  private removeStorage(key: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignore
    }
  }

  private readUserStorage(): UserProfile | null {
    const raw = this.readStorage(USER_PROFILE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  }
}
