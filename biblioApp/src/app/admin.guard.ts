import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Direct check for browser environment
  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('auth_token');
    const userJson = localStorage.getItem('currentUser');
    
    if (token && userJson) {
      try {
        const user = JSON.parse(userJson);
        if (user && user.role === 'ADMIN') {
          return true;
        }
      } catch (e) {
      }
    }
  } else if (authService.isAuthenticated() && authService.isAdmin()) {
    return true;
  }
  // Rediriger vers la page d'accueil si pas admin
  router.navigate(['/'], { replaceUrl: true });
  return false;
};
