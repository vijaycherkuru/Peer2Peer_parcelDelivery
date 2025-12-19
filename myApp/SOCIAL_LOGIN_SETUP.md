# Social Login Setup Guide

## ✅ What's Implemented

The login page now displays **real company logos** for:
- **Google** - Official Google logo from Firebase CDN
- **Facebook** - Official Facebook logo

### Visual Design:
- Full-width buttons with logo + text
- Brand colors (Google red, Facebook blue)
- Hover effects
- Responsive layout

---

## 🔐 To Implement Actual Social Login

### **Option 1: Firebase Authentication (Recommended)**

#### Step 1: Install Firebase
```bash
npm install firebase @angular/fire
```

#### Step 2: Setup Firebase Project
1. Go to https://console.firebase.google.com
2. Create a new project
3. Enable Authentication
4. Enable Google and Facebook providers
5. Get your Firebase config

#### Step 3: Configure Firebase in Angular
```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8085/api',
  firebase: {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
  }
};
```

#### Step 4: Update main.ts
```typescript
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { environment } from './environments/environment';

bootstrapApplication(AppComponent, {
  providers: [
    // ... existing providers
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
  ],
});
```

#### Step 5: Create Social Auth Service
```typescript
// src/app/core/services/social-auth.service.ts
import { Injectable } from '@angular/core';
import { Auth, signInWithPopup, GoogleAuthProvider, FacebookAuthProvider } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class SocialAuthService {
  constructor(private auth: Auth) {}

  async signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(this.auth, provider);
      return result.user;
    } catch (error) {
      console.error('Google sign-in error:', error);
      throw error;
    }
  }

  async signInWithFacebook() {
    const provider = new FacebookAuthProvider();
    try {
      const result = await signInWithPopup(this.auth, provider);
      return result.user;
    } catch (error) {
      console.error('Facebook sign-in error:', error);
      throw error;
    }
  }
}
```

#### Step 6: Update Login Page
```typescript
// login.page.ts
import { SocialAuthService } from '../../core/services/social-auth.service';

constructor(
  private socialAuthService: SocialAuthService,
  // ... other services
) {}

async signInWithGoogle() {
  try {
    const user = await this.socialAuthService.signInWithGoogle();
    // Send user data to your backend
    // Navigate to dashboard
    this.router.navigate(['/choose-role']);
  } catch (error) {
    this.errorMessage = 'Google sign-in failed';
  }
}

async signInWithFacebook() {
  try {
    const user = await this.socialAuthService.signInWithFacebook();
    // Send user data to your backend
    // Navigate to dashboard
    this.router.navigate(['/choose-role']);
  } catch (error) {
    this.errorMessage = 'Facebook sign-in failed';
  }
}
```

#### Step 7: Update HTML
```html
<ion-button fill="outline" class="social-button google-button" (click)="signInWithGoogle()">
  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" class="social-logo">
  <span>Google</span>
</ion-button>
<ion-button fill="outline" class="social-button facebook-button" (click)="signInWithFacebook()">
  <img src="https://www.facebook.com/images/fb_icon_325x325.png" alt="Facebook" class="social-logo">
  <span>Facebook</span>
</ion-button>
```

---

### **Option 2: Capacitor Social Login (For Native Apps)**

#### For Google Sign-In:
```bash
npm install @codetrix-studio/capacitor-google-auth
npx cap sync
```

#### For Facebook Login:
```bash
npm install @capacitor-community/facebook-login
npx cap sync
```

---

## 🔧 Facebook App Setup

1. Go to https://developers.facebook.com
2. Create a new app
3. Add Facebook Login product
4. Configure OAuth redirect URIs
5. Get App ID and App Secret
6. Add to Firebase console

---

## 🔧 Google OAuth Setup

1. Go to https://console.cloud.google.com
2. Create OAuth 2.0 credentials
3. Add authorized redirect URIs
4. Get Client ID
5. Add to Firebase console

---

## 📱 Mobile Considerations

### Android:
- Add SHA-1 fingerprint to Firebase
- Configure google-services.json
- Add Facebook App ID to AndroidManifest.xml

### iOS:
- Add GoogleService-Info.plist
- Configure URL schemes
- Add Facebook App ID to Info.plist

---

## 🔐 Backend Integration

After social login, send user data to your backend:

```typescript
async handleSocialLogin(user: any) {
  const userData = {
    email: user.email,
    name: user.displayName,
    photoUrl: user.photoURL,
    provider: 'google' // or 'facebook'
  };

  // Send to your backend
  this.http.post(`${apiUrl}/auth/social-login`, userData).subscribe({
    next: (response) => {
      // Save tokens
      // Navigate to dashboard
    }
  });
}
```

---

## 🎨 Current Implementation

The login page now shows:
- ✅ Real Google logo (from Firebase CDN)
- ✅ Real Facebook logo (from Facebook CDN)
- ✅ Brand-colored buttons
- ✅ Responsive design
- ✅ Hover effects
- ⏳ Click handlers (ready to implement)

---

## 🚀 Quick Test

To test the UI:
1. Open login page
2. See Google and Facebook buttons with real logos
3. Buttons are styled with brand colors
4. Ready for click handler implementation

---

## 📝 Notes

- Social login is optional - users can still use email/phone
- Consider privacy policies and terms of service
- Handle edge cases (email already exists, etc.)
- Test on both web and mobile
- Consider adding Apple Sign-In for iOS

---

## 🔗 Useful Links

- Firebase Auth: https://firebase.google.com/docs/auth
- Google Sign-In: https://developers.google.com/identity
- Facebook Login: https://developers.facebook.com/docs/facebook-login
- Capacitor Google Auth: https://github.com/CodetrixStudio/CapacitorGoogleAuth
- Capacitor Facebook Login: https://github.com/capacitor-community/facebook-login
