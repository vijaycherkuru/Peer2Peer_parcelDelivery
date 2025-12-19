import { Injectable } from '@angular/core';
import { AlertController, AlertOptions } from '@ionic/angular';
import { ThemeService } from './theme.service';

@Injectable({
  providedIn: 'root'
})
export class ThemedAlertService {
  private isDarkMode = false;

  constructor(
    private alertController: AlertController,
    private themeService: ThemeService
  ) {
    // Subscribe to theme changes
    this.themeService.isDarkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
    });
  }

  async create(options: AlertOptions): Promise<HTMLIonAlertElement> {
    // Apply theme-aware styling
    const themedOptions: AlertOptions = {
      ...options,
      cssClass: this.getThemedCssClass(options.cssClass),
      message: this.wrapMessageWithTheming(typeof options.message === 'string' ? options.message : '')
    };

    return this.alertController.create(themedOptions);
  }

  async showSuccess(header: string, message: string, buttons: any[] = ['OK']): Promise<void> {
    const alert = await this.create({
      header,
      message: this.wrapSuccessMessage(message),
      buttons,
      cssClass: 'success-alert'
    });
    await alert.present();
  }

  async showError(header: string, message: string, buttons: any[] = ['OK']): Promise<void> {
    const alert = await this.create({
      header,
      message: this.wrapErrorMessage(message),
      buttons,
      cssClass: 'error-alert'
    });
    await alert.present();
  }

  async showConfirm(
    header: string, 
    message: string, 
    confirmText: string = 'Confirm',
    cancelText: string = 'Cancel'
  ): Promise<boolean> {
    return new Promise(async (resolve) => {
      const alert = await this.create({
        header,
        message: this.wrapConfirmMessage(message),
        buttons: [
          {
            text: cancelText,
            role: 'cancel',
            handler: () => resolve(false)
          },
          {
            text: confirmText,
            handler: () => resolve(true)
          }
        ],
        cssClass: 'confirm-alert'
      });
      await alert.present();
    });
  }

  async showRoleSwitch(
    targetRole: string,
    targetDashboard: string,
    description: string
  ): Promise<boolean> {
    const roleTitle = targetRole === 'customer' ? 'Customer Mode' : 'HaulMate Mode';
    
    return new Promise(async (resolve) => {
      const alert = await this.create({
        header: `Switch to ${roleTitle}`,
        message: this.wrapRoleSwitchMessage(description),
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'alert-button-cancel',
            handler: () => resolve(false)
          },
          {
            text: 'Switch',
            cssClass: 'alert-button-confirm',
            handler: () => resolve(true)
          }
        ],
        cssClass: 'role-switch-alert'
      });
      await alert.present();
    });
  }

  private getThemedCssClass(existingClass?: string | string[]): string {
    const themeClass = this.isDarkMode ? 'dark-theme-alert' : 'light-theme-alert';
    
    if (Array.isArray(existingClass)) {
      return [...existingClass, themeClass].join(' ');
    }
    
    return existingClass ? `${existingClass} ${themeClass}` : themeClass;
  }

  private wrapMessageWithTheming(message: string): string {
    return `
      <div class="themed-alert-content">
        ${message}
      </div>
    `;
  }

  private wrapSuccessMessage(message: string): string {
    return `
      <div class="themed-alert-content success-content">
        <ion-icon name="checkmark-circle" class="success-icon"></ion-icon>
        <div class="message-text">${message}</div>
      </div>
    `;
  }

  private wrapErrorMessage(message: string): string {
    return `
      <div class="themed-alert-content error-content">
        <ion-icon name="alert-circle" class="error-icon"></ion-icon>
        <div class="message-text">${message}</div>
      </div>
    `;
  }

  private wrapConfirmMessage(message: string): string {
    return `
      <div class="themed-alert-content confirm-content">
        <ion-icon name="help-circle" class="confirm-icon"></ion-icon>
        <div class="message-text">${message}</div>
      </div>
    `;
  }

  private wrapRoleSwitchMessage(message: string): string {
    return `
      <div class="themed-alert-content role-switch-content">
        <ion-icon name="swap-horizontal" class="role-switch-icon"></ion-icon>
        <div class="message-text">${message}</div>
      </div>
    `;
  }
}