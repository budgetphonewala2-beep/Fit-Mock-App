# iOS build checklist

The Xcode project is generated and configured (bundle id `app.fitmonk.shell`,
iPhone only, iOS 15+, entitlements, privacy manifest, Info.plist, Podfile,
icons, splash). Building needs a
Mac with **Xcode 26+** (App Store uploads must use the iOS 26 SDK since
28 April 2026) and CocoaPods. Everything below is a one-time setup that
needs your Apple / Firebase accounts.

## 1. Apple Developer

1. Certificates, IDs & Profiles → Identifiers → register App ID
   **`app.fitmonk.shell`** with capabilities:
   - Push Notifications
   - Sign in with Apple
   - In-App Purchase (on by default)
2. Keys → create an **APNs auth key** (.p8). It's needed for Firebase below.
3. App Store Connect → create the app with that bundle id, then the
   subscriptions (see `mobile/README.md` → Payments).

## 2. Firebase

`Runner/GoogleService-Info.plist` (bundle id `app.fitmonk.shell`, project
`dietfit-f1353`) and its reversed client id in
`Flutter/GoogleSignIn.xcconfig` are **checked in and bundled with the Runner
target**, so Firebase, push and Google sign-in work without any per-machine
setup — the same way `android/app/google-services.json` works for Android.
Only do the steps below if you are pointing the app at a *different* Firebase
project.

1. Firebase console → your project → Add app → iOS, bundle id
   `app.fitmonk.shell`.
2. Download **`GoogleService-Info.plist`** over `Runner/GoogleService-Info.plist`
   (it is already in the Runner target's Copy Bundle Resources).
3. Copy its **`REVERSED_CLIENT_ID`** into
   `ios/Flutter/GoogleSignIn.xcconfig`:
   ```
   GOOGLE_REVERSED_CLIENT_ID = com.googleusercontent.apps.892922968455-xxxx
   ```
   That is the URL scheme Google sign-in returns to. (codemagic.yaml does both
   steps automatically when `GOOGLE_SERVICE_INFO_PLIST` is set.)
4. Project settings → Cloud Messaging → Apple app configuration → upload the
   APNs auth key (Key ID + Team ID).
5. Authentication → Sign-in method → enable **Apple**. Fill in the Services
   ID, Apple Team ID, Key ID and private key (a Sign in with Apple key from
   Apple Developer → Keys). Native sign-in works without them, but the token
   revocation Apple requires when an account is deleted needs them.

## 3. Build in the cloud (Codemagic, no Mac needed)

`codemagic.yaml` (repo root) has three workflows on the **Fit-Mock-App**
Codemagic app:

| Workflow | What it does | Needs |
|---|---|---|
| `ios-verify` | Web + Flutter tests, compiles the iOS app (unsigned) | nothing |
| `ios-testflight` | Same, plus signing, IPA, upload to TestFlight | variables below + app record |
| `ios-app-store` | Same as TestFlight, then submits for App Review | everything in APP_STORE_SUBMISSION.md §0 |

Variable group **`fitmonk_ios`** (Codemagic → Fit-Mock-App → Environment
variables; tick *Secure* for each):

| Variable | Value |
|---|---|
| `CERTIFICATE_PRIVATE_KEY` | already set (RSA key; backup in `D:\Fitmock\ios-signing\`) |
| `APP_STORE_CONNECT_ISSUER_ID` | App Store Connect → Users and Access → Integrations → App Store Connect API → Issuer ID |
| `APP_STORE_CONNECT_KEY_IDENTIFIER` | the key's Key ID (role **Admin** or **App Manager**) |
| `APP_STORE_CONNECT_PRIVATE_KEY` | full text of the downloaded `AuthKey_<KeyID>.p8` |
| `QONVERSION_PROJECT_KEY` | Qonversion project key |
| `GOOGLE_SERVICE_INFO_PLIST` | `base64` of `GoogleService-Info.plist` (Windows: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("GoogleService-Info.plist"))`) |

First signed run: `ios-testflight` registers `app.fitmonk.shell`, enables Push
+ Sign in with Apple, creates the distribution certificate and profile, and
builds the IPA. Then create the app in App Store Connect (Apps → + → New App →
pick `app.fitmonk.shell`) and run `ios-testflight` again to upload.

## 4. Build on a Mac (alternative)

```bash
cd mobile
flutter pub get
cd ios && pod install && cd ..
open ios/Runner.xcworkspace        # set your Team under Signing & Capabilities
flutter run --dart-define-from-file=env.json          # device / simulator
flutter build ipa --release --dart-define-from-file=env.json
```

Upload the `.ipa` with Xcode Organizer or Transporter, then test purchases
on TestFlight with a sandbox tester.

## App Store Connect

Metadata, age rating, App Privacy answers, subscription products, review
notes and screenshot sizes: **[APP_STORE_SUBMISSION.md](APP_STORE_SUBMISSION.md)**.

## App Review notes (summary)

- **4.8 Login services**: Sign in with Apple is offered next to Google
  (onboarding splash and `/sign-in`, iOS app only).
- **3.1.1 In-app purchase**: every plan in the app is sold through StoreKit.
  The paywall has Restore Purchases, Terms and Privacy links, and the
  renewal terms.
- **5.1.1(v) Account deletion**: `/delete-account` in the app.
- Give the reviewer a demo account, or mention "Use demo mode" on the
  sign-in screen.
- Privacy "nutrition label": camera (meal photos), microphone and speech
  (voice logging), email/name (account), purchase history, analytics
  (Firebase), user content (meals and workouts).
