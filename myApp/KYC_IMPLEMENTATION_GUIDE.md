# KYC Implementation Guide

## ✅ What's Implemented

### **Step 4: KYC Verification** added to signup process

**Features:**
1. **Profile Picture Upload**
   - Take selfie with camera
   - Choose from gallery
   - Preview before upload
   - Remove and retake option

2. **Aadhaar Card Upload**
   - Front side upload
   - Back side upload
   - Document preview
   - Remove and re-upload option

3. **Cross-Platform Support**
   - ✅ Android (Camera + Gallery)
   - ✅ iOS (Camera + Gallery)
   - ✅ Web (File picker fallback)

---

## 📦 Installation Steps

### Step 1: Install Capacitor Camera Plugin
```bash
cd myApp
npm install @capacitor/camera
npm install @capacitor/filesystem
```

### Step 2: Sync with Native Projects
```bash
ionic cap sync
```

### Step 3: Configure Android Permissions

Edit `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    
    <!-- Add these permissions -->
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"/>
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
    
    <application>
        ...
    </application>
</manifest>
```

### Step 4: Configure iOS Permissions

Edit `ios/App/App/Info.plist`:

```xml
<dict>
    ...
    <!-- Add these keys -->
    <key>NSCameraUsageDescription</key>
    <string>We need camera access to capture your profile picture and documents for KYC verification</string>
    
    <key>NSPhotoLibraryUsageDescription</key>
    <string>We need photo library access to upload your documents for KYC verification</string>
    
    <key>NSPhotoLibraryAddUsageDescription</key>
    <string>We need permission to save photos to your library</string>
    ...
</dict>
```

### Step 5: Rebuild Native Projects

**Android:**
```bash
ionic cap open android
# Then click Run in Android Studio
```

**iOS:**
```bash
ionic cap open ios
# Then click Run in Xcode
```

---

## 🎨 UI/UX Features

### Progress Indicator
Now shows 4 steps:
1. Phone → 2. Verify → 3. Details → 4. KYC

### Profile Picture Section
- Circular preview for profile photos
- Camera icon placeholder
- "Tap to add photo" instruction
- Remove button on uploaded image

### Aadhaar Card Section
- Two separate upload areas (Front & Back)
- Document icon placeholder
- Landscape preview for documents
- Individual remove buttons

### Security Note
- Info card explaining data encryption
- Privacy assurance message

---

## 🔧 How It Works

### Image Capture Flow:

1. **User clicks upload area**
2. **System shows options:**
   - Take Photo (Camera)
   - Choose from Gallery
3. **Image is captured/selected**
4. **Image is converted to Base64 DataURL**
5. **Preview is shown**
6. **User can remove and retake**
7. **On submit, images are sent to backend**

### Code Flow:

```typescript
// User clicks upload
showImageOptions('profile')
  ↓
// Shows camera/gallery choice
confirm dialog
  ↓
// Captures image
takePicture(type, source)
  ↓
// Stores as Base64
this.profilePicture = imageData
  ↓
// Sends to backend on registration
completeRegistration()
```

---

## 📤 Backend Integration

### Registration API Update

Your backend should accept these additional fields:

```json
{
  "email": "user@example.com",
  "password": "SecurePass@123",
  "name": "John Doe",
  "age": 25,
  "gender": "Male",
  "phone": "+919999999999",
  "street": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "zipCode": "400001",
  "country": "India",
  "verificationToken": "...",
  "profilePicture": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "aadhaarFront": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "aadhaarBack": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

### Backend Processing:

1. **Receive Base64 images**
2. **Validate image format and size**
3. **Extract Base64 data**
4. **Save to cloud storage (AWS S3, Firebase Storage, etc.)**
5. **Store file URLs in database**
6. **Optional: Run OCR on Aadhaar for verification**

### Example Backend Code (Node.js):

```javascript
// Extract and save image
const saveImage = async (base64Data, userId, type) => {
  // Remove data:image/jpeg;base64, prefix
  const base64Image = base64Data.split(';base64,').pop();
  const buffer = Buffer.from(base64Image, 'base64');
  
  // Upload to S3 or save locally
  const filename = `${userId}_${type}_${Date.now()}.jpg`;
  // ... upload logic
  
  return imageUrl;
};

// In registration endpoint
const profileUrl = await saveImage(req.body.profilePicture, userId, 'profile');
const aadhaarFrontUrl = await saveImage(req.body.aadhaarFront, userId, 'aadhaar_front');
const aadhaarBackUrl = await saveImage(req.body.aadhaarBack, userId, 'aadhaar_back');
```

---

## 🧪 Testing

### Web Browser:
1. Go to signup page
2. Complete steps 1-3
3. On KYC step, click upload areas
4. Browser will show file picker
5. Select images from computer
6. Preview and submit

### Android Device:
1. Install app on device
2. Complete signup steps 1-3
3. On KYC step, tap upload area
4. Choose Camera or Gallery
5. Grant permissions if asked
6. Capture/select images
7. Preview and submit

### iOS Device:
1. Install app on device
2. Complete signup steps 1-3
3. On KYC step, tap upload area
4. Choose Camera or Photos
5. Grant permissions if asked
6. Capture/select images
7. Preview and submit

---

## 🔒 Security Considerations

### Client-Side:
- ✅ Images are Base64 encoded
- ✅ No local storage of sensitive data
- ✅ Images sent over HTTPS
- ✅ Validation before upload

### Backend Should:
- ✅ Validate image format (JPEG, PNG only)
- ✅ Check file size limits (max 5MB per image)
- ✅ Scan for malware
- ✅ Encrypt stored images
- ✅ Use secure cloud storage
- ✅ Implement access controls
- ✅ Log all KYC activities
- ✅ Comply with data protection laws (GDPR, etc.)

---

## 📏 Image Specifications

### Profile Picture:
- **Format:** JPEG, PNG
- **Size:** 500x500 pixels
- **Max File Size:** 2MB
- **Quality:** 90%
- **Editing:** Allowed (crop, rotate)

### Aadhaar Card:
- **Format:** JPEG, PNG
- **Size:** 1200x800 pixels
- **Max File Size:** 5MB per side
- **Quality:** 90%
- **Editing:** Not allowed (to prevent tampering)

---

## 🎯 Validation Rules

### Before Upload:
- Check if image is selected
- Validate file type
- Check file size

### Before Submission:
```typescript
if (!this.profilePicture) {
  this.errorMessage = 'Please upload your profile picture';
  return;
}
if (!this.aadhaarFront) {
  this.errorMessage = 'Please upload Aadhaar front image';
  return;
}
if (!this.aadhaarBack) {
  this.errorMessage = 'Please upload Aadhaar back image';
  return;
}
```

---

## 🚀 Advanced Features (Future)

### Image Compression:
```bash
npm install browser-image-compression
```

### OCR for Aadhaar:
```bash
npm install tesseract.js
```

### Face Detection:
```bash
npm install @tensorflow/tfjs
npm install @tensorflow-models/blazeface
```

### Document Scanner:
- Auto-detect document edges
- Auto-crop and enhance
- Perspective correction

---

## 📱 Platform-Specific Notes

### Android:
- Camera permission required
- Storage permission required (Android < 13)
- READ_MEDIA_IMAGES for Android 13+
- Works on emulator with webcam

### iOS:
- Camera permission required
- Photo library permission required
- Simulator uses Mac camera
- Real device testing recommended

### Web:
- Uses HTML5 file input
- No camera access in most browsers
- File picker only
- Works on all modern browsers

---

## 🐛 Troubleshooting

### "Camera not available"
- Check permissions in device settings
- Restart the app
- Check if camera is being used by another app

### "Failed to capture image"
- Check storage space
- Check permissions
- Try gallery instead of camera

### Images not uploading
- Check internet connection
- Check file size (max 5MB)
- Check backend endpoint
- Check CORS settings

### Black screen on camera
- Grant camera permission
- Restart app
- Check if camera works in other apps

---

## ✅ Checklist

Before going live:

- [ ] Install @capacitor/camera package
- [ ] Configure Android permissions
- [ ] Configure iOS permissions
- [ ] Test on Android device
- [ ] Test on iOS device
- [ ] Test on web browser
- [ ] Update backend API
- [ ] Implement image storage
- [ ] Add image validation
- [ ] Test file size limits
- [ ] Add error handling
- [ ] Test with poor network
- [ ] Add loading indicators
- [ ] Implement retry logic
- [ ] Add analytics tracking
- [ ] Update privacy policy

---

## 📚 Resources

- Capacitor Camera: https://capacitorjs.com/docs/apis/camera
- Capacitor Filesystem: https://capacitorjs.com/docs/apis/filesystem
- Image Compression: https://www.npmjs.com/package/browser-image-compression
- Aadhaar Guidelines: https://uidai.gov.in/

---

**Status:** ✅ KYC UI Complete | ⏳ Awaiting Plugin Installation | 📱 Ready for Testing
