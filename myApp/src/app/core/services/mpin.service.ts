import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService, SetMpinRequest, LoginMpinRequest } from './auth.service';
import { DeviceService } from './device.service';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class MpinService {
  constructor(
    private authService: AuthService,
    private deviceService: DeviceService,
    private userService: UserService
  ) {}

  /**
   * Set MPIN for the current device
   */
  setMpin(mpin: string): Observable<any> {
    const userProfile = this.userService.getStoredProfile();
    
    if (!userProfile?.id) {
      throw new Error('User profile not found. Please login first.');
    }

    const request: SetMpinRequest = {
      userId: userProfile.id,
      mpin: mpin,
      deviceId: this.deviceService.getDeviceId(),
      deviceName: this.deviceService.getDeviceName()
    };

    return this.authService.setMpin(request);
  }

  /**
   * Login using MPIN
   */
  loginWithMpin(mpin: string): Observable<any> {
    const request: LoginMpinRequest = {
      mpin: mpin,
      deviceId: this.deviceService.getDeviceId()
    };

    return this.authService.loginWithMpin(request);
  }

  /**
   * Check if MPIN can be used (device has MPIN enabled)
   */
  canUseMpin(): boolean {
    return this.deviceService.isMpinEnabled();
  }

  /**
   * Enable MPIN for this device
   */
  enableMpin(): void {
    this.deviceService.setMpinEnabled(true);
  }

  /**
   * Disable MPIN for this device
   */
  disableMpin(): void {
    this.deviceService.setMpinEnabled(false);
  }

  /**
   * Validate MPIN format (4 digits)
   */
  validateMpin(mpin: string): { valid: boolean; error?: string } {
    if (!mpin) {
      return { valid: false, error: 'MPIN is required' };
    }

    if (mpin.length !== 4) {
      return { valid: false, error: 'MPIN must be 4 digits' };
    }

    if (!/^\d{4}$/.test(mpin)) {
      return { valid: false, error: 'MPIN must contain only numbers' };
    }

    return { valid: true };
  }

  /**
   * Get device info for MPIN setup
   */
  getDeviceInfo(): any {
    return this.deviceService.getDeviceInfo();
  }
}