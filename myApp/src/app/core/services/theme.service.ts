import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ThemeMode = 'light' | 'dark' | 'auto';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'app-theme-preference';
  private currentTheme = new BehaviorSubject<ThemeMode>('auto');
  private isDarkMode = new BehaviorSubject<boolean>(false);

  public theme$ = this.currentTheme.asObservable();
  public isDarkMode$ = this.isDarkMode.asObservable();

  constructor() {
    this.initializeTheme();
    this.setupSystemThemeListener();
  }

  private initializeTheme(): void {
    const savedTheme = localStorage.getItem(this.THEME_KEY) as ThemeMode;
    const theme = savedTheme || 'auto';
    this.setTheme(theme);
  }

  private setupSystemThemeListener(): void {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Initial check
    this.updateDarkModeStatus();
    
    // Listen for changes
    mediaQuery.addEventListener('change', () => {
      this.updateDarkModeStatus();
    });
  }

  private updateDarkModeStatus(): void {
    const currentTheme = this.currentTheme.value;
    let isDark = false;

    if (currentTheme === 'dark') {
      isDark = true;
    } else if (currentTheme === 'light') {
      isDark = false;
    } else {
      // Auto mode - follow system preference
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    this.isDarkMode.next(isDark);
    this.applyTheme(isDark);
  }

  private applyTheme(isDark: boolean): void {
    const body = document.body;
    
    if (isDark) {
      body.classList.add('dark-theme');
      body.classList.remove('light-theme');
    } else {
      body.classList.add('light-theme');
      body.classList.remove('dark-theme');
    }

    // Update status bar style for mobile
    this.updateStatusBarStyle(isDark);
  }

  private updateStatusBarStyle(isDark: boolean): void {
    // For Capacitor apps
    if ((window as any).StatusBar) {
      if (isDark) {
        (window as any).StatusBar.setStyle('DARK');
        (window as any).StatusBar.setBackgroundColor('#000000');
      } else {
        (window as any).StatusBar.setStyle('LIGHT');
        (window as any).StatusBar.setBackgroundColor('#ffffff');
      }
    }

    // Update meta theme-color for web
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isDark ? '#000000' : '#ffffff');
    }
  }

  public setTheme(theme: ThemeMode): void {
    this.currentTheme.next(theme);
    localStorage.setItem(this.THEME_KEY, theme);
    this.updateDarkModeStatus();
  }

  public toggleTheme(): void {
    const current = this.currentTheme.value;
    let newTheme: ThemeMode;

    switch (current) {
      case 'light':
        newTheme = 'dark';
        break;
      case 'dark':
        newTheme = 'auto';
        break;
      case 'auto':
        newTheme = 'light';
        break;
      default:
        newTheme = 'auto';
    }

    this.setTheme(newTheme);
  }

  public getCurrentTheme(): ThemeMode {
    return this.currentTheme.value;
  }

  public getIsDarkMode(): boolean {
    return this.isDarkMode.value;
  }
}