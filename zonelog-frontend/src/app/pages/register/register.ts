import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  imports: [FormsModule, CommonModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  registerObj = {
    name: '',
    email: '',
    password: ''
  };

  constructor(private authService: AuthService, private router: Router) {}

  onRegister() {
    this.authService.register(this.registerObj).subscribe({
      next: (res: any) => {
        alert('Rejestracja udana! Zostałeś zalogowany.');
        
        // Backend od razu zwraca token przy rejestracji (AuthController)
        if (res.authorisation && res.authorisation.token) {
          localStorage.setItem('token', res.authorisation.token);
          localStorage.setItem('user', JSON.stringify(res.user));
        }
        
        this.router.navigate(['/']); // -> HOME
      },
      error: (err) => {
        console.error(err);
        alert('Błąd rejestracji. Sprawdź czy email nie jest już zajęty.');
      }
    });
  }
}