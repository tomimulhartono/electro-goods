<div align="center">

<img src="docs/screenshots/banner.png" alt="Electro Goods" width="100%">

### A marketplace app for second-hand electronics

Sell your old phone, fridge or printer in a few steps, or browse ads by category,<br>
price and location and contact the seller on WhatsApp. Built for Android with Java and Firebase.

![Android](https://img.shields.io/badge/Android-minSdk_23_·_targetSdk_36-3DDC84?style=flat-square&logo=android&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Gradle](https://img.shields.io/badge/Gradle_(Kotlin_DSL)-02303A?style=flat-square&logo=gradle&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_·_Realtime_DB_·_Storage-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Google Maps](https://img.shields.io/badge/Google_Maps_%26_Places-4285F4?style=flat-square&logo=googlemaps&logoColor=white)
![Material](https://img.shields.io/badge/Material_Components-757575?style=flat-square&logo=materialdesign&logoColor=white)

</div>

---

## ✨ Features

| | |
| --- | --- |
| 🔐 **Sign in** | Phone number with an SMS verification code, or a Google account (Firebase Auth) |
| 🏠 **Home & explore** | Latest ads from Firebase Realtime Database in a `RecyclerView`, with images loaded by Glide |
| 🗂️ **Categories** | **Gadget**, **Household** and **Office**, each with its own sub-categories |
| 🔎 **Filter** | Price range with a range seek bar, and location search |
| 📄 **Ad details** | Photo, price, description and seller; tap to chat with the seller on WhatsApp |
| 📤 **Sell in steps** | Category → brand, title, description → photo → price → location → seller name and phone → preview and post |
| ✏️ **My ads** | Review and edit the ads you posted |
| 🔔 **More** | Notifications, account and settings screens, and a bottom navigation bar |

## 🧭 Selling an item

```mermaid
flowchart LR
    S1["Choose category<br/>Sell2"] --> S2["Brand, title,<br/>description"]
    S2 --> S3["Upload photo<br/>Selling3 → Storage"]
    S3 --> S4["Set price<br/>Selling4"]
    S4 --> S5["Pick location<br/>Selling5"]
    S5 --> S6["Name & phone<br/>Selling6"]
    S6 --> S7["Preview & post<br/>Selling7 → Realtime DB"]
```

Each ad is stored under `Iklan/{id}` with `category`, `pilihan`, `merk`, `title`, `describe`, `price`, `name`, `phone`, `location`, `imageurl` and the owner's `userId`.

## 🏗️ Architecture

```mermaid
flowchart TB
    APP["Electro Goods<br/>Activities · Fragments · ViewModels"]
    APP -->|"Phone / Google sign-in"| AUTH["Firebase Auth"]
    APP -->|"ads: Iklan/{id}"| RTDB[("Realtime Database")]
    APP -->|"photos: uploads/"| ST[("Cloud Storage")]
    APP -->|"location search"| MAPS["Google Maps & Places"]
    APP -->|"chat with seller"| WA["WhatsApp"]
```

## 🚀 Getting started

Requirements: Android Studio (latest stable) with JDK 17+, Android SDK 36, a Firebase project and a Google Maps Platform API key.

1. Download `google-services.json` from the Firebase console and place it in `app/`. It is git-ignored.
2. Add your Maps/Places key to `local.properties` (git-ignored):

   ```properties
   MAPS_API_KEY=your-restricted-android-key
   ```

   Restrict the key in Google Cloud Console to this app's package name and SHA-1 fingerprint.
3. Deploy the security rules:

   ```sh
   firebase deploy --only database,storage
   ```

4. Build:

   ```sh
   ./gradlew assembleDebug
   ```

The `androidTest` folder holds Espresso tests for registration, phone login, explore, ad details, location and the selling steps:

```sh
./gradlew connectedDebugAndroidTest
```

## 🔒 Security

- No API keys in source: the Maps key is injected from `local.properties` via a manifest placeholder.
- Only the launcher activity is exported; backups and device transfer of app data are disabled.
- Database rules require sign-in, and only the owner (`userId`) can edit or delete an ad.
- Every ad field is type- and length-checked, unknown fields are rejected, and `imageurl` must point to Firebase Storage over HTTPS.
- Storage rules allow only signed-in uploads of images up to 5 MB.
- Release builds are minified and resource-shrunk.
- The rules are tested against the Firebase Emulator (`cd firebase-tests && npm ci && npm test`, needs Java 21), and CI runs the same tests on every change.

The rules live in [`database.rules.json`](database.rules.json) and [`storage.rules`](storage.rules), and the tests in [`firebase-tests/rules.test.js`](firebase-tests/rules.test.js).

## 📁 Project structure

```
app/                       Android application module
  build.gradle.kts
  src/main/java/...        Activities, fragments, adapters
    ui/home, ui/kategori   home feed and category screens
    ui/sell, Sell2…Selling7  the selling steps
    ui/ads, ui/chat, ui/account
  src/main/res/...         Layouts, drawables, values
  src/androidTest/...      Espresso tests
gradle/libs.versions.toml  Version catalog (all dependency versions)
build.gradle.kts           Root build script
settings.gradle.kts        Repositories and modules
database.rules.json        Realtime Database rules
storage.rules              Cloud Storage rules
firebase-tests/            Emulator tests for both rule sets
```
