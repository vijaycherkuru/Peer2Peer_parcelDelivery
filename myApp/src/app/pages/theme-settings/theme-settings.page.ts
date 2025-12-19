import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ThemeService, ThemeMode } from '../../core/services/theme.service';

@Component({
  selector: 'app-theme-settings',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <ion-header [translucent]="true">
      <ion-toolbar>
        <ion-title>Theme Settings</ion-title>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/"></ion-back-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content [fullscreen]="true" class="ion-padding">
      <div class="theme-preview-container">
        <h2>Choose Your Theme</h2>
        <p class="theme-description">
          Select how you want the app to appear. Auto mode follows your device settings.
        </p>

        <ion-card class="theme-options-card">
          <ion-card-content>
            <ion-radio-group 
              [value]="currentTheme" 
              (ionChange)="onThemeChange($event)">
              
              <ion-item lines="none" class="theme-option">
                <ion-radio slot="start" value="light"></ion-radio>
                <ion-label>
                  <h3>
                    <ion-icon name="sunny-outline" class="theme-icon"></ion-icon>
                    Light Mode
                  </h3>
                  <p>Always use light theme</p>
                </ion-label>
              </ion-item>

              <ion-item lines="none" class="theme-option">
                <ion-radio slot="start" value="dark"></ion-radio>
                <ion-label>
                  <h3>
                    <ion-icon name="moon-outline" class="theme-icon"></ion-icon>
                    Dark Mode
                  </h3>
                  <p>Always use dark theme</p>
                </ion-label>
              </ion-item>

              <ion-item lines="none" class="theme-option">
                <ion-radio slot="start" value="auto"></ion-radio>
                <ion-label>
                  <h3>
                    <ion-icon name="phone-portrait-outline" class="theme-icon"></ion-icon>
                    Auto Mode
                  </h3>
                  <p>Follow device system settings</p>
                </ion-label>
              </ion-item>

            </ion-radio-group>
          </ion-card-content>
        </ion-card>

        <ion-card class="preview-card">
          <ion-card-header>
            <ion-card-title>Preview</ion-card-title>
            <ion-card-subtitle>Current theme: {{ getThemeDisplayName() }}</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <div class="preview-content">
              <ion-button expand="block" fill="solid">Primary Button</ion-button>
              <ion-button expand="block" fill="outline" color="secondary">Secondary Button</ion-button>
              
              <ion-item lines="full">
                <ion-icon name="person-outline" slot="start"></ion-icon>
                <ion-label>
                  <h3>Sample Item</h3>
                  <p>This is how items look in the current theme</p>
                </ion-label>
              </ion-item>

              <div class="color-palette">
                <div class="color-sample primary">Primary</div>
                <div class="color-sample secondary">Secondary</div>
                <div class="color-sample success">Success</div>
                <div class="color-sample warning">Warning</div>
                <div class="color-sample danger">Danger</div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  `,
  styles: [`
    .theme-preview-container {
      max-width: 600px;
      margin: 0 auto;
    }

    .theme-description {
      color: var(--app-text-secondary);
      margin-bottom: 24px;
      text-align: center;
    }

    .theme-options-card {
      margin-bottom: 24px;
    }

    .theme-option {
      margin-bottom: 16px;
      --background: transparent;
      --padding-start: 0;
    }

    .theme-option:last-child {
      margin-bottom: 0;
    }

    .theme-icon {
      margin-right: 8px;
      font-size: 18px;
      vertical-align: middle;
    }

    .preview-card {
      --background: var(--app-surface);
    }

    .preview-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .color-palette {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
      gap: 8px;
      margin-top: 16px;
    }

    .color-sample {
      padding: 12px 8px;
      text-align: center;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 500;
    }

    .color-sample.primary {
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
    }

    .color-sample.secondary {
      background: var(--ion-color-secondary);
      color: var(--ion-color-secondary-contrast);
    }

    .color-sample.success {
      background: var(--ion-color-success);
      color: var(--ion-color-success-contrast);
    }

    .color-sample.warning {
      background: var(--ion-color-warning);
      color: var(--ion-color-warning-contrast);
    }

    .color-sample.danger {
      background: var(--ion-color-danger);
      color: var(--ion-color-danger-contrast);
    }

    h2 {
      text-align: center;
      margin-bottom: 8px;
      color: var(--app-text-primary);
    }

    ion-radio {
      --color-checked: var(--ion-color-primary);
    }
  `]
})
export class ThemeSettingsPage implements OnInit {
  currentTheme: ThemeMode = 'auto';
  isDarkMode = false;

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    this.themeService.theme$.subscribe(theme => {
      this.currentTheme = theme;
    });

    this.themeService.isDarkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
    });
  }

  onThemeChange(event: any): void {
    const selectedTheme = event.detail.value as ThemeMode;
    this.themeService.setTheme(selectedTheme);
  }

  getThemeDisplayName(): string {
    switch (this.currentTheme) {
      case 'light':
        return 'Light Mode';
      case 'dark':
        return 'Dark Mode';
      case 'auto':
        return `Auto Mode (${this.isDarkMode ? 'Dark' : 'Light'})`;
      default:
        return 'Unknown';
    }
  }
}