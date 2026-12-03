import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { ToastService, extractApiError } from '../services/toast.service';

const PUBLIC_AUTH_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/forgot-password',
  '/api/v1/auth/reset-password',
  '/api/v1/auth/verify-email',
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => req.url.includes(path));
  const token = authService.accessToken();

  const authReq =
    token && !isPublicAuth
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !isPublicAuth) {
        return authService.refreshToken().pipe(
          switchMap((refreshed) => {
            const retried = req.clone({
              setHeaders: {
                Authorization: `Bearer ${refreshed.accessToken}`,
              },
            });
            return next(retried);
          }),
          catchError((refreshErr) => {
            authService.clearSession();
            toast.warning('Session expired', 'Please sign in again to continue.');
            void router.navigate(['/login']);
            return throwError(() => refreshErr);
          }),
        );
      }

      if (error instanceof HttpErrorResponse && error.status === 403) {
        const parsed = extractApiError(error);
        toast.error('Access denied', parsed.message);
      }

      return throwError(() => error);
    }),
  );
};
