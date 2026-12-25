# ZYNTRA PUZZLES — Source Analysis & Feature Inventory (Phase 1)

## Source Inventory
- Analysis and native Kotlin/Jetpack Compose implementation:
  - `native-android/` — Pure Native Kotlin + Jetpack Compose Android Studio project
  - `src/` — Live web preview source

---

## Official Identity & Monetization Configuration
- **App Name**: `ZYNTRA PUZZLES`
- **Version**: `1.0.0`
- **Developer**: `Dev Zyntra Puzzles`
- **Contact**: `teamjsrofficial517@gmail.com`
- **Package / Application ID**: `com.zyntrapuzzles.company`
- **Orientation**: Portrait-locked (`android:screenOrientation="portrait"`)
- **Language**: Full English UI (no login gate, no Admin Panel)

### Production Google AdMob IDs (All Builds)
| Slot | Production ID |
|---|---|
| **App ID (Android)** | `ca-app-pub-4204776616662779~8794966220` |
| **Rewarded Interstitial** | `ca-app-pub-4204776616662779/2368540123` |
| **Banner** | `ca-app-pub-4204776616662779/5186275152` |
| **Interstitial** | `ca-app-pub-4204776616662779/2673635767` |

---

## Native Android Rebuild Inventory (`/native-android/`)
**Architecture**: Kotlin `2.0.21` · Jetpack Compose BOM `2024.11.00` · Material 3 · MVVM (`StateFlow`) · Kotlin Coroutines `1.9.0` · `SharedPreferences` + `org.json` offline persistence · **Zero WebView / HTML / React / JavaScript**

- **23 Kotlin files** (22 production + 1 JUnit test suite)
- **7 copied drawable assets** (`res/drawable/`):
  - `zyntra_crown_icon.jpg`
  - `zyntra_app_icon.jpg`
  - `zyntra_hero_bg.jpg`
  - `zyntra_loading_hero.jpg`
  - `zyntra_avatar_royal.jpg`
  - `zyntra_block_bg.jpg`
  - `zyntra_treasure_chest.jpg`
- **10 launcher mipmap icons** (`res/mipmap-mdpi` through `res/mipmap-xxxhdpi`: `ic_launcher.png` & `ic_launcher_round.png`)

### Core Systems Rebuilt Natively
| System | Native Kotlin Implementation |
|---|---|
| Splash / Loading Screen | `ui/screens/LoadingScreen.kt` |
| Home Dashboard | `ui/screens/HomeScreen.kt` |
| Game Market (search & category filters) | `ui/screens/HubScreens.kt` |
| Endless Levels & Water Sort 520 Levels | `ui/screens/HubScreens.kt`, `logic/EconomyLogic.kt`, `logic/WaterSortLogic.kt` |
| Coin Shop, Diamond Center, Theme Shop | `ui/screens/ShopRewardScreens.kt` |
| Daily Rewards & Animated Spin Wheel | `ui/screens/ShopRewardScreens.kt` |
| Achievements | `ui/screens/ShopRewardScreens.kt` |
| Profile (custom device logo upload via `PickVisualMedia`) | `ui/screens/MetaScreens.kt`, `MainActivity.kt` |
| Settings (Music/SFX sliders, Haptics, Storage Permissions, Ad Consent, Legal, Reset) | `ui/screens/MetaScreens.kt` |
| Offline Audio & Haptics (synthesized PCM `AudioTrack` music + SFX) | `audio/ZyntraAudioManager.kt` |
| Native Google Mobile Ads SDK | `data/AdManager.kt` |
| Offline Progress Storage (`SharedPreferences` + `org.json`) | `data/GameRepository.kt` |
| State, Navigation, Back Stack & Ad Gates | `viewmodel/ZyntraViewModel.kt`, `MainActivity.kt` |

### All 20 Playable Native Compose Games
1. **Block Puzzle** (`ui/games/BlockPuzzleScreen.kt`) — 10×10 board, no timer, combos, AD Undo, Hint, Clear 2, Fresh Tray, Reset
2. **Water Sort** (`ui/games/WaterSortScreen.kt`) — 520 deterministic solvable levels, tilt/pour/bubble animations, AD Undo/Redo/+Bottle
3. **Color Sort** (`ui/games/WaterSortScreen.kt`) — Orb variant sharing 520 levels & AD gates
4. **Sudoku 9×9** (`ui/games/CoreGamesScreens.kt`)
5. **2048** (`ui/games/CoreGamesScreens.kt`) — Swipe + arrow controls
6. **Sliding 15 Number Puzzle** (`ui/games/CoreGamesScreens.kt`)
7. **Match-3** (`ui/games/CoreGamesScreens.kt`)
8. **Memory Match**, **Word Search**, **Connect Dots**, **Unblock**, **Rope Untangle**, **Pipe Connect**, **Jigsaw**, **Maze**, **Mahjong**, **Hexa Puzzle**, **Pattern Master**, **Tile Match**, **Number Connect** (`ui/games/MiniGamesPackScreens.kt`)

### Ad-Gated Progression Rules Preserved
- **Water Sort & Color Sort**: `Undo`, `Redo`, and `+Bottle` require Rewarded Ads.
- **Block Puzzle**: `Undo` requires a Rewarded Ad.
- **Victory Screen**: `2X` requires 1 Rewarded Ad; `3X` requires **2 Rewarded Ads** (`0/2 → 1/2 → 2/2`).
- **Interstitials**: Shown automatically every 3–4 completed games via `AdManager.showInterstitial()`.
