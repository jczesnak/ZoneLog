import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) { }

  login(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, data).pipe(
      tap((response: any) => {
        // Zapisujemy dane tylko jeśli logowanie jest pełne (sukces)
        // Jeśli backend zwróci status '2fa_required' (403), to tu nie wejdzie w 'tap'
        if (response.status === 'success' && response.authorisation && response.authorisation.token) {
          this.setSession(response);
        }
      })
    );
  }

  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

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

  resetPassword(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, data);
  }

  getUser(): any {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;

    const user = JSON.parse(userStr);

    if (user.avatar_path && !user.avatar_path.startsWith('http')) {
      user.avatar_url = `http://127.0.0.1:8000/storage/${user.avatar_path}`;
    } else {
      user.avatar_url = user.avatar_path;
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

  // Helper do zapisu sesji
  setSession(response: any) {
    localStorage.setItem('token', response.authorisation.token);
    localStorage.setItem('user', JSON.stringify(response.user));
  }

  // --- METODY 2FA ---

  // 1. Pobierz QR i sekret
  generate2FA(): Observable<any> {
    return this.http.post(`${this.apiUrl}/2fa/generate`, {});
  }

  // 2. Aktywuj kodem
  enable2FA(code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/2fa/enable`, { code });
  }

  // 3. Wyłącz hasłem
  disable2FA(password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/2fa/disable`, { password });
  }
}
