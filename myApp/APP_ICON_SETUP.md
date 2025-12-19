# App Icon & Splash Screen Setup - Dtrack

## 📱 Setting Up Your App Icon

### Method 1: Using Capacitor Assets (Recommended - Easiest)

#### Step 1: Prepare Your Logo
1. Save your logo as `icon.png` in `myApp/resources/` folder
2. Recommended size: **1024x1024 pixels** (square)
3. PNG format with transparent or solid background

#### Step 2: Install Capacitor Assets Plugin
```bash
npm install -g @capacitor/assets
```

#### Step 3: Generate All Icon Sizes
```bash
cd myApp
npx @capacitor/assets generate --iconBackgroundColor '#000000' --iconBackgroundColorDark '#000000'
```

This will automatically generate:
- Android icons (all densities)
- iOS icons (all sizes)
- Splash screens
- Adaptive icons for Android

---

### Method 2: Manual Setup (More Control)

#### For Android:

1. **Create icon sizes** (use online tool like https://icon.kitchen or https://appicon.co):
   - 48x48 (mdpi)
   - 72x72 (hdpi)
   - 96x96 (xhdpi)
   - 144x144 (xxhdpi)
   - 192x192 (xxxhdpi)

2. **Place icons in Android folders:**
```
android/app/src/main/res/
├── mipmap-mdpi/ic_launcher.png (48x48)
├── mipmap-hdpi/ic_launcher.png (72x72)
├── mipmap-xhdpi/ic_launcher.png (96x96)
├── mipmap-xxhdpi/ic_launcher.png (144x144)
└── mipmap-xxxhdpi/ic_launcher.png (192x192)
```

3. **For round icons** (same sizes):
```
android/app/src/main/res/
├── mipmap-mdpi/ic_launcher_round.png
├── mipmap-hdpi/ic_launcher_round.png
├── mipmap-xhdpi/ic_launcher_round.png
├── mipmap-xxhdpi/ic_launcher_round.png
└── mipmap-xxxhdpi/ic_launcher_round.png
```

#### For iOS:

1. **Create icon sizes:**
   - 20x20, 29x29, 40x40, 58x58, 60x60, 76x76, 80x80, 87x87, 120x120, 152x152, 167x167, 180x180, 1024x1024

2. **Open Xcode:**
```bash
ionic cap open ios
```

3. **In Xcode:**
   - Click on `App` in the left sidebar
   - Click on `App` under TARGETS
   - Go to "App Icons and Launch Images"
   - Click on "AppIcon" 
   - Drag and drop your icon images into the appropriate slots

---

## 🎨 Quick Setup Using Online Tools

### Option A: icon.kitchen (Recommended)
1. Go to https://icon.kitchen
2. Upload your logo
3. Customize background color (black: #000000)
4. Download the package
5. Extract and copy files to your project

### Option B: appicon.co
1. Go to https://appicon.co
2. Upload your 1024x1024 logo
3. Select "iOS" and "Android"
4. Download and extract
5. Copy files to respective folders

---

## 🚀 Quick Commands

### Using Capacitor Assets (Easiest):

```bash
# 1. Create resources folder
mkdir -p resources

# 2. Copy your logo there as icon.png (1024x1024)
# Save your Dtrack logo as: resources/icon.png

# 3. Install capacitor assets
npm install -g @capacitor/assets

# 4. Generate all icons
npx @capacitor/assets generate --iconBackgroundColor '#000000'

# 5. Sync with native projects
ionic cap sync
```

---

## 📁 Project Structure After Setup

```
myApp/
├── resources/
│   ├── icon.png (1024x1024 - your source logo)
│   └── splash.png (2732x2732 - optional splash screen)
├── android/
│   └── app/src/main/res/
│       ├── mipmap-mdpi/
│       ├── mipmap-hdpi/
│       ├── mipmap-xhdpi/
│       ├── mipmap-xxhdpi/
│       └── mipmap-xxxhdpi/
└── ios/
    └── App/App/Assets.xcassets/
        └── AppIcon.appiconset/
```

---

## 🎯 For Your Dtrack Logo

Since your logo has:
- Black background
- Green "D" + white "track" text
- Good contrast

**Recommended settings:**
```bash
npx @capacitor/assets generate \
  --iconBackgroundColor '#000000' \
  --iconBackgroundColorDark '#000000' \
  --splashBackgroundColor '#000000' \
  --splashBackgroundColorDark '#000000'
```

---

## 🔄 After Changing Icons

Always run:
```bash
ionic cap sync
```

Then rebuild your app:
- **Android**: Open Android Studio and rebuild
- **iOS**: Open Xcode and rebuild

---

## ✅ Verification

### Android:
1. Build and install the app
2. Check home screen icon
3. Check app drawer icon
4. Check recent apps icon

### iOS:
1. Build and install the app
2. Check home screen icon
3. Check spotlight search icon
4. Check settings icon

---

## 🎨 Splash Screen (Optional)

Create `resources/splash.png` (2732x2732) with your logo centered.

The Capacitor Assets tool will generate all splash screen sizes automatically.

---

## 📝 Tips

1. **Icon should be simple**: Your Dtrack logo is perfect - clear and recognizable
2. **Avoid text that's too small**: Your text is large enough
3. **Test on device**: Icons look different on actual devices
4. **Use solid background**: Your black background is good
5. **High resolution source**: Start with 1024x1024 or larger

---

## 🆘 Troubleshooting

**Icons not updating?**
```bash
# Clean and rebuild
ionic cap sync
# Android
cd android && ./gradlew clean && cd ..
# iOS - delete derived data in Xcode
```

**Wrong icon showing?**
- Clear app data and reinstall
- Check if you synced after adding icons
- Verify icon files are in correct folders

---

## 🔗 Useful Links

- Capacitor Assets: https://github.com/ionic-team/capacitor-assets
- Icon Kitchen: https://icon.kitchen
- App Icon Generator: https://appicon.co
- Android Icon Guidelines: https://developer.android.com/guide/practices/ui_guidelines/icon_design_launcher
- iOS Icon Guidelines: https://developer.apple.com/design/human-interface-guidelines/app-icons
