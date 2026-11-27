import { DOCUMENT, isPlatformBrowser } from '@angular/common';

import { Injectable, inject, PLATFORM_ID, signal } from '@angular/core';

import { LIBRARY_CONFIG } from '../configuration/library.providers';
import { ThemeMode, ThemeName } from './theme.types';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly config = inject(LIBRARY_CONFIG);

  private readonly currentTheme = signal<ThemeName>(this.config.theme.defaultTheme);

  readonly theme = this.currentTheme.asReadonly();

  constructor() {
    this.setMode(this.config.theme.mode);
  }

  setTheme(theme: ThemeName): void {
    this.currentTheme.set(theme);
    this.applyTheme(theme);
  }

  setMode(mode: ThemeMode): void {
    if (mode === 'system') {
      this.applySystemTheme();
      return;
    }

    this.setTheme(mode);
  }

  toggleTheme(): void {
    this.setTheme(this.currentTheme() === 'light' ? 'dark' : 'light');
  }

  private applySystemTheme(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    this.setTheme(prefersDark ? 'dark' : 'light');
  }

  private applyTheme(theme: ThemeName): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.document.documentElement.setAttribute('data-theme', theme);
  }
}
