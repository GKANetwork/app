# GHA mobile QA builds

The app is configured as **GHA QA**, package/bundle ID `com.onegha.app.qa`,
scheme `onegha-qa`, so a future production app can use a separate identity.
Confirm this identifier before first signing/store registration. Icons/splash
branding use Expo defaults until dedicated assets are supplied.

## First-time setup

From ui/app, with the Node version required by package.json:

```sh
npm ci
npx eas-cli@latest login
npx eas-cli@latest init
```

Select/create the intended Expo project. `eas init` writes the real project ID
into app.json; commit that change. No project ID, owner, signing credentials or
account are guessed in the checked-in config. EAS can generate/manage signing
credentials interactively; preserve the Android signing key for future upgrades.

## Android APK for testers

```sh
npm run check
npm run build:qa:android
```

Share the resulting installation link or APK with testers. This is a standalone
preview build: Expo Go and a running Metro development server are not required.
Users may need to permit installation from the browser/file manager.

## iPhone test builds

Internal iOS distribution requires Apple Developer signing and registered devices:

```sh
npx eas-cli@latest device:create
npm run build:qa:ios
```

Register tester devices before building, or re-sign/rebuild after adding devices.
This profile produces an ad hoc device build, not a simulator build or TestFlight
submission. TestFlight needs a separate store-distribution profile and App Store
Connect setup.

## QA connectivity

The preview build embeds `https://qa-api.onegha.gtek4u.com` using
EXPO_PUBLIC_GHA_GATEWAY_URL. Its profile disables local dotenv loading and the
upload ignore file excludes local env files/credentials. Public-prefixed values
are shipped in the binary and must never contain secrets. Backend credentials
stay on the server. Check Expo's preview environment for conflicting variables.

Real phones must reach the QA HTTPS API with valid TLS. Backend services,
notification email delivery and external-user registration/login must be available;
internal employee email OTP is a different flow. Changing the API URL requires a
new build (OTA updates are not configured). No SMS provider is implemented yet.

Local Expo development still uses the existing .env and `npm start`; the preview
configuration does not overwrite local settings. No production build profile is
included, to avoid accidentally publishing a QA-backed build.

References: https://docs.expo.dev/build/internal-distribution/ and
https://docs.expo.dev/build-reference/apk/

Mobile sign-in now emails the six-digit code instead of logging a simulated SMS.
Deploy the updated Auth service and ensure notification-service SMTP is configured.
Existing accounts must enter the email registered with their mobile number. Rebuild
the QA app for the updated email instructions; already installed builds can still
use the unchanged request/verify API, but their old instructions may mention logs.

Feedback is available under Profile → Feedback. Published general app forms are
available to signed-in users; event forms are restricted to matching registrations.
Each form accepts one response per user. Deploy the form APIs in Admin service,
registration eligibility endpoint in Order service and gateway protection before
shipping the rebuilt app.
