import { HttpInterceptorFn, HttpErrorResponse, HttpResponse } from '@angular/common/http'; // Dodano HttpResponse
import { inject } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs'; // Dodano tap
import { NotificationService } from '../services/notification.service';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);
  const router = inject(Router);

  return next(req).pipe(
    // 1. OBSŁUGA SUKCESÓW (Zielone dymki)
    tap((event) => {
      if (event instanceof HttpResponse) {
        
        // Ignorujemy metody GET (pobieranie danych), żeby nie spamować
        if (req.method !== 'GET') {
          
          // Sprawdzamy czy Backend (Laravel) przysłał wiadomość w body
          // Laravel często zwraca: { message: "Sprzęt dodany", data: ... }
          const body = event.body as any;

          if (body && body.message) {
            notificationService.show(body.message, 'success');
          }
          
          // Specjalny przypadek dla Logowania (jeśli backend nie zwraca 'message')
          // Sprawdzamy po URL requestu
          else if (req.url.includes('/login')) {
             notificationService.show('Zalogowano pomyślnie. Witaj w Zonie.', 'success');
          }
          else if (req.url.includes('/register')) {
             notificationService.show('Konto utworzone pomyślnie.', 'success');
          }
        }
      }
    }),

    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'Wystąpiła nieznana anomalia.';

      if (error.status === 0) {
        errorMessage = 'Błąd połączenia. Serwer jest offline lub jesteś bez internetu.';
      } 
      else if (error.error instanceof ErrorEvent) {
        errorMessage = `Błąd klienta: ${error.error.message}`;
      } else {
        switch (error.status) {
          case 401:
            errorMessage = 'Sesja wygasła. Zaloguj się ponownie.';
            break;
          case 403:
            errorMessage = 'Brak uprawnień. Dostęp zabroniony.';
            break;
          case 404:
            errorMessage = 'Nie znaleziono zasobu w bazie danych.';
            break;
          case 422:
            errorMessage = error.error.message || 'Błąd walidacji danych.';
            break;
          case 500:
            errorMessage = 'Krytyczny błąd serwera. Skontaktuj się z administratorem.';
            break;
          default:
            errorMessage = error.error?.message || `Błąd HTTP: ${error.status}`;
        }
      }

      notificationService.show(errorMessage, 'error');
      return throwError(() => error);
    })
  );
};