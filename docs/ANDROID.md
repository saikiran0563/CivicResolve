# Android worker application (Capacitor 8)

The existing Ionic worker frontend is packaged locally in an Android WebView; no separate UI is required. This repository contains Capacitor configuration and a build/sync script, not a compiled APK or signed release.

Install Android Studio 2025.2.1 or newer, Android SDK (including API 36 for Capacitor 8 builds), and Node.js 22 or newer. See https://capacitorjs.com/docs/v8/getting-started/environment-setup and https://capacitorjs.com/docs/v8/android.

A phone cannot use the desktop's localhost API. Complete the HTTPS deployment first, and configure the backend ALLOWED_ORIGINS to include https://localhost for the packaged app. Preserve authentication and do not enable cleartext traffic. Use a valid certificate and a reachable API.

From the repository root, after deploying your API:
```powershell
cd mobile-app
npm install
$env:VITE_API_URL = "https://YOUR-ACTUAL-API-HOST/api"
npm run android:prepare
npx cap open android
```
Replace the placeholder with the actual deployed API URL. The script creates the native Android project only if missing, then syncs assets. In Android Studio select an emulator or connected device, build and test the app. Generate a debug APK using Android Studio or `cd android; .\gradlew.bat assembleDebug` with the appropriate Android SDK/JDK configured. The debug APK is normally under android/app/build/outputs/apk/debug/. Never use debug signing for a public release.

Test sign-in, assignments, photo uploads, status changes, reconnection, expiry, and language switching on a real device. No offline queue, background push notifications, iOS build, native release signing or Play Store publication is included. Keep signing keys, local SDK paths and secrets out of Git.
