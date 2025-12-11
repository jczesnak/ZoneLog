import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  
  // SZPIEG 1: Czy interceptor w ogóle startuje?
  console.log('🔍 [AuthInterceptor] Startuje dla zapytania:', req.url);

  const token = localStorage.getItem('token');

  // SZPIEG 2: Czy znalazł token?
  console.log('🔑 [AuthInterceptor] Token w LocalStorage:', token ? 'JEST (ok)' : 'BRAK (błąd!)');

  let authReq = req;

  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    // SZPIEG 3: Czy dokleił nagłówek?
    console.log('✅ [AuthInterceptor] Nagłówek Authorization dodany!');
  }

  return next(authReq).pipe(
    catchError((error) => {
      if (error.status === 401) {
        console.error('⛔ [AuthInterceptor] Błąd 401 - Wylogowuję...');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};