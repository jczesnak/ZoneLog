import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://127.0.0.1:8000/api'; // Adres backendu

  constructor(private http: HttpClient) { }

  // Funkcja logowania
  login(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, data).pipe(
      tap((response: any) => {
        // Jeśli logowanie się uda, zapisz token w przeglądarce
        if (response.authorisation && response.authorisation.token) {
          localStorage.setItem('token', response.authorisation.token);
          localStorage.setItem('user', JSON.stringify(response.user));
        }
      })
    );
  }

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

  updateProfile(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/profile`, formData);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  // 2. Ustaw nowe hasło (podaj token, email i nowe hasło)
  resetPassword(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, data);
  }

  getUser(): any {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;

    const user = JSON.parse(userStr);

    // Jeśli user ma awatar, naprawiamy ścieżkę (jeśli to tylko 'avatars/...')
    if (user.avatar_path && !user.avatar_path.startsWith('http')) {
      user.avatar_url = `http://127.0.0.1:8000/storage/${user.avatar_path}`;
    } else {
      user.avatar_url = user.avatar_path; // Jeśli null lub już pełny link
    }

    return user;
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