import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, PopoverController } from '@ionic/angular';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { ProfileMenuComponent } from '../../shared/components/profile-menu/profile-menu.component';
import { ThemedAlertService } from '../../core/services/themed-alert.service';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.page.html',
  styleUrls: ['./user-dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class UserDashboardPage implements OnInit {
  userName = '';
  userStats = {
    activeTrips: 0,
    deliveries: '0',
    successRate: '0%'
  };
  activeDeliveries: any[] = [];
  isLoadingStats = false;
  isLoadingDeliveries = false;

  constructor(
    private router: Router,
    private userService: UserService,
    private popoverCtrl: PopoverController,
    private themedAlert: ThemedAlertService
  ) {}

  ngOnInit() {
    this.loadUserProfile();
    this.loadUserStats();
    this.loadActiveDeliveries();
  }

  loadUserProfile() {
    this.userService.getUserProfile().subscribe({
      next: (response) => {
        if (response.success && response.profile) {
          this.userName = response.profile.firstName || 'User';
        }
      },
      error: (error) => {
        console.error('Error loading user profile:', error);
        this.userName = 'User';
      }
    });
  }

  loadUserStats() {
    this.isLoadingStats = true;
    // TODO: Replace with actual service call when backend is ready
    // this.userService.getUserStats().subscribe({
    //   next: (response) => {
    //     if (response.success) {
    //       this.userStats = response.stats;
    //     }
    //     this.isLoadingStats = false;
    //   },
    //   error: (error) => {
    //     console.error('Error loading user stats:', error);
    //     this.isLoadingStats = false;
    //   }
    // });
    
    // Temporary: Set loading to false since we're not making actual calls yet
    setTimeout(() => {
      this.isLoadingStats = false;
    }, 1000);
  }

  loadActiveDeliveries() {
    this.isLoadingDeliveries = true;
    // TODO: Replace with actual service call when backend is ready
    // this.userService.getActiveDeliveries().subscribe({
    //   next: (response) => {
    //     if (response.success) {
    //       this.activeDeliveries = response.deliveries;
    //     }
    //     this.isLoadingDeliveries = false;
    //   },
    //   error: (error) => {
    //     console.error('Error loading active deliveries:', error);
    //     this.isLoadingDeliveries = false;
    //   }
    // });
    
    // Temporary: Set loading to false since we're not making actual calls yet
    setTimeout(() => {
      this.isLoadingDeliveries = false;
    }, 1000);
  }

  async openProfileMenu(event: Event) {
    const popover = await this.popoverCtrl.create({
      component: ProfileMenuComponent,
      event: event,
      translucent: true,
      showBackdrop: true,
      backdropDismiss: true
    });
    await popover.present();
  }

  sendPackage() {
    this.router.navigate(['/customer-dashboard']);
  }

  createTrip() {
    this.router.navigate(['/haulmate-dashboard']);
  }

  viewAllDeliveries() {
    // Navigate to deliveries page or show more deliveries
    this.themedAlert.showSuccess('Coming Soon', 'Full deliveries view will be available soon.');
  }

  viewDeliveryDetails(delivery: any) {
    // Navigate to delivery details
    this.themedAlert.showSuccess('Delivery Details', `Tracking ${delivery.id}: ${delivery.route}`);
  }

  openMessages() {
    this.themedAlert.showSuccess('Messages', 'Messages feature coming soon.');
  }

  openNotifications() {
    this.themedAlert.showSuccess('Notifications', 'No new notifications.');
  }
}