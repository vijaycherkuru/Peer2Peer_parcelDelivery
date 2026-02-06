import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AuthService, RegisterRequest } from '../../core/services/auth.service';
import { CameraCaptureComponent } from '../../shared/components/camera-capture/camera-capture.component';
import { WebPhoto } from '../../core/services/web-camera.service';
import { ThemedAlertService } from '../../core/services/themed-alert.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IonicModule, RouterModule, CameraCaptureComponent]
})
export class SignupPage implements OnInit {
  currentStep = 1;
  phoneForm!: FormGroup;
  otpForm!: FormGroup;
  detailsForm!: FormGroup;
  kycForm!: FormGroup;
  
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  verificationToken = '';
  verifiedPhone = '';
  showPassword = false;
  showConfirmPassword = false;

  // KYC Images
  profilePhoto: WebPhoto | null = null;
  aadharFront: WebPhoto | null = null;
  aadharBack: WebPhoto | null = null;
  aadharBackPreview: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private themedAlert: ThemedAlertService
  ) {}

  ngOnInit() {
    this.initForms();
  }

  initForms() {
    // Step 1: Phone Number
    this.phoneForm = this.fb.group({
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]]
    });

    // Step 2: OTP
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });

    // Step 3: User Details
    this.detailsForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), this.passwordValidator]],
      confirmPassword: ['', Validators.required],
      age: ['', [Validators.required, Validators.min(18), Validators.max(100)]],
      gender: ['', Validators.required],
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zipCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      country: ['India', Validators.required]
    }, { validators: this.passwordMatchValidator });

    // Step 4: KYC (no form controls, just image uploads)
    this.kycForm = this.fb.group({});
  }

  passwordValidator(control: any) {
    const value = control.value;
    if (!value) return null;

    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumeric = /[0-9]/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    const valid = hasUpperCase && hasLowerCase && hasNumeric && hasSpecialChar;
    return valid ? null : { weakPassword: true };
  }

  passwordMatchValidator(group: FormGroup) {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  // Step 1: Send OTP
  sendOtp() {
    if (this.phoneForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      // Add +91 prefix to phone number
      const phoneWithPrefix = '+91' + this.phoneForm.value.phoneNumber;
      const requestData = {
        phoneNumber: phoneWithPrefix
      };

      this.authService.sendOtp(requestData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'OTP sent successfully!';
          this.verifiedPhone = phoneWithPrefix;
          this.currentStep = 2;
        },
        error: (error) => {
          this.isLoading = false;
          const rawMessage = error.error?.message || 'Failed to send OTP. Please try again.';
          this.errorMessage = this.themedAlert.cleanMessage(rawMessage);
        }
      });
    } else {
      this.phoneForm.markAllAsTouched();
    }
  }

  // Step 2: Verify OTP
  verifyOtp() {
    if (this.otpForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const request = {
        phoneNumber: this.verifiedPhone,
        otp: this.otpForm.value.otp
      };

      this.authService.verifyOtp(request).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            this.verificationToken = response.verificationToken;
            this.successMessage = 'Phone verified successfully!';
            this.currentStep = 3;
          }
        },
        error: (error) => {
          this.isLoading = false;
          const rawMessage = error.error?.message || 'Invalid OTP. Please try again.';
          this.errorMessage = this.themedAlert.cleanMessage(rawMessage);
        }
      });
    } else {
      this.otpForm.markAllAsTouched();
    }
  }

  // Step 3: Move to KYC
  proceedToKYC() {
    if (this.detailsForm.valid) {
      this.currentStep = 4;
      this.errorMessage = '';
      this.successMessage = '';
    } else {
      this.detailsForm.markAllAsTouched();
    }
  }

  // Step 4: Complete Registration with KYC
  completeRegistration() {
    // Check if all KYC documents are uploaded
    const hasAllDocuments = this.profilePhoto && this.aadharFront && this.aadharBack;
    const hasPartialDocuments = this.profilePhoto || this.aadharFront || this.aadharBack;

    // If user uploaded some but not all documents
    if (hasPartialDocuments && !hasAllDocuments) {
      this.errorMessage = this.themedAlert.cleanMessage('Please upload all three documents or skip KYC');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const baseData: RegisterRequest = {
      name: this.detailsForm.value.name,
      age: this.detailsForm.value.age,
      gender: this.detailsForm.value.gender.toUpperCase(), // Convert to uppercase for backend
      phone: this.verifiedPhone,
      email: this.detailsForm.value.email,
      password: this.detailsForm.value.password,
      street: this.detailsForm.value.street,
      city: this.detailsForm.value.city,
      state: this.detailsForm.value.state,
      zipCode: this.detailsForm.value.zipCode,
      country: this.detailsForm.value.country,
      verificationToken: this.verificationToken
    };

    // Use multipart form data approach for registration with KYC
    if (hasAllDocuments) {
      // Convert WebPhoto to File objects
      Promise.all([
        this.webPhotoToFile(this.profilePhoto!, 'profile_photo.jpg'),
        this.webPhotoToFile(this.aadharFront!, 'aadhar_front.jpg'),
        this.webPhotoToFile(this.aadharBack!, 'aadhar_back.jpg')
      ]).then(([profileFile, aadharFrontFile, aadharBackFile]) => {
        this.authService.registerWithKyc(baseData, profileFile, aadharFrontFile, aadharBackFile).subscribe({
          next: (response) => {
            this.handleRegistrationSuccess();
          },
          error: (error) => {
            this.handleRegistrationError(error);
          }
        });
      }).catch(error => {
        console.error('Error converting photos to files:', error);
        this.handleRegistrationError({ error: { message: 'Failed to process photos' } });
      });
    } else {
      // Register without KYC documents (simple registration)
      this.authService.registerSimple(baseData).subscribe({
        next: (response) => {
          this.handleRegistrationSuccess();
        },
        error: (error) => {
          this.handleRegistrationError(error);
        }
      });
    }
  }

  skipKYC() {
    // Skip KYC and register without documents
    this.profilePhoto = null;
    this.aadharFront = null;
    this.aadharBack = null;
    this.completeRegistration();
  }

  private handleRegistrationSuccess() {
    this.isLoading = false;
    this.successMessage = 'Registration successful! Redirecting to login...';
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 2000);
  }

  private handleRegistrationError(error: any) {
    this.isLoading = false;
    const rawMessage = error.error?.message || 'Registration failed. Please try again.';
    this.errorMessage = this.themedAlert.cleanMessage(rawMessage);
  }

  // Helper method to convert WebPhoto to File
  private async webPhotoToFile(webPhoto: WebPhoto, fileName: string): Promise<File> {
    if (webPhoto.base64) {
      // Convert base64 to blob
      const response = await fetch(webPhoto.base64);
      const blob = await response.blob();
      return new File([blob], fileName, { type: 'image/jpeg' });
    } else if (webPhoto.webPath) {
      // Fetch from web path
      const response = await fetch(webPhoto.webPath);
      const blob = await response.blob();
      return new File([blob], fileName, { type: blob.type || 'image/jpeg' });
    } else {
      throw new Error('Invalid WebPhoto format');
    }
  }

  // Camera Functions
  onProfilePhotoCapture(photo: WebPhoto): void {
    this.profilePhoto = photo;
    this.errorMessage = '';
  }

  onAadharFrontCapture(photo: WebPhoto): void {
    this.aadharFront = photo;
    this.errorMessage = '';
  }

  onAadharBackCapture(photo: WebPhoto): void {
    this.aadharBack = photo;
    this.errorMessage = '';
  }

  onPhotoRemove(type: 'profile' | 'aadhaar-front' | 'aadhaar-back'): void {
    if (type === 'profile') {
      this.profilePhoto = null;
    } else if (type === 'aadhaar-front') {
      this.aadharFront = null;
    } else if (type === 'aadhaar-back') {
      this.aadharBack = null;
    }
  }

  resendOtp() {
    this.otpForm.reset();
    this.sendOtp();
  }

  goBack() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.errorMessage = '';
      this.successMessage = '';
    } else {
      this.router.navigate(['/login']);
    }
  }

  togglePasswordVisibility(field: string) {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  getErrorMessage(formGroup: FormGroup, fieldName: string): string {
    const control = formGroup.get(fieldName);
    if (!control?.touched) return '';

    if (control.hasError('required')) return `${this.getFieldLabel(fieldName)} is required`;
    if (control.hasError('pattern')) {
      if (fieldName === 'phoneNumber') return 'Enter a valid 10-digit phone number';
      if (fieldName === 'otp') return 'OTP must be 6 digits';
      if (fieldName === 'zipCode') return 'Enter a valid 6-digit PIN code';
      if (fieldName === 'username') return 'Username can only contain letters, numbers, and underscores';
    }
    if (control.hasError('email')) return 'Enter a valid email address';
    if (control.hasError('minlength')) {
      const minLength = control.errors?.['minlength'].requiredLength;
      return `Minimum ${minLength} characters required`;
    }
    if (control.hasError('min')) return 'Age must be at least 18';
    if (control.hasError('max')) return 'Age must be less than 100';
    if (control.hasError('weakPassword')) {
      return 'Password must contain uppercase, lowercase, number and special character';
    }
    if (formGroup.hasError('passwordMismatch') && fieldName === 'confirmPassword') {
      return 'Passwords do not match';
    }
    return '';
  }

  getFieldLabel(fieldName: string): string {
    const labels: any = {
      phoneNumber: 'Phone Number',
      otp: 'OTP',
      username: 'Username',
      name: 'Name',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      age: 'Age',
      gender: 'Gender',
      street: 'Street',
      city: 'City',
      state: 'State',
      zipCode: 'PIN Code',
      country: 'Country'
    };
    return labels[fieldName] || fieldName;
  }
}
