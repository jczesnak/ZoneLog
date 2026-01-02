import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css' 
})
export class ResetPasswordComponent implements OnInit {

  showPassword = false;
  showConfirmPassword = false;

  // Dane formularza
  form: any = {
    token: '',
    email: '',
    password: '',
    password_confirmation: ''
  };

  message: string = '';
  error: string = '';
  isLoading: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Pobierz token i email z linku URL
    this.route.queryParams.subscribe(params => {
      this.form.token = params['token'];
      this.form.email = params['email'];
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit() {
    // 1. Walidacja zgodności pól (frontend)
    if (this.form.password !== this.form.password_confirmation) {
      this.error = 'Podane hasła nie są identyczne.';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.message = '';

    this.authService.resetPassword(this.form).subscribe({
      next: () => {
        this.isLoading = false;
        this.message = 'Hasło zostało zmienione pomyślnie! Przekierowanie za 15 sekund...';
        setTimeout(() => this.router.navigate(['/login']), 15000);
      },
      error: (err) => {
        this.isLoading = false;
        
        if (err.error && err.error.message) {
           this.error = err.error.message;
        } else {
           this.error = 'Wystąpił błąd. Token może być nieważny lub hasło nie spełnia wymagań.';
        }
        
        console.error(err);
      }
    });
  }
}