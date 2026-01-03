import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from './services/auth';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { ThemeService } from './services/theme.service'; // <--- 1. Importujemy serwis

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule, SpinnerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  title = 'ZoneLog';

  constructor(
    public authService: AuthService,
    private router: Router,
    public themeService: ThemeService // <--- 2. Wstrzykujemy go tutaj. To uruchamia logikę motywu.
  ) {}

  get user() {
    return this.authService.getUser();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
