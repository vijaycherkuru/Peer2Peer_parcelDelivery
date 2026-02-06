import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'app-theme-preference';
  private isInitialized = new BehaviorSubject<boolean>(false);

  public isInitialized$ = this.isInitialized.asObservable();

  constructor() {
    this.initializeTheme();
  }

  private initializeTheme(): void {
    // Apply consistent landing page inspired theme
    this.applyConsistentTheme();
    this.isInitialized.next(true);
  }

  private applyConsistentTheme(): void {
    const body = document.body;
    
    // Remove any existing theme classes
    body.classList.remove('dark-theme', 'light-theme');
    
    // Apply consistent theme styling
    body.style.fontFamily = 'var(--app-font-family)';
    
    // Update status bar style for mobile
    this.updateStatusBarStyle();
    
    // Update meta theme color for web
    this.updateMetaThemeColor();
  }

  private updateStatusBarStyle(): void {
    // For Capacitor apps
    if ((window as any).StatusBar) {
      (window as any).StatusBar.setStyle({
        style: 'LIGHT'
      });
      (window as any).StatusBar.setBackgroundColor({
        color: '#667eea'
      });
    }
  }

  private updateMetaThemeColor(): void {
    // Update meta theme-color for web browsers
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    metaThemeColor.setAttribute('content', '#667eea');
  }

  // Legacy methods for compatibility - now do nothing
  setTheme(theme: string): void {
    // Theme is now consistent, no switching needed
  }

  toggleTheme(): void {
    // Theme is now consistent, no toggling needed
  }

  getCurrentTheme(): string {
    return 'consistent';
  }

  isDarkMode(): boolean {
    return false; // Always light/consistent theme
  }
}