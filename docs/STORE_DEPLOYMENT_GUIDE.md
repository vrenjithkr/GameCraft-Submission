# 📱 Store Deployment & Publishing Guide

This guide details the exact, step-by-step process to build, sign, and publish **Escape the Office** to both **Google Play Store** (Android) and **Apple App Store** (iOS).

---

## Table of Contents
1. [Prerequisites & Environment](#1-prerequisites--environment)
2. [Project Architecture Overview](#2-project-architecture-overview)
3. [Building the Web Assets](#3-building-the-web-assets)
4. [Google Play Store (Android) Deployment](#4-google-play-store-android-deployment)
   - [A. Generate Upload Keystore](#a-generate-upload-keystore)
   - [B. Configure Gradle Signing](#b-configure-gradle-signing)
   - [C. Build Signed Android App Bundle (.aab)](#c-build-signed-android-app-bundle-aab)
   - [D. Google Play Console Listing & Track Submission](#d-google-play-console-listing--track-submission)
5. [Apple App Store (iOS) Deployment](#5-apple-app-store-ios-deployment)
   - [A. Apple Developer Account & App ID](#a-apple-developer-account--app-id)
   - [B. Open Project in Xcode](#b-open-project-in-xcode)
   - [C. Signing & Capabilities](#c-signing--capabilities)
   - [D. Archive & Upload to App Store Connect](#d-archive--upload-to-app-store-connect)
6. [Live Monetization & AdMob Setup](#6-live-monetization--admob-setup)
   - [Configuring Production AdMob IDs](#configuring-production-admob-ids)
   - [Setting up App-ads.txt](#setting-up-app-adstxt)
7. [Cloud Leaderboard Deployment](#7-cloud-leaderboard-deployment)

---

## 1. Prerequisites & Environment

Ensure you have installed:
- **Node.js** v18+ and **npm** v9+
- **Android Studio** (Electric Eel or newer) with Android SDK 34+ and Command-line tools
- **Xcode** 15+ (on macOS) with Command Line Tools
- **CocoaPods** (`brew install cocoapods`)
- Google Play Developer Account ($25 one-time registration)
- Apple Developer Program Account ($99/year)

---

## 2. Project Architecture Overview

```
Escape the Office/
├── android/               # Native Android Studio Project
│   ├── app/build.gradle   # App versioning, applicationId, dependencies
│   └── ...
├── ios/                   # Native Xcode iOS Project
│   ├── App/App.xcodeproj  # Xcode workspace & project configurations
│   └── ...
├── js/
│   ├── game.js            # Core game logic, 360° touch input, offline sync
│   └── monetization.js    # AdMob Rewarded/Interstitial & IAP engine
├── server/
│   ├── leaderboard-server.js # Standalone Node REST API (anti-cheat hashed)
│   └── leaderboard_data.json # Persistent cloud leaderboard storage
├── www/                   # Compiled mobile distribution web directory
├── capacitor.config.json  # Native Capacitor configuration
└── package.json           # Build scripts & Capacitor dependencies
```

---

## 3. Building the Web Assets

Whenever you modify any game code, CSS, or assets, sync the changes to the native projects:

```bash
# 1. Package web assets into www/
npm run build

# 2. Synchronize web assets into Android and iOS platforms
npm run cap:sync
```

---

## 4. Google Play Store (Android) Deployment

Google Play requires an **Android App Bundle (.aab)** format signed with an upload key.

### A. Generate Upload Keystore
Run the following command from your terminal:

```bash
keytool -genkey -v -keystore escape-office-release.keystore \
  -alias escape-office-key -keyalg RSA -keysize 2048 -validity 10000
```
- Store the generated file `escape-office-release.keystore` safely.
- Note your password and key alias.

### B. Configure Gradle Signing
Place `escape-office-release.keystore` into the `android/app/` folder.

Edit `android/app/build.gradle`:
```groovy
android {
    ...
    defaultConfig {
        applicationId "com.officegame.escapetheoffice"
        minSdkVersion 22
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
    }

    signingConfigs {
        release {
            storeFile file("escape-office-release.keystore")
            storePassword "YOUR_KEYSTORE_PASSWORD"
            keyAlias "escape-office-key"
            keyPassword "YOUR_KEY_PASSWORD"
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

### C. Build Signed Android App Bundle (.aab)
Run in terminal:
```bash
cd android
./gradlew bundleRelease
```
The output file will be generated at:
`android/app/build/outputs/bundle/release/app-release.aab`

Or open in **Android Studio**:
```bash
npx cap open android
```
Select **Build > Generate Signed Bundle / APK... > Android App Bundle**, select your keystore, and click **Finish**.

### D. Google Play Console Listing & Track Submission
1. Open [Google Play Console](https://play.google.com/console).
2. Click **Create app**:
   - App name: **Escape the Office: Stealth Run**
   - Default language: English (United States)
   - App or game: Game (Category: Arcade / Simulation)
   - Free or paid: Free (with In-app purchases & Ads)
3. Under **Testing > Internal testing** (or Production):
   - Click **Create new release**.
   - Upload `app-release.aab`.
   - Add release notes (e.g., `Initial launch with 20 levels, 7 employee roles, offline mode, and live global leaderboards`).
4. Complete the Store Presence:
   - Icon: `512 x 512 PNG`
   - Feature Graphic: `1024 x 500 PNG`
   - Screenshots: At least 4 landscape screenshots (`1920 x 1080` or `1280 x 720`).
   - Content rating questionnaire & Privacy Policy URL.

---

## 5. Apple App Store (iOS) Deployment

### A. Apple Developer Account & App ID
1. Log in to [Apple Developer Portal](https://developer.apple.com).
2. Go to **Certificates, Identifiers & Profiles** > **Identifiers**.
3. Create an App ID matching your bundle ID: `com.officegame.escapetheoffice`.
4. Enable Capabilities:
   - In-App Purchase
   - Push Notifications (optional)

### B. Open Project in Xcode
```bash
npx cap open ios
```

### C. Signing & Capabilities
1. In the left navigator, select the `App` project root.
2. Select the `App` target under **Signing & Capabilities**.
3. Check **Automatically manage signing**.
4. Select your **Apple Developer Team**.
5. Ensure Bundle Identifier is `com.officegame.escapetheoffice`.
6. Under **Deployment Info**:
   - Ensure **Device Orientation** has `Landscape Left` and `Landscape Right` enabled.
   - Status bar style: `Dark Content / Light Text`.

### D. Archive & Upload to App Store Connect
1. In Xcode, choose target device: **Any iOS Device (arm64)**.
2. Select **Product > Archive**.
3. Once archiving succeeds, the **Organizer** window opens.
4. Click **Distribute App** > **App Store Connect** > **Upload**.
5. Keep default options checked (strip Swift symbols, manage version number).
6. Click **Upload**.
7. In [App Store Connect](https://appstoreconnect.apple.com), select your build from **TestFlight** and attach it to your App Store Version release.

---

## 6. Live Monetization & AdMob Setup

The game includes full native AdMob bindings with fallback simulation for browser preview.

### Configuring Production AdMob IDs
1. Create an account at [Google AdMob](https://admob.google.com).
2. Create two apps: **Escape the Office (Android)** and **Escape the Office (iOS)**.
3. Create 3 Ad Units per platform:
   - Rewarded Video (Revive & 2x Reward)
   - Interstitial (Shift completion)
   - Banner (Bottom banner)
4. Open `js/monetization.js` and update `ADMOB_CONFIG`:

```javascript
export const ADMOB_CONFIG = {
  android: {
    banner: "ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY",
    interstitial: "ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY",
    rewarded: "ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY"
  },
  ios: {
    banner: "ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY",
    interstitial: "ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY",
    rewarded: "ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY"
  },
  isTesting: false // Set false for release build
};
```

5. In `android/app/src/main/AndroidManifest.xml`, add your Google AdMob App ID inside `<application>`:
```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-XXXXXXXXXXXXXXXX~ZZZZZZZZZZ"/>
```

6. In `ios/App/App/Info.plist`, add:
```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-XXXXXXXXXXXXXXXX~ZZZZZZZZZZ</string>
```

### Setting up App-ads.txt
Place `app-ads.txt` on your developer website root:
```
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

---

## 7. Cloud Leaderboard Deployment

The leaderboard server runs as a secure Node.js REST API with anti-cheat hash validation.

### Running in Production (e.g. Render, Railway, Fly.io, or VPS)
1. Deploy `server/leaderboard-server.js` to any Node.js hosting platform:
```bash
npm run server
```
2. In production, provide your public cloud domain in `js/game.js` or through `window.LEADERBOARD_API_URL`:
```javascript
window.LEADERBOARD_API_URL = "https://your-leaderboard-server.com/api";
```
3. Players enjoy:
   - Automatic offline fallback when connection drops.
   - High scores queued locally in `localStorage`.
   - Automatic cloud upload when network connectivity restores.
