# Everly Android App

Everly remains a React + Vite web app. Capacitor packages the built app into an Android application while keeping the Vercel website separate and available.

## App identity

- Display name: Everly
- Android application ID: `com.mkntech.everly`
- Web build directory: `dist`

The application ID becomes the permanent Play Store identity after publishing. Do not change it after the first Play Store release.

## Local setup (Windows / PowerShell)

From the Everly project directory:

```powershell
npm install
npm install @capacitor/core@^8 @capacitor/android@^8
npm install -D @capacitor/cli@^8
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

Install Android Studio and an Android SDK before opening/building the native project. Use Android Studio to run the app on a test device or emulator first.

## Development workflow

Whenever web code changes:

```powershell
npm run build
npx cap sync android
```

Then run/test from Android Studio.

## Release outputs

- APK: Android Studio > Build > Build Bundle(s) / APK(s) > Build APK(s)
- Google Play upload: Android Studio > Build > Generate Signed Bundle / APK > Android App Bundle (AAB)

Keep the upload key and signing credentials backed up privately. Never commit signing keys, passwords, service-role keys, or local environment files.

## Important

- The app uses the bundled `dist` build; it does not simply display the live Vercel URL.
- Supabase remains the backend. Verify authentication redirects, deep links, file uploads, and any browser-only APIs on a physical Android device.
- The existing PWA plugin is retained for the web app.
- Before release, configure a privacy policy, store listing, app icon, screenshots, content rating, and Play Console testing/review requirements.
