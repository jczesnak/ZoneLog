import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPasswordComponent {
  email: string = '';
  isLoading: boolean = false;
  message: string = '';
  error: string = '';

  constructor(private authService: AuthService) {}

  onSubmit() {
    this.isLoading = true;
    this.message = '';
    this.error = '';

    this.authService.forgotPassword(this.email).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        // Sukces: Backend zapisał link w logach
        this.message = 'Link resetujący został wysłany! Sprawdź swoje logi (lub email).';
      },
      error: (err) => {
        this.isLoading = false;
        this.error = 'Nie znaleziono takiego adresu e-mail.';
      }
    });
  }
}