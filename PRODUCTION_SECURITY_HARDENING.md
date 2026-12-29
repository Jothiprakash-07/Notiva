# Notiva production security review

29 December 2026 · Local working tree · Release on hold

No deployment, build, commit, push, credential change or production account operation took place. The results apply to this checkout. The live Render service still needs separate verification.

## Changes and security boundaries

| File | Change |
| --- | --- |
| services/notificationHistory.ts | Partition browser keys and native files by encoded authenticated account ID. Validate the alarm owner before accepting any notification. Store the local item ID for opening reminders. Keep read flags, occurrence deduplication, 200-entry limit and clear time separate. Capture the key before queueing and discard stale session reads and queued mutations. |
| app/_layout.tsx | Start foreground and tray recovery after authentication and repeat on account changes. Ignore detached listener callbacks. |
| app/(tabs)/notifications.tsx | Remount the existing screen on account or session replacement. Guard in-flight item lookup, mark-read, stack display, routing and clear actions. |
| scripts/test-notification-history.cjs | Exercise real account selection and separate in-memory browser and native stores on web, Android and iOS. |
| backend/server.js, backend/services/clientCors.js | Replace the production wildcard with an exact HTTPS origin allowlist. Keep the local default. |
| backend/.env.example, backend/tests/clientCors.test.js | Document CORS_ALLOWED_ORIGINS and test native, browser, preflight, invalid settings and LAN cases. |
| package-lock.json, backend/package-lock.json | Targeted npm updates inside existing ranges. No manifest changes, permanent overrides or SDK upgrades. |
| SECURITY_DEPENDENCY_REVIEW.md, PRODUCTION_SECURITY_HARDENING.md | Package findings and operating plan. |

Preserved the earlier uncommitted changes to .env.example, eas.json and scripts/test-api-config.cjs. Production transformation still selects https://notiva-tcov.onrender.com and development retains http://192.168.1.239:5000.

### History and device boundaries

The old device-wide v1 history remains on disk but the application no longer opens it. It cannot safely be assigned to the next user. Prior entries may disappear from the screen. No real records were deleted. Only explicitly account-tagged personal notifications enter v2. The organization inbox remains separate. Logout blocks access and a later login by the same account retains its own history. Server-side takeover is detected through the existing session validation and renewal flow. A disconnected device cannot immediately learn of remote revocation.

Account separation here protects in-app access. It does not encrypt browser storage, remove existing Android tray notifications or change device-level alarm volume, sound, pre-alert and vibration preferences. Those shared preferences contain no history. Physical lock-screen privacy and shared-device OS access require separate validation.

### Browser and Android access

When NODE_ENV is production or RENDER is true, an empty allowlist accepts requests without Origin and rejects browser requests carrying Origin. Configure CORS_ALLOWED_ORIGINS with exact comma-separated HTTPS web origins before enabling web clients. No path, trailing slash or wildcard. Unknown origins, including the literal null, receive 403 before route handlers. Browser preflight supports Authorization and Content-Type. Native requests still require normal bearer authentication. Local development retains the prior behavior when no list is configured. See [Express CORS](https://expressjs.com/en/resources/middleware/cors/).

Validate the actual Android client through Render before rollout. Check whether a proxy or web view supplies Origin. Confirm the real client IP used by recoveryRateLimit under Render forwarding without logging addresses or accepting arbitrary forwarded headers. The limiter is process-local. Confirm registration and recovery abuse controls before public traffic.

## Dependencies and regression evidence

See [the advisory register](SECURITY_DEPENDENCY_REVIEW.md) for direct and inherited findings, package versions, advisory links, reachable inputs and remediation. No audit fix or forced update was run. In particular, the driver update kept mongodb-connection-string-url at 7.0.2 so the existing URL parser major versions could stay in place.

| npm audit scope | Earlier | Final | Final critical / high / moderate |
| --- | ---: | ---: | --- |
| Frontend including development | 297 | 88 | 0 / 55 / 33 |
| Backend including development | 13 | 2 | 0 / 0 / 2 |
| Frontend omit-dev, default cache | 206 | 73 | 0 / 48 / 25 |
| Backend omit-dev, default cache | 9 | 0 | 0 / 0 / 0 |

Counts include parent packages. A separate lockfile-only comparison using an isolated npm cache reported 37 to 24 frontend and 7 to 0 backend with development excluded. Counts of inherited findings varied. All final scans agreed on zero critical packages and a clean backend production graph. Recheck from clean CI with archived audit JSON and the same npm version. Review the remaining tooling and navigation paths before accepting risk. The backend development findings are minimatch and its parent nodemon. Use the production start script and omit development packages on Render.

The SDK 54 check reported one pre-existing mismatch in @types/jest (30.0.0 installed, 29.5.14 expected). No downgrade applied. Expo 54.0.37 and React Native 0.81.5 remain unchanged. Breaking or out-of-range changes need approval.

- 32/32 frontend test entries passed, including API configuration, notification history, session renewal, profile sessions, recovery, reminder and native alarm mocks, recurrence, sync and offline stress. Some entries run multiple assertions in one script.
- 265/265 backend tests passed with isolated MongoDB 9.0 replica sets selected through NOTIVA_TEST_MONGOD. Coverage includes transfer, revocation, rollback, organizations, shared items, recurrence, sessions, recovery and CORS.
- TypeScript no-emit, targeted ESLint, Git diff whitespace checks and the Android production Babel URL assertion passed. No physical handsets or remote EAS build were tested.

## Credential verification and rotation

The current tracked-file scan covered 374 paths with signature and local-value comparisons. No current credential match or confirmed live key was found. Test secrets and examples are present. Ignore rules exclude backend/.env. This scan cannot exclude every secret format or prove remote revocation.

Historical backend/.env snapshots at 81d3611 and 67a7072 contained JWT signing material. The latter also contained SMTP credentials. Local values differ from historical ones. Neither historical MongoDB URI included userinfo. The current ignored URI contains credentials. No database credential disclosure was established from those snapshots.

1. Obtain provider rotation and revocation timestamps and Render deploy IDs using a restricted operator account. Never paste values, connection strings, OTPs or tokens into tickets, dashboards or client configuration. Use separate production and staging credentials.
2. Confirm a fresh high-entropy signing key on every instance. Rotation affects access JWTs, pending OTP hashes and refresh retry behavior. Stored refresh sessions can survive key replacement. Plan coordinated session revocation if exposure warrants it, with explicit approval for user impact. Validate expiry and fresh login with synthetic accounts first.
3. Confirm the historical SMTP app password is revoked at the provider and inspect sending activity. Revoke unused SMTP credentials after a validated transport cutover.
4. Review Atlas database users, privileges and access history. If the current password was shared, reused, exposed or its provenance is unknown, create a replacement scoped to the required database, verify startup and transaction access, switch the service, then retire the old user. Never test old credentials on live users.
5. Keep evidence of provider revocation and deployment checks. History cleanup, if approved separately, cannot substitute for revocation. See [OWASP secrets management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html).

## Synthetic staging plan

1. Use a separate Render service, staging-only replica set database, restricted database user, signing key and mail sink. Verify the service ID and database name against a staging allowlist before startup because startup prepares indexes and schedules cleanup. Abort if the URL is the live service, the target is ambiguous, or credentials can access production. Never copy customer records.
2. Deploy the candidate with locked dependencies. Verify GET / returns 200 and unauthenticated GET /api/auth/profile returns 401. Check the allowed web origin, a disallowed origin and an Android request without Origin. Repeat with a physical Android device over mobile data.
3. Register two unique synthetic users A and B via POST /api/auth/register with generated names, IDs, passwords and controlled sandbox recipients. Expect 201. Log in using distinct UUID v4 device IDs. Verify GET /api/auth/profile and /api/auth/sessions return only the expected user and current session. Keep tokens in memory. Check a personal item created by A stays out of B's list.
4. Deliver an A notification and log out. Sign in as B with the old tray entry present. Verify no A title, body, count, tap, or stack appears. Clear B, return to A and check A's history. Try a second A device, expect 409, then use the returned one-time challenge at POST /api/auth/replace-session. Expect the original access and refresh credentials to fail, the old UI to clear after online validation, and the new session to work. Verify manual logout also revokes access.
5. As A, POST /api/organizations with a unique name. Verify 201 and exactly one organization and owner membership. B submits a join code to POST /api/organizations/join-request. A approves at POST /api/organizations/{organizationId}/join-requests/{requestId}/approve. Check membership and request status together. Repeat approval to check duplicate protection. Verify session-scoped transaction commits with snapshot reads and majority writes using staging-only telemetry.
6. For rollback, use the isolated test in backend/tests/organizations.test.js that fails membership creation. Verify neither record survives. For deployment-specific rollback evidence run the same controlled failure in a disposable staging test process against an isolated database. Do not expose a fault endpoint or interrupt a shared cluster.
7. Check offline edit/reconnect, recurring delivery, native alarm taps, account changes during in-flight reads, cold start and device reboot. Record status codes and pass/fail results only. Revoke synthetic sessions and remove only the isolated fixtures or disposable staging environment. Stop on cross-account visibility, partial commits, unexpected email routing or unexpected targets.

## Minimal email change proposed

backend/services/mailer.js currently uses Nodemailer SMTP with a default port of 465. [Render Free](https://render.com/docs/free) blocks outbound ports 25, 465 and 587. Keep SMTP for local development. For Render, add a backend-only transport selection inside mailer.send and use the existing Node fetch implementation for [Resend's email endpoint](https://resend.com/docs/api-reference/emails/send-email). No mobile changes or new dependency are required.

- Configure MAIL_TRANSPORT, RESEND_API_KEY and MAIL_FROM only on the server. Use a verified sender and a restricted sending key. Fail closed when selected settings are absent.
- POST to https://api.resend.com/emails with bearer authorization and JSON containing from, one recipient in to, subject and text. Apply a short timeout and reject redirects, network errors and non-success responses. Do not log recipient data, provider responses, OTPs or headers. Avoid automatic retries and fallback sends on ambiguous timeouts.
- Keep the existing controller contract, generic recovery response, cooldown, attempt limits and conditional invalidation of an undelivered OTP. Test accepted messages, 401, 429, 5xx, timeout, delayed responses and resend races against a stub, then a controlled inbox. Confirm delivery and one-time verification before enabling real recovery. No provider account, message or code change was made for this proposal.
