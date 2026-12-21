import { Component, computed, inject } from '@angular/core';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.css'
})
export class ThemeToggleComponent {
  theme = inject(ThemeService);
  label = computed(() => `Switch to ${this.theme.theme() === 'dark' ? 'light' : 'dark'} mode`);
}
