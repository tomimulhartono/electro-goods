# Electro Goods

Android marketplace app for second-hand electronics (Java, Firebase Realtime Database, Storage, Auth, Google Maps/Places).

## Requirements

- Android Studio (latest stable) with JDK 17+
- Android SDK 36
- A Firebase project and a Google Maps Platform API key

## Setup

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

## Project structure

```
app/                       Android application module
  build.gradle.kts
  src/main/java/...        Activities, fragments, adapters
  src/main/res/...         Layouts, drawables, values
gradle/libs.versions.toml  Version catalog (all dependency versions)
build.gradle.kts           Root build script
settings.gradle.kts        Repositories and modules
database.rules.json        Realtime Database rules
storage.rules              Cloud Storage rules
```

## Security notes

- No API keys in source: the Maps key is injected from `local.properties` via a manifest placeholder.
- Only the launcher activity is exported; backups and device transfer of app data are disabled.
- Database rules require sign-in, and only the owner (`userId`) can edit or delete an ad.
- Storage rules allow only signed-in uploads of images up to 5 MB.
- Release builds are minified and resource-shrunk.
