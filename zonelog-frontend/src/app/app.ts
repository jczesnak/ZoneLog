import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from './services/auth';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { ThemeService } from './services/theme.service'; // <--- 1. Importujemy serwis
import { NotificationToastComponent } from './components/ui/notification-toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule, SpinnerComponent, NotificationToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  title = 'ZoneLog';

  constructor(
    public authService: AuthService,
    private router: Router,
    public themeService: ThemeService 
  ) {}

  get user() {
    return this.authService.getUser();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
