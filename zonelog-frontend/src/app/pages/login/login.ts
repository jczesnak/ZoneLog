import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true, // Zmieniłem na standalone: true zgodnie z Twoją strukturą imports
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginObj = {
    email: '',
    password: '',
    code: '' // Dodano pole na kod 2FA
  };

  errorMessage: string = '';
  needs2FA: boolean = false; // Flaga sterująca widokiem (Hasło vs Kod)

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    this.errorMessage = ''; // Czyść błędy przy każdej próbie

    this.authService.login(this.loginObj).subscribe({
      next: (res) => {
        // Sukces (Token odebrany)
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Login error:', err);

        // SCENARIUSZ 1: Hasło poprawne, ale wymagane 2FA (Backend zwraca 403)
        if (err.status === 403 || (err.error && err.error.status === '2fa_required')) {
          this.needs2FA = true;
          this.errorMessage = ''; // Nie pokazuj błędu, bo to nie błąd, tylko kolejny krok
          return;
        }

        // SCENARIUSZ 2: Zły kod 2FA (Backend zwraca 401 przy włączonym 2FA)
        if (this.needs2FA && err.status === 401) {
          this.errorMessage = 'Nieprawidłowy kod 2FA.';
          return;
        }

        // SCENARIUSZ 3: Zwykły błąd (złe hasło lub email)
        this.errorMessage = 'Błędny email lub hasło.';
      }
    });
  }

  cancel2FA() {
    this.needs2FA = false;
    this.loginObj.code = '';
    this.errorMessage = '';
  }
}
