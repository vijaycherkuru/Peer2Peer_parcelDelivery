import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { TransportRequestService } from '../../core/services/transport-request.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-request-transport-modal',
  templateUrl: './request-transport-modal.component.html',
  styleUrls: ['./request-transport-modal.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, ReactiveFormsModule]
})
export class RequestTransportModalComponent implements OnInit {
  requestForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  
  // Ride data passed from parent
  rideData: any;
  
  // Photo data
  photo1: File | null = null;
  photo2: File | null = null;
  photo1Preview: string | null = null;
  photo2Preview: string | null = null;

  goodsTypes = [
    'ELECTRONICS',
    'FURNITURE',
    'CLOTHING',
    'FOOD',
    'DOCUMENTS',
    'FRAGILE',
    'OTHER'
  ];

  constructor(
    private fb: FormBuilder,
    private modalCtrl: ModalController,
    private transportRequestService: TransportRequestService,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    // Pre-fill data from ride
    const deliveryDate = `${this.rideData.date}T${this.rideData.time}`;
    
    this.requestForm = this.fb.group({
      goodsDescription: ['', Validators.required],
      goodsType: ['', Validators.required],
      weight: ['', [Validators.required, Validators.min(0.1)]],
      goodsQuantity: [this.rideData.goodsQuantity || 1, [Validators.required, Validators.min(1)]],
      requiredSpace: [this.rideData.luggageSpace || 'MEDIUM', Validators.required],
      specialInstructions: ['']
    });
  }

  async selectPhoto(photoNumber: 1 | 2, source: 'camera' | 'gallery') {
    try {
      const image = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos
      });

      if (image.webPath) {
        // Fetch the image and convert to File
        const response = await fetch(image.webPath);
        const blob = await response.blob();
        
        // Determine the correct MIME type
        const mimeType = blob.type || 'image/jpeg';
        const extension = mimeType.split('/')[1] || 'jpg';
        const fileName = `goods_photo_${photoNumber}_${Date.now()}.${extension}`;
        
        // Create File with proper MIME type
        const file = new File([blob], fileName, { type: mimeType });

        if (photoNumber === 1) {
          this.photo1 = file;
          this.photo1Preview = image.webPath;
        } else {
          this.photo2 = file;
          this.photo2Preview = image.webPath;
        }
      }
    } catch (error) {
      console.error('Error selecting photo:', error);
      this.errorMessage = 'Failed to select photo. Please try again.';
    }
  }

  async showPhotoOptions(photoNumber: 1 | 2) {
    const actionSheet = document.createElement('ion-action-sheet');
    actionSheet.header = 'Select Photo Source';
    actionSheet.buttons = [
      {
        text: 'Camera',
        icon: 'camera',
        handler: () => {
          this.selectPhoto(photoNumber, 'camera');
        }
      },
      {
        text: 'Gallery',
        icon: 'images',
        handler: () => {
          this.selectPhoto(photoNumber, 'gallery');
        }
      },
      {
        text: 'Cancel',
        icon: 'close',
        role: 'cancel'
      }
    ];

    document.body.appendChild(actionSheet);
    await actionSheet.present();
  }

  removePhoto(photoNumber: 1 | 2) {
    if (photoNumber === 1) {
      this.photo1 = null;
      this.photo1Preview = null;
    } else {
      this.photo2 = null;
      this.photo2Preview = null;
    }
  }

  onSubmit() {
    if (this.requestForm.invalid) {
      Object.keys(this.requestForm.controls).forEach(key => {
        this.requestForm.get(key)?.markAsTouched();
      });
      return;
    }

    if (!this.photo1 || !this.photo2) {
      this.errorMessage = 'Please upload both photos of your goods';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Get user profile
    const userProfile = this.userService.getStoredProfile();
    if (!userProfile || !userProfile.id) {
      this.errorMessage = 'User profile not found. Please login again.';
      this.isLoading = false;
      return;
    }

    // Prepare request data
    const deliveryDate = `${this.rideData.date}T${this.rideData.time}`;
    
    const requestData = {
      senderUserId: userProfile.id,
      rideUserId: this.rideData.rideUserId,
      rideId: this.rideData.rideId,
      goodsDescription: this.requestForm.value.goodsDescription,
      goodsType: this.requestForm.value.goodsType,
      weight: this.requestForm.value.weight,
      goodsQuantity: this.requestForm.value.goodsQuantity,
      requiredSpace: this.requestForm.value.requiredSpace,
      from: this.rideData.from,
      to: this.rideData.to,
      fare: this.rideData.estimatedFare,
      specialInstructions: this.requestForm.value.specialInstructions || '',
      deliveryDate: deliveryDate
    };

    this.transportRequestService.createTransportRequest(requestData, this.photo1, this.photo2).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.modalCtrl.dismiss({ success: true, data: response.data });
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Failed to create transport request. Please try again.';
      }
    });
  }

  cancel() {
    this.modalCtrl.dismiss();
  }
}
