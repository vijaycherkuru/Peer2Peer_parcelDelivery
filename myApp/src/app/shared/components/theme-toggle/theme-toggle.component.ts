import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ThemeService, ThemeMode } from '../../../core/services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <ion-button 
      fill="clear" 
      size="small"
      (click)="toggleTheme()"
      [title]="getTooltipText()">
      <ion-icon 
        [name]="getIconName()" 
        slot="icon-only">
      </ion-icon>
    </ion-button>
  `,
  styles: [`
    ion-button {
      --color: var(--app-text-primary);
      --background-hover: var(--app-surface);
      --border-radius: 8px;
      margin: 0;
    }

    ion-icon {
      font-size: 20px;
      transition: transform 0.3s ease;
    }

    ion-button:hover ion-icon {
      transform: scale(1.1);
    }
  `]
})
export class ThemeToggleComponent implements OnInit {
  currentTheme: ThemeMode = 'auto';
  isDarkMode = false;

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    // Subscribe to theme changes
    this.themeService.theme$.subscribe(theme => {
      this.currentTheme = theme;
    });

    this.themeService.isDarkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  getIconName(): string {
    switch (this.currentTheme) {
      case 'light':
        return 'sunny-outline';
      case 'dark':
        return 'moon-outline';
      case 'auto':
        return this.isDarkMode ? 'phone-portrait-outline' : 'phone-portrait-outline';
      default:
        return 'contrast-outline';
    }
  }

  getTooltipText(): string {
    switch (this.currentTheme) {
      case 'light':
        return 'Switch to Dark Mode';
      case 'dark':
        return 'Switch to Auto Mode';
      case 'auto':
        return 'Switch to Light Mode';
      default:
        return 'Toggle Theme';
    }
  }
}