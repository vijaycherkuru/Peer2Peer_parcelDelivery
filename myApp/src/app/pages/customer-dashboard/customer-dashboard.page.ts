import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, AlertController, LoadingController, PopoverController, ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CityService, City } from '../../core/services/city.service';
import { RideService, SearchRideResult } from '../../core/services/ride.service';
import { RoleService } from '../../core/services/role.service';
import { ProfileMenuComponent } from '../../shared/components/profile-menu/profile-menu.component';
import { UserService } from '../../core/services/user.service';
import { RequestTransportModalComponent } from '../request-transport-modal/request-transport-modal.component';
import { TransportRequestService, MyRequest } from '../../core/services/transport-request.service';
import { ThemedAlertService } from '../../core/services/themed-alert.service';
import { ImageService } from '../../core/services/image.service';

@Component({
  selector: 'app-customer-dashboard',
  templateUrl: './customer-dashboard.page.html',
  styleUrls: ['./customer-dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class CustomerDashboardPage implements OnInit, OnDestroy {
  userName = 'Customer';
  activeTab = 'search';

  // Search step management
  searchStep = 1; // 1 = basic info, 2 = advanced filters
  
  // Step 1: Basic search filters
  searchFrom = '';
  searchTo = '';
  searchDate = '';

  // Step 2: Advanced search filters
  luggageSpace = '';
  goodsWeightInKg: number | null = null;
  goodsQuantity: number | null = null;

  // New properties for the updated UI
  packageValue: number | null = null;
  packageDescription = '';
  estimatedFee = 45.00;

  // City suggestions
  fromCitySuggestions: City[] = [];
  toCitySuggestions: City[] = [];
  showFromSuggestions = false;
  showToSuggestions = false;

  // Data arrays - will be populated from API
  availableRides: SearchRideResult[] = [];
  myRequests: MyRequest[] = [];
  activeDeliveries: any[] = [];

  isSearching = false;
  isLoadingRequests = false;

  constructor(
    private authService: AuthService,
    private cityService: CityService,
    public router: Router,
    private rideService: RideService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private roleService: RoleService,
    private popoverCtrl: PopoverController,
    private userService: UserService,
    private modalCtrl: ModalController,
    private transportRequestService: TransportRequestService,
    private themedAlert: ThemedAlertService,
    private imageService: ImageService
  ) {}

  ngOnInit() {
    this.loadUserData();
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    this.searchDate = today;
    // Reset to step 1 when component initializes
    this.searchStep = 1;
  }

  ionViewWillEnter() {
    // Reload user data when entering the view
    this.loadUserData();
  }

  loadUserData() {
    const firstName = this.userService.getFirstName();
    console.log('Customer Dashboard - Loading user:', firstName);
    this.userName = firstName;
  }

  selectPackageSize(size: string) {
    this.luggageSpace = size;
    // Don't auto-set weight anymore - let user enter manually
  }

  isFormValid(): boolean {
    return !!(this.searchFrom && 
              this.searchTo && 
              this.searchDate && 
              this.luggageSpace &&
              this.goodsWeightInKg &&
              this.goodsQuantity);
  }

  proceedToAdvancedSearch() {
    // This method now directly searches for rides
    this.searchRides();
  }

  goBackToBasicSearch() {
    this.searchStep = 1;
  }

  resetSearch() {
    this.searchStep = 1;
    this.searchFrom = '';
    this.searchTo = '';
    const today = new Date().toISOString().split('T')[0];
    this.searchDate = today;
    this.luggageSpace = '';
    this.goodsWeightInKg = null;
    this.goodsQuantity = null;
    this.availableRides = [];
    this.showFromSuggestions = false;
    this.showToSuggestions = false;
  }

  changeTab(tab: any) {
    this.activeTab = tab;
    
    // Reset search step when switching to search tab
    if (tab === 'search') {
      this.searchStep = 1;
    }
    
    // Load requests when switching to requests tab
    if (tab === 'requests' && this.myRequests.length === 0) {
      this.loadMyRequests();
    }
  }

  loadMyRequests() {
    this.isLoadingRequests = true;
    this.transportRequestService.getMyRequests().subscribe({
      next: (response) => {
        this.isLoadingRequests = false;
        if (response.status === 200) {
          this.myRequests = response.data.content;
        }
      },
      error: (error) => {
        this.isLoadingRequests = false;
        console.error('Failed to load requests:', error);
      }
    });
  }

  onFromCityInput(event: any) {
    const query = event.target.value;
    this.searchFrom = query;
    
    if (query && query.length >= 2) {
      this.fromCitySuggestions = this.cityService.searchCities(query);
      this.showFromSuggestions = this.fromCitySuggestions.length > 0;
    } else {
      this.showFromSuggestions = false;
    }
  }

  onToCityInput(event: any) {
    const query = event.target.value;
    this.searchTo = query;
    
    if (query && query.length >= 2) {
      this.toCitySuggestions = this.cityService.searchCities(query);
      this.showToSuggestions = this.toCitySuggestions.length > 0;
    } else {
      this.showToSuggestions = false;
    }
  }

  selectFromCity(city: City) {
    this.searchFrom = this.cityService.getCityDisplayName(city);
    this.showFromSuggestions = false;
  }

  selectToCity(city: City) {
    this.searchTo = this.cityService.getCityDisplayName(city);
    this.showToSuggestions = false;
  }

  async searchRides() {
    // Validate all required fields (both steps)
    if (!this.searchFrom || !this.searchTo || !this.searchDate) {
      await this.showAlert('Required Fields', 'Please fill in From, To, and Date fields.');
      return;
    }

    if (!this.luggageSpace || !this.goodsWeightInKg || !this.goodsQuantity) {
      await this.showAlert('Required Fields', 'Please fill in Luggage Space, Goods Weight, and Goods Quantity to search rides.');
      return;
    }

    this.isSearching = true;
    const loading = await this.loadingCtrl.create({
      message: 'Searching rides...'
    });
    await loading.present();

    // Build search params with all required fields
    const searchParams: any = {
      from: this.searchFrom,
      to: this.searchTo,
      date: this.searchDate,
      luggageSpace: this.luggageSpace,
      goodsWeightInKg: this.goodsWeightInKg,
      goodsQuantity: this.goodsQuantity
    };

    this.rideService.searchRidesWithFare(searchParams).subscribe({
      next: (rides) => {
        this.isSearching = false;
        loading.dismiss();
        this.availableRides = rides;
        
        if (rides.length === 0) {
          this.showAlert('No Rides Found', 'No rides available for your search criteria. Try different dates or locations.');
        }
      },
      error: (error) => {
        this.isSearching = false;
        loading.dismiss();
        console.error('Search error:', error);
        this.showAlert('Search Failed', error.error?.message || 'Failed to search rides. Please try again.');
      }
    });
  }

  async showAlert(header: string, message: string) {
    await this.themedAlert.showError(header, message);
  }





  async requestTransport(ride: any) {
    const modal = await this.modalCtrl.create({
      component: RequestTransportModalComponent,
      componentProps: {
        rideData: ride
      }
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.success) {
      await this.themedAlert.showSuccess('Request Sent!', 'Your transport request has been sent successfully. The driver will review and respond soon.');
      // Reload requests if on requests tab
      if (this.activeTab === 'requests') {
        this.loadMyRequests();
      }
    }
  }

  trackDelivery(delivery: any) {
    // TODO: Navigate to tracking page
    console.log('Track delivery:', delivery);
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
      'haulmate',
      'Do you want to switch to Traveller mode to publish rides and earn money?'
    );

    if (confirmed) {
      this.roleService.setRole('haulmate');
      this.router.navigate(['/haulmate-dashboard']);
    }
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'PENDING_ADMIN_APPROVAL':
      case 'pending': 
        return 'warning';
      case 'ACCEPTED':
      case 'accepted': 
        return 'success';
      case 'IN_TRANSIT':
      case 'in-transit': 
        return 'primary';
      case 'COMPLETED':
      case 'completed': 
        return 'success';
      case 'CANCELLED':
      case 'REJECTED':
      case 'cancelled': 
        return 'danger';
      default: 
        return 'medium';
    }
  }

  getStatusDisplayText(status: string): string {
    switch(status) {
      case 'PENDING_ADMIN_APPROVAL': return 'Pending Approval';
      case 'ACCEPTED': return 'Accepted';
      case 'IN_TRANSIT': return 'In Transit';
      case 'COMPLETED': return 'Completed';
      case 'CANCELLED': return 'Cancelled';
      case 'REJECTED': return 'Rejected';
      default: return status;
    }
  }

  ngOnDestroy() {
    // Clean up image cache when component is destroyed
    this.imageService.clearCache();
  }

  handleRefresh(event: any) {
    // Reload data based on active tab
    if (this.activeTab === 'search') {
      // Reset search to step 1 and clear results
      this.searchStep = 1;
      this.availableRides = [];
      event.target.complete();
    } else if (this.activeTab === 'requests') {
      // Reload requests
      this.transportRequestService.getMyRequests().subscribe({
        next: (response) => {
          if (response.status === 200) {
            this.myRequests = response.data.content;
          }
          event.target.complete();
        },
        error: (error) => {
          console.error('Failed to refresh requests:', error);
          event.target.complete();
        }
      });
    } else {
      // For tracking tab, just complete
      event.target.complete();
    }
  }
}
