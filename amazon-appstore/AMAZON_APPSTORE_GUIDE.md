# Zyntra Puzzles — Amazon Appstore Submission Package

Complete ready-to-copy submission details for the Amazon Developer Console (`https://developer.amazon.com/`).

---

## 1. General Information
- **App Name:** `Zyntra Puzzles`
- **Package Name:** `com.zyntrapuzzles.company`
- **Developer Name:** `BRS Gaming Studio`
- **App Category:** `Games` -> `Puzzle`
- **App Version:** `1.0.2`
- **Version Code:** `3`
- **Support Email:** `teamjsrofficial517@gmail.com`

---

## 2. Store Descriptions (Copy & Paste)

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

### Search Keywords
`puzzle games, brain games, offline puzzle, arrow puzzle, block puzzle, water sort, sudoku, 2048, match 3, logic games`

---

## 3. Website, Privacy Policy & app-ads.txt
- **Privacy Policy URL (Required):** Host `public/privacy-policy.html` on your HTTPS domain (for example `https://<your-domain>/privacy-policy.html` or your live Render/GitHub Pages URL) and paste that exact link in Amazon Developer Console and Start.io Portal.
- **Developer Website:** Enter your root HTTPS site URL (`https://<your-domain>`).
- **`app-ads.txt` Verification:** Host `public/app-ads.txt` at `https://<your-domain>/app-ads.txt` with exact content:
  `start.io, 138058812, DIRECT`

---

## 4. Content Rating & Target Audience
- **Violence / Blood / Sexual / Drugs / Profanity / Gambling:** `None`
- **Real-Money In-App Purchases / Gambling:** `No` (virtual coins and gems are earned in-game only)
- **Age Rating:** `All Ages` / `Guidance Suggested: None` (general mixed-audience puzzle collection; select **No** if asked whether the app is directed exclusively at children under 13)

---

## 5. Permissions, Data Safety & Ads Declaration
- **Contains Ads:** `Yes` — **Start.io** (App ID: `211245992`), formats: **Banner**, **Interstitial**, and optional **Rewarded Video**
- **Android Permissions:**
  - `android.permission.INTERNET` — Loads optional Start.io ads when connected.
  - `android.permission.ACCESS_NETWORK_STATE` — Detects Wi-Fi/Mobile Data availability via `NetworkMonitor` so offline gameplay runs uninterrupted and ads auto-reload when online.
  - `android.permission.VIBRATE` — Optional haptic feedback (toggleable in Settings).
  - `com.google.android.gms.permission.AD_ID` — Standard Advertising ID permission used by Start.io SDK when online.
- **Data Safety Summary:**
  - No account sign-in, no email/name/payment collection on developer servers.
  - Game progress, levels, coins, diamonds, themes, stats, and settings are stored **locally on device**.
  - When online, Start.io SDK collects Advertising ID (AAID), device attributes, IP-derived approximate location, and ad interaction metrics for ad delivery & fraud prevention (`Settings -> Personalized Ads Consent` toggle provided).

---

## 6. Store Graphics & Release Binaries
- **App Icon (512×512 PNG):** `amazon-appstore/icon-512x512.png`
- **Small App Icon (114×114 PNG):** `amazon-appstore/icon-114x114.png`
- **Feature Graphic (1024×500 PNG):** `amazon-appstore/promotional-1024x500.png`
- **Game Screenshots (5 Portrait PNGs):** `amazon-appstore/screenshots/01-home-hub.png` to `05-game-market.png`
- **Signed Release APK / Release AAB:** Built automatically by GitHub Actions (`.github/workflows/native-android-build.yml`) as `zyntra-native-release-apk` (`zyntra-puzzles-release-signed.apk`) and `zyntra-native-release-aab` (`*.aab`).
  > **Important:** Configure permanent keystore secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) in GitHub Repository Settings -> Secrets and variables -> Actions before publishing updates so your package signature stays permanent across versions.
