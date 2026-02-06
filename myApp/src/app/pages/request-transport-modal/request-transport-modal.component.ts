import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { TransportRequestService } from '../../core/services/transport-request.service';
import { UserService } from '../../core/services/user.service';
import { ThemedAlertService } from '../../core/services/themed-alert.service';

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
    private userService: UserService,
    private themedAlert: ThemedAlertService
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
        quality: 70, // Reduced quality for smaller file size
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
        width: 1024, // Limit width to reduce file size
        height: 1024 // Limit height to reduce file size
      });

      if (image.webPath) {
        // Fetch the image and convert to File
        const response = await fetch(image.webPath);
        const blob = await response.blob();
        
        // Check file size (limit to 5MB)
        const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
        if (blob.size > maxSizeInBytes) {
          // Compress the image if it's too large
          const compressedFile = await this.compressImage(blob, maxSizeInBytes);
          
          if (compressedFile.size > maxSizeInBytes) {
            this.errorMessage = this.themedAlert.cleanMessage('Image is too large. Please select a smaller image or take a new photo.');
            return;
          }
          
          // Use compressed file
          const fileName = `goods_photo_${photoNumber}_${Date.now()}.jpg`;
          const file = new File([compressedFile], fileName, { type: 'image/jpeg' });
          
          if (photoNumber === 1) {
            this.photo1 = file;
            this.photo1Preview = URL.createObjectURL(compressedFile);
          } else {
            this.photo2 = file;
            this.photo2Preview = URL.createObjectURL(compressedFile);
          }
        } else {
          // File size is acceptable, use as is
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
        
        // Clear any previous error messages
        this.errorMessage = '';
      }
    } catch (error) {
      console.error('Error selecting photo:', error);
      this.errorMessage = this.themedAlert.cleanMessage('Failed to select photo. Please try again.');
    }
  }

  /**
   * Compress image to reduce file size
   */
  private async compressImage(blob: Blob, maxSizeInBytes: number): Promise<Blob> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions to reduce file size
        let { width, height } = img;
        const maxDimension = 800; // Maximum width or height
        
        if (width > height) {
          if (width > maxDimension) {
            height = (height * maxDimension) / width;
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = (width * maxDimension) / height;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress with different quality levels
        ctx.drawImage(img, 0, 0, width, height);
        
        // Try different compression levels
        const tryCompress = (quality: number) => {
          canvas.toBlob((compressedBlob) => {
            if (compressedBlob) {
              if (compressedBlob.size <= maxSizeInBytes || quality <= 0.1) {
                resolve(compressedBlob);
              } else {
                // Try with lower quality
                tryCompress(quality - 0.1);
              }
            } else {
              resolve(blob); // Fallback to original
            }
          }, 'image/jpeg', quality);
        };

        tryCompress(0.7); // Start with 70% quality
      };

      img.onerror = () => {
        resolve(blob); // Fallback to original
      };

      img.src = URL.createObjectURL(blob);
    });
  }

  /**
   * Validate file size and type
   */
  private validateFile(file: File): { valid: boolean; message?: string } {
    // Check file type
    if (!file.type.startsWith('image/')) {
      return { valid: false, message: 'Please select an image file' };
    }

    // Check file size (5MB limit)
    const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSizeInBytes) {
      return { valid: false, message: 'Image size must be less than 5MB' };
    }

    return { valid: true };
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
      this.errorMessage = this.themedAlert.cleanMessage('Please upload both photos of your goods');
      return;
    }

    // Validate both photos
    const photo1Validation = this.validateFile(this.photo1);
    if (!photo1Validation.valid) {
      this.errorMessage = this.themedAlert.cleanMessage(`Photo 1: ${photo1Validation.message}`);
      return;
    }

    const photo2Validation = this.validateFile(this.photo2);
    if (!photo2Validation.valid) {
      this.errorMessage = this.themedAlert.cleanMessage(`Photo 2: ${photo2Validation.message}`);
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Get user profile
    const userProfile = this.userService.getStoredProfile();
    if (!userProfile || !userProfile.id) {
      this.errorMessage = this.themedAlert.cleanMessage('User profile not found. Please login again.');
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

    console.log('Submitting request with photo sizes:', {
      photo1Size: this.photo1.size,
      photo2Size: this.photo2.size,
      photo1Type: this.photo1.type,
      photo2Type: this.photo2.type
    });

    this.transportRequestService.createTransportRequest(requestData, this.photo1, this.photo2).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.modalCtrl.dismiss({ success: true, data: response.data });
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Transport request error:', error);
        let errorMsg = 'Failed to create transport request. Please try again.';
        
        if (error.error?.message) {
          errorMsg = error.error.message;
        } else if (error.message) {
          errorMsg = error.message;
        }
        
        // Handle specific file size errors
        if (errorMsg.toLowerCase().includes('file size') || errorMsg.toLowerCase().includes('too large')) {
          errorMsg = 'Image files are too large. Please select smaller images or take new photos.';
        }
        
        this.errorMessage = this.themedAlert.cleanMessage(errorMsg);
      }
    });
  }

  cancel() {
    this.modalCtrl.dismiss();
  }
}
