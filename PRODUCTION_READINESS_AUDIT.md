# Notiva Production Readiness Audit

Audit date 28 November 2026, IST. Scope includes the current working tree, local generated Android configuration, lockfile audit results, safe regression runs and existing device evidence. No application, backend, native or database changes were made.

## 1. Executive Summary

**Overall: NOT READY.** The core reminder, sync and session mechanisms have meaningful test coverage. Vivo physically demonstrated shared recurring native re-arm, lock-screen delivery, audible sound and vibration. Release is blocked by six issues: tracked credentials, the HTTP LAN fallback, debug release signing, unverified transaction-capable production MongoDB preparation, device-wide notification history and unresolved critical production dependency findings.

The dependency findings are package classifications from npm. Some propagate through dependency chains. The report does not assert individual exploitability for every flagged package.

## 2. Current Production Readiness

- **Native alarm core · PASS for the validated paths.** The shared recurring test demonstrated one next native alarm after offline delivery and before reopening the app. A signed release artifact and several OS lifecycle cases still need physical coverage.
- **Offline/conflict · PARTIAL overall.** Physical personal CRUD, restart outbox persistence and both 409 resolution choices passed. Recurrence completion was durable locally. Additional reconnect, shared completion and alarm-action cases are open.
- **Second device · PHYSICAL PENDING.** The isolated client restored 10 records, five masters and nine mock alarm registrations. A live second-handset session and alarm fire remain outstanding.

## 3. Git / Repository

- Branch `main`, HEAD `96e78be`. No upstream is configured. HEAD and the locally stored `origin/main` ref are 0 commits ahead and 0 behind. Current remote state was not queried. Origin points to `Jothiprakash-07/Notiva`. No authentication or push was attempted, including for the previously reported Team-of-Arasfirma credential conflict.
- Working tree was dirty before the audit. Seventeen files were modified across the shared route, screens, components, alarm reconciliation and tests. Eight untracked reports existed before this report. The release candidate must be cut from a reviewed tree.
- `backend/.env` is tracked despite an ignore rule. Path history includes `81d3611` and `67a7072`. HEAD contains populated, non-placeholder `JWT_SECRET` and `SMTP_PASS` fields, plus mail account and database configuration. Treat the credential values as exposed. Their active status and remote exposure were not independently verified. A filename-only signature scan of HEAD found no additional matching private-key blocks or credential-bearing Mongo URI patterns. This was a limited scan.
- Generated Android folders, local tooling and common key extensions are ignored. `.shared-native-test/` still contains tracked class files, generated stubs and fixture JSON. No tracked APK, AAB, keystore or matching local Mongo storage files were found in the path inventory. Audit support scripts that can mutate fixtures should be excluded from the deployable artifact.
- Recent history: `96e78be` organization/team/shared, `51419d7` sessions/conflicts, `67a7072` grouped alarm/shared completion, `6f2ef9e` UI/pickers, `fc9b468` settings/sounds, `f6df6c2` analytics/profile, `26a30ec` alarms/reminders, `36635ff` Android alarm flow, `e93a388` history, `0e342ff` filters and bulk delete.

## 4. Environment Configuration

| Variable | Used by | Dev required | Prod required | Secret | Default and risk |
| --- | --- | --- | --- | --- | --- |
| EXPO_PUBLIC_API_URL | App API clients | For non-office networks | Yes | No | Office LAN HTTP fallback. No HTTPS or environment check |
| MONGO_URI | Mongoose startup | Yes | Yes | Yes when credential-bearing | No fallback. Explicit topology and database readiness validation missing |
| JWT_SECRET | HS256, refresh derivation, recovery OTP HMAC | Yes for auth | Yes | Yes | No fallback or startup strength check. Tracked populated value |
| PORT | Express listener | No | Host-dependent | No | Defaults to 5000, binds all interfaces |
| SMTP_HOST / SMTP_PORT / SMTP_SECURE | Recovery mail transport | For mail flows | For recovery | No | Mail setup is lazy. Verify transport security and delivery |
| SMTP_USER / SMTP_PASS | Recovery mail auth | For mail flows | For recovery | Yes for password | Tracked credentials. Inject from secret storage |
| ITEM_DELETE_RETENTION_DAYS | Personal deletion scheduler | No | Policy-dependent | No | Default 15 days, validated when scheduler starts |
| NODE_ENV | Runtime and dependencies | No | Set in deployment | No | No repository-wide production configuration guard |

Access tokens use a fixed 15-minute expiry and sessions a fixed 30-day inactivity window. Notification sounds, vibration and exact alarm settings are local/platform-driven. No required cloud notification credential was identified for the local alarm path. The EAS project ID is build metadata. No sanitized environment example file was found.

## 5. Frontend Production Configuration

`app.json` configures Expo SDK 54, app name and slug `Reminder54`, package `com.anonymous.Reminder54`, scheme `reminder54`, version 1.0.0, icons, splash, Expo Router, SecureStore, notifications and the native alarm plugin. The static web target exists. Review permanent application identity, display name, scheme and version ownership before a public install.

`eas.json` distinguishes internal development, internal preview and production with remote version source and auto-increment. The production profile has no checked-in HTTPS environment binding. The normal release Gradle build can bundle JS. Whether the signed artifact actually starts without Metro or ADB forwarding has not been tested. Main manifest filtering also contains the dev-client scheme in the generated tree. Inspect the merged release artifact and verify notification/deep-link routing on a clean install.

## 6. Backend Production Configuration

`backend/server.js` loads dotenv, mounts auth, organization and item routers and connects to MongoDB before index preparation and listening. It can run as a Node process under a supervisor or container. No versioned deployment definition, CI release gate or explicit process lifecycle contract was found.

- `GET /` always returns success after listening, regardless of later database outages. Vivo reached that endpoint when the DB was down. Add distinct liveness and database readiness probes.
- Startup errors are logged through `error.message`. There is no explicit startup exit code, structured health state or SIGTERM drain and DB close. Set a bounded startup timeout and coordinate graceful shutdown and cleanup ownership.
- Uses Express JSON defaults. The item router normalizes malformed/oversized JSON to 400/413. Other paths can fall through to the Express handler for parser errors. Add one JSON error envelope with safe 400/401/403/404/409/413/429/500/503 semantics, redaction and correlation. Set request budgets at the application and ingress.
- CORS uses default wildcard origin and does not enable credentials. Native clients already use bearer auth. Define expected browser origins if web is shipped. Restrict trusted proxy hops to the actual topology so forwarded addresses are safe for rate limiting.
- App transport already handles offline retry, 401 renewal, session revocation and 409 conflicts. Some auth/profile and shared consumers trust successful response shapes. Include bad JSON, malformed success bodies, 429 and DB interruption at release smoke.

## 7. Database / MongoDB

Organization, team and shared writes use Mongoose transactions with snapshot read concern and majority write concern. Production needs a replica set or sharded/managed deployment that supports transactions. Standalone MongoDB cannot serve those workflows. Startup creates required indexes, and identity preparation may drop obsolete indexes after building replacements. Use a rehearsal, backup/restore test and separate migration credentials before production startup. Verify actual index definitions on the intended environment. [MongoDB transaction production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/)

| Index / constraint | Source | Production verification | Risk if absent |
| --- | --- | --- | --- |
| Case-insensitive sparse Notiva ID and sparse legacy email | User schema and identity preparation | Confirm collation, uniqueness and legacy collisions before migration | Duplicate identities and startup failure |
| User/session ID unique and expiry TTL | Session preparation | Confirm all three on target | Duplicate slots and expired records accumulating |
| Personal owner + client ID unique; owner/time and deletion feed | Item schema and preparation | Verify current and feed query plans | Duplicates and slow restore/feed |
| Deletion lifecycle unique and owner/deletedAt | DeletedItem schema | Verify archive creation and feed union | Lost or duplicate tombstones |
| Join code unique and pending join request unique | Organization and JoinRequest | Verify partial filters | Ambiguous codes or duplicate requests |
| Organization + user unique; one active owner | OrganizationMember | Check imported roles and status | Duplicate membership or ownership ambiguity |
| Active team name unique per org; team + user unique | Team and TeamMember | Verify compound membership queries | Duplicate teams or assignments |
| Creator + request ID idempotency; item/target and item/recipient unique | Shared schemas | Verify partial filters and access indexes | Duplicate creates, targets and inbox rows |

**Legacy data.** Identity migration supports sparse email and case-insensitive IDs; legacy email is lazily reconciled to unverified recovery email. Imported duplicate values can block startup. Legacy organization profile metadata remains alongside normalized memberships and should be mapped deliberately. Personal code tolerates older revisions and series shapes through lazy reconciliation. Test representative old snapshots and legacy organization enrolment on a backup. No evidence of a universal one-time migration for all legacy organization accounts was found.

**Cleanup.** The in-process scheduler starts after index preparation and repeats daily. After the default 15-day soft-delete window, it stores minimal deletion evidence before guarded hard-delete. The unique archive key and conditional deletion address retries and concurrent changes. Session TTL cleans expired slots. Shared recurrence merge caps history at 366 entries per relevant history array. No age limit for archived personal tombstones or general shared recipient archival was found. Assign one cleanup owner or a coordinated job for multiple workers. Keep deletion evidence long enough for stale clients.

## 8. Authentication / Sessions

- **CRITICAL:** Tracked signing and SMTP credential fields. Rotate active credentials and invalidate sessions as necessary before any release. Password/OTP and renewal behavior must be checked after rotation.
- **HIGH:** The configured HTTP fallback can expose session data when used. Production must reject missing or insecure API URLs. Web currently keeps session tokens in localStorage, increasing origin-script exposure.
- **MEDIUM:** bcrypt cost 10 for passwords, comparable work for unknown account IDs, HS256 allowlisting, 15-minute access tokens, hashed refresh proofs and 30-day rolling inactivity are present. Add startup secret validation, review password input bounds in bytes and set durable authentication abuse controls.
- **INFO:** The unique session slot and guarded replacements support one active device. Takeover uses an expiring one-use proof. Refresh rotation, token version, device metadata checks, logout/revocation and stale transport are covered by targeted tests. Live second-handset takeover remains an evidence gap.

## 9. Authorization / Security

Personal reads and writes derive owner from authenticated server identity and scope by client ID. Organization routes authenticate before scoping. Membership, role, effective permission and organization are checked server-side in organization, team and shared services. Shared reads require recipient or management access after membership, and recipient actions recheck active recipient eligibility, source targets and the current occurrence. Guarded writes use revision and transaction checks. Code and prior tests cover cross-organization IDs, revoked roles and removed recipients. No confirmed server IDOR was established in the inspected paths. Re-run the DB-backed foreign-ID, removed-member, demotion and revoked-permission matrix against the final candidate.

**API validation.** Item field allowlist, bounded values, valid timestamps/recurrence, client IDs and expected revisions are enforced. Organization/team/shared services validate IDs, status, allowed permissions, scope and action combinations. Shared recipients are deduplicated. Audit every write route against a release schema, including malformed ObjectIds, unknown fields, duplicate targets, edge input length and authorization failure. Legacy organization entry points increase behavior and error-contract surface.

## 10. Offline / Sync / Conflict

**Core ready with hardening and physical gaps.** Per-account JSON outbox and backup, serialized writes, local-first operations, bounded retry/backoff, create idempotency and original attempted payload evidence protect reconnect. Server revisions and guarded updates block stale writes. Remote deletion feed cancels alarms and protects against resurrection. Both resolution choices were physically verified with 409 from the backend. Add full-list pagination or bounded incremental sync before high-volume use. Remaining physical recurrence/shared completion and native action replay checks are listed in section 23.

## 11. Organization / Teams

Server membership and team role checks are implemented and list endpoints page. Admin permission changes are evaluated against server membership. Team operations and presentation have automated and earlier device coverage. Before public deployment, reconcile normalized membership with legacy UI entry points, rerun role/target permission matrices on a transaction-capable database and validate elevated font scale.

## 12. Shared Items / Recurrence

Recipients are deduplicated from organization/team/employee targets, materialized in a transaction and protected by unique indexes. Revisioned target edits, membership cleanup and individual/collective completion use authoritative recipient scope. Recurrence derives occurrences from a master with an explicit timezone, activation/revision checks and bounded history. Native automatic re-arm passed on Vivo. Verify integration tests against the final schema and a real shared Inbox restore on a second handset.

## 13. Native Alarm System

Uses exact access checks, `setAlarmClock`, immutable PendingIntents, separate main/pre-alert identity and recurrence keys, grouped minute slots, native audio resources and direct vibration. The main notification channel deliberately avoids independent sound and vibration. Boot, package replacement, clock/timezone and permission changes have restore receiver wiring. The service checks full-screen intent availability on supported Android versions. Calendar/DST cases have Kotlin/JS evidence.

**PHYSICAL VIVO · PASS** for shared recurring offline auto re-arm, duplicate prevention, lock-screen delivery, human-confirmed sound/vibration and separate Done/Dismiss checks. Release lifecycle evidence still needed for actual reboot, upgrade, time changes, swipe-away, mixed grouped alarm and permission-denial paths. Force Stop is a platform stopped-state limitation. Verify full-screen behavior for the intended distribution route. [Android full-screen intent changes](https://developer.android.com/about/versions/14/behavior-changes-14#secure-fsi)

## 14. Android Release Build

Generated `android/app/build.gradle` assigns `signingConfigs.debug` to the release build. It uses applicationId `com.anonymous.Reminder54`, versionCode 1 and versionName 1.0.0. R8 is configurable and defaults off in this tree. Main launcher activity is exported for launch and deep links; alarm activity, service and receivers are non-exported. Cleartext override was found in debug and debugOptimized manifests. The production merged manifest, actual signing certificate, runtime debuggable flag and distribution AAB remain unverified. Review inherited legacy storage and overlay permissions along with exact alarm, full-screen intent and foreground service.

## 15. HTTPS / Network

Release must use a verified HTTPS endpoint with no LAN fallback, TLS termination configured for the target ingress and no trusted-certificate bypass. Source has no custom certificate bypass identified in the API config. A production build pointed at the default HTTP LAN URL can fail outside the local network or be blocked by platform cleartext policy. Enforce configuration at build/start and smoke-test real login, refresh and restore without Metro/ADB. Expo version reference was requested at SDK 54 and resolved to the latest reference in the web tool. SDK-specific claims here are based on the workspace configuration and lockfile.

## 16. Logging / Observability

No explicit production route logging of token or password values was found in the inspected code. Raw startup error text can include infrastructure details. A legacy reminder screen logs title and description along with fixed mock date/time values; verify route reachability and remove or redact it before public release. Native alarm logs and cleanup counts aid diagnosis but lack structured event context. Specify request IDs, status/latency, readiness, retry/conflict rates and cleanup failures with default redaction of tokens, email, titles and descriptions. Keep fixture scripts out of production execution and packaging.

## 17. Rate Limiting / Abuse

Login, takeover, refresh and recovery have bounded per-process IP/path throttling. OTP paths also have persisted per-account controls. Registration, authenticated password change, organization create, join requests and shared creation lack route-specific throttles. The current limiter scans its bounded bucket map, resets with the process and does not coordinate replicas. Under a reverse proxy, validate observed client IP and use a shared or ingress-backed limit with per-account quotas for sensitive or expensive writes. Preserve 429 semantics and measure false positives.

## 18. Local Data / Privacy

**HIGH · release blocker.** `services/notificationHistory.ts` uses one global history key, persists title and body, and returns all entries without account filtering. Sign-out clears auth but no cleanup call for that history was found. Another account using the same installation can receive prior notification history through the shared tab. Scope writes, reads and restore observations to a verified owner, and test logout/account switch and legacy entries.

Native credentials use SecureStore. Android item/outbox and shared data are sandboxed JSON, with backup copies containing sensitive content. Web localStorage holds session and client data. The manifest enables backup and names SecureStore-specific backup rules. Confirm that other account data is excluded or intentionally restorable and isolated. The backend stores names, mobile/recovery email, membership, device metadata, reminder payloads and histories. Establish retention/export/delete-account behavior before public rollout. No comprehensive self-service export/delete workflow was identified. Define whether public lock-screen text is acceptable for sensitive reminders.

## 19. Performance / Scale

At 10 recipients, the code performs one recipient write per eligible member with dedupe. At 100, inspect fanout latency, recipient summary reads and device list rendering. At 1,000, transactional bulk materialization, full recipient reads and per-recipient target-change processing can materially increase CPU, working set and write contention. The code caps candidate expansion near 5,000. This is a code-level assessment, with no measured throughput claim.

Personal GET reads the full active owner set and returns all rows. Local queue processing and cache reads serialize full JSON snapshots. Several personal and shared lists eagerly render in ScrollViews. Shared paging uses offsets and recurring views can compute recipient state during reads. Profile with realistic datasets and add bounded pagination, virtualization and incremental caching where costs are measured. Calendar scans are bounded but can become expensive when repeated across many histories.

## 20. Dependencies

Read-only npm registry audit results. Counts are affected package entries by severity. The production graph is npm’s `--omit=dev` graph and can include tooling reachable through production packages.

| Scope | Critical | High | Moderate | Low | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Frontend full graph | 41 | 56 | 44 | 0 | 141 |
| Frontend production graph | 36 | 32 | 28 | 0 | 96 |
| Frontend additional entries in full graph | 5 | 24 | 16 | 0 | 45 |
| Backend full graph | 3 | 3 | 3 | 0 | 9 |
| Backend production graph | 3 | 1 | 2 | 0 | 6 |
| Backend additional entries in full graph | 0 | 2 | 1 | 0 | 3 |

The additional-entry rows are differences between audit runs, not counts of independently vulnerable direct dev packages. Backend production flags include Mongoose, Express through dependencies, proxy-addr and body-parser. Frontend flags include many propagated Expo and React Native chains. Triage direct advisories, reachability in actual release artifacts and safe SDK-compatible upgrades. Clear applicable critical production findings or document evidence-backed mitigations before release. No packages were changed. [Mongoose advisory](https://github.com/advisories/GHSA-gg4r-jv3p-qx3c) · [Proxy-addr advisory](https://github.com/advisories/GHSA-jqcg-44mw-7w3h) · [Body-parser advisory](https://github.com/advisories/GHSA-27r3-jxmh-p828)

## 21. UI / Accessibility

Shared screens have loading, empty, offline and retry states. Auth and forms include keyboard-aware layouts and accessible controls. Tabs and router layouts account for device insets. Static review found constrained card areas and long, eager lists. Validate large text, long names/titles, small devices, keyboard overlays, contrast, screen-reader order and touch target sizing on the signed build. Increased-font-scale Team UI was not physically verified. Treat that as an accessibility validation gap.

## 22. Automated Test Health

- **PASS in this run:** 84 targeted backend session, recovery, personal CRUD, deletion and cleanup tests. Restore harness, sync (38), conflict state and UI, offline stress, deletion feed (12), master recurrence (904), shared services (30), shared recurrence (16), targets (8), team UI, session renewal and native alarm integration passed. TypeScript passed. Project lint had five warnings and zero errors.
- **Earlier evidence:** 1,320 JS/Kotlin parity cases and native fire/re-arm harness passed. The parity runner writes tracked generated files and was not rerun during the audit. Full isolated replica-set organization, Teams and shared backend suites were not rerun under the audit-only restriction. The last second-device run reported Mongo fixture startup failures. A prior full run passed 263 with a test-only disk reserve adjustment.
- **Known test harness failure:** Prior action-stack run failed to load its Expo dependency in the VM before assertions. Current audit covered related sync/conflict paths. Repair that harness and make fixture provisioning and permission requirements reproducible in CI.

## 23. Remaining Physical Validation

- **Second device:** Fresh login, explicit takeover, old Vivo invalidation and live active session check, counts versus MongoDB, shared Inbox restore, and restored alarm firing/navigation on a second physical handset.
- **Signed Android:** Release login/refresh, no-Metro boot, reboot and package update restore, strict permission and lock-screen matrix, swipe-away, grouped interactions and physical cancel/target-removal cleanup. Shared offline native auto re-arm and sound/vibration already have physical PASS evidence.
- **Offline:** Recurring occurrence reconnect acknowledgement, shared offline completion, physical offline alarm action, actual account switch, and offline list display after cold start. The latest report records MongoDB outage and denied restart.
- **UX:** Team UI with increased Android font scale and representative accessibility journeys.

## 24. Production Readiness Scorecard

| Area | Status | Risk | Blocking Production? | Required action |
| --- | --- | --- | --- | --- |
| Git | PARTIAL | Unreviewed worktree | Yes, public gate | Freeze and review candidate |
| Secrets | BLOCKED | Tracked auth and mail credentials | Yes | P0-1 |
| Frontend config | BLOCKED | LAN fallback | Yes | P0-2 |
| Backend config | PARTIAL | False-ready health and incomplete lifecycle | Yes, public gate | P1-2 |
| MongoDB | BLOCKED | Transaction topology and migration unverified | Yes | P0-4 |
| Authentication | PARTIAL | Secret and operational controls | Yes | P0-1, P1-3 |
| Authorization | PARTIAL | Final negative live tests outstanding | Yes, public gate | P1-4 |
| API validation | READY WITH MINOR WORK | Uneven error shapes | Public gate | P1-4 |
| Offline sync | PARTIAL | Remaining replay evidence | Public gate | P1-5 |
| Conflict handling | READY | Feature validated | No | Preserve contract in release |
| Organization | PARTIAL | Legacy/import and final live coverage | Public gate | P0-4, P1-4 |
| Teams | PARTIAL | Live matrix and elevated font coverage | Public gate | P1-4 |
| Shared items | PARTIAL | Live second-handset Inbox | Public gate | P1-5 |
| Shared recurrence | READY WITH MINOR WORK | Live restore/edge coverage | Public gate | P1-5 |
| Native alarms | READY WITH MINOR WORK | Signed artifact and OS lifecycle | Public gate | P1-6 |
| Android release | BLOCKED | Debug signing | Yes | P0-3 |
| HTTPS/network | BLOCKED | Insecure default endpoint | Yes | P0-2 |
| Logging | PARTIAL | Redaction and visibility gaps | Public gate | P1-2 |
| Rate limiting | PARTIAL | Per-process controls and coverage gaps | Public gate | P1-3 |
| Privacy | BLOCKED | Cross-account notification history | Yes | P0-5, P1-7 |
| Local storage | PARTIAL | Backup and web auth exposure | Public gate | P0-5, P1-7 |
| Tests | PARTIAL | Fixture/tooling and dependency audit | Yes | P0-6, P1-8 |
| Physical validation | PARTIAL | No second handset | Public gate | P1-5, P1-6 |
| Performance | READY WITH MINOR WORK | Unmeasured large datasets | No for bounded rollout | P2-1 to P2-3 |
| Accessibility | PARTIAL | Font and screen reader coverage | Public gate for core path | P1-6, P2-4 |
| Deployment | BLOCKED | No validated live deployment target | Yes | P0-2 to P0-4, P1-2 |

## 25. P0 / P1 / P2 / P3 Pending Work

| Priority | ID | Work |
| --- | --- | --- |
| P0 | 1 | Treat tracked secrets as exposed. Rotate active JWT/mail credentials, revoke affected sessions as appropriate, remove secret material from the release tree and handle history/access separately |
| P0 | 2 | Require an HTTPS production API URL, fail on insecure/missing config, and verify release network behavior |
| P0 | 3 | Configure production signing and confirm permanent Android identity/version before building the release AAB |
| P0 | 4 | Provision/verify a transaction-capable MongoDB topology in the release environment. Rehearse legacy compatibility, indexes, migration permissions and backup restore |
| P0 | 5 | Partition notification history by account. Safely handle legacy history and verify no content exposure on switch or logout |
| P0 | 6 | Triage and remediate or substantiate mitigation of critical shipped dependency findings |
| P1 | 1 | Review the dirty worktree and use a traceable, reviewed candidate for tests/artifacts |
| P1 | 2 | Add production runtime validation, readiness, safe errors/logs, graceful shutdown, proxy/origin configuration, and monitored single cleanup ownership |
| P1 | 3 | Add durable per-account/ingress abuse budgets for registration, auth, join, organization and shared creation |
| P1 | 4 | Run final live authorization, validation, cross-tenant and revocation matrix. Reconcile legacy entry-point behavior |
| P1 | 5 | Complete second-handset restore/takeover and pending physical offline/reconnect workflows |
| P1 | 6 | Smoke-test the signed AAB without Metro, verify permissions/merged manifest, alarms, reboot/upgrade and core accessible use |
| P1 | 7 | Decide Android backup exclusions, web session posture, retention, account export/deletion and lock-screen visibility |
| P1 | 8 | Reproduce replica-set suites in CI and repair action-stack dependency loading. Gate release on clean relevant runs |
| P2 | 1 | Add bounded personal paging and incremental sync for large accounts |
| P2 | 2 | Benchmark shared fanout and recipient edit/summary workloads at 10, 100 and 1,000 members |
| P2 | 3 | Measure startup, JSON outbox/cache size and memory before optimizing |
| P2 | 4 | Complete enlarged-font Team verification and broader accessibility polish |
| P2 | 5 | Review dev dependency advisories and remove generated test classes from source control after migration to ignored outputs |
| P3 | 1 | Remove unused template screens and development examples after confirming route reachability |
| P3 | 2 | Resolve five lint warnings and line-ending churn |
| P3 | 3 | Consolidate harmless debug comments and retired LAN defaults as part of config cleanup |

Counts **P0 6 · P1 8 · P2 5 · P3 3**. P0 blocks safe release. P1 is required before public production. P2 and P3 are scoped follow-on work unless measured impact makes an item release-critical.

## 26. Exact Release Checklist

1. Review the candidate tree, rotate and remove exposed secret material, validate environment requirements, and run secret scanning on the reviewed candidate and history.
2. Verify the HTTPS origin and a transaction-capable database in staging. Validate index and migration plans from a snapshot, functional transactions, recovery and health under database loss.
3. Close notification-history isolation and applicable critical dependency findings. Re-run auth, privacy, sync, organization, Shared and native regression gates.
4. Produce a signed release AAB via the approved release pipeline. Inspect certificate, application ID/version, permissions, exported components, debuggability, cleartext and deep links in the merged artifact.
5. Install cleanly without Metro or ADB reverse. Test login, refresh/recovery, off-network use, second-handset takeover/restore and a physical restored alarm.
6. Verify release logs, throttling, readiness and graceful shutdown. Rehearse rollback, backup restore and deletion cleanup monitoring before admitting public traffic.

## 27. Recommended Next Task

**Release-blocker remediation.** Start with tracked credential containment and rotation, then agree on the production HTTPS/database configuration and signing identities. In parallel, scope notification history and triage critical production dependencies. Keep the validated shared native re-arm behavior covered during remediation.
