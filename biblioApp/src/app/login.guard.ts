import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Guard to prevent authenticated users from accessing login/register pages
 */
export const loginGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Direct check for browser environment to avoid SSR/hydration issues
  let isAuthenticated = false;
  
  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('auth_token');
    isAuthenticated = !!token;
  } else {
    isAuthenticated = authService.isAuthenticated();
  }

  // If user is already authenticated, redirect to home
  if (isAuthenticated) {
    router.navigate(['/'], { replaceUrl: true });
    return false;
  }
  return true;
};
