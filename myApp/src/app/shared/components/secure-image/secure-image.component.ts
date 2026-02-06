import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ImageService } from '../../../core/services/image.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-secure-image',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <div class="secure-image-container">
      <!-- Loading State -->
      <div class="image-loading" *ngIf="isLoading">
        <ion-spinner name="crescent"></ion-spinner>
        <span>Loading...</span>
      </div>

      <!-- Image Loaded Successfully -->
      <img 
        *ngIf="imageUrl && !isLoading && !hasError" 
        [src]="imageUrl" 
        [alt]="alt"
        (load)="onImageLoad()"
        (error)="onImageError()"
        class="loaded-image"
      />

      <!-- Error/Fallback State -->
      <div class="image-error" *ngIf="hasError || (!imageUrl && !isLoading)">
        <ion-icon name="image-outline"></ion-icon>
        <span>{{ errorMessage }}</span>
      </div>
    </div>
  `,
  styles: [`
    .secure-image-container {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--ion-color-light);
      border-radius: 8px;
      overflow: hidden;
    }

    .image-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--ion-color-medium);
      gap: 8px;

      ion-spinner {
        width: 24px;
        height: 24px;
      }

      span {
        font-size: 12px;
        font-weight: 500;
      }
    }

    .loaded-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity 0.3s ease;
    }

    .image-error {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--ion-color-medium);
      gap: 8px;
      padding: 16px;
      text-align: center;

      ion-icon {
        font-size: 32px;
        opacity: 0.5;
      }

      span {
        font-size: 12px;
        font-weight: 500;
        opacity: 0.7;
      }
    }
  `]
})
export class SecureImageComponent implements OnInit, OnDestroy {
  @Input() imagePath: string = '';
  @Input() alt: string = 'Image';
  @Input() loadingTimeout: number = 10000; // 10 seconds timeout

  imageUrl: string = '';
  isLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = 'Image not available';

  private subscription?: Subscription;
  private timeoutId?: any;

  constructor(private imageService: ImageService) {}

  ngOnInit() {
    this.loadImage();
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  private loadImage() {
    if (!this.imagePath) {
      this.hasError = true;
      this.errorMessage = 'No image';
      return;
    }

    console.log('🖼️ SecureImageComponent: Starting to load image:', this.imagePath);
    this.isLoading = true;
    this.hasError = false;

    // Set timeout to stop loading after specified time
    this.timeoutId = setTimeout(() => {
      if (this.isLoading) {
        console.log('⏰ SecureImageComponent: Loading timeout for:', this.imagePath);
        this.isLoading = false;
        this.hasError = true;
        this.errorMessage = 'Loading timeout';
      }
    }, this.loadingTimeout);

    this.subscription = this.imageService.getImageUrlWithFallback(this.imagePath).subscribe({
      next: (url) => {
        console.log('📥 SecureImageComponent: Received URL:', url, 'for path:', this.imagePath);
        
        if (this.timeoutId) {
          clearTimeout(this.timeoutId);
        }

        // Check for error indicator
        if (url === 'ERROR_LOADING_IMAGE') {
          console.log('❌ SecureImageComponent: Error indicator received');
          this.isLoading = false;
          this.hasError = true;
          this.errorMessage = 'Failed to load';
          return;
        }

        if (url && url !== '') {
          console.log('✅ SecureImageComponent: Valid URL received, setting imageUrl');
          this.imageUrl = url;
          // Don't set isLoading to false here, wait for image load event
        } else {
          console.log('❌ SecureImageComponent: Empty URL received');
          this.isLoading = false;
          this.hasError = true;
          this.errorMessage = 'Image not found';
        }
      },
      error: (error) => {
        console.log('❌ SecureImageComponent: Observable error:', error);
        
        if (this.timeoutId) {
          clearTimeout(this.timeoutId);
        }
        
        this.isLoading = false;
        this.hasError = true;
        this.errorMessage = 'Failed to load';
      }
    });
  }

  onImageLoad() {
    this.isLoading = false;
    this.hasError = false;
  }

  onImageError() {
    this.isLoading = false;
    this.hasError = true;
    this.errorMessage = 'Failed to load';
  }
}