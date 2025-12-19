# HaulMate Authentication Implementation

## Overview
Complete authentication system for HaulMate - a peer-to-peer parcel transportation app connecting rural areas to metro cities.

## Tech Stack
- **Ionic 7.8.6**
- **Angular 17.3**
- **Capacitor 6.1.2**
- **TypeScript 5.4.2**

## Features Implemented

### 1. **Multi-Step Signup Process** ✅
- **Step 1**: Phone number entry with +91 country code
- **Step 2**: OTP verification
- **Step 3**: Complete user details form
- Robust validation with Angular Reactive Forms
- Auto-fill verified phone number (read-only)
- Password strength validation
- Responsive design for mobile and web

### 2. **Login Page** ✅
- Email or phone number login
- Password visibility toggle
- Social media login placeholders (Google, Facebook)
- Forgot password link
- Sign up link
- Form validation with error messages
- Loading states

### 3. **Forgot Password** ✅
- Email/phone input
- Reset link functionality (placeholder)
- Back to login navigation

### 4. **Choose Role** ✅
- Customer role selection
- HaulMate role selection
- Beautiful card-based UI
- Feature highlights for each role

### 5. **Dashboard Pages** ✅
- Customer Dashboard (placeholder)
- HaulMate Dashboard (placeholder)
- Logout functionality

### 6. **Core Services & Architecture** ✅
- **AuthService**: Handles all authentication API calls
- **AuthInterceptor**: Automatically attaches JWT tokens to requests
- **AuthGuard**: Protects routes requiring authentication
- Token management in localStorage
- Token expiration handling

## Project Structure

```
myApp/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── services/
│   │   │   │   └── auth.service.ts
│   │   │   ├── interceptors/
│   │   │   │   └── auth.interceptor.ts
│   │   │   └── guards/
│   │   │       └── auth.guard.ts
│   │   ├── pages/
│   │   │   ├── login/
│   │   │   ├── signup/
│   │   │   ├── forgot-password/
│   │   │   ├── choose-role/
│   │   │   ├── customer-dashboard/
│   │   │   └── haulmate-dashboard/
│   │   ├── app.routes.ts
│   │   └── app.component.ts
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   └── main.ts
```

## API Endpoints

### 1. Send OTP
```
POST http://localhost:8085/api/auth/send-otp
Body: { "phoneNumber": "9999999999" }
```

### 2. Verify OTP
```
POST http://localhost:8085/api/auth/verify-otp
Body: { "phoneNumber": "9999999999", "otp": "123456" }
Response: { "success": true, "verificationToken": "..." }
```

### 3. Register
```
POST http://localhost:8085/api/auth/register
Body: {
  "email": "user@example.com",
  "password": "SecurePass@123",
  "name": "John Doe",
  "age": 25,
  "gender": "Male",
  "phone": "9999999999",
  "street": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "zipCode": "400001",
  "country": "India",
  "verificationToken": "..."
}
```

### 4. Login
```
POST http://localhost:8085/api/auth/login
Body: {
  "emailOrPhone": "user@example.com" OR "9999999999",
  "password": "SecurePass@123"
}
Response: {
  "success": true,
  "tokens": {
    "access_token": "...",
    "refresh_token": "...",
    "expires_in": 300,
    "refresh_expires_in": 1800
  }
}
```

## Running the Application

### Web Browser
```bash
cd myApp
ionic serve
# or
npm start
```

### iOS (requires Mac)
```bash
ionic cap add ios
ionic cap sync
ionic cap open ios
```

### Android
```bash
ionic cap add android
ionic cap sync
ionic cap open android
```

## Environment Configuration

Update `src/environments/environment.ts` with your backend URL:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8085/api'  // Change to your backend URL
};
```

## Key Features

### Security
- JWT token-based authentication
- Automatic token attachment via HTTP interceptor
- Token expiration handling
- Protected routes with AuthGuard
- Secure password validation

### User Experience
- Step-by-step signup process
- Real-time form validation
- Loading states and spinners
- Success/error messages
- Responsive design (mobile-first)
- Password visibility toggle
- Auto-fill verified phone number

### Form Validations
- **Phone**: 10-digit Indian mobile number (6-9 starting)
- **OTP**: 6-digit numeric code
- **Email**: Standard email format
- **Password**: Min 8 chars, uppercase, lowercase, number, special char
- **Age**: 18-100 years
- **PIN Code**: 6-digit Indian PIN code

## Routing

| Route | Description | Protected |
|-------|-------------|-----------|
| `/login` | Login page (default) | No |
| `/signup` | Multi-step signup | No |
| `/forgot-password` | Password reset | No |
| `/choose-role` | Role selection | Yes |
| `/customer-dashboard` | Customer dashboard | Yes |
| `/haulmate-dashboard` | HaulMate dashboard | Yes |

## Next Steps

1. **Profile Page**: User profile management
2. **Customer Features**:
   - Search rides
   - Book parcels
   - Track deliveries
   - Booking history

3. **HaulMate Features**:
   - Publish rides
   - Manage listings
   - Accept requests
   - Earnings tracking

4. **Additional Features**:
   - Push notifications
   - Real-time tracking
   - Payment integration
   - Rating system
   - Chat functionality

## Testing

Test the flow:
1. Start at `/login`
2. Click "Create Account"
3. Enter phone number → Send OTP
4. Enter OTP → Verify
5. Fill user details → Register
6. Login with credentials
7. Choose role (Customer/HaulMate)
8. Access dashboard

## Notes

- All pages are standalone components (Angular 17 best practice)
- Fully responsive for mobile and web
- Ionic components for native feel
- TypeScript strict mode compatible
- Ready for iOS and Android deployment
