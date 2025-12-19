import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController, AlertController, PopoverController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { FormsModule } from '@angular/forms';
import { AddRideModalComponent } from '../add-ride-modal/add-ride-modal.component';
import { RideService } from '../../core/services/ride.service';
import { RoleService } from '../../core/services/role.service';
import { ProfileMenuComponent } from '../../shared/components/profile-menu/profile-menu.component';
import { UserService } from '../../core/services/user.service';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';
import { ThemedAlertService } from '../../core/services/themed-alert.service';

@Component({
  selector: 'app-haulmate-dashboard',
  templateUrl: './haulmate-dashboard.page.html',
  styleUrls: ['./haulmate-dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, ThemeToggleComponent]
})
export class HaulmateDashboardPage implements OnInit {
  userName = 'HaulMate';
  activeTab = 'rides';

  // Data arrays - will be populated from API
  myRides: any[] = [];
  transportRequests: any[] = [];
  activeDeliveries: any[] = [];
  
  earnings = {
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
    total: 0
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private modalCtrl: ModalController,
    private rideService: RideService,
    private alertCtrl: AlertController,
    private roleService: RoleService,
    private popoverCtrl: PopoverController,
    private userService: UserService,
    private themedAlert: ThemedAlertService
  ) {}

  ngOnInit() {
    this.loadUserData();
    this.loadMyRides();
  }

  ionViewWillEnter() {
    // Reload user data when entering the view
    this.loadUserData();
  }

  loadUserData() {
    const firstName = this.userService.getFirstName();
    console.log('HaulMate Dashboard - Loading user:', firstName);
    this.userName = firstName;
  }

  loadMyRides() {
    this.rideService.getMyRides().subscribe({
      next: (rides) => {
        this.myRides = rides;
      },
      error: (error) => {
        console.error('Failed to load rides:', error);
      }
    });
  }

  changeTab(tab: any) {
    this.activeTab = tab;
  }

  async addNewRide() {
    const modal = await this.modalCtrl.create({
      component: AddRideModalComponent
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.success && data?.ride) {
      // Show success alert
      await this.showSuccessAlert(data.ride);
      // Reload rides after adding new one
      this.loadMyRides();
    }
  }

  async showSuccessAlert(ride: any) {
    const message = `
      <div style="text-align: left; padding: 10px 0;">
        <p style="margin: 8px 0;"><strong>From:</strong> ${ride.from}</p>
        <p style="margin: 8px 0;"><strong>To:</strong> ${ride.to}</p>
        <p style="margin: 8px 0;"><strong>Date:</strong> ${ride.date}</p>
        <p style="margin: 8px 0;"><strong>Time:</strong> ${ride.time}</p>
      </div>
    `;
    
    await this.themedAlert.showSuccess('Ride Created Successfully!', message);
  }

  async editRide(ride: any) {
    const modal = await this.modalCtrl.create({
      component: AddRideModalComponent,
      componentProps: {
        rideData: ride,
        isEditMode: true
      }
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.success) {
      this.loadMyRides();
    }
  }

  async deleteRide(ride: any) {
    const confirmed = await this.themedAlert.showConfirm(
      'Delete Ride',
      `Are you sure you want to delete this ride from ${ride.from} to ${ride.to}?`,
      'Delete',
      'Cancel'
    );

    if (confirmed) {
      this.confirmDeleteRide(ride.id);
    }
  }

  confirmDeleteRide(rideId: string) {
    this.rideService.deleteRide(rideId).subscribe({
      next: () => {
        this.loadMyRides();
      },
      error: (error) => {
        console.error('Failed to delete ride:', error);
        this.showErrorAlert('Failed to delete ride. Please try again.');
      }
    });
  }

  async showErrorAlert(message: string) {
    await this.themedAlert.showError('Error', message);
  }

  viewRideRequests(ride: any) {
    // TODO: Show requests for this ride
    console.log('View requests for ride:', ride);
  }

  acceptRequest(request: any) {
    // TODO: Accept transport request
    console.log('Accept request:', request);
    request.status = 'accepted';
  }

  declineRequest(request: any) {
    // TODO: Decline transport request
    console.log('Decline request:', request);
    request.status = 'declined';
  }

  startDelivery(delivery: any) {
    // TODO: Start delivery tracking
    console.log('Start delivery:', delivery);
  }

  completeDelivery(delivery: any) {
    // TODO: Mark delivery as complete
    console.log('Complete delivery:', delivery);
  }

  async openProfileMenu(event: any) {
    const popover = await this.popoverCtrl.create({
      component: ProfileMenuComponent,
      event: event,
      translucent: true,
      alignment: 'end'
    });

    await popover.present();
  }

  async switchRole() {
    const confirmed = await this.themedAlert.showRoleSwitch(
      'customer',
      '/customer-dashboard',
      'Do you want to switch to Customer mode to search rides and send parcels?'
    );

    if (confirmed) {
      this.roleService.setRole('customer');
      this.router.navigate(['/customer-dashboard']);
    }
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'active': return 'success';
      case 'pending': return 'warning';
      case 'accepted': return 'success';
      case 'in-transit': return 'primary';
      case 'completed': return 'success';
      case 'declined': return 'danger';
      case 'cancelled': return 'danger';
      default: return 'medium';
    }
  }

  handleRefresh(event: any) {
    // Reload data based on active tab
    if (this.activeTab === 'rides') {
      // Reload my rides
      this.rideService.getMyRides().subscribe({
        next: (rides) => {
          this.myRides = rides;
          event.target.complete();
        },
        error: (error) => {
          console.error('Failed to refresh rides:', error);
          event.target.complete();
        }
      });
    } else if (this.activeTab === 'requests') {
      // Reload transport requests (when API is available)
      event.target.complete();
    } else if (this.activeTab === 'deliveries') {
      // Reload active deliveries (when API is available)
      event.target.complete();
    } else {
      event.target.complete();
    }
  }
}
