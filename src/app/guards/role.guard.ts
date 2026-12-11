import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

/** Route must have data: { role: 'BUILDER' | 'CONTRACTOR' | 'ADMIN' }. */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const required = route.data['role'] as UserRole;
  if (auth.role() === required) return true;
  return router.createUrlTree([auth.isLoggedIn() ? auth.homeRoute() : '/login']);
};
