import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

import { ThemeToggleComponent } from '../../../components/theme-toggle/theme-toggle.component';
interface NavItem { label: string; path?: string; icon: string; }

@Component({
  selector: 'app-builder-shell',
  standalone: true,
  imports: [ThemeToggleComponent, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './builder-shell.component.html',
  styleUrl: './builder-shell.component.css'
})
export class BuilderShellComponent {
  auth = inject(AuthService);
  initial = computed(() => (this.auth.user()?.name ?? 'B').charAt(0).toUpperCase());

  /** Items without a path are not built yet and show as disabled. */
  items: NavItem[] = [
    { label: 'Dashboard', path: '/builder/dashboard', icon: 'M12 2 3 7l9 5 9-5-9-5ZM3 12l9 5 9-5M3 17l9 5 9-5' },
    { label: 'Projects', path: '/builder/projects', icon: 'M4 21V8l8-5 8 5v13M9 21v-6h6v6M9 11h.01M15 11h.01' },
    { label: 'Profile', path: '/builder/profile', icon: 'M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8' },
    { label: 'Bidding', icon: 'M3 12V4h8l9 9-8 8-9-9Z' },
    { label: 'Progress tracking', icon: 'M3 3v18h18M7 14l4-4 3 3 5-6' },
    { label: 'Documents', icon: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6ZM14 3v6h6' },
    { label: 'Team & roles', icon: 'M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M21 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' },
    { label: 'Analytics', icon: 'M4 20V10M10 20V4M16 20v-8M22 20H2' }
  ];

  logout(): void { this.auth.logout(); }
}
