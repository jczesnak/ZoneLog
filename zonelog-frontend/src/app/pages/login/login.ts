import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms'; // Potrzebne do formularzy
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule, RouterLink], // Importujemy moduły
  templateUrl: './login.html',
  styleUrl: './login.css' // lub .css zależnie co masz
})
export class Login {
  loginObj = {
    email: '',
    password: ''
  };
  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    this.authService.login(this.loginObj).subscribe({
      next: (res) => {
        alert('Logowanie udane!');
        this.router.navigate(['/']); // Przekieruj na stronę główną
      },
      error: (err) => {
        this.errorMessage = 'Błędny email lub hasło';
        console.error(err);
      }
    });
  }
}