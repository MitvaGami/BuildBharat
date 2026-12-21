import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

import { ThemeToggleComponent } from '../../../components/theme-toggle/theme-toggle.component';
@Component({
  selector: 'app-contractor-shell',
  standalone: true,
  imports: [ThemeToggleComponent, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './contractor-shell.component.html',
  styleUrl: './contractor-shell.component.css'
})
export class ContractorShellComponent {
  auth = inject(AuthService);
  initial = computed(() => (this.auth.user()?.name ?? 'C').charAt(0).toUpperCase());

  items = [
    { label: 'Dashboard', path: '/contractor/dashboard', icon: 'M12 2 3 7l9 5 9-5-9-5ZM3 12l9 5 9-5M3 17l9 5 9-5' },
    { label: 'Available Projects', path: '/contractor/projects', icon: 'M4 21V4h9v17M13 9h7v12M8 8h1M8 12h1M8 16h1M16 13h1M16 17h1M3 21h18' },
    { label: 'My Bids', path: '/contractor/my-bids', icon: 'M3 12V4h8l9 9-8 8-9-9ZM7.5 8.5h.01' },
    { label: 'Assigned Work', path: '/contractor/assigned', icon: 'M2 18h20M4 18v-2a8 8 0 0 1 16 0v2M12 8v8' },
    { label: 'Profile', path: '/contractor/profile', icon: 'M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8' }
  ];

  logout(): void { this.auth.logout(); }
}
