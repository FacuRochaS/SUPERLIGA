import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const path = route.routeConfig?.path ?? '';

  if (auth.isAuthenticated()) {
    if (path === 'login') {
      return router.parseUrl('/app/roster');
    }
    return true;
  }

  if (path === 'login') {
    return true;
  }

  return router.parseUrl('/login');
};
