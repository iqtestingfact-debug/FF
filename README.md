# Zyntra Puzzles

**Play • Solve • Unlock • Explore**  
Version: **1.0.2** (`versionCode = 3`)  
Developer: **Dev Zyntra Puzzles**  
Support: `teamjsrofficial517@gmail.com`

## What Is Included
- **Pure Native Android App (`/native-android/`, Kotlin + Jetpack Compose + Material 3)**: Standalone Android app with 60fps portrait gameplay and zero WebView wrapper.
- **21 Playable Native Puzzle Games**: Arrow Puzzle (3-lives, Easy→Expert solvable boards), Block Puzzle 10×10 (real finger-tracking drag & drop + live XP bar + Hold slot), Water Sort (520 solvable levels), Color Sort, Sudoku, 2048, Number Puzzle, Match 3, Jigsaw, Maze, Memory Cards, Word Search, Connect Dots, Unblock Puzzle, Rope Puzzle, Pipe Connect, Mahjong, Hexa Puzzle, Pattern Master, Tile Match, and Number Connect.
- **Paired Brand Identity**: Keeps the original Crown **Z** emblem (`zyntra_crown_icon`) alongside the Zyntra Puzzles Game Logo (`zyntra_app_icon`) across Loading, Home, and launcher icons.
- **Start.io Advertising SDK (`com.startapp:inapp-sdk:5.5.2`)**: Production configuration (`setTestAdsEnabled(false)`) for Banner, Interstitial, and optional Rewarded Video ads with honest fill status reporting, atomic single-delivery rewards, and no fake fallback ads.
- **Automated GitHub APK + AAB Build Workflow**: `/.github/workflows/native-android-build.yml`.

## Configured Start.io Production Setup (`Version 1.0.2`)
| Setting | Value |
|---|---|
| Android App ID (`BuildConfig.STARTIO_APP_ID`) | `211245992` |
| Publisher Account ID (`app-ads.txt` only) | `138058812` |
| Test Ads Mode | **Disabled (`false`)** |
| Return Ads | **Disabled (`false`)** |

> **Important**: Real production ads only serve consistently after your app is published on Google Play Store, its Play Store URL is linked inside **Start.io Portal → My Applications** (replacing `Missing URL`), duplicate draft apps are removed, and `app-ads.txt` is hosted on your developer website.

## Build Android APK & AAB via GitHub Actions
1. Push this repository to GitHub (`main` or `master` branch).
2. Open **Actions → Build Native Android APK & AAB**.
3. Download `zyntra-native-release-apk`, `zyntra-native-release-aab`, or `zyntra-native-debug-apk`.
