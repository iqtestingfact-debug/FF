# Zyntra Puzzles — Uptodown Publishing Package

Complete ready-to-copy submission details for **Uptodown Developers Console** (`https://developers.uptodown.com/`).

---

## 1. App Registration Details
- **App Name:** `Zyntra Puzzles`
- **Package Name:** `com.zyntrapuzzles.company`
- **Developer / Studio Name:** `BRS Gaming Studio`
- **Category:** `Games` -> `Puzzle`
- **App Version:** `1.0.4`
- **Version Code:** `5`
- **Supported Architectures / SDK:** Android 7.0+ (`minSdk 24`, `targetSdk 35`, Universal Kotlin/Compose APK)
- **License / Price:** `Free` (ad-supported via Start.io)
- **Support Email:** `teamjsrofficial517@gmail.com`

---

## 2. Store Listing Copy (Copy & Paste)

### Short Description
`Play 21 exciting puzzle games, complete daily challenges, unlock levels and enjoy offline gameplay!`

### Full Description
```text
Welcome to Zyntra Puzzles – Your Ultimate Puzzle Gaming Experience!

Enjoy a collection of exciting puzzle games designed to challenge your mind, improve your problem-solving skills and provide hours of entertainment.

FEATURES:
- 21 Different Puzzle Games
- Multiple Puzzle Modes
- Easy, Medium, Hard and Expert Difficulty Levels
- Daily Challenges
- Daily Rewards
- Achievement System
- Unlockable Levels
- Player Statistics
- Game Progress Saving
- Offline Gameplay
- Smooth Animations
- Sound Effects
- Multiple Themes
- Simple and Easy Controls
- Exciting Level Completion Animations
- Restart and Replay Options

PLAY ANYTIME, EVEN OFFLINE!
You can enjoy supported puzzle games without an internet connection. Internet access is only needed for online services and loading available advertisements.

Challenge yourself, complete levels and discover new puzzle experiences with Zyntra Puzzles!
```

---

## 3. URLs, Ads & Verification
- **Privacy Policy URL:** Host `public/privacy-policy.html` at `https://<your-domain>/privacy-policy.html` and paste into Uptodown + Start.io Portal.
- **Developer Website:** `https://<your-domain>` (same root domain as `app-ads.txt`).
- **`app-ads.txt`:** Host `public/app-ads.txt` at `https://<your-domain>/app-ads.txt` containing:
  `start.io, 138058812, DIRECT`
- **Start.io Portal Linking:** Once Uptodown approves and publishes your listing, copy the live Uptodown app URL into Start.io Portal (`portal.start.io` -> App Settings -> App URL) for App ID **`211245992`**.

---

## 4. Ads, Permissions & Data Safety Declaration
- **Advertising Network:** Start.io (`com.startapp:inapp-sdk:5.5.2`, App ID `211245992`)
- **Ad Formats:** Banner Ads, Interstitial Ads, Rewarded Video Ads (production mode only, `setTestAdsEnabled(false)`)
- **Content Rating:** Everyone / All Ages (no violence, gambling, or inappropriate content)
- **Permissions Used:**
  - `INTERNET` (loading Start.io ads when online)
  - `ACCESS_NETWORK_STATE` (offline/online detection via `NetworkMonitor`)
  - `VIBRATE` (optional touch haptics)
  - `com.google.android.gms.permission.AD_ID` (Start.io ad serving & frequency capping)
- **Data Handling:** Local on-device saves only; offline play works without login or internet; Start.io processes standard AAID/device/IP-approx metrics online only.

---

## 5. Files to Upload to Uptodown
- **Binary File (Required):** Signed Release APK (`zyntra-puzzles-release-signed.apk` from GitHub Actions artifact `zyntra-native-release-apk`) — **do NOT upload Debug APK**. *(Release AAB `zyntra-native-release-aab` is also generated if you later submit to Google Play.)*
- **App Icon (512×512 PNG):** `amazon-appstore/icon-512x512.png`
- **Small Icon (114×114 PNG):** `amazon-appstore/icon-114x114.png`
- **Feature Graphic (1024×500 PNG):** `amazon-appstore/promotional-1024x500.png`
- **Game Screenshots (5 PNGs):** `amazon-appstore/screenshots/01-home-hub.png` through `05-game-market.png`
