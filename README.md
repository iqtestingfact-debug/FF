# Zyntra Puzzles

**Play • Solve • Unlock • Explore**  
Version: **1.0.0**  
Developer: **Dev Zyntra Puzzles**  
Support: `teamjsrofficial517@gmail.com`

## What Is Included
- **Pure Native Android App (`/native-android/`, Kotlin + Jetpack Compose + Material 3)**: Zero WebView wrapper — built cleanly for Google Play Store approval and 60fps portrait gameplay.
- **20 Playable Puzzle Games**: Block Puzzle 10×10 (with **HOLD Piece Slot**), Water Sort (520 solvable levels with **Flask / Vial / Orb bottle styles**, rising micro-bubbles, Symbols mode, Auto-Finish & `COMBO ×N`), Color Sort, Sudoku, 2048, Number Puzzle, Match 3, Jigsaw, Maze, Memory Cards, Word Search, Connect Dots, Unblock Puzzle, Rope Puzzle, Pipe Connect, Mahjong, Hexa Puzzle, Pattern Master, Tile Match, and Number Connect.
- **Animated Cosmic Backgrounds & Zyntra Vault Shop**: Drifting aurora orbs + twinkling star particles across screens, **Daily Quests** (`Play 2 Games`, `Clear 4 Block Lines`, `Win 2 Sort Levels`), upgraded **Coin Shop** (`Boosters`, `Daily Flash Deal`, `×3 Packs`, `Gem Exchange`), **Diamond Center** (`VIP Crate`, `Coins → Gems`), **Theme Shop** with filters, **Spin Wheel**, **Daily Rewards**, and **Mystery Box**.
- **Google AdMob SDK (`play-services-ads:23.6.0`)**: Banner, Interstitial, and Rewarded Interstitial ads wired in `native-android/app/build.gradle.kts` & `AdManager.kt`.
- **Automated GitHub APK + AAB Build Workflow**: `/.github/workflows/native-android-build.yml`.

## Configured Production AdMob IDs (`Version 1.0.0`)
| Type | Production ID |
|---|---|
| App ID | `ca-app-pub-4204776616662779~8794966220` |
| Banner | `ca-app-pub-4204776616662779/5186275152` |
| Interstitial | `ca-app-pub-4204776616662779/2673635767` |
| Rewarded Interstitial | `ca-app-pub-4204776616662779/2368540123` |

> **Production Only**: All builds (debug, release APK, and Play Store AAB) use your verified Production AdMob App ID and Ad Unit IDs with test mode disabled (`testMode = false`, `setTestDeviceIds(emptyList())`).

## Build Android APK & AAB via GitHub Actions
1. Push this repository to GitHub (`main` or `master` branch) — no new repository is needed.
2. Open **Actions → Build Native Android APK & AAB**.
3. Download:
   - **`zyntra-native-release-apk`** — signed & ready to install directly on your Android phone.
   - **`zyntra-native-release-aab`** — Android App Bundle for Google Play Console (`Version 1.0.0`).
   - **`zyntra-native-debug-apk`** — debug APK also configured with your production AdMob IDs.
