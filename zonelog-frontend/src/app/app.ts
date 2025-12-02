import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { AuthService } from './services/auth';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, CommonModule], 
  templateUrl: './app.html',
  styleUrl: './app.css' 
})
export class AppComponent {
  title = 'zonelog-frontend';

  constructor(public authService: AuthService, private router: Router) {}

  // Funkcja wylogowania wywoływana z Navbara
  logout() {
    this.authService.logout();
    this.router.navigate(['/login']); // Przekieruj na logowanie
  }
}