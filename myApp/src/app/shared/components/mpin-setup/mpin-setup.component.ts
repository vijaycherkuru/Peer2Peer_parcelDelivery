import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { MpinService } from '../../../core/services/mpin.service';
import { ThemedAlertService } from '../../../core/services/themed-alert.service';

@Component({
  selector: 'app-mpin-setup',
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Setup MPIN</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()">
            <ion-icon name="close"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="mpin-setup-container">
        <!-- Header -->
        <div class="setup-header">
          <ion-icon name="shield-checkmark-outline" class="setup-icon"></ion-icon>
          <h2>Setup Quick Login</h2>
          <p>Create a 4-digit MPIN for quick and secure login on this device</p>
        </div>

        <!-- Device Info -->
        <ion-card class="device-info-card">
          <ion-card-content>
            <div class="device-info">
              <ion-icon name="phone-portrait-outline"></ion-icon>
              <div>
                <h3>{{ deviceInfo.deviceName }}</h3>
                <p>Device ID: {{ deviceInfo.deviceId.substring(0, 8) }}...</p>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- MPIN Input -->
        <div class="mpin-input-section">
          <h3>Create Your MPIN</h3>
          <div class="mpin-input-container">
            <ion-input
              #mpinInput
              type="password"
              placeholder="Enter 4-digit MPIN"
              maxlength="4"
              [(ngModel)]="mpin"
              (ionInput)="onMpinInput($event)"
              class="mpin-input"
            ></ion-input>
          </div>
          
          <!-- MPIN Dots Display -->
          <div class="mpin-dots">
            <div 
              *ngFor="let dot of [1,2,3,4]; let i = index" 
              class="mpin-dot"
              [class.filled]="i < mpin.length"
            ></div>
          </div>

          <!-- Error Message -->
          <ion-text color="danger" *ngIf="errorMessage">
            <p class="error-text">{{ errorMessage }}</p>
          </ion-text>
        </div>

        <!-- Confirm MPIN -->
        <div class="mpin-confirm-section" *ngIf="mpin.length === 4">
          <h3>Confirm Your MPIN</h3>
          <div class="mpin-input-container">
            <ion-input
              type="password"
              placeholder="Re-enter MPIN"
              maxlength="4"
              [(ngModel)]="confirmMpin"
              (ionInput)="onConfirmMpinInput($event)"
              class="mpin-input"
            ></ion-input>
          </div>
          
          <!-- Confirm MPIN Dots Display -->
          <div class="mpin-dots">
            <div 
              *ngFor="let dot of [1,2,3,4]; let i = index" 
              class="mpin-dot"
              [class.filled]="i < confirmMpin.length"
              [class.error]="confirmMpin.length > i && mpin[i] !== confirmMpin[i]"
            ></div>
          </div>
        </div>

        <!-- Setup Button -->
        <ion-button 
          expand="block" 
          [disabled]="!canSetupMpin() || isLoading"
          (click)="setupMpin()"
          class="setup-button"
        >
          <ion-spinner name="crescent" *ngIf="isLoading"></ion-spinner>
          <span *ngIf="!isLoading">Setup MPIN</span>
        </ion-button>

        <!-- Benefits -->
        <div class="benefits-section">
          <h4>Benefits of MPIN:</h4>
          <ul>
            <li>Quick login without typing email/password</li>
            <li>Secure device-based authentication</li>
            <li>Works offline for device recognition</li>
          </ul>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .mpin-setup-container {
      max-width: 400px;
      margin: 0 auto;
    }

    .setup-header {
      text-align: center;
      margin-bottom: 24px;

      .setup-icon {
        font-size: 64px;
        color: var(--ion-color-primary);
        margin-bottom: 16px;
      }

      h2 {
        margin: 0 0 8px;
        color: var(--ion-color-primary);
      }

      p {
        color: var(--ion-color-medium);
        margin: 0;
      }
    }

    .device-info-card {
      margin-bottom: 24px;
    }

    .device-info {
      display: flex;
      align-items: center;
      gap: 12px;

      ion-icon {
        font-size: 32px;
        color: var(--ion-color-primary);
      }

      h3 {
        margin: 0 0 4px;
        font-size: 16px;
      }

      p {
        margin: 0;
        font-size: 12px;
        color: var(--ion-color-medium);
      }
    }

    .mpin-input-section, .mpin-confirm-section {
      margin-bottom: 24px;

      h3 {
        text-align: center;
        margin-bottom: 16px;
        color: var(--ion-color-dark);
      }
    }

    .mpin-input-container {
      position: relative;
      margin-bottom: 16px;

      .mpin-input {
        text-align: center;
        font-size: 24px;
        font-weight: bold;
        letter-spacing: 8px;
        --background: var(--ion-color-light);
        --border-radius: 12px;
        --padding-start: 16px;
        --padding-end: 16px;
      }
    }

    .mpin-dots {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-bottom: 16px;

      .mpin-dot {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid var(--ion-color-medium);
        transition: all 0.3s ease;

        &.filled {
          background: var(--ion-color-primary);
          border-color: var(--ion-color-primary);
        }

        &.error {
          background: var(--ion-color-danger);
          border-color: var(--ion-color-danger);
        }
      }
    }

    .error-text {
      text-align: center;
      font-size: 14px;
      margin: 8px 0;
    }

    .setup-button {
      margin: 24px 0;
      --border-radius: 12px;
      height: 48px;
      font-weight: 600;
    }

    .benefits-section {
      background: var(--ion-color-light);
      padding: 16px;
      border-radius: 12px;
      margin-top: 24px;

      h4 {
        margin: 0 0 12px;
        color: var(--ion-color-dark);
      }

      ul {
        margin: 0;
        padding-left: 20px;

        li {
          margin-bottom: 8px;
          color: var(--ion-color-medium);
          font-size: 14px;
        }
      }
    }
  `]
})
export class MpinSetupComponent implements OnInit {
  mpin = '';
  confirmMpin = '';
  errorMessage = '';
  isLoading = false;
  deviceInfo: any = {};

  constructor(
    private modalCtrl: ModalController,
    private mpinService: MpinService,
    private themedAlert: ThemedAlertService
  ) {}

  ngOnInit() {
    this.deviceInfo = this.mpinService.getDeviceInfo();
  }

  onMpinInput(event: any) {
    const value = event.target.value;
    this.mpin = value.replace(/[^0-9]/g, ''); // Only allow numbers
    this.errorMessage = '';
    
    // Reset confirm MPIN if main MPIN changes
    if (this.confirmMpin) {
      this.confirmMpin = '';
    }
  }

  onConfirmMpinInput(event: any) {
    const value = event.target.value;
    this.confirmMpin = value.replace(/[^0-9]/g, ''); // Only allow numbers
    this.errorMessage = '';
  }

  canSetupMpin(): boolean {
    return this.mpin.length === 4 && 
           this.confirmMpin.length === 4 && 
           this.mpin === this.confirmMpin;
  }

  async setupMpin() {
    if (!this.canSetupMpin()) {
      this.errorMessage = 'Please enter and confirm your 4-digit MPIN';
      return;
    }

    const validation = this.mpinService.validateMpin(this.mpin);
    if (!validation.valid) {
      this.errorMessage = validation.error || 'Invalid MPIN';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await this.mpinService.setMpin(this.mpin).toPromise();
      
      if (response.success) {
        this.mpinService.enableMpin();
        await this.themedAlert.showSuccess(
          'MPIN Setup Complete!', 
          'You can now use MPIN for quick login on this device.'
        );
        this.dismiss(true);
      } else {
        this.errorMessage = response.message || 'Failed to setup MPIN';
      }
    } catch (error: any) {
      console.error('MPIN setup error:', error);
      this.errorMessage = error.error?.message || 'Failed to setup MPIN. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  dismiss(success: boolean = false) {
    this.modalCtrl.dismiss({ success });
  }
}