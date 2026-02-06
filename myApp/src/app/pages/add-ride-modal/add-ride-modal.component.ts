import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { RideService } from '../../core/services/ride.service';
import { CityService, City } from '../../core/services/city.service';
import { UserService } from '../../core/services/user.service';
import { ThemedAlertService } from '../../core/services/themed-alert.service';

@Component({
  selector: 'app-add-ride-modal',
  templateUrl: './add-ride-modal.component.html',
  styleUrls: ['./add-ride-modal.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, ReactiveFormsModule]
})
export class AddRideModalComponent implements OnInit {
  rideForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  isEditMode = false;
  rideData: any = null;

  // City autocomplete
  fromCitySuggestions: City[] = [];
  toCitySuggestions: City[] = [];
  showFromSuggestions = false;
  showToSuggestions = false;

  constructor(
    private fb: FormBuilder,
    private modalCtrl: ModalController,
    private rideService: RideService,
    private cityService: CityService,
    private userService: UserService,
    private themedAlert: ThemedAlertService
  ) {}

  ngOnInit() {
    this.initForm();
    if (this.isEditMode && this.rideData) {
      this.populateForm();
    }
  }

  populateForm() {
    this.rideForm.patchValue({
      from: this.rideData.from,
      to: this.rideData.to,
      date: this.rideData.date,
      time: this.rideData.time || '',
      vehicleType: this.rideData.vehicleType || '',
      luggageSpace: this.rideData.luggageSpace,
      drivingLicenseNumber: this.rideData.drivingLicenseNumber || ''
    });
  }

  initForm() {
    const today = new Date().toISOString().split('T')[0];
    
    this.rideForm = this.fb.group({
      from: ['', Validators.required],
      to: ['', Validators.required],
      date: [today, Validators.required],
      time: ['', Validators.required],
      vehicleType: ['', Validators.required],
      luggageSpace: ['MEDIUM', Validators.required],
      drivingLicenseNumber: ['', Validators.required]
    });
  }

  onFromCityInput(event: any) {
    const query = event.target.value;
    
    if (query && query.length >= 2) {
      this.fromCitySuggestions = this.cityService.searchCities(query);
      this.showFromSuggestions = this.fromCitySuggestions.length > 0;
    } else {
      this.showFromSuggestions = false;
    }
  }

  onToCityInput(event: any) {
    const query = event.target.value;
    
    if (query && query.length >= 2) {
      this.toCitySuggestions = this.cityService.searchCities(query);
      this.showToSuggestions = this.toCitySuggestions.length > 0;
    } else {
      this.showToSuggestions = false;
    }
  }

  selectFromCity(city: City) {
    this.rideForm.patchValue({ from: this.cityService.getCityDisplayName(city) });
    this.showFromSuggestions = false;
  }

  selectToCity(city: City) {
    this.rideForm.patchValue({ to: this.cityService.getCityDisplayName(city) });
    this.showToSuggestions = false;
  }

  onSubmit() {
    if (this.rideForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      // Get user profile to get rideUserId
      const userProfile = this.userService.getStoredProfile();
      if (!userProfile || !userProfile.id) {
        this.errorMessage = this.themedAlert.cleanMessage('User profile not found. Please login again.');
        this.isLoading = false;
        return;
      }

      // Add rideUserId to form data
      const rideData = {
        ...this.rideForm.value,
        rideUserId: userProfile.id
      };

      const apiCall = this.isEditMode && this.rideData?.id
        ? this.rideService.updateRideById(this.rideData.id, rideData)
        : this.rideService.createRide(rideData);

      apiCall.subscribe({
        next: (response) => {
          this.isLoading = false;
          this.modalCtrl.dismiss({ success: true, ride: response });
        },
        error: (error) => {
          this.isLoading = false;
          const rawMessage = error.error?.message || `Failed to ${this.isEditMode ? 'update' : 'create'} ride. Please try again.`;
          this.errorMessage = this.themedAlert.cleanMessage(rawMessage);
        }
      });
    } else {
      Object.keys(this.rideForm.controls).forEach(key => {
        this.rideForm.get(key)?.markAsTouched();
      });
    }
  }

  cancel() {
    this.modalCtrl.dismiss();
  }
}
