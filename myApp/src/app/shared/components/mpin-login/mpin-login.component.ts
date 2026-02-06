import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { MpinService } from '../../../core/services/mpin.service';
import { UserService } from '../../../core/services/user.service';
import { CityService } from '../../../core/services/city.service';
import { ThemedAlertService } from '../../../core/services/themed-alert.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-mpin-login',
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule],
  template: `
    <div class="mpin-login-container">
      <!-- Header -->
      <div class="mpin-header">
        <ion-icon name="shield-checkmark-outline" class="mpin-icon"></ion-icon>
        <h2>Quick Login</h2>
        <p>Enter your 4-digit MPIN</p>
      </div>

      <!-- Device Info -->
      <div class="device-info">
        <ion-icon name="phone-portrait-outline"></ion-icon>
        <span>{{ deviceInfo.deviceName }}</span>
      </div>

      <!-- MPIN Input -->
      <div class="mpin-input-section">
        <ion-input
          #mpinInput
          type="password"
          placeholder="Enter MPIN"
          maxlength="4"
          [(ngModel)]="mpin"
          (ionInput)="onMpinInput($event)"
          (keyup.enter)="loginWithMpin()"
          class="mpin-input"
          [disabled]="isLoading"
        ></ion-input>
        
        <!-- MPIN Dots Display -->
        <div class="mpin-dots">
          <div 
            *ngFor="let dot of [1,2,3,4]; let i = index" 
            class="mpin-dot"
            [class.filled]="i < mpin.length"
            [class.error]="hasError && mpin.length === 4"
          ></div>
        </div>

        <!-- Error Message -->
        <ion-text color="danger" *ngIf="errorMessage">
          <p class="error-text">{{ errorMessage }}</p>
        </ion-text>
      </div>

      <!-- Login Button -->
      <ion-button 
        expand="block" 
        [disabled]="mpin.length !== 4 || isLoading"
        (click)="loginWithMpin()"
        class="login-button"
      >
        <ion-spinner name="crescent" *ngIf="isLoading"></ion-spinner>
        <span *ngIf="!isLoading">Login</span>
      </ion-button>

      <!-- Alternative Login -->
      <div class="alternative-login">
        <ion-button 
          fill="clear" 
          size="small"
          (click)="switchToPasswordLogin()"
          [disabled]="isLoading"
        >
          Use Email/Password Instead
        </ion-button>
      </div>

      <!-- Forgot MPIN -->
      <div class="forgot-mpin">
        <ion-button 
          fill="clear" 
          size="small"
          color="medium"
          (click)="forgotMpin()"
          [disabled]="isLoading"
        >
          Forgot MPIN?
        </ion-button>
      </div>
    </div>
  `,
  styles: [`
    .mpin-login-container {
      max-width: 350px;
      margin: 0 auto;
      padding: 20px;
    }

    .mpin-header {
      text-align: center;
      margin-bottom: 32px;

      .mpin-icon {
        font-size: 48px;
        color: var(--ion-color-primary);
        margin-bottom: 16px;
      }

      h2 {
        margin: 0 0 8px;
        color: var(--ion-color-primary);
        font-size: 24px;
      }

      p {
        color: var(--ion-color-medium);
        margin: 0;
        font-size: 14px;
      }
    }

    .device-info {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 24px;
      padding: 12px;
      background: var(--ion-color-light);
      border-radius: 8px;

      ion-icon {
        font-size: 20px;
        color: var(--ion-color-primary);
      }

      span {
        font-size: 14px;
        color: var(--ion-color-dark);
        font-weight: 500;
      }
    }

    .mpin-input-section {
      margin-bottom: 24px;

      .mpin-input {
        text-align: center;
        font-size: 32px;
        font-weight: bold;
        letter-spacing: 12px;
        --background: transparent;
        --border-radius: 0;
        --padding-start: 0;
        --padding-end: 0;
        border-bottom: 2px solid var(--ion-color-light);
        margin-bottom: 20px;

        &:focus-within {
          border-bottom-color: var(--ion-color-primary);
        }
      }
    }

    .mpin-dots {
      display: flex;
      justify-content: center;
      gap: 20px;
      margin-bottom: 16px;

      .mpin-dot {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 3px solid var(--ion-color-light);
        transition: all 0.3s ease;

        &.filled {
          background: var(--ion-color-primary);
          border-color: var(--ion-color-primary);
          transform: scale(1.1);
        }

        &.error {
          background: var(--ion-color-danger);
          border-color: var(--ion-color-danger);
          animation: shake 0.5s ease-in-out;
        }
      }
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }

    .error-text {
      text-align: center;
      font-size: 14px;
      margin: 8px 0;
    }

    .login-button {
      margin: 24px 0;
      --border-radius: 12px;
      height: 48px;
      font-weight: 600;
    }

    .alternative-login, .forgot-mpin {
      text-align: center;
      margin: 12px 0;

      ion-button {
        --color: var(--ion-color-medium);
        font-size: 14px;
      }
    }
  `]
})
export class MpinLoginComponent implements OnInit {
  @Output() switchToPassword = new EventEmitter<void>();
  
  mpin = '';
  errorMessage = '';
  hasError = false;
  isLoading = false;
  deviceInfo: any = {};

  constructor(
    private mpinService: MpinService,
    private userService: UserService,
    private cityService: CityService,
    private router: Router,
    private themedAlert: ThemedAlertService
  ) {}

  ngOnInit() {
    this.deviceInfo = this.mpinService.getDeviceInfo();
  }

  onMpinInput(event: any) {
    const value = event.target.value;
    this.mpin = value.replace(/[^0-9]/g, ''); // Only allow numbers
    this.errorMessage = '';
    this.hasError = false;

    // Auto-login when 4 digits are entered
    if (this.mpin.length === 4) {
      setTimeout(() => this.loginWithMpin(), 300);
    }
  }

  async loginWithMpin() {
    if (this.mpin.length !== 4) {
      this.errorMessage = 'Please enter 4-digit MPIN';
      return;
    }

    const validation = this.mpinService.validateMpin(this.mpin);
    if (!validation.valid) {
      this.errorMessage = validation.error || 'Invalid MPIN';
      this.hasError = true;
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.hasError = false;

    try {
      const response = await this.mpinService.loginWithMpin(this.mpin).toPromise();
      
      if (response.success) {
        // Store user profile from MPIN login response
        if (response.userProfile) {
          const profile = {
            id: response.userProfile.userId,
            firstName: response.userProfile.name.split(' ')[0],
            email: response.userProfile.email,
            phone: response.userProfile.phone,
            street: '',
            city: '',
            zipCode: '',
            country: '',
            username: response.userProfile.name
          };
          this.userService.saveProfile(profile);
        }

        // Load cities and navigate
        try {
          await this.cityService.fetchAndStoreCities().toPromise();
        } catch (error) {
          console.warn('Failed to load cities, continuing...', error);
        }

        this.router.navigate(['/dashboard']);
      } else {
        this.errorMessage = response.message || 'Invalid MPIN';
        this.hasError = true;
        this.clearMpinWithDelay();
      }
    } catch (error: any) {
      console.error('MPIN login error:', error);
      this.errorMessage = error.error?.message || 'Login failed. Please try again.';
      this.hasError = true;
      this.clearMpinWithDelay();
    } finally {
      this.isLoading = false;
    }
  }

  switchToPasswordLogin() {
    this.switchToPassword.emit();
  }

  async forgotMpin() {
    const confirmed = await this.themedAlert.showConfirm(
      'Reset MPIN',
      'To reset your MPIN, you need to login with email/password first. Would you like to switch to password login?',
      'Switch to Password',
      'Cancel'
    );

    if (confirmed) {
      this.switchToPasswordLogin();
    }
  }

  private clearMpinWithDelay() {
    setTimeout(() => {
      this.mpin = '';
      this.hasError = false;
    }, 1500);
  }
}