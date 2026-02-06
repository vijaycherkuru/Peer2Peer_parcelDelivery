import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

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
        <h2>App Theme</h2>
        <p class="theme-description">
          Your app now uses a beautiful, consistent theme inspired by the landing page design with gradient colors and modern typography.
        </p>

        <ion-card class="theme-info-card">
          <ion-card-content>
            <div class="theme-info">
              <div class="gradient-preview"></div>
              <h3>Landing Page Inspired Theme</h3>
              <p>Consistent colors and typography throughout the app for a cohesive user experience.</p>
              
              <div class="color-info">
                <div class="color-item">
                  <div class="color-dot primary"></div>
                  <span>Primary: #667eea</span>
                </div>
                <div class="color-item">
                  <div class="color-dot secondary"></div>
                  <span>Secondary: #764ba2</span>
                </div>
                <div class="color-item">
                  <div class="color-dot tertiary"></div>
                  <span>Accent: #e91e63</span>
                </div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <ion-card class="preview-card">
          <ion-card-header>
            <ion-card-title>Component Preview</ion-card-title>
            <ion-card-subtitle>See how components look with the new theme</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <div class="preview-content">
              <ion-button expand="block" fill="solid">Primary Button</ion-button>
              <ion-button expand="block" fill="outline" color="secondary">Secondary Button</ion-button>
              
              <ion-item lines="full">
                <ion-icon name="person-outline" slot="start"></ion-icon>
                <ion-label>
                  <h3>Sample Item</h3>
                  <p>Clean, modern styling with consistent colors</p>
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
      font-family: var(--app-font-family);
    }

    .theme-info-card {
      margin-bottom: 24px;
    }
    
    .theme-info {
      text-align: center;
    }
    
    .gradient-preview {
      width: 80px;
      height: 80px;
      background: var(--app-gradient);
      border-radius: 16px;
      margin: 0 auto 16px;
      box-shadow: 0 8px 32px var(--app-shadow);
    }
    
    .theme-info h3 {
      color: var(--app-text-primary);
      margin: 16px 0 8px;
      font-family: var(--app-font-family);
    }
    
    .theme-info p {
      color: var(--app-text-secondary);
      margin-bottom: 20px;
      font-family: var(--app-font-family);
    }
    
    .color-info {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    
    .color-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .color-dot {
      width: 20px;
      height: 20px;
      border-radius: 50%;
    }
    
    .color-dot.primary { 
      background: var(--ion-color-primary); 
    }
    
    .color-dot.secondary { 
      background: var(--ion-color-secondary); 
    }
    
    .color-dot.tertiary { 
      background: var(--ion-color-tertiary); 
    }
    
    .color-item span {
      color: var(--app-text-primary);
      font-family: var(--app-font-family);
      font-size: 14px;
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
      border-radius: 8px;
      text-align: center;
      font-size: 12px;
      font-weight: 600;
      color: white;
      font-family: var(--app-font-family);
    }
    
    .color-sample.primary { 
      background: var(--ion-color-primary); 
    }
    
    .color-sample.secondary { 
      background: var(--ion-color-secondary); 
    }
    
    .color-sample.success { 
      background: var(--ion-color-success); 
    }
    
    .color-sample.warning { 
      background: var(--ion-color-warning); 
    }
    
    .color-sample.danger { 
      background: var(--ion-color-danger); 
    }

    h2 {
      color: var(--app-text-primary);
      text-align: center;
      margin-bottom: 16px;
      font-family: var(--app-font-family);
    }
  `]
})
export class ThemeSettingsPage implements OnInit {

  constructor() { }

  ngOnInit() {
    // Theme is now consistent, no initialization needed
  }
}