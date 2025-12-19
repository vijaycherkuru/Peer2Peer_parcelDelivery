import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface UserProfile {
  id: string;
  firstName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  zipCode: string;
  country: string;
  state?: string;
  gender?: string;
  age?: string;
  username?: string;
  emailVerified?: boolean;
}

export interface ProfileResponse {
  profile: UserProfile;
  source: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly PROFILE_KEY = 'userProfile';
  private apiUrl = environment.apiUrl;
  private profileSubject = new BehaviorSubject<UserProfile | null>(this.getStoredProfile());

  constructor(private http: HttpClient) {}

  getUserProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.apiUrl}/user/profile`).pipe(
      tap(response => {
        if (response.success && response.profile) {
          this.saveProfile(response.profile);
        }
      })
    );
  }

  saveProfile(profile: UserProfile): void {
    localStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
    this.profileSubject.next(profile);
  }

  getStoredProfile(): UserProfile | null {
    const profileJson = localStorage.getItem(this.PROFILE_KEY);
    return profileJson ? JSON.parse(profileJson) : null;
  }

  getProfileObservable(): Observable<UserProfile | null> {
    return this.profileSubject.asObservable();
  }

  clearProfile(): void {
    localStorage.removeItem(this.PROFILE_KEY);
    this.profileSubject.next(null);
  }

  getFirstName(): string {
    const profile = this.getStoredProfile();
    return profile?.firstName || 'User';
  }
}
