import { Component, OnInit, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { environment } from '../environments/environment';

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
    if (!environment.production) {
      console.log('App Component Initialized');
    }
    this.initializeTheme();
  }

  ngOnInit() {
    // Track keyboard vs mouse navigation for accessibility
    this.setupNavigationTracking();
  }

  private initializeTheme(): void {
    // Theme service automatically initializes consistent theme
    if (!environment.production) {
      console.log('Consistent theme applied');
    }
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
