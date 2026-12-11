import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppUser, UserRole } from '../models/user.model';

const STORAGE_KEY = 'Build Bharat_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private currentUser = signal<AppUser | null>(this.loadUser());

  readonly user = this.currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly role = computed(() => this.currentUser()?.role ?? null);

  /**
   * DEMO LOGIN: no backend yet, so the role is picked on the login form.
   * Later replace the body with an HTTP call and read the role from the API/token.
   */
  login(email: string, role: UserRole): void {
    const user: AppUser = { name: email.split('@')[0], email, role };
    this.currentUser.set(user);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch { /* storage unavailable, user stays logged in for this session */ }
    this.router.navigateByUrl(this.homeRoute());
  }

  logout(): void {
    this.currentUser.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch { /* ignore */ }
    this.router.navigateByUrl('/');
  }

  /** Where this user lands after login. */
  homeRoute(): string {
    switch (this.role()) {
      case 'BUILDER': return '/builder/dashboard';
      case 'CONTRACTOR': return '/contractor/dashboard';
      case 'ADMIN': return '/admin/dashboard';
      default: return '/login';
    }
  }

  /** Admin has no profile page. */
  profileRoute(): string | null {
    switch (this.role()) {
      case 'BUILDER': return '/builder/profile';
      case 'CONTRACTOR': return '/contractor/profile';
      default: return null;
    }
  }

  private loadUser(): AppUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AppUser) : null;
    } catch {
      return null;
    }
  }
}
