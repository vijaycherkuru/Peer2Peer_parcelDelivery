# KYC Setup Instructions

## 📦 Install Required Packages

Run these commands in your terminal:

```bash
cd myApp

# Install Capacitor Camera plugin
npm install @capacitor/camera

# Install Capacitor Filesystem plugin (for saving images)
npm install @capacitor/filesystem

# Sync with native projects
ionic cap sync
```

## 📱 Platform Permissions

### Android (android/app/src/main/AndroidManifest.xml)
Add these permissions:
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"/>
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

### iOS (ios/App/App/Info.plist)
Add these keys:
```xml
<key>NSCameraUsageDescription</key>
<string>We need access to your camera to take profile pictures and upload documents</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>We need access to your photo library to upload documents</string>
<key>NSPhotoLibraryAddUsageDescription</key>
<string>We need access to save photos to your library</string>
```

## ✅ After Installation

1. Run `ionic cap sync`
2. Rebuild your app
3. Test on actual devices (camera doesn't work in browser simulator)

## 🌐 Web Fallback

For web browsers, the plugin will use the HTML5 file input as fallback.
