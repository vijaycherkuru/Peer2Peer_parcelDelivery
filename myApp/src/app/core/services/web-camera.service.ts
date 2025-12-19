import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';

export interface WebPhoto {
  webPath?: string;
  base64?: string;
  format: string;
  saved: boolean;
}

export interface CameraOptions {
  quality?: number;
  allowEditing?: boolean;
  resultType?: CameraResultType;
  source?: CameraSource;
  width?: number;
  height?: number;
  saveToGallery?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class WebCameraService {
  private mediaStream: MediaStream | null = null;

  constructor(private platform: Platform) {}

  /**
   * Take a photo using camera or select from gallery
   */
  async getPhoto(options: CameraOptions = {}): Promise<WebPhoto> {
    const defaultOptions: CameraOptions = {
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
      width: 1024,
      height: 1024,
      saveToGallery: false,
      ...options
    };

    if (this.platform.is('capacitor')) {
      // Use Capacitor Camera for mobile apps
      return this.getCapacitorPhoto(defaultOptions);
    } else {
      // Use Web APIs for browsers
      return this.getWebPhoto(defaultOptions);
    }
  }

  /**
   * Capacitor Camera for mobile apps
   */
  private async getCapacitorPhoto(options: CameraOptions): Promise<WebPhoto> {
    try {
      // Convert our options to Capacitor ImageOptions
      const imageOptions = {
        quality: options.quality || 90,
        allowEditing: options.allowEditing || false,
        resultType: options.resultType || CameraResultType.DataUrl,
        source: options.source || CameraSource.Prompt,
        width: options.width || 1024,
        height: options.height || 1024,
        saveToGallery: options.saveToGallery || false
      };

      const photo = await Camera.getPhoto(imageOptions);
      
      return {
        webPath: photo.webPath,
        base64: photo.base64String,
        format: photo.format,
        saved: false
      };
    } catch (error) {
      console.error('Capacitor camera error:', error);
      throw new Error('Failed to capture photo with camera');
    }
  }

  /**
   * Web Camera implementation for browsers
   */
  private async getWebPhoto(options: CameraOptions): Promise<WebPhoto> {
    return new Promise((resolve, reject) => {
      // Create modal for camera/file selection
      this.showCameraModal(options, resolve, reject);
    });
  }

  /**
   * Show camera modal with options
   */
  private showCameraModal(
    options: CameraOptions, 
    resolve: (photo: WebPhoto) => void, 
    reject: (error: any) => void
  ): void {
    const modal = document.createElement('div');
    modal.className = 'camera-modal-overlay';
    modal.innerHTML = `
      <div class="camera-modal">
        <div class="camera-modal-header">
          <h3>Select Photo</h3>
          <button class="close-btn" onclick="this.closest('.camera-modal-overlay').remove()">×</button>
        </div>
        <div class="camera-modal-content">
          <div class="camera-options">
            <button class="camera-btn" id="takePhotoBtn">
              <ion-icon name="camera-outline"></ion-icon>
              Take Photo
            </button>
            <button class="camera-btn" id="selectFileBtn">
              <ion-icon name="image-outline"></ion-icon>
              Choose from Files
            </button>
          </div>
          <div class="camera-preview" id="cameraPreview" style="display: none;">
            <video id="cameraVideo" autoplay playsinline></video>
            <canvas id="cameraCanvas" style="display: none;"></canvas>
            <div class="camera-controls">
              <button class="capture-btn" id="captureBtn">
                <ion-icon name="radio-button-on"></ion-icon>
              </button>
              <button class="cancel-btn" id="cancelCameraBtn">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Add styles
    const style = document.createElement('style');
    style.textContent = `
      .camera-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
      }
      .camera-modal {
        background: var(--app-surface, white);
        border-radius: 16px;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow: hidden;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }
      .camera-modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 1px solid var(--app-border, #eee);
      }
      .camera-modal-header h3 {
        margin: 0;
        color: var(--app-text-primary, #333);
      }
      .close-btn {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: var(--app-text-secondary, #666);
      }
      .camera-modal-content {
        padding: 20px;
      }
      .camera-options {
        display: flex;
        gap: 16px;
        justify-content: center;
      }
      .camera-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 20px;
        border: 2px solid var(--ion-color-primary, #3880ff);
        border-radius: 12px;
        background: transparent;
        color: var(--ion-color-primary, #3880ff);
        cursor: pointer;
        transition: all 0.2s ease;
        min-width: 120px;
      }
      .camera-btn:hover {
        background: var(--ion-color-primary, #3880ff);
        color: white;
      }
      .camera-btn ion-icon {
        font-size: 32px;
      }
      .camera-preview {
        text-align: center;
        margin-top: 20px;
      }
      .camera-preview video {
        width: 100%;
        max-width: 400px;
        border-radius: 8px;
      }
      .camera-controls {
        display: flex;
        justify-content: center;
        gap: 16px;
        margin-top: 16px;
      }
      .capture-btn {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        border: 4px solid white;
        background: var(--ion-color-primary, #3880ff);
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .capture-btn ion-icon {
        font-size: 32px;
      }
      .cancel-btn {
        padding: 12px 24px;
        border: 1px solid var(--app-border, #ccc);
        border-radius: 8px;
        background: transparent;
        color: var(--app-text-primary, #333);
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(modal);

    // Handle take photo button
    const takePhotoBtn = modal.querySelector('#takePhotoBtn') as HTMLButtonElement;
    takePhotoBtn.addEventListener('click', () => {
      this.startCamera(modal, options, resolve, reject);
    });

    // Handle file selection button
    const selectFileBtn = modal.querySelector('#selectFileBtn') as HTMLButtonElement;
    selectFileBtn.addEventListener('click', () => {
      this.selectFile(options, resolve, reject);
      modal.remove();
      style.remove();
    });

    // Handle close button
    const closeBtn = modal.querySelector('.close-btn') as HTMLButtonElement;
    closeBtn.addEventListener('click', () => {
      this.stopCamera();
      modal.remove();
      style.remove();
      reject(new Error('User cancelled'));
    });
  }

  /**
   * Start camera stream
   */
  private async startCamera(
    modal: HTMLElement,
    options: CameraOptions,
    resolve: (photo: WebPhoto) => void,
    reject: (error: any) => void
  ): Promise<void> {
    try {
      const cameraPreview = modal.querySelector('#cameraPreview') as HTMLElement;
      const video = modal.querySelector('#cameraVideo') as HTMLVideoElement;
      const canvas = modal.querySelector('#cameraCanvas') as HTMLCanvasElement;
      const captureBtn = modal.querySelector('#captureBtn') as HTMLButtonElement;
      const cancelBtn = modal.querySelector('#cancelCameraBtn') as HTMLButtonElement;

      // Hide options, show camera
      (modal.querySelector('.camera-options') as HTMLElement).style.display = 'none';
      cameraPreview.style.display = 'block';

      // Get camera stream
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: options.width || 1024 },
          height: { ideal: options.height || 1024 },
          facingMode: 'environment' // Use back camera by default
        }
      });

      video.srcObject = this.mediaStream;

      // Handle capture
      captureBtn.addEventListener('click', () => {
        this.capturePhoto(video, canvas, options, resolve);
        this.stopCamera();
        modal.remove();
      });

      // Handle cancel
      cancelBtn.addEventListener('click', () => {
        this.stopCamera();
        modal.remove();
        reject(new Error('User cancelled camera'));
      });

    } catch (error) {
      console.error('Camera access error:', error);
      reject(new Error('Camera access denied or not available'));
    }
  }

  /**
   * Capture photo from video stream
   */
  private capturePhoto(
    video: HTMLVideoElement,
    canvas: HTMLCanvasElement,
    options: CameraOptions,
    resolve: (photo: WebPhoto) => void
  ): void {
    const context = canvas.getContext('2d')!;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0);

    // Convert to base64
    const base64 = canvas.toDataURL('image/jpeg', (options.quality || 90) / 100);
    
    resolve({
      webPath: base64,
      base64: base64.split(',')[1],
      format: 'jpeg',
      saved: false
    });
  }

  /**
   * Select file from device
   */
  private selectFile(
    options: CameraOptions,
    resolve: (photo: WebPhoto) => void,
    reject: (error: any) => void
  ): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment'; // Prefer camera if available

    input.addEventListener('change', (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) {
        reject(new Error('No file selected'));
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        reject(new Error('Please select an image file'));
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error('File size too large. Please select an image under 10MB'));
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        resolve({
          webPath: base64,
          base64: base64.split(',')[1],
          format: file.type.split('/')[1],
          saved: false
        });
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

    input.click();
  }

  /**
   * Stop camera stream
   */
  private stopCamera(): void {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
  }

  /**
   * Check if camera is available
   */
  async isCameraAvailable(): Promise<boolean> {
    try {
      if (this.platform.is('capacitor')) {
        return true; // Assume camera is available on mobile
      }

      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return false;
      }

      // Try to get camera devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.some(device => device.kind === 'videoinput');
    } catch (error) {
      console.error('Camera availability check failed:', error);
      return false;
    }
  }

  /**
   * Request camera permissions
   */
  async requestCameraPermission(): Promise<boolean> {
    try {
      if (this.platform.is('capacitor')) {
        // Capacitor handles permissions automatically
        return true;
      }

      // For web, we need to request permission by trying to access camera
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop()); // Stop immediately
      return true;
    } catch (error) {
      console.error('Camera permission denied:', error);
      return false;
    }
  }

  /**
   * Resize image to specified dimensions
   */
  resizeImage(base64: string, maxWidth: number, maxHeight: number, quality: number = 0.8): Promise<string> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };

      img.src = base64;
    });
  }
}