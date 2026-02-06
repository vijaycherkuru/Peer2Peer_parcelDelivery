import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface SendOtpRequest {
  phoneNumber: string;
}

export interface VerifyOtpRequest {
  phoneNumber: string;
  otp: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  verificationToken: string;
}

export interface RegisterRequest {
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  password: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  verificationToken: string;
}

export interface RegisterWithKycRequest extends RegisterRequest {
  profilePhoto: File;
  aadharFront: File;
  aadharBack: File;
}

export interface LoginRequest {
  emailOrPhone: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  tokens?: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    refresh_expires_in: number;
    token_type: string;
  };
  // For MPIN login response
  userProfile?: {
    userId: string;
    email: string;
    name: string;
    phone: string;
  };
  accessToken?: string;
}

export interface SetMpinRequest {
  userId: string;
  mpin: string;
  deviceId: string;
  deviceName: string;
}

export interface LoginMpinRequest {
  mpin: string;
  deviceId: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  private router = inject(Router);

  constructor(private http: HttpClient) {}

  sendOtp(request: SendOtpRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/send-otp`, request);
  }

  verifyOtp(request: VerifyOtpRequest): Observable<VerifyOtpResponse> {
    return this.http.post<VerifyOtpResponse>(`${this.apiUrl}/auth/verify-otp`, request);
  }

  register(request: RegisterRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, request);
  }

  registerWithKyc(userData: RegisterRequest, profilePhoto?: File, aadharFront?: File, aadharBack?: File): Observable<any> {
    const formData = new FormData();
    
    // Add JSON user data as Blob with correct content type
    const userDataBlob = new Blob([JSON.stringify(userData)], { 
      type: 'application/json' 
    });
    formData.append('userData', userDataBlob);
    
    // Add files (optional)
    if (profilePhoto) {
      formData.append('profilePhoto', profilePhoto, profilePhoto.name);
    }
    if (aadharFront) {
      formData.append('aadharFront', aadharFront, aadharFront.name);
    }
    if (aadharBack) {
      formData.append('aadharBack', aadharBack, aadharBack.name);
    }

    // Don't set Content-Type header - let browser set it with boundary
    return this.http.post(`${this.apiUrl}/auth/register`, formData);
  }

  registerSimple(request: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register-simple`, request);
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, request).pipe(
      tap(response => {
        if (response.success && response.tokens) {
          this.setTokens(response.tokens);
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  setMpin(request: SetMpinRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/set-mpin`, request);
  }

  loginWithMpin(request: LoginMpinRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login-mpin`, request).pipe(
      tap(response => {
        if (response.success && response.accessToken) {
          // Convert MPIN login response to standard token format
          const tokens = {
            access_token: response.accessToken,
            refresh_token: '', // MPIN login might not provide refresh token
            expires_in: 3600, // Default 1 hour
            refresh_expires_in: 0,
            token_type: 'Bearer'
          };
          this.setTokens(tokens);
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  logout(redirectToLogin: boolean = true): void {
    console.log('🚪 LOGOUT CALLED - Clearing localStorage');
    console.trace('Logout stack trace:'); // This will show where logout was called from
    
    // Clear auth tokens
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('token_expires_at');
    localStorage.removeItem('refresh_expires_at');
    
    // Clear user data
    localStorage.removeItem('userRole');
    localStorage.removeItem('userProfile');
    
    // Clear cities data
    localStorage.removeItem('cities_telangana');
    
    // Clear MPIN settings (but keep device ID)
    localStorage.removeItem('mpin_enabled');
    
    this.isAuthenticatedSubject.next(false);
    
    // Redirect to login page
    if (redirectToLogin) {
      console.log('🔄 Redirecting to login page...');
      this.router.navigate(['/login'], { replaceUrl: true });
    }
  }

  private setTokens(tokens: any): void {
    localStorage.setItem('access_token', tokens.access_token);
    localStorage.setItem('refresh_token', tokens.refresh_token);
    
    const expiresAt = Date.now() + (tokens.expires_in * 1000);
    localStorage.setItem('token_expires_at', expiresAt.toString());
    
    // Only set refresh expiry if provided
    if (tokens.refresh_expires_in) {
      const refreshExpiresAt = Date.now() + (tokens.refresh_expires_in * 1000);
      localStorage.setItem('refresh_expires_at', refreshExpiresAt.toString());
    }
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  private hasToken(): boolean {
    return !!this.getAccessToken();
  }

  isTokenExpired(): boolean {
    const expiresAt = localStorage.getItem('token_expires_at');
    if (!expiresAt) return true;
    return Date.now() > parseInt(expiresAt);
  }

  refreshAccessToken(): Observable<LoginResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      console.error('❌ No refresh token available');
      throw new Error('No refresh token available');
    }

    console.log('🔄 Refreshing token...');
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/refresh`, {
      refresh_token: refreshToken
    }).pipe(
      tap(response => {
        if (response.success && response.tokens) {
          console.log('✅ Token refreshed successfully');
          console.log('New token expires in:', response.tokens.expires_in, 'seconds');
          this.setTokens(response.tokens);
          this.isAuthenticatedSubject.next(true);
        }
      }),
      catchError(error => {
        console.error('❌ Token refresh failed in service:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        
        // Only logout on authentication errors, not network errors
        if (error.status === 401 || error.status === 403) {
          console.log('🚪 Refresh token invalid, logging out...');
          this.logout();
        } else {
          console.log('⚠️ Network or server error, keeping user logged in');
        }
        
        throw error;
      })
    );
  }

  shouldRefreshToken(): boolean {
    const expiresAt = localStorage.getItem('token_expires_at');
    if (!expiresAt) return false;
    
    // Refresh if token expires in less than 1 minute
    const timeUntilExpiry = parseInt(expiresAt) - Date.now();
    return timeUntilExpiry < 60000; // 60 seconds
  }

  forgotPassword(phoneNumber: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/forgot-password`, { phoneNumber });
  }

  resetPassword(phoneNumber: string, otp: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/reset-password`, {
      phoneNumber,
      otp,
      newPassword
    });
  }
}
