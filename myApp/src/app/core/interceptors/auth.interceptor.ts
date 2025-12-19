import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { switchMap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getAccessToken();

  // Skip adding token for these endpoints
  const isAuthEndpoint = req.url.includes('/auth/');
  const isCitiesEndpoint = req.url.includes('/cities');
  
  // Skip token logic for auth and cities endpoints
  if (isAuthEndpoint || isCitiesEndpoint) {
    return next(req);
  }
  
  // If no token, proceed without authorization
  if (!token) {
    return next(req);
  }
  
  // If token is expired, try to refresh it first
  if (authService.isTokenExpired()) {
    console.log('🔄 Token expired, attempting refresh...');
    return authService.refreshAccessToken().pipe(
      switchMap(() => {
        const newToken = authService.getAccessToken();
        const clonedRequest = req.clone({
          setHeaders: {
            Authorization: `Bearer ${newToken}`
          }
        });
        return next(clonedRequest);
      }),
      catchError(error => {
        console.error('❌ Token refresh failed in interceptor:', error);
        // Don't logout here - let the auth service handle it
        // Only logout if it's an authentication error (401/403)
        if (error.status === 401 || error.status === 403) {
          console.log('🚪 Authentication failed, logging out...');
          authService.logout();
        }
        return throwError(() => error);
      })
    );
  }
  
  // Token exists and is valid, add it to request
  const clonedRequest = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  }); 
  return next(clonedRequest);
};
