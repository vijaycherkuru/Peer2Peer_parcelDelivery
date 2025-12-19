import { Component, OnInit, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule],
})
export class AppComponent implements OnInit {
  constructor(
    private themeService: ThemeService,
    private renderer: Renderer2
  ) {
    console.log('App Component Initialized');
    this.initializeTheme();
  }

  ngOnInit() {
    // Track keyboard vs mouse navigation for accessibility
    this.setupNavigationTracking();
  }

  private initializeTheme(): void {
    // Theme service automatically initializes and applies saved preference
    this.themeService.isDarkMode$.subscribe(isDark => {
      console.log(`Theme changed: ${isDark ? 'Dark' : 'Light'} mode`);
    });
  }

  private setupNavigationTracking(): void {
    // Add class to body when using mouse (removes focus outlines)
    this.renderer.listen('document', 'mousedown', () => {
      this.renderer.addClass(document.body, 'mouse-navigation');
    });

    // Remove class when using keyboard (shows focus outlines)
    this.renderer.listen('document', 'keydown', () => {
      this.renderer.removeClass(document.body, 'mouse-navigation');
    });
  }
}
