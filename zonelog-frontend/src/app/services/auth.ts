import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://127.0.0.1:8000/api'; // Adres Twojego backendu

  constructor(private http: HttpClient) { }

  // Funkcja logowania
  login(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, data).pipe(
      tap((response: any) => {
        // Jeśli logowanie się uda, zapisz token w przeglądarce
        if (response.authorisation && response.authorisation.token) {
          localStorage.setItem('token', response.authorisation.token);
          // Opcjonalnie: zapisz dane usera
          localStorage.setItem('user', JSON.stringify(response.user));
        }
      })
    );
  }

  // Funkcja rejestracji (przyda się później)
  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  // Sprawdzenie czy użytkownik jest zalogowany
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  // Wylogowanie
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }


  isAdmin(): boolean {
  const userString = localStorage.getItem('user');
  if (userString) {
    const user = JSON.parse(userString);
    return user.role === 'admin';
  }
  return false;
}
}