y# Quick Start Guide

## Run the Application

```bash
cd myApp
npm start
```

The app will open at `http://localhost:8100`

## Test Flow

1. **Signup**: `/signup`
   - Enter phone: `9999999999`
   - Enter OTP: `123456` (from backend)
   - Fill details and register

2. **Login**: `/login`
   - Email/Phone: `user@example.com` or `9999999999`
   - Password: Your password
   - Click Sign In

3. **Choose Role**: `/choose-role`
   - Select Customer or HaulMate

4. **Dashboard**: View respective dashboard

## Backend Setup Required

Make sure your backend is running at:
```
http://localhost:8085/api
```

Update in `src/environments/environment.ts` if different.

## Build for Production

### Web
```bash
npm run build
```

### iOS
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

## Key Files

- **Auth Service**: `src/app/core/services/auth.service.ts`
- **Routes**: `src/app/app.routes.ts`
- **Environment**: `src/environments/environment.ts`
- **Pages**: `src/app/pages/`

## Features

✅ Multi-step signup with OTP
✅ Login with email/phone
✅ Forgot password
✅ Role selection
✅ JWT token management
✅ HTTP interceptor
✅ Route guards
✅ Responsive design
✅ Form validations

## Support

For detailed documentation, see `AUTH_IMPLEMENTATION.md`
