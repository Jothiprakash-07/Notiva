# Android Release Signing Report

**PARTIAL.** Local release signing is configured and Gradle rejects missing and known debug credentials. No upload credential or release artifact was available for an actual signed build.

Idhu native/config change — new APK/dev build rebuild venum.

This change applies to newly produced release APKs/AABs. The existing debug APK/dev client does not need to be rebuilt for this signing-only change.

## Previous Release Signing

The generated `android/app/build.gradle` configured a debug signing block and pointed both debug and release at it. Under that local configuration, a successful release would have been debug-signed. No existing release artifact was present to establish how an earlier release was signed. Expo-managed builds can inject a different configuration.

Reviewed `android/build.gradle`, `android/gradle.properties`, `android/local.properties`, `app.json` and `eas.json`. No existing release credential settings were found in those locations or in the user Gradle properties inspected.

## Debug Signing

The generated debug build type still selects its existing debug configuration and `android/app/debug.keystore`. Debug and IDE configuration require no release inputs. EAS development build profile settings were left as they were.

## Release Signing

The generated app Gradle file applies the checked-in `plugins/notiva-release-signing.gradle`. It selects the named release signing configuration and explicitly sets release debuggability to false. The config plugin removes only the Expo template's release-to-debug assignment and reapplies the policy after a fresh prebuild. The release minify and resource shrink properties are unchanged and default to disabled in this tree. The generated React Native developer support flag is tied to `BuildConfig.DEBUG`. A signed, standalone runtime smoke test remains pending.

## Debug Fallback Risk

Neither the generated local release configuration nor the signing script falls back to the debug signing config. The guard rejects an effective config named debug, the standard debug keystore filename or the standard debug alias. It also rejects a missing keystore file. Check the actual release certificate against the approved upload certificate before distribution.

## Application ID

Application ID and namespace remain `com.anonymous.Reminder54`. App display name remains `Reminder54`, local versionCode 1 and versionName 1.0.0. EAS still uses its existing remote app version source and production auto-increment. No package rename or identity changes were made.

## Credential Storage Strategy

Use a protected keystore outside the repo or inside ignored `android/keystore/`. Supply these names via process environment variables or the private user-level Gradle properties file. Environment variables take precedence. Relative paths resolve against the `android` project root; use an absolute path when practical.

| Setting | Purpose |
| --- | --- |
| NOTIVA_UPLOAD_STORE_FILE | Keystore path |
| NOTIVA_UPLOAD_STORE_PASSWORD | Keystore password |
| NOTIVA_UPLOAD_KEY_ALIAS | Upload key alias |
| NOTIVA_UPLOAD_KEY_PASSWORD | Upload key password |

No production keystore or configured upload settings were found in the inspected checkout or current build environment. No key was generated.

## Gitignore Protection

Verified ignore rules for `*.jks`, `*.keystore`, `*.p12` and the ignored Android tree. Added explicit `android/keystore/` and `credentials.json` protection. No tracked or historically reachable keystore or EAS credentials file was found in the inspected Git path history.

## Hardcoded Secret Audit

Scanned signing fields, credentials files and common keystore paths using field names and file names. Found the standard local debug signing template only. No committed production signing passwords were found in the inspected tracked files. No passwords or key material were printed. This signing audit is separate from previously documented backend credential containment.

## Gradle Guard

Explicit local release requests validate the effective signing config before release dependency resolution. The task graph also checks release tasks after EAS has had the opportunity to apply its signing configuration. Error text uses configuration setting names and generic reasons. It does not show their values.

## EAS / Local Build Strategy

Local Gradle uses the four private settings above. Preserve the existing EAS build profiles and use authorized EAS-managed upload credentials for EAS builds. Expo documents that EAS injects the effective signing config after prebuild; the guard checks it on the task graph. No EAS credential access, cloud build, Play Console upload or architecture migration took place. Preview and production still require `EXPO_PUBLIC_API_URL=https://...` with a suitable public DNS hostname. [Expo Android build signing injection](https://docs.expo.dev/build-reference/android-builds/#configuring-gradle) · [Expo SDK 54 source reference](https://raw.githubusercontent.com/expo/expo/sdk-54/docs/pages/versions/v54.0.0/index.mdx)

## Debug Build Validation

- PASS — Android Expo prebuild ran twice, preserving one signing script application and one debug assignment. No package changes.
- PASS — `:app:assembleDebug --dry-run --offline` succeeded with no upload credentials. Full debug APK build was skipped.
- PASS — TypeScript, 15 API URL tests, login and workspace navigation regressions. Lint had zero errors and five warnings.

## Release Validation

- PASS — `:app:assembleRelease --dry-run --offline` and `:app:bundleRelease --dry-run --offline` both stopped with the missing-signing message naming all four required inputs.
- PASS — A dry run that explicitly selected the known debug keystore and alias with dummy values was rejected by the debug-input guard. The test did not open or use signing credentials.
- The first offline graph attempt encountered uncached release dependencies before validation. The final local guard runs earlier and produced the intended errors. Full dependency resolution, EAS execution, and signed packaging remain unverified.

## Artifact Signing Check

`apksigner` and `aapt` verified the existing debug APK's Android Debug certificate, package ID, version and debuggable marker. Only the debug APK and debug instrumentation APK existed in the output tree. Release certificate and runtime artifact properties are pending.

## Files Changed

- `app.json` — registers the Android signing plugin.
- `plugins/withReleaseSigning.js` and `plugins/notiva-release-signing.gradle` — reproducible prebuild wiring and release-only signing policy.
- `android/app/build.gradle` — regenerated local ignored output.
- `.gitignore` — signing-file exclusions. This report is the only new documentation artifact.

## Remaining Manual Actions

1. If the Play app already has a registered upload key, retrieve that approved key or follow the authorized upload-key reset procedure. For a new app and after explicit approval, the account owner can generate one outside Git with an interactive command. Do not supply passwords on the command line. [Android app signing and upload keys](https://developer.android.com/studio/publish/app-signing)

   ```powershell
   keytool -genkeypair -v -storetype PKCS12 -keystore "C:\secure\notiva-upload.p12" -alias notiva-upload -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Back up the key securely, set the four private local inputs or supply the approved credentials to EAS, and inject the production HTTPS API URL.
3. Produce the intended release artifact, verify its certificate matches the approved upload certificate, confirm package/version and debuggability, and smoke-test startup without Metro. A new signed release APK/AAB is required for distribution. No debug APK reinstall is needed for this change.
4. Next blocker is production MongoDB transaction-capable deployment verification.

No Git commit, push, key generation, release build or upload occurred.
