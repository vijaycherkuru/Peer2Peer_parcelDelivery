# Mobile Deployment Guide - HaulMate

## Prerequisites

### For Android:
- Android Studio installed
- Java JDK 17 (already have it ✓)
- Android SDK installed via Android Studio

### For iOS (Mac only):
- Xcode installed
- Xcode Command Line Tools
- CocoaPods installed

---

## 🤖 Android Deployment

### Step 1: Add Android Platform
```bash
cd myApp
ionic cap add android
```

### Step 2: Build the Web Assets
```bash
ionic build
```

### Step 3: Sync with Capacitor
```bash
ionic cap sync android
```

### Step 4: Open in Android Studio
```bash
ionic cap open android
```

### Step 5: Run on Device/Emulator
1. In Android Studio, click the green "Run" button
2. Select your connected device or emulator
3. Wait for the app to build and install

### Quick Commands:
```bash
# Build and sync in one go
npm run build && ionic cap sync android

# Or use this shortcut
ionic cap run android -l --external
# -l = livereload (hot reload on device)
# --external = use external IP for network access
```

---

## 🍎 iOS Deployment (Mac Only)

### Step 1: Add iOS Platform
```bash
cd myApp
ionic cap add ios
```

### Step 2: Build the Web Assets
```bash
ionic build
```

### Step 3: Sync with Capacitor
```bash
ionic cap sync ios
```

### Step 4: Open in Xcode
```bash
ionic cap open ios
```

### Step 5: Run on Device/Simulator
1. In Xcode, select your target device/simulator
2. Click the "Play" button to build and run
3. For physical device: You need an Apple Developer account

### Quick Commands:
```bash
# Build and sync in one go
npm run build && ionic cap sync ios

# Or use this shortcut
ionic cap run ios -l --external
```

---

## 🔄 Development Workflow

### Live Reload on Device (Recommended for Development)

**Android:**
```bash
ionic cap run android -l --external
```

**iOS:**
```bash
ionic cap run ios -l --external
```

This allows you to:
- See changes instantly on your device
- Debug using Chrome DevTools (Android) or Safari Web Inspector (iOS)
- Test on real hardware while developing

### Regular Build & Deploy

When you make changes to your code:

```bash
# 1. Build the web assets
ionic build

# 2. Sync with native projects
ionic cap sync

# 3. Open in IDE (if needed)
ionic cap open android
# or
ionic cap open ios
```

---

## 🛠️ Troubleshooting

### Android Issues

**Issue: "SDK location not found"**
```bash
# Create local.properties in android folder
echo "sdk.dir=C:\\Users\\YourUsername\\AppData\\Local\\Android\\Sdk" > android/local.properties
```

**Issue: Gradle build fails**
```bash
cd android
./gradlew clean
cd ..
ionic cap sync android
```

**Issue: App not updating**
```bash
# Clear cache and rebuild
ionic build
ionic cap copy android
ionic cap sync android
```

### iOS Issues

**Issue: CocoaPods not installed**
```bash
sudo gem install cocoapods
```

**Issue: Pod install fails**
```bash
cd ios/App
pod repo update
pod install
cd ../..
```

**Issue: Signing issues**
- Open Xcode
- Select your project
- Go to "Signing & Capabilities"
- Select your team/account

---

## 📦 Building for Production

### Android APK/AAB

1. Open Android Studio
2. Go to: Build → Generate Signed Bundle / APK
3. Choose APK or AAB (AAB for Play Store)
4. Create/select keystore
5. Build release version

**Command line:**
```bash
cd android
./gradlew assembleRelease
# APK will be in: android/app/build/outputs/apk/release/
```

### iOS IPA

1. Open Xcode
2. Select "Any iOS Device" as target
3. Go to: Product → Archive
4. Once archived, click "Distribute App"
5. Choose distribution method (App Store, Ad Hoc, etc.)

---

## 🔐 App Configuration

Update your app details in `capacitor.config.ts`:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.haulmate.app',  // Change this!
  appName: 'HaulMate',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#3880ff",
      showSpinner: false
    }
  }
};

export default config;
```

---

## 📱 Testing on Physical Devices

### Android:
1. Enable Developer Options on your phone
2. Enable USB Debugging
3. Connect via USB
4. Run: `ionic cap run android -l --external`

### iOS:
1. Connect iPhone via USB
2. Trust the computer on your iPhone
3. In Xcode, select your device
4. You need to be signed in with Apple ID
5. Run the app

---

## 🚀 Quick Start Commands

```bash
# First time setup
ionic build
ionic cap add android
ionic cap add ios

# Daily development
ionic cap run android -l --external  # Android with live reload
ionic cap run ios -l --external      # iOS with live reload

# After code changes
ionic build && ionic cap sync

# Open in IDE
ionic cap open android
ionic cap open ios
```

---

## 📝 Important Notes

1. **Always build before syncing**: `ionic build` → `ionic cap sync`
2. **Native code changes**: Require opening in Android Studio/Xcode
3. **Plugin changes**: Require `ionic cap sync`
4. **Web code changes**: Just need `ionic build`
5. **Live reload**: Best for development, use `-l --external` flag

---

## 🎯 Next Steps

1. Test authentication flow on mobile
2. Add splash screen and app icon
3. Configure push notifications (if needed)
4. Test on different screen sizes
5. Optimize for mobile performance
6. Add native features (camera, geolocation, etc.)

---

## 📞 Need Help?

- Capacitor Docs: https://capacitorjs.com/docs
- Ionic Docs: https://ionicframework.com/docs
- Android Studio: https://developer.android.com/studio
- Xcode: https://developer.apple.com/xcode/
