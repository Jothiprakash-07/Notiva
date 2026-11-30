# Production API URL Hardening

**PARTIAL.** The release URL guard and local dev bundle passed. Vivo loaded the updated Android dev bundle over USB. Its end-to-end backend smoke check failed because MongoDB was stopped and the dev backend could not start.

## Previous Behavior

`services/apiConfig.ts` previously read `EXPO_PUBLIC_API_URL` or silently used an office LAN HTTP address. Its old trailing slash normalization removed one slash. The fallback was selected in both development and release when the environment variable was absent or empty. Two obsolete LAN examples were commented out in the same module.

## LAN/HTTP Fallbacks Found

| File | Variable or source | Development use | Production use | Risk |
| --- | --- | --- | --- | --- |
| `services/apiConfig.ts` | `EXPO_PUBLIC_API_URL`, formerly unconditional office HTTP fallback | Explicit URL preferred. Existing office address retained only with Expo `__DEV__` | Explicit URL required | Previous fallback could send release requests to a private HTTP endpoint |
| `app/screens/login/LoginScreen.tsx`, `UserRegisterScreen.tsx`, and `app/screens/profile/SessionsScreen.tsx` | Imported `API_BASE_URL` | Direct auth/registration/session requests | Same centralized guard | No independent fallback |
| `services/sessionTransport.ts`, `itemSyncService.ts`, `profileService.ts`, `recoveryService.ts`, `notivaIdentityService.ts` and `sharedApi.ts` | Imported `API_BASE_URL` | Session renewal, profile, recovery, items and organization/shared | Same centralized guard | No independent fallback |
| `.env.example` and `eas.json` | Public build environment input | Root env/shell or EAS development | EAS preview/production or a local release env | Correct endpoint must be supplied per build |
| `backend/*physical*.mjs`, `scripts/validate-device-deletion.cjs`, and isolated backend tests | Loopback or LAN literals in standalone tools | Physical fixtures or test HTTP servers | Outside app/backend startup | Keep as test fixtures |

## Production Risk

A missing release environment value previously selected a local cleartext private endpoint, potentially exposing authenticated traffic on the LAN or failing off-network. The production-capable fallback is removed. No production API domain is assumed.

## New Environment Strategy

- Development uses `EXPO_PUBLIC_API_URL` from a root env file or shell when configured. Local HTTP/LAN and ADB reverse remain valid.
- EAS development, preview and production profiles explicitly select matching environments. Preview and production use a non-development bundle, so both require configured HTTPS endpoints. Use a staging hostname for preview and the approved public hostname for production.
- Expo inlines the value at bundle time through direct `process.env.EXPO_PUBLIC_API_URL` access. Reload the dev bundle after changing it and produce a new JS bundle when changing a release environment value. The URL is public configuration. Do not place secrets in it. [Expo environment variables](https://docs.expo.dev/guides/environment-variables/) · [EAS environments](https://docs.expo.dev/eas/environment-variables/)

## Production Guard

The central module fails during initialization in release mode when the variable is absent, blank, malformed, plain HTTP, an IP literal, a single-label host or a local hostname such as `localhost`, `.local`, `.internal`, `.lan` or `.home.arpa`. The release policy requires a DNS hostname to avoid private and noncanonical IP aliases. The guard also rejects user info, query strings, fragments and invalid ports. It trims whitespace and all trailing slashes while preserving a supported path prefix. Error messages name the variable and never echo its value.

The guard checks URL syntax and hostname policy. DNS resolution, TLS and backend reachability are verified separately in release smoke testing.

## Development Behavior

The working copy had no root `.env` or `.env.local`, so the existing office HTTP default remains available in explicit Expo development mode only. I started Metro on port 8094 with `EXPO_PUBLIC_API_URL=http://127.0.0.1:5000` and mapped it over USB. Metro bundled the updated app, and the unlocked Vivo loaded Notiva and opened Team Inbox. `npm run dev` loaded the backend environment, but database initialization ended with `MongooseServerSelectionError`. MongoDB was stopped and the backend health endpoint gave no HTTP response. Vivo showed the saved, read-only Workspace and Retry. Dev client startup passed; Vivo-to-backend end-to-end connectivity failed for this environment. Metro on 8094 was left available for the active dev client.

## Android Cleartext Configuration

The local generated Android tree has `usesCleartextTraffic="true"` only in debug and debugOptimized manifests. The main manifest has neither a cleartext override nor a custom network security config. No Android manifest, plugin or `app.json` change was needed. Verify the merged manifest when the signed release artifact is built.

## Expo/EAS Configuration

`eas.json` now selects the respective named environment for each build profile. The development client remains internal. Preview and production require the appropriate configured HTTPS URL; no EAS cloud values were changed or created. The archived SDK 54 reference was consulted because the SDK 54 site URL redirected in the web tool. [Expo SDK 54 reference source](https://raw.githubusercontent.com/expo/expo/sdk-54/docs/pages/versions/v54.0.0/index.mdx)

The backend uses relative Express routes, wildcard CORS and no explicit trust proxy. No absolute callback or redirect URL was found in the audited request paths. Production hosting must terminate TLS with a valid certificate, route API paths to the Express host and forward bearer auth. Any future change to proxy trust or browser origins should follow the actual ingress topology. Backend business logic stayed as it was.

## Leftover URL Scan

- **VALID DEV ONLY** — the guarded office fallback in `services/apiConfig.ts` and debug-only Android manifest overrides.
- **TEST FIXTURE** — loopback URLs in backend tests and physical utility scripts, the older LAN target in `scripts/validate-device-deletion.cjs`, and deliberate local addresses in config rejection tests.
- **DOCUMENTATION** — environment examples and historical validation reports.
- **PRODUCTION RISK** — zero production-capable HTTP/LAN fallbacks found in the application request paths.

## Tests

- **PASS** — 15 API config tests, including development HTTP and USB reverse; production HTTPS, missing/blank config, HTTP, localhost, loopback, private IPs, aliases and invalid URL shape; trailing slash normalization.
- **PASS** — 65 backend auth/session/profile/recovery tests. Frontend login, session renewal, profile session, recovery, item sync, workspace navigation, organization join/create-session, Team UI, shared UI, shared services, shared recurrence, shared targets and native alarm integration passed.
- **PASS** — TypeScript and project lint. Lint reported five existing warnings and zero errors. Metro also reported an existing recurrence/status import cycle during bundling.
- **PHYSICAL VIVO** — Android development bundle loaded. Live API smoke failed because the configured MongoDB service was unavailable.

## Files Changed

- `services/apiConfig.ts` — central environment guard and normalization.
- `eas.json` and `.env.example` — environment mapping and setup guidance.
- `scripts/test-api-config.cjs` — focused regression coverage.
- `scripts/test-native-alarms.cjs` — explicit mock URL for its shared VM harness.
- This report. Pre-existing credential containment and shared workspace changes were preserved.

## Native Change

No native or manifest-generating config change. EAS environment selection changes build inputs only. No APK rebuild was required or performed. No deployment, Git commit or push.

## Remaining Production Work

Set authorized preview/production HTTPS URLs in the corresponding build environments, restore local MongoDB for an end-to-end Vivo retest, and verify TLS and login/refresh on a signed, standalone release artifact. The next blocker is Android release signing configuration.
