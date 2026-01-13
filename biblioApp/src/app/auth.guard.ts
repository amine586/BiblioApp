import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Direct check for browser environment to avoid SSR/hydration issues
  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('auth_token');
    if (token) {
      return true;
    }
  } else if (authService.isAuthenticated()) {
    // Fallback to service check for non-browser environments
    return true;
  }
  router.navigate(['/login'], { replaceUrl: true });
  return false;
};
