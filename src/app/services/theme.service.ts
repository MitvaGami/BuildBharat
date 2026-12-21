import { Injectable, effect, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'buildbharat_theme';

/** Holds the current theme and applies it to <html data-theme="...">. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(this.initial());

  constructor() {
    effect(() => {
      const t = this.theme();
      const root = document.documentElement;
      root.setAttribute('data-theme', t);
      root.style.colorScheme = t;
    });
  }

  toggle(): void {
    this.set(this.theme() === 'dark' ? 'light' : 'dark');
  }

  set(theme: Theme): void {
    this.theme.set(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch { /* storage unavailable, the choice lasts until the page is closed */ }
  }

  /** Saved choice first. Otherwise dark, which is the default look of Build Bharat. */
  private initial(): Theme {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch { /* ignore */ }
    return 'dark';
  }
}
