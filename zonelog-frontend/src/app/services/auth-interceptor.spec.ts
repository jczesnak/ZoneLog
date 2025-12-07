import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  
  // 1. Pobierz token z LocalStorage
  const token = localStorage.getItem('token');

  // 2. Jeśli token istnieje, sklonuj zapytanie i dodaj nagłówek
  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // 3. Wyślij zapytanie dalej, ale nasłuchuj błędów
  return next(authReq).pipe(
    catchError((error) => {
      // Jeśli serwer zwróci 401 (Unauthorized), to znaczy, że token wygasł lub jest fałszywy
      if (error.status === 401) {
        localStorage.removeItem('token'); // Czyścimy śmieci
        router.navigate(['/login']); // Wywalamy usera do logowania
      }
      return throwError(() => error);
    })
  );
};