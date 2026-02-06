import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { IonicModule, ModalController } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';
import { CityService } from '../../core/services/city.service';
import { UserService } from '../../core/services/user.service';
import { MpinService } from '../../core/services/mpin.service';
import { ThemedAlertService } from '../../core/services/themed-alert.service';
import { MpinLoginComponent } from '../../shared/components/mpin-login/mpin-login.component';
import { MpinSetupComponent } from '../../shared/components/mpin-setup/mpin-setup.component';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IonicModule, RouterModule, MpinLoginComponent]
})
export class LoginPage implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  errorMessage = '';
  showMpinLogin = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private cityService: CityService,
    private userService: UserService,
    public mpinService: MpinService,
    private router: Router,
    private themedAlert: ThemedAlertService,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.initForm();
    this.checkMpinAvailability();
  }

  checkMpinAvailability() {
    // Show MPIN login if available on this device
    this.showMpinLogin = this.mpinService.canUseMpin();
  }

  initForm() {
    this.loginForm = this.fb.group({
      emailOrPhone: ['', [Validators.required, this.emailOrPhoneValidator]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  emailOrPhoneValidator(control: any) {
    const value = control.value;
    if (!value) return null;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[6-9]\d{9}$/;

    if (emailPattern.test(value) || phonePattern.test(value)) {
      return null;
    }

    return { invalidEmailOrPhone: true };
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      let emailOrPhone = this.loginForm.value.emailOrPhone;
      
      // If it's a phone number (10 digits), add +91 prefix
      const phonePattern = /^[6-9]\d{9}$/;
      if (phonePattern.test(emailOrPhone)) {
        emailOrPhone = '+91' + emailOrPhone;
      }

      const loginData = {
        emailOrPhone: emailOrPhone,
        password: this.loginForm.value.password
      };

      this.authService.login(loginData).subscribe({
        next: (response) => {
          if (response.success) {
            // Fetch cities and user profile in parallel after successful login
            forkJoin({
              cities: this.cityService.fetchAndStoreCities(),
              profile: this.userService.getUserProfile()
            }).subscribe({
              next: (results) => {
                console.log(`${results.cities.length} cities loaded successfully`);
                console.log('User profile loaded:', results.profile.profile.firstName);
                this.isLoading = false;
                
                // Check if user wants to setup MPIN after successful login
                this.checkMpinSetupPrompt();
              },
              error: (error) => {
                console.error('Failed to load data, but continuing...', error);
                // Continue even if cities or profile fail to load
                this.isLoading = false;
                this.checkMpinSetupPrompt();
              }
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          const rawMessage = error.error?.message || 'Login failed. Please try again.';
          this.errorMessage = this.themedAlert.cleanMessage(rawMessage);
        }
      });
    } else {
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
    }
  }

  getErrorMessage(fieldName: string): string {
    const control = this.loginForm.get(fieldName);
    if (control?.hasError('required')) {
      return `${fieldName === 'emailOrPhone' ? 'Email/Phone' : 'Password'} is required`;
    }
    if (control?.hasError('invalidEmailOrPhone')) {
      return 'Enter a valid email or 10-digit phone number';
    }
    if (control?.hasError('minlength')) {
      return 'Password must be at least 6 characters';
    }
    return '';
  }

  loginWithGoogle() {
    // TODO: Implement Google login
    console.log('Google login clicked');
    // You can implement Google OAuth here
    // Example: this.authService.loginWithGoogle()
  }

  loginWithFacebook() {
    // TODO: Implement Facebook login
    console.log('Facebook login clicked');
    // You can implement Facebook OAuth here
    // Example: this.authService.loginWithFacebook()
  }

  switchToPasswordLogin() {
    this.showMpinLogin = false;
  }

  switchToMpinLogin() {
    this.showMpinLogin = true;
  }

  async checkMpinSetupPrompt() {
    // Navigate to dashboard first
    this.router.navigate(['/dashboard']);

    // If MPIN is not setup on this device, ask user if they want to set it up
    if (!this.mpinService.canUseMpin()) {
      setTimeout(async () => {
        const shouldSetup = await this.themedAlert.showConfirm(
          'Setup Quick Login',
          'Would you like to setup MPIN for quick login on this device?',
          'Setup MPIN',
          'Maybe Later'
        );

        if (shouldSetup) {
          this.openMpinSetup();
        }
      }, 1000);
    }
  }

  async openMpinSetup() {
    const modal = await this.modalCtrl.create({
      component: MpinSetupComponent,
      backdropDismiss: false
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.success) {
      this.showMpinLogin = true;
    }
  }
}
