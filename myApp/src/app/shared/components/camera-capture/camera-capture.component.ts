import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, AlertController, LoadingController } from '@ionic/angular';
import { WebCameraService, WebPhoto, CameraOptions } from '../../../core/services/web-camera.service';
import { ThemedAlertService } from '../../../core/services/themed-alert.service';

@Component({
  selector: 'app-camera-capture',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <div class="camera-capture-container">
      <!-- Camera Button -->
      <ion-button 
        [fill]="buttonFill" 
        [size]="buttonSize"
        [color]="buttonColor"
        [expand]="buttonExpand"
        (click)="openCamera()"
        [disabled]="isCapturing"
      >
        <ion-spinner *ngIf="isCapturing" name="crescent" slot="start"></ion-spinner>
        <ion-icon *ngIf="!isCapturing" [name]="buttonIcon" slot="start"></ion-icon>
        {{ buttonText }}
      </ion-button>

      <!-- Preview Image -->
      <div *ngIf="capturedPhoto" class="image-preview">
        <img [src]="capturedPhoto.webPath" [alt]="previewAlt" />
        <div class="image-actions">
          <ion-button fill="clear" size="small" color="danger" (click)="removePhoto()">
            <ion-icon name="trash-outline" slot="icon-only"></ion-icon>
          </ion-button>
          <ion-button fill="clear" size="small" color="primary" (click)="openCamera()">
            <ion-icon name="camera-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </div>
      </div>

      <!-- Multiple Photos Preview -->
      <div *ngIf="allowMultiple && capturedPhotos.length > 0" class="multiple-photos-preview">
        <div class="photos-grid">
          <div *ngFor="let photo of capturedPhotos; let i = index" class="photo-item">
            <img [src]="photo.webPath" [alt]="'Photo ' + (i + 1)" />
            <button class="remove-photo-btn" (click)="removePhotoAt(i)">
              <ion-icon name="close-circle"></ion-icon>
            </button>
          </div>
          <div *ngIf="capturedPhotos.length < maxPhotos" class="add-photo-btn" (click)="openCamera()">
            <ion-icon name="add-circle-outline"></ion-icon>
            <span>Add Photo</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .camera-capture-container {
      width: 100%;
    }

    .image-preview {
      position: relative;
      margin-top: 16px;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px var(--app-shadow);
    }

    .image-preview img {
      width: 100%;
      height: 200px;
      object-fit: cover;
      display: block;
    }

    .image-actions {
      position: absolute;
      top: 8px;
      right: 8px;
      display: flex;
      gap: 4px;
    }

    .image-actions ion-button {
      --background: rgba(0, 0, 0, 0.6);
      --color: white;
      --border-radius: 50%;
      width: 36px;
      height: 36px;
    }

    .multiple-photos-preview {
      margin-top: 16px;
    }

    .photos-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
      gap: 12px;
    }

    .photo-item {
      position: relative;
      aspect-ratio: 1;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px var(--app-shadow);
    }

    .photo-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .remove-photo-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      background: rgba(0, 0, 0, 0.6);
      border: none;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      cursor: pointer;
    }

    .remove-photo-btn ion-icon {
      font-size: 16px;
    }

    .add-photo-btn {
      aspect-ratio: 1;
      border: 2px dashed var(--app-border);
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--app-text-secondary);
      transition: all 0.2s ease;
      background: transparent;
    }

    .add-photo-btn:hover {
      border-color: var(--ion-color-primary);
      color: var(--ion-color-primary);
    }

    .add-photo-btn ion-icon {
      font-size: 32px;
      margin-bottom: 4px;
    }

    .add-photo-btn span {
      font-size: 12px;
      font-weight: 500;
    }
  `]
})
export class CameraCaptureComponent {
  @Input() buttonText = 'Take Photo';
  @Input() buttonIcon = 'camera-outline';
  @Input() buttonFill: 'clear' | 'outline' | 'solid' = 'outline';
  @Input() buttonSize: 'small' | 'default' | 'large' = 'default';
  @Input() buttonColor = 'primary';
  @Input() buttonExpand: 'block' | 'full' | undefined = undefined;
  @Input() previewAlt = 'Captured photo';
  @Input() allowMultiple = false;
  @Input() maxPhotos = 5;
  @Input() quality = 90;
  @Input() maxWidth = 1024;
  @Input() maxHeight = 1024;
  @Input() required = false;

  @Output() photoCapture = new EventEmitter<WebPhoto>();
  @Output() photosCapture = new EventEmitter<WebPhoto[]>();
  @Output() photoRemove = new EventEmitter<void>();

  capturedPhoto: WebPhoto | null = null;
  capturedPhotos: WebPhoto[] = [];
  isCapturing = false;

  constructor(
    private cameraService: WebCameraService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private themedAlert: ThemedAlertService
  ) {}

  async openCamera(): Promise<void> {
    try {
      // Check camera availability
      const isAvailable = await this.cameraService.isCameraAvailable();
      if (!isAvailable) {
        await this.themedAlert.showError(
          'Camera Not Available',
          'Camera is not available on this device. You can still select photos from your files.'
        );
      }

      this.isCapturing = true;

      const options: CameraOptions = {
        quality: this.quality,
        width: this.maxWidth,
        height: this.maxHeight,
        allowEditing: true,
        saveToGallery: false
      };

      const photo = await this.cameraService.getPhoto(options);

      if (this.allowMultiple) {
        if (this.capturedPhotos.length < this.maxPhotos) {
          this.capturedPhotos.push(photo);
          this.photosCapture.emit([...this.capturedPhotos]);
        } else {
          await this.themedAlert.showError(
            'Maximum Photos Reached',
            `You can only add up to ${this.maxPhotos} photos.`
          );
        }
      } else {
        this.capturedPhoto = photo;
        this.photoCapture.emit(photo);
      }

    } catch (error: any) {
      console.error('Camera capture error:', error);
      
      if (error.message !== 'User cancelled' && error.message !== 'User cancelled camera') {
        await this.themedAlert.showError(
          'Camera Error',
          error.message || 'Failed to capture photo. Please try again.'
        );
      }
    } finally {
      this.isCapturing = false;
    }
  }

  async removePhoto(): Promise<void> {
    const confirmed = await this.themedAlert.showConfirm(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      'Remove',
      'Cancel'
    );

    if (confirmed) {
      this.capturedPhoto = null;
      this.photoRemove.emit();
    }
  }

  async removePhotoAt(index: number): Promise<void> {
    const confirmed = await this.themedAlert.showConfirm(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      'Remove',
      'Cancel'
    );

    if (confirmed) {
      this.capturedPhotos.splice(index, 1);
      this.photosCapture.emit([...this.capturedPhotos]);
    }
  }

  // Public methods for parent components
  getPhoto(): WebPhoto | null {
    return this.capturedPhoto;
  }

  getPhotos(): WebPhoto[] {
    return [...this.capturedPhotos];
  }

  setPhoto(photo: WebPhoto | null): void {
    this.capturedPhoto = photo;
  }

  setPhotos(photos: WebPhoto[]): void {
    this.capturedPhotos = [...photos];
  }

  clearPhotos(): void {
    this.capturedPhoto = null;
    this.capturedPhotos = [];
  }

  hasPhotos(): boolean {
    return this.allowMultiple ? this.capturedPhotos.length > 0 : this.capturedPhoto !== null;
  }

  isValid(): boolean {
    if (!this.required) return true;
    return this.hasPhotos();
  }
}