import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth';



//Jak tego użyć? Gdy będziesz tworzył routing dla Panelu Admina w app.routes.ts, dodasz po prostu: canActivate: [authGuard].

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    return true; // Wpuszczamy
  } else {
    router.navigate(['/login']); // Nie wpuszczamy, kierujemy do logowania
    return false;
  }
};