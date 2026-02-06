import { Injectable } from '@angular/core';
import { AlertController, AlertOptions } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class ThemedAlertService {

  constructor(
    private alertController: AlertController
  ) {}

  async create(options: AlertOptions): Promise<HTMLIonAlertElement> {
    // Strip HTML from all text content and apply consistent theme styling
    const cleanOptions: AlertOptions = {
      ...options,
      header: options.header ? this.stripHtmlTags(options.header) : options.header,
      message: options.message ? this.stripHtmlTags(options.message) : options.message,
      subHeader: options.subHeader ? this.stripHtmlTags(options.subHeader) : options.subHeader,
      cssClass: this.getThemedCssClass(options.cssClass)
    };

    // Clean button texts if they exist
    if (cleanOptions.buttons) {
      cleanOptions.buttons = cleanOptions.buttons.map(button => {
        if (typeof button === 'string') {
          return this.stripHtmlTags(button);
        } else if (typeof button === 'object' && button.text) {
          return {
            ...button,
            text: this.stripHtmlTags(button.text)
          };
        }
        return button;
      });
    }

    return this.alertController.create(cleanOptions);
  }

  /**
   * Utility method to clean any message from HTML content
   * Can be used by other services or components
   * Accepts both string and IonicSafeString types
   */
  public cleanMessage(message: string | any): string {
    return this.stripHtmlTags(message);
  }

  async showSuccess(header: string, message: string, buttons: any[] = ['OK']): Promise<void> {
    // Strip any HTML tags from both header and message to prevent HTML rendering issues
    const cleanHeader = this.stripHtmlTags(header);
    const cleanMessage = this.stripHtmlTags(message);
    
    const alert = await this.alertController.create({
      header: cleanHeader,
      message: cleanMessage,
      buttons,
      cssClass: this.getThemedCssClass('success-alert')
    });
    await alert.present();
  }

  async showError(header: string, message: string, buttons: any[] = ['OK']): Promise<void> {
    // Strip any HTML tags from both header and message to prevent HTML rendering issues
    const cleanHeader = this.stripHtmlTags(header);
    const cleanMessage = this.stripHtmlTags(message);
    
    const alert = await this.alertController.create({
      header: cleanHeader,
      message: cleanMessage,
      buttons,
      cssClass: this.getThemedCssClass('error-alert')
    });
    await alert.present();
  }

  async showConfirm(
    header: string,
    message: string,
    confirmText: string = 'Confirm',
    cancelText: string = 'Cancel'
  ): Promise<boolean> {
    // Strip any HTML tags from both header and message to prevent HTML rendering issues
    const cleanHeader = this.stripHtmlTags(header);
    const cleanMessage = this.stripHtmlTags(message);
    
    return new Promise(async (resolve) => {
      const alert = await this.alertController.create({
        header: cleanHeader,
        message: cleanMessage,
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
        cssClass: this.getThemedCssClass('confirm-alert')
      });
      await alert.present();
    });
  }

  async showRoleSwitch(header: string, message: string): Promise<boolean> {
    // Strip any HTML tags from both header and message to prevent HTML rendering issues
    const cleanHeader = this.stripHtmlTags(header);
    const cleanMessage = this.stripHtmlTags(message);
    
    return new Promise(async (resolve) => {
      const alert = await this.alertController.create({
        header: cleanHeader,
        message: cleanMessage,
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            handler: () => resolve(false)
          },
          {
            text: 'Switch Role',
            handler: () => resolve(true)
          }
        ],
        cssClass: this.getThemedCssClass('role-switch-alert')
      });
      await alert.present();
    });
  }

  private getThemedCssClass(existingClass?: string | string[]): string {
    // Apply consistent theme class
    const themeClass = 'consistent-theme-alert';
    
    if (!existingClass) {
      return themeClass;
    }
    
    if (Array.isArray(existingClass)) {
      return [...existingClass, themeClass].join(' ');
    }
    
    return `${existingClass} ${themeClass}`;
  }

  private stripHtmlTags(input: string | any): string {
    if (!input) return '';
    
    // Handle IonicSafeString or similar objects
    const stringValue = typeof input === 'string' ? input : String(input);
    
    // Remove HTML tags and decode HTML entities
    return stringValue
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ') // Replace &nbsp; with space
      .replace(/&amp;/g, '&')  // Replace &amp; with &
      .replace(/&lt;/g, '<')   // Replace &lt; with <
      .replace(/&gt;/g, '>')   // Replace &gt; with >
      .replace(/&quot;/g, '"') // Replace &quot; with "
      .replace(/&#39;/g, "'")  // Replace &#39; with '
      .trim();
  }
}