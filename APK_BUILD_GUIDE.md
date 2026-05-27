# Generate APK from Education-fullstack-app

This guide explains how to convert your Next.js web app into an Android APK using Capacitor.

## Prerequisites

Before you begin, ensure you have:

- **Node.js** (v18+) - [Download](https://nodejs.org/)
- **Java Development Kit (JDK)** - [Download](https://www.oracle.com/java/technologies/downloads/)
- **Android Studio** - [Download](https://developer.android.com/studio)
- **Android SDK** (API level 34+) - Install via Android Studio
- **Git** - For version control

### Verify Installation

```bash
node --version      # Should be v18+
npm --version       # Should be v9+
java -version       # Should be JDK 17+
```

---

## Step 1: Install Dependencies

```bash
npm install
```

This installs Capacitor and all required packages.

---

## Step 2: Build Next.js App

```bash
npm run build
```

This generates static HTML files in the `out/` directory that will run on Android.

---

## Step 3: Initialize Capacitor (First Time Only)

```bash
npx cap init
```

When prompted:
- **App name**: `Education App`
- **App ID**: `com.education.app`
- **Web directory**: `out`

---

## Step 4: Add Android Platform

```bash
npx cap add android
```

This creates the `android/` folder with all native Android code.

---

## Step 5: Sync Web Files to Android

```bash
npx cap sync android
```

This copies your built Next.js app into the Android project.

---

## Step 6: Open Android Studio

```bash
npx cap open android
```

Or manually open `android/` folder in Android Studio.

---

## Step 7: Build APK in Android Studio

### Option A: Debug APK (Quick Testing)

1. In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
2. Wait for the build to complete
3. APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

### Option B: Release APK (For Play Store)

1. Generate a keystore:
```bash
keytool -genkey -v -keystore my-key.jks -keyalg RSA -keysize 2048 -validity 10000
```

2. In Android Studio:
   - Go to **Build → Generate Signed Bundle/APK**
   - Select **APK** and click **Next**
   - Choose your keystore file
   - Fill in password and key details
   - Select **Release** build variant
   - Click **Finish**

3. APK will be at: `android/app/release/`

---

## Step 8: Test on Device/Emulator

### Using Emulator:
1. In Android Studio: **AVD Manager → Create Virtual Device**
2. Select a device and Android version
3. Click **Play** to start emulator
4. APK will install automatically if building from Studio

### Using Physical Device:
1. Enable USB Debugging on your phone:
   - Settings → About → Tap Build Number 7 times
   - Settings → Developer Options → Enable USB Debugging
2. Connect phone via USB
3. In Android Studio: **Run → Run app** or drag APK to device

---

## One-Command Build

For quick builds, use:

```bash
npm run android
```

This runs all steps (build → sync → open Android Studio).

---

## Troubleshooting

### Issue: "out" folder not found
**Solution**: Run `npm run build` first

### Issue: Capacitor command not found
**Solution**: 
```bash
npm install -g @capacitor/cli
```

### Issue: Android SDK not found
**Solution**: 
1. Open Android Studio
2. Tools → SDK Manager
3. Install latest SDK and Android Emulator

### Issue: Build fails with Java error
**Solution**: Ensure JDK 17+ is installed and JAVA_HOME is set:
```bash
export JAVA_HOME=/path/to/java
```

### Issue: APK is too large
**Solution**: Implement code splitting in Next.js:
```typescript
import dynamic from 'next/dynamic';
```

---

## File Structure After Setup

```
Education-fullstack-app/
├── android/                    # Native Android code (auto-generated)
├── out/                        # Static Next.js export
├── node_modules/
├── capacitor.config.ts         # Capacitor config
├── next.config.js              # Next.js config
├── package.json                # Dependencies
└── ...other files
```

---

## Next Steps

- **Customize App Icon**: Replace `android/app/src/main/res/mipmap-*` images
- **Change App Name**: Edit `android/app/src/main/AndroidManifest.xml`
- **Add Permissions**: Edit `android/app/src/main/AndroidManifest.xml`
- **Deploy to Play Store**: Follow [Google Play Console Guide](https://developer.android.com/studio/publish)

---

## Need Help?

- [Capacitor Docs](https://capacitorjs.com/docs)
- [Next.js Static Export](https://nextjs.org/docs/pages/building-your-application/deploying/static-exports)
- [Android Studio Guide](https://developer.android.com/studio/intro)
