# ZYNTRA PUZZLES — Build & Signing Instructions (Phase 6)

> **Environment note:** The AI Studio container does not include a Java JDK, Gradle, or Android SDK, so Debug APK, Release APK, and Play Store AAB binaries cannot be compiled inside the container. Build them on your own machine with **Android Studio** or automatically on **GitHub Actions** using the included workflow.

---

## Option 1 — Build in Android Studio (Easiest)

1. Extract `zyntra-puzzles-native-android.zip` on your computer.
2. Open **Android Studio** (Ladybug 2024.2 or newer recommended).
3. Click **Open** and choose the `native-android/` folder (not the parent folder).
4. Let Android Studio install/download the required Gradle distribution, **JDK 17**, and **Android SDK Platform 35**. Wait for **Gradle Sync** to finish.
5. **Debug APK** (uses Google sample Test AdMob IDs automatically):
   - Menu: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   - Output: `native-android/app/build/outputs/apk/debug/app-debug.apk`
6. **Signed Release APK or Play Store AAB** (uses verified production AdMob IDs):
   - Menu: **Build → Generate Signed App Bundle / APK...**
   - Choose **Android App Bundle (.aab)** for Google Play Store or **APK** for direct install.
   - Select **Create new...** to generate your own `.jks` release keystore (keep this file and password private and backed up — never commit it to Git).
   - Select build variant **`release`**, then click **Finish**.
   - Outputs:
     - APK: `native-android/app/build/outputs/apk/release/app-release.apk`
     - AAB: `native-android/app/build/outputs/bundle/release/app-release.aab`

---

## Option 2 — Build Automatically with GitHub Actions (No Local Android Studio Needed)

The ZIP includes `.github/workflows/native-android-build.yml`, which compiles **all three artifacts** automatically in the cloud on `ubuntu-latest` with JDK 17 and `gradle/actions/setup-gradle@v4` (no pre-generated `gradlew` binary required).

### Step 1: Create your release keystore (one time)
```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore zyntra-release.jks \
  -alias zyntra \
  -keyalg RSA -keysize 2048 -validity 10000
```
Convert it to Base64:
```bash
base64 -w 0 zyntra-release.jks > keystore.b64
```

### Step 2: Add GitHub Repository Secrets (Optional for signed release)
Under **Settings → Secrets and variables → Actions**, add:
- `KEYSTORE_BASE64` — contents of `keystore.b64`
- `KEYSTORE_PASSWORD` — your keystore password
- `KEY_ALIAS` — `zyntra`
- `KEY_PASSWORD` — your key password

*(If these secrets are not added, the workflow still builds the Debug APK plus unsigned Release APK and AAB.)*

### Step 3: Trigger the workflow
Push to `main` (touching `native-android/**`) or run it manually from the **Actions** tab → **Build Native Android APK & AAB** → **Run workflow**.

Download your artifacts from the completed run:
- `zyntra-native-debug-apk` (`app-debug.apk`)
- `zyntra-native-release-apk` (`app-release.apk` or `app-release-unsigned.apk`)
- `zyntra-native-release-aab` (`app-release.aab`)

---

## Option 3 — Command-Line Gradle (Local Machine with JDK 17 + Android SDK 35)

From inside `native-android/`:

```bash
# Run unit tests (Economy, Block Puzzle, all 520 Water Sort levels, 2048, Sudoku, etc.)
gradle testDebugUnitTest

# Debug APK (sample test ads)
gradle assembleDebug

# Signed Release APK & Play Store AAB (production AdMob IDs)
export KEYSTORE_FILE="/absolute/path/to/zyntra-release.jks"
export KEYSTORE_PASSWORD="your-store-password"
export KEY_ALIAS="zyntra"
export KEY_PASSWORD="your-key-password"
gradle assembleRelease bundleRelease
```

*(Note: Android Studio or `gradle wrapper` can generate `gradlew` locally if you prefer running `./gradlew`.)*
