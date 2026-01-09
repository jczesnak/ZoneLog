import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Sprawdzamy rolę (korzystamy z metody, którą dodałeś do AuthService)
  if (authService.isAdmin()) {
    return true; // Jest adminem -> Wpuszczamy
  } else {
    // Jest zalogowany, ale nie jest adminem -> Wyrzucamy na stronę główną
    router.navigate(['/']);
    return false;
  }
};
