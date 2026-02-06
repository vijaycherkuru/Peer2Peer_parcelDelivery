import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { MpinService } from '../../core/services/mpin.service';
import { DeviceService } from '../../core/services/device.service';
import { ThemedAlertService } from '../../core/services/themed-alert.service';
import { MpinSetupComponent } from '../../shared/components/mpin-setup/mpin-setup.component';

@Component({
  selector: 'app-mpin-settings',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>MPIN Settings</ion-title>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/profile"></ion-back-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="mpin-settings-container">
        <!-- Current Status -->
        <ion-card class="status-card">
          <ion-card-content>
            <div class="status-header">
              <ion-icon 
                [name]="mpinEnabled ? 'shield-checkmark' : 'shield-outline'" 
                [color]="mpinEnabled ? 'success' : 'medium'"
                class="status-icon"
              ></ion-icon>
              <div>
                <h2>MPIN Status</h2>
                <ion-text [color]="mpinEnabled ? 'success' : 'medium'">
                  <p>{{ mpinEnabled ? 'Enabled' : 'Not Setup' }}</p>
                </ion-text>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Device Information -->
        <ion-card class="device-card">
          <ion-card-header>
            <ion-card-title>Device Information</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="device-info">
              <div class="info-item">
                <ion-icon name="phone-portrait-outline"></ion-icon>
                <div>
                  <strong>Device Name</strong>
                  <p>{{ deviceInfo.deviceName }}</p>
                </div>
              </div>
              <div class="info-item">
                <ion-icon name="finger-print-outline"></ion-icon>
                <div>
                  <strong>Device ID</strong>
                  <p>{{ deviceInfo.deviceId.substring(0, 12) }}...</p>
                </div>
              </div>
              <div class="info-item">
                <ion-icon name="desktop-outline"></ion-icon>
                <div>
                  <strong>Platform</strong>
                  <p>{{ deviceInfo.platform.join(', ') }}</p>
                </div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Actions -->
        <div class="actions-section">
          <ion-button 
            *ngIf="!mpinEnabled"
            expand="block" 
            (click)="setupMpin()"
            class="setup-button"
          >
            <ion-icon name="shield-checkmark-outline" slot="start"></ion-icon>
            Setup MPIN
          </ion-button>

          <ion-button 
            *ngIf="mpinEnabled"
            expand="block" 
            fill="outline"
            (click)="changeMpin()"
            class="change-button"
          >
            <ion-icon name="create-outline" slot="start"></ion-icon>
            Change MPIN
          </ion-button>

          <ion-button 
            *ngIf="mpinEnabled"
            expand="block" 
            fill="outline"
            color="danger"
            (click)="disableMpin()"
            class="disable-button"
          >
            <ion-icon name="shield-outline" slot="start"></ion-icon>
            Disable MPIN
          </ion-button>
        </div>

        <!-- Information -->
        <ion-card class="info-card">
          <ion-card-header>
            <ion-card-title>About MPIN</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="info-list">
              <div class="info-point">
                <ion-icon name="checkmark-circle-outline" color="success"></ion-icon>
                <p>Quick login with 4-digit PIN</p>
              </div>
              <div class="info-point">
                <ion-icon name="checkmark-circle-outline" color="success"></ion-icon>
                <p>Device-specific security</p>
              </div>
              <div class="info-point">
                <ion-icon name="checkmark-circle-outline" color="success"></ion-icon>
                <p>No need to remember passwords</p>
              </div>
              <div class="info-point">
                <ion-icon name="information-circle-outline" color="primary"></ion-icon>
                <p>MPIN is stored securely on our servers</p>
              </div>
              <div class="info-point">
                <ion-icon name="warning-outline" color="warning"></ion-icon>
                <p>Each device needs separate MPIN setup</p>
              </div>
            </div>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  `,
  styles: [`
    .mpin-settings-container {
      max-width: 600px;
      margin: 0 auto;
    }

    .status-card {
      margin-bottom: 20px;
    }

    .status-header {
      display: flex;
      align-items: center;
      gap: 16px;

      .status-icon {
        font-size: 48px;
      }

      h2 {
        margin: 0 0 4px;
        font-size: 20px;
      }

      p {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
      }
    }

    .device-card {
      margin-bottom: 20px;
    }

    .device-info {
      .info-item {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;

        &:last-child {
          margin-bottom: 0;
        }

        ion-icon {
          font-size: 24px;
          color: var(--ion-color-primary);
          min-width: 24px;
        }

        strong {
          display: block;
          font-size: 14px;
          margin-bottom: 2px;
        }

        p {
          margin: 0;
          font-size: 13px;
          color: var(--ion-color-medium);
        }
      }
    }

    .actions-section {
      margin: 24px 0;

      ion-button {
        --border-radius: 12px;
        height: 48px;
        font-weight: 600;
        margin-bottom: 12px;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }

    .info-card {
      margin-top: 24px;
    }

    .info-list {
      .info-point {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 12px;

        &:last-child {
          margin-bottom: 0;
        }

        ion-icon {
          font-size: 20px;
          margin-top: 2px;
          min-width: 20px;
        }

        p {
          margin: 0;
          font-size: 14px;
          line-height: 1.4;
        }
      }
    }
  `]
})
export class MpinSettingsPage implements OnInit {
  mpinEnabled = false;
  deviceInfo: any = {};

  constructor(
    private mpinService: MpinService,
    private deviceService: DeviceService,
    private themedAlert: ThemedAlertService,
    private modalCtrl: ModalController,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadSettings();
  }

  loadSettings() {
    this.mpinEnabled = this.mpinService.canUseMpin();
    this.deviceInfo = this.deviceService.getDeviceInfo();
  }

  async setupMpin() {
    const modal = await this.modalCtrl.create({
      component: MpinSetupComponent,
      backdropDismiss: false
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.success) {
      this.loadSettings();
    }
  }

  async changeMpin() {
    const confirmed = await this.themedAlert.showConfirm(
      'Change MPIN',
      'You will need to setup a new MPIN for this device. Continue?',
      'Change MPIN',
      'Cancel'
    );

    if (confirmed) {
      this.setupMpin();
    }
  }

  async disableMpin() {
    const confirmed = await this.themedAlert.showConfirm(
      'Disable MPIN',
      'This will disable MPIN login for this device. You will need to use email/password to login. Are you sure?',
      'Disable',
      'Cancel'
    );

    if (confirmed) {
      this.mpinService.disableMpin();
      this.loadSettings();
      
      await this.themedAlert.showSuccess(
        'MPIN Disabled',
        'MPIN login has been disabled for this device.'
      );
    }
  }
}