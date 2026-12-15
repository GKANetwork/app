# App and EAS configuration

`app.json` contains shared Expo app settings. `app.config.js` overrides the app name, URL scheme, Android package, iOS bundle ID and Firebase file using `APP_VARIANT`. `eas.json` contains the build recipes. All three files are used together.

| Build profile | Variant | Name | Android package / iOS bundle ID | API | Android output |
| --- | --- | --- | --- | --- | --- |
| preview | qa | GHA QA | com.onegha.app.qa | https://qa-api.onegha.gtek4u.com | APK |
| production | production | GHA | com.onegha.app | https://api.onegha.gtek4u.com | AAB |
| ios-simulator | qa (inherits preview) | GHA QA | com.onegha.app.qa | QA API | iOS simulator archive |

Local Expo development defaults to QA. `extra.eas.projectId` remains the existing Expo project for both variants; it does not identify a device or replace the platform package IDs. QA and production use different app identities and can be installed side by side.

`build.<profile>.distribution` selects internal distribution or store distribution. A store build is not automatically submitted or published. On iOS, internal device distribution requires the appropriate signing/provisioning; the simulator profile cannot be installed on an iPhone.

`cli.appVersionSource: remote` stores native build numbers on EAS. `autoIncrement: true` increments those numbers, not the user-facing version in app.json.

## Before the first production build

- Confirm `com.onegha.app` is the intended permanent production identifier before creating store records.
- Register Android package `com.onegha.app` in Firebase. Download its google-services.json to `ui/app/google-services.production.json`. Do not rename the QA file and use it for production: its registered package must match.
- Alternatively set `GOOGLE_SERVICES_JSON_PRODUCTION` to an EAS file environment variable in the production environment. Its value is the file path, not JSON text.
- Configure FCM V1 credentials in Expo for the production Android application identifier.
- Configure the production iOS App ID, signing and APNs credentials; create the corresponding store records.
- Verify the production API is running and reachable.

QA builds continue to use the existing google-services.json.

```sh
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```

Inspect resolved config locally:

```sh
APP_VARIANT=qa npx expo config --type public
APP_VARIANT=production npx expo config --type public
```
