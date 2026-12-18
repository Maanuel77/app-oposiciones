// [IA]
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../features/auth/auth.service';


export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  } else {
    const roles = route.data['roles'] as Array<'USER' | 'ADMIN'> | undefined;
    if (roles && roles.includes(authService.rol() as 'USER' | 'ADMIN')) {
      return true;
    } else {
      return router.createUrlTree(['/tests']);
    }
  }
};