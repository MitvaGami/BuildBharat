import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { BidService } from '../../../services/bid.service';
import { ProjectService } from '../../../services/project.service';

import { ThemeToggleComponent } from '../../../components/theme-toggle/theme-toggle.component';
interface NavItem { label: string; path?: string; icon: string; }

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [ThemeToggleComponent, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.css'
})
export class AdminShellComponent {
  auth = inject(AuthService);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  initial = computed(() => (this.auth.user()?.name ?? 'A').charAt(0).toUpperCase());

  /** Open projects that already have bids, shown as the dot on the bell. */
  awaiting = computed(() =>
    this.projects.projects().filter((p) => p.status === 'OPEN' && this.bids.countFor(p.id) > 0).length);

  /** Items without a path are not built yet and show as disabled. */
  items: NavItem[] = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: 'M3 11 12 3l9 8M5 10v10h14V10M10 20v-6h4v6' },
    { label: 'Projects', icon: 'M4 21V4h9v17M13 9h7v12M8 8h1M8 12h1M8 16h1M16 13h1M16 17h1M3 21h18' },
    { label: 'Bids & Assignments', icon: 'M14 13 5.5 21.5a2.1 2.1 0 0 1-3-3L11 10M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8' },
    { label: 'Users', icon: 'M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M21 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' },
    { label: 'Reports', icon: 'M4 20V10M10 20V4M16 20v-8M22 20H2' }
  ];

  logout(): void { this.auth.logout(); }
}
