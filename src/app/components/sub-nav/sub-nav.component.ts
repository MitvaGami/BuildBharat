import { Component } from '@angular/core';
import { computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sub-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sub-nav.component.html',
  styleUrl: './sub-nav.component.css'
})
export class SubNavComponent {
  private auth = inject(AuthService);

  /** Builders and contractors use the sidebar in their shell, so only the admin gets a tab bar here. */
  links = computed(() => {
    switch (this.auth.role()) {
      case 'ADMIN':
        return [{ label: 'Dashboard', path: '/admin/dashboard' }];
      default:
        return [];
    }
  });
}
