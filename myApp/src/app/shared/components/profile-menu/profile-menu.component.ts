import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, PopoverController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-profile-menu',
  templateUrl: './profile-menu.component.html',
  styleUrls: ['./profile-menu.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class ProfileMenuComponent {
  constructor(
    private popoverCtrl: PopoverController,
    private router: Router,
    private authService: AuthService
  ) {}

  async navigateToDashboard() {
    await this.popoverCtrl.dismiss();
    this.router.navigate(['/dashboard']);
  }

  async navigateToProfile() {
    await this.popoverCtrl.dismiss();
    this.router.navigate(['/profile']);
  }

  async navigateToMpinSettings() {
    await this.popoverCtrl.dismiss();
    this.router.navigate(['/mpin-settings']);
  }

  async navigateToSettings() {
    await this.popoverCtrl.dismiss();
    // TODO: Navigate to settings page when created
    console.log('Navigate to settings');
  }

  async logout() {
    await this.popoverCtrl.dismiss();
    // Pass false to prevent double navigation since we're handling it here
    this.authService.logout(false);
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
