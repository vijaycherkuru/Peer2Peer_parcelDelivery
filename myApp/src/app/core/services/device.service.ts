import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class DeviceService {
  private readonly DEVICE_ID_KEY = 'device_id';
  private readonly MPIN_ENABLED_KEY = 'mpin_enabled';

  constructor(private platform: Platform) {}

  /**
   * Get or generate a unique device ID
   */
  getDeviceId(): string {
    let deviceId = localStorage.getItem(this.DEVICE_ID_KEY);
    
    if (!deviceId) {
      // Generate a unique device ID
      deviceId = this.generateDeviceId();
      localStorage.setItem(this.DEVICE_ID_KEY, deviceId);
    }
    
    return deviceId;
  }

  /**
   * Get device name based on platform
   */
  getDeviceName(): string {
    if (this.platform.is('android')) {
      return 'Android Device';
    } else if (this.platform.is('ios')) {
      return 'iOS Device';
    } else if (this.platform.is('desktop')) {
      return 'Desktop Browser';
    } else {
      return 'Mobile Browser';
    }
  }

  /**
   * Check if MPIN is enabled for this device
   */
  isMpinEnabled(): boolean {
    return localStorage.getItem(this.MPIN_ENABLED_KEY) === 'true';
  }

  /**
   * Set MPIN enabled status
   */
  setMpinEnabled(enabled: boolean): void {
    localStorage.setItem(this.MPIN_ENABLED_KEY, enabled.toString());
  }

  /**
   * Clear MPIN settings (on logout)
   */
  clearMpinSettings(): void {
    localStorage.removeItem(this.MPIN_ENABLED_KEY);
  }

  /**
   * Generate a unique device ID
   */
  private generateDeviceId(): string {
    // Create a unique ID based on various factors
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2);
    const userAgent = navigator.userAgent;
    const screenSize = `${window.screen.width}x${window.screen.height}`;
    
    // Create a hash-like string
    const combined = `${timestamp}-${random}-${userAgent.length}-${screenSize}`;
    return btoa(combined).replace(/[^a-zA-Z0-9]/g, '').substring(0, 20);
  }

  /**
   * Get device info for debugging
   */
  getDeviceInfo(): any {
    return {
      deviceId: this.getDeviceId(),
      deviceName: this.getDeviceName(),
      platform: this.platform.platforms(),
      userAgent: navigator.userAgent,
      mpinEnabled: this.isMpinEnabled()
    };
  }
}