import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { IonicModule, AlertController, LoadingController } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';
import { ThemedAlertService } from '../../core/services/themed-alert.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IonicModule, RouterModule]
})
export class ForgotPasswordPage {
  forgotPasswordForm!: FormGroup;
  resetPasswordForm!: FormGroup;
  
  currentStep: 'phone' | 'reset' = 'phone';
  phoneNumber = '';
  otpExpiresIn = 0;
  
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private themedAlert: ThemedAlertService
  ) {
    this.initForms();
  }

  initForms() {
    this.forgotPasswordForm = this.fb.group({
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]]
    });

    this.resetPasswordForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(group: FormGroup) {
    const password = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  async onSendOtp() {
    if (this.forgotPasswordForm.valid) {
      const phoneNumber = '+91' + this.forgotPasswordForm.value.phoneNumber;
      
      const loading = await this.loadingCtrl.create({
        message: 'Sending OTP...'
      });
      await loading.present();

      this.authService.forgotPassword(phoneNumber).subscribe({
        next: async (response) => {
          await loading.dismiss();
          
          if (response.success) {
            this.phoneNumber = phoneNumber;
            this.otpExpiresIn = response.expiresIn || 300;
            this.currentStep = 'reset';
            this.errorMessage = '';
            
            await this.themedAlert.showSuccess('OTP Sent', response.message || 'Password reset OTP sent successfully to your phone.');
          }
        },
        error: async (error) => {
          await loading.dismiss();
          const rawMessage = error.error?.message || 'Failed to send OTP. Please try again.';
          this.errorMessage = this.themedAlert.cleanMessage(rawMessage);
        }
      });
    } else {
      this.forgotPasswordForm.markAllAsTouched();
    }
  }

  async onResetPassword() {
    if (this.resetPasswordForm.valid) {
      const { otp, newPassword } = this.resetPasswordForm.value;
      
      const loading = await this.loadingCtrl.create({
        message: 'Resetting password...'
      });
      await loading.present();

      this.authService.resetPassword(this.phoneNumber, otp, newPassword).subscribe({
        next: async (response) => {
          await loading.dismiss();
          
          if (response.success) {
            await this.showSuccessAlert();
          }
        },
        error: async (error) => {
          await loading.dismiss();
          const rawMessage = error.error?.message || 'Failed to reset password. Please check your OTP and try again.';
          this.errorMessage = this.themedAlert.cleanMessage(rawMessage);
        }
      });
    } else {
      this.resetPasswordForm.markAllAsTouched();
    }
  }

  async showSuccessAlert() {
    const alert = await this.themedAlert.create({
      header: 'Success!',
      message: 'Password updated successfully. Now login with your new password.',
      buttons: [
        {
          text: 'OK',
          handler: () => {
            this.router.navigate(['/login']);
          }
        }
      ],
      backdropDismiss: false,
      cssClass: 'success-alert'
    });
    await alert.present();
  }

  getPhoneErrorMessage(): string {
    const control = this.forgotPasswordForm.get('phoneNumber');
    if (control?.hasError('required')) {
      return 'Phone number is required';
    }
    if (control?.hasError('pattern')) {
      return 'Enter a valid 10-digit phone number';
    }
    return '';
  }

  getOtpErrorMessage(): string {
    const control = this.resetPasswordForm.get('otp');
    if (control?.hasError('required')) {
      return 'OTP is required';
    }
    if (control?.hasError('pattern')) {
      return 'OTP must be 6 digits';
    }
    return '';
  }

  getPasswordErrorMessage(): string {
    const control = this.resetPasswordForm.get('newPassword');
    if (control?.hasError('required')) {
      return 'Password is required';
    }
    if (control?.hasError('minlength')) {
      return 'Password must be at least 8 characters';
    }
    return '';
  }

  getConfirmPasswordErrorMessage(): string {
    const control = this.resetPasswordForm.get('confirmPassword');
    if (control?.hasError('required')) {
      return 'Please confirm your password';
    }
    if (this.resetPasswordForm.hasError('passwordMismatch')) {
      return 'Passwords do not match';
    }
    return '';
  }

  goBack() {
    if (this.currentStep === 'reset') {
      this.currentStep = 'phone';
      this.resetPasswordForm.reset();
      this.errorMessage = '';
    } else {
      this.router.navigate(['/login']);
    }
  }
}
