# Notiva Full Code Audit & Pending Work Report

Audit date: 12 November 2026, Asia/Calcutta. Root: `C:\Desktop\Reminder`. Source baseline: `96e78be` on `main`.

## 1. Executive Summary

**Overall implementation: substantial, but PARTIAL. Production readiness: PENDING.** Personal local-first items, recurrence, revision conflicts, sessions, normalized organizations, permissions, teams, shared targeting/completion/recurrence and Android native re-arm have real implementations. The project is not merely a collection of unfinished foundation stubs. Nevertheless, organization lifecycle UI is incomplete, Profile still uses legacy organization metadata, registration offers an organization-code input the server rejects, and personal notification history lacks account isolation.

**Automated validation: PARTIAL.** Current TypeScript passes. Of 40 executed `scripts/test-*.cjs` suites, 38 pass and two fail. Backend execution reports 110 passed, five failed, one cancelled, zero skipped; database-dependent parent fixtures fail before their integration subtests run. A serial run outside the sandbox reproduces the same counts. These failures must not be represented as 110 passing checks plus successful organization/shared coverage. Frontend source lint has zero errors and seven warnings. Broader backend/script lint has configuration and test-code errors.

**Physical validation: PARTIALLY VERIFIED, based on historical evidence, not a new device run.** Fresh Vivo login, logout, restore and background/foreground passed on October 28. Organization creation, approval, Admin controls and Teams were subsequently validated using one Vivo plus API identities. November 1 navigation validation covers Inbox, Created and Teams, but explicitly leaves Organization contents, Android Back, Home exit, protected-screen visual comparisons and logout/login navigation reset unfinished. Shared item business flows and audible/native alarm reliability remain substantially unverified physically.

**Release blocker:** `backend/.env` is tracked and includes JWT, MongoDB and SMTP configuration keys. Treat credential material in this file/history as exposed until assessed and rotated. Values are deliberately excluded here. A second privacy defect is the device-wide personal notification-history store.

**Current environment:** C: had 26,103,808 bytes free (about 24.9 MiB) during inspection. Disposable MongoDB instances failed to start, including outside the sandbox. Disk pressure is a strong candidate, not a proven MongoDB diagnostic: fixture subprocess stderr is discarded. No disk cleanup, live DB mutations, device actions, APK build, source edits, commit or push were performed.

Evidence terminology used throughout:

- **IMPLEMENTED:** a current source path exists; does not imply runtime or production success.
- **TESTED:** current automated checks executed successfully; historical test claims are labeled separately.
- **PHYSICALLY VERIFIED:** an existing report describes an actual device observation; date and scope matter.
- **PARTIALLY VERIFIED:** only some cases, one device plus API, or limited OS evidence exists.
- **NOT VERIFIED:** no adequate current/historical evidence for the specified outcome.
- **MISSING:** no implementation or required frontend integration found.

Pending IDs in section 15 are canonical: each belongs to exactly one A–H category. Repeated references elsewhere do not create additional pending items. I (COMPLETE) is reserved for narrowly bounded completed capabilities, not whole domains with remaining work. Counts: **P0 1; P1 12; P2 5; P3 4.**

## 2. Codebase Audited

Read implementations and traced connections across these first-party areas; generated/dependency/toolchain trees were inspected only where relevant to native/build evidence:

| Area | Implementations inspected and responsibility |
| --- | --- |
| App entry/navigation | `app/index.tsx`, `app/_layout.tsx`, `app/(tabs)/_layout.tsx`; splash/onboarding/login/register/recovery, protected stacks, notifications and normal/workspace tabs |
| Personal screens | `app/screens/create/[type].tsx`, `app/screens/details/[id].tsx`, `app/screens/home/HomeScreen.tsx`, Reminders and Analytics tabs, conflict screen; creation, detail/status/actions, filtering and previews |
| Shared screens/components | `app/screens/shared/{create,item,teams,organization,member-role,create-organization}.tsx`, `components/shared/*`; targeting, actions, role controls and route reuse |
| Profile/common UI | `app/screens/profile/*`, `components/profile/*`, `components/home/*`, `components/common/*`; account edits, security/settings, action stack, optional completion note and native Done recovery |
| State/providers | `contexts/AuthContext.tsx`, `contexts/OrganizationContext.tsx`; secure auth persistence, session races, account selection and shared workspace lifecycle |
| Local storage/sync | `services/itemStorage.ts`, `itemSyncQueue.ts`, `itemSyncService.ts`, `itemSyncRuntime.ts`, `itemAccount.ts`; File/Paths or web localStorage, durable outbox, backup, revisions, tombstones and foreground synchronization |
| Shared services | `sharedApi.ts`, `sharedCache.ts`, `sharedWorkspace.ts`, `sharedAlarms.ts`; account/org caches, complete pagination before alarm reconciliation, offline occurrence intents and native registry |
| Auth/API/settings | `authStorage.ts`, `sessionTransport.ts`, `deviceIdentity.ts`, `profileService.ts`, `recoveryService.ts`, `notivaIdentityService.ts`, `apiConfig.ts`, settings/history/notification services |
| Calendar/domain helpers | `utils/*`, `shared/recurrence.cjs`, `shared/personalCalendar.generated.cjs`, types/constants; status, sorting, personal analytics, calendar rules and shared permissions |
| Android source of truth | `plugins/withNativeAlarm.js`, `plugins/withNeutralPickers.js`, seven `plugins/native-alarm/*.kt` files and five bundled MP3 resources |
| Generated Android | Manifest, MainApplication registration, Gradle configuration, generated alarm Kotlin, compiled-class/APK presence and timestamps; no prebuild/build executed |
| Backend | `server.js`, three route modules, seven controllers, services, Mongoose models and tests; auth, recovery, session, item, organization, team and shared domains |
| Configuration | Root/backend package manifests, lockfile presence, `app.json`, `eas.json`, TypeScript/ESLint config, `.gitignore`, environment key structure and Git state |
| Validation | All 42 `scripts/test-*.cjs` files inventoried, backend tests/fixtures, manual validation helpers, Java/Kotlin test assets and markdown implementation/validation reports |

Stack: Expo `~54.0.37`, Router `~6.0.23`, React 19.1, React Native 0.81.5, strict TypeScript; backend Express 5.2/Mongoose 9.7 with JWT, bcrypt and Nodemailer. No SQLite implementation was found: local item data is JSON files, with web localStorage alternatives.

The required [SDK 54 URL](https://docs.expo.dev/versions/v54.0.0/) redirects to latest. Exact SDK 54 source references were therefore also consulted: [Router](https://raw.githubusercontent.com/expo/expo/sdk-54/docs/pages/versions/v54.0.0/sdk/router.mdx), [FileSystem](https://raw.githubusercontent.com/expo/expo/sdk-54/docs/pages/versions/v54.0.0/sdk/filesystem.mdx), [Notifications](https://raw.githubusercontent.com/expo/expo/sdk-54/docs/pages/versions/v54.0.0/sdk/notifications.mdx). No application code was written.

### Route inventory and reachability

| Route/group | Current use / finding |
| --- | --- |
| `/` | Canonical splash/onboarding/auth entry; authenticated restore replaces into normal tabs |
| `/(tabs)` and `/screens/home/HomeScreen` | Same Home implementation; direct screen route is a compatibility duplicate |
| `/(tabs)/reminders`, `analytics`, `profile` | Normal user navigation; hidden from workspace tab bar, not deleted |
| `/(tabs)/team`, `created`, `teams`, `organization` | Inbox/Created/Teams/Organization; route segment determines workspace navigation |
| `/(tabs)/notifications` | Hidden tab, reachable through Home notification entry; not an orphan merely because `href:null` |
| `/screens/create/[type]`, `/screens/details/[id]`, `/screens/sync-conflict` | Current personal CRUD/conflict flows; auth-protected explicit stack entries |
| `/screens/shared/create`, `/screens/shared/item` | Shared create/edit/detail/actions, reachable from Inbox/Created cards and controls |
| `/screens/shared/teams`, `organization` | Existing standalone implementations also embedded in tab wrappers; intentional reuse |
| `/screens/shared/member-role`, `create-organization` | Linked from Owner member controls and workspace Create Organization; filesystem routes, with local auth/access checks. Not explicitly listed inside root `Stack.Protected`; backend remains authoritative. Audit direct links in device pass. |
| `/screens/profile/*` | Personal information, password/recovery, sessions, settings, join and legacy organization page; linked from Profile/security/workspace |
| `/screens/login/*`, `/screens/Onboarding/OnboardingScreen`, `/screens/Splash/SplashScreen` | Files are also routes because they reside under `app`; several are embedded by entry and have direct-route fallback behavior |
| `/screens/reminder/NewReminderScreen` | Obsolete explicit protected route; Save logs content and a hardcoded June 2026 date/time, then goes back. No storage save. No normal navigation consumer found. |
| `/modal` | Expo sample “This is a modal”; no normal product link found |

`components/hello-wave.tsx`, parallax/collapsible/themed sample components remain largely template leftovers. `placeholder` matches in live forms are input hints, not missing implementation. Searches for TODO/FIXME/HACK/TEMP/mock/not implemented/coming soon were inspected in context: mock usage is principally test infrastructure, while markdown deferrals often describe superseded stages. No evidence supports calling the main Team screen a placeholder today.

## 3. Git State

| Check | Observed result |
| --- | --- |
| Branch | `main` |
| HEAD | `96e78be Add organization, team and shared workspace features` |
| Initial tracked modifications / untracked files | None; clean working tree before report creation |
| Origin fetch/push | `https://github.com/Jothiprakash-07/Notiva.git` |
| Upstream | No upstream configured for `main`; `@{upstream}` comparison errors |
| Local cached `origin/main` comparison | `0 0` for `origin/main...HEAD`: no differing commits against cached remote ref |
| Actual remote freshness | UNKNOWN; no fetch/authentication/network Git operation performed |
| Sensitive tracked path | `git ls-files '*env*'` includes `backend/.env` despite ignore entry |
| Historical credential 403 | Not reproduced or investigated through login. Remote URL does not prove which GitHub credential Windows would use. Team-of-Arasfirma credential status is UNKNOWN. |

Last ten commits, newest first: `96e78be`, `51419d7`, `67a7072`, `6f2ef9e`, `fc9b468`, `f6df6c2`, `26a30ec`, `36635ff`, `e93a388`, `0e342ff`. These cover organization/shared workspace, session/conflict, grouped alarm, pickers, settings/sounds, analytics/profile, native alarms, history and item actions. No branch/reset/revert/commit/push performed. This report is the sole intended new repository file.

## 4. Completed Features

These are bounded implementation outcomes, category **I**, with no missing code identified within the stated boundary. They do not certify entire domains for release:

- Current normal/workspace tab sets and route-derived visibility are IMPLEMENTED and TESTED; no persistent global Team-mode flag exists.
- Registration creates an account without a session/token; password hashing, ID lookup with legacy email fallback, 15-minute JWT, hashed rotating refresh proof, proof-bound takeover and one mutable session slot are IMPLEMENTED and TESTED. Fresh login/logout/restore has historical Vivo evidence.
- Owner-only promotion/permission editing/demotion, canonical ten permission identifiers, immediate server-side permission enforcement and permission clearing on demotion are IMPLEMENTED, TESTED in frontend/current auth checks, and historically verified on Owner Vivo plus API identity.
- Personal API scopes every CRUD query to authenticated owner; revisions use atomic compare-and-increment, deleted identities cannot be silently reused, and deletion evidence is retained independently of payload retention. Current unit/HTTP checks pass.
- Personal recurrence supports all five requested frequencies with a master, virtual previews and history capped at 366. Current recurrence and 365-rollover sync tests pass.
- Shared type validation excludes Birthday; target expansion deduplicates recipients and validates active organization/team/user scope. Collective ANY is task-only; recurring completion is keyed by schedule revision and occurrence, with the master retained active. Source is implemented and frontend/calendar checks pass; current DB integration revalidation remains pending.
- Team backend supports unique active normalized names, multi-team membership, idempotent assignment/removal, archive and organization isolation. Historical Owner Vivo/API validation passes; current rendered UI passes.

### Auth/session feature-by-feature evidence

| Capability | Implementation / automated status | Physical status / remaining boundary |
| --- | --- | --- |
| Notiva ID, legacy email, registration, password hash | IMPLEMENTED; recovery/login/backend tests pass | Registration/Notiva login reported passed October 17; fresh login again October 28. Legacy email/password recovery not physically certified. |
| Device metadata/single active slot/takeover/revoked sessions | IMPLEMENTED; session suite and transport/UI pass | October 17 Vivo plus independent API identity passed; no second phone |
| 30-day inactivity | Refresh slides `expiresAt`; middleware checks actual expiry; TTL cleans slot | TESTED through clock/model fixtures, not a physical 30-day wait. Local offline restore is intentionally allowed. |
| Renewal/logout/restore | Coalesced refresh; SecureStore persistence; generation guards; local-first logout | October 28 fresh login, background/foreground and process restart restore passed; offline remote revocation necessarily waits for connectivity |
| Stale-login race | `pendingSignIn` guards late invalidation while persistence is pending; explicit logout still cancels | Regression passes; exact original incident attribution remains unproven, as report states |
| Secure persistence | Native SecureStore; web localStorage | Native session restoration observed; web XSS/security posture is not equivalent to SecureStore |
| Devices/Sessions | Own current slot only, no historical device ledger | October 17 screen passed; extreme long-label rendering remains limited evidence |
| Account isolation | Auth generation, scoped files/queues/shared cache and account-qualified alarm IDs | Automated passes; physical second-account leakage walkthrough remains pending |

The October 31 Team report's “fresh password sign-in not performed” is scoped to that run. It does not erase October 28's positive fresh-login evidence. Conversely October 28 does not validate every later account/navigation scenario.

### Personal items, offline/sync and recurrence

Reminder/Task/Event/Birthday share current create/detail/update/delete storage and API paths. Reminder/Task have explicit Done and optional completion note; Event status derives from its time interval; Birthday is annual display/scheduling behavior, not a task-completion obligation. Reschedule is an explicit Reminder/Task action; generic edit handles other supported schedule fields subject to read-only status rules.

`itemSyncQueue.ts` commits items/outbox/tombstones in one authoritative JSON snapshot, retains the previous valid backup and keeps an item-array mirror. Operations compact per item; delete/create/update priority and queued time determine transport order. Attempted creates retain original evidence so lost responses and subsequent deletion do not create ghosts. Retries persist bounded exponential deadlines; permanent errors and revision conflicts block that operation without starving unrelated work.

`itemSyncRuntime.ts` is foreground-only, triggered at startup, foreground, network recovery and every 30 seconds. Logout/revocation blocks transport without deleting personal files. `itemSyncService.ts` handles 409 with authoritative server content; Keep Mine explicitly adopts the reviewed revision, Use Server cancels obsolete alarms before replacement, and operation/generation guards reject stale choices. An authoritative deletion beats a pending edit; plain absence from GET does not delete local-only work. Deletion cursor boundary replay, tombstones and durable cancellation intent prevent resurrection and lost alarm cleanup.

Daily/Weekly/Weekdays/Monthly/Yearly use one modern master, not pre-generated future Mongo documents. Legacy occurrence compatibility remains. History is bounded; future cards are virtual/read-only. Current tests include current-day completion restrictions, month/year/leap/DST cases, edit/reschedule, repeat-none and delete behavior. A single occurrence deletion and whole-series deletion have different semantics; a retained hidden legacy anchor is compatibility state, not proof that all series deletion is broken.

Second-device restoration reconstructs server items with local notification handles discarded, preserves pending local revisions and retries alarm restoration after permission failure. This code is TESTED in independent simulated clients; full clean second-device plus actual OS delivery is NOT VERIFIED.

## 5. Partially Complete Features

| Feature | Evidence-backed gap | Canonical item |
| --- | --- | --- |
| Organization lifecycle frontend | Backend remove/self-leave/transfer/delete/regenerate/sharing-policy mutations exist, but current shared organization UI exposes details/members/requests/teams/roles only. No corresponding `organizationApi` wrappers/controls for these lifecycle mutations. | PW03 |
| Profile organization integration | Profile reads `user.organizationCode`; backend profile intentionally excludes normalized active organizations. Legacy leave sends no organizationId and clears metadata only, despite UI describing loss of shared access. Normalized membership remains unchanged. | PW04 |
| Registration organization input | Visible optional Organization Code is sent to `/register`; any nonempty code returns `JOIN_AFTER_REGISTRATION` before account creation. This is an actual client/server contract mismatch, not a missing backend route. | PW05 |
| Notification-history isolation | `notiva.notification.history.v1` is a global key. Reading/display/mark/clear lacks account scope; logout clears auth only. Titles/bodies can appear after another account signs in. Shared history is excluded from this store, which does not fix personal history. | PW02 |
| End-to-end completion coverage | Main code has broad tests, but the action-stack harness cannot load a newly imported Expo dependency, current DB integration cannot initialize, and native parity has not been freshly run. | PW06, PW07, PW16 |
| Shared operations offline | Recurring recipient responses have a durable queue; general create/edit/cancel and nonrecurring recipient actions do not have a full offline outbox. Current UI generally makes cached one-offs read-only and target edits explicitly require connectivity. | PW15 (scope extension) |

### Organization, permissions and teams

Creation UI has exactly organization name, email, mobile and address; no GST creation UI/payload/schema dependency was found. Backend retains name-only API compatibility and only validates all contact fields when any are supplied; UI imposes the four-field requirement. Mobile contact validation is weaker than personal-account mobile validation (nonempty/length rather than phone syntax). This is a policy/validation limitation, not evidence of injection.

Transactions serialize mutations through the organization document and reread authorization inside the transaction. A unique partial index allows at most one active Owner; the creation/transfer transaction and `ownerUserId` check establish existence/identity for normal API operations. This cannot protect against arbitrary manual database corruption. Owners cannot self-leave or be removed through normal member actions. Transfer demotes old Owner before promotion in the same transaction. Removed/left users lose team links/shared receipts; rejoining does not automatically restore old shared access. Multi-organization membership/list/switching is implemented.

Canonical permissions: `view_members`, `manage_members`, `manage_teams`, `assign_team_members`, `create_shared_items`, `edit_shared_items`, `view_reports`, `view_organization_settings`, `view_join_code`, `approve_join_requests`. All ten are fetched by the role editor. `view_members` is not a strict gate on the safe member directory: active members have baseline directory access. `view_reports` has no report endpoint/UI; `view_organization_settings` does not currently define a separate settings API. Do not describe these unused capability names as fully implemented reporting/settings features. Owner checks prevent Admin self-escalation and managing another Admin's role/permissions; demotion clears permissions while preserving membership.

Team create/edit/archive use `manage_teams`; assign/remove/bulk use `assign_team_members`. Active org membership is required for every target. Unique team/user links allow a user in multiple teams without duplicate links. Archive preserves history and revokes active links. Member self-assignment is denied. Cross-org paths are checked by both organization membership and organization-qualified team lookup. Member-team navigation supports self for Members and other members for Owner/Admin. Bulk assignment exists at API level, capped at 100 input IDs, with no dedicated bulk UI. Unarchive/team-specific roles are absent scope extensions, not regressions in archive/organization roles.

### Shared backend/frontend and completion

Targets can be whole organization, one/multiple teams, selected users or supported mixed definitions. Expansion snapshots active recipients, deduplicates overlap and caps a snapshot at 5,000. Owner has permissions; Admin create/edit permissions are independent; Member sharing is policy-gated and selected-employees-only. Member edits also require own employee-targeted item and enabled policy. Safe serializers omit recovery/contact credentials; recipient target counts do not reveal selected employee IDs to ordinary recipients. Creator/authorized manager can inspect recipient summaries/history.

Inbox/Created/Manage, create/edit, target picker, detail, cancellation, response/status and recent recurrence history are reachable through current Team workspace links. Caches are account+organization scoped, lists/details bounded, and known access denial evicts content/alarms rather than serving a privileged cached fallback. Creation journals a stable idempotency key; uncertain POST confirmation can be manually retried with the same content. This is not automatic general offline creation.

Individual task completion affects own receipt; a one-off task becomes globally complete only after all active recipients are complete. Collective ANY records global completion from the first accepted recipient; other recipients need not acquire fictitious personal completion records. Recurring responses validate exact occurrence keys, revision, grant eligibility and a 366-day replay window. Global completion applies to that date only; tomorrow remains pending and the series remains active. Event supports acknowledgement rather than attendance completion.

Target editing diffs the whole audience transactionally, preserves recipient/history rows, revokes removed users and can reactivate prior rows with eligibility boundaries. Overlap is deduplicated. Schedule changes increment scheduleRevision; target changes revision-guard audience edits. Added/readded users cannot complete inappropriate old slots. Frontend removes obsolete native handles/cache upon authoritative removal even if later reads fail. Remote devices learn removal/ANY completion/cancellation only when they sync; no push worker or background server-change delivery exists.

Shared recurrence has one master, fixed recipients, IANA timezone, five frequencies, 366 bounded actual histories, virtual recent missed states and future occurrence calculation. Snapshot teams are intentionally not dynamic: future team joiners are not automatically recipients. General historical per-recipient reporting is not a complete analytics product.

## 6. Missing Implementation

Required integration gaps: normalized lifecycle frontend (PW03), normalized Profile organization handling (PW04), registration/join contract correction (PW05), account-scoped personal notification history (PW02). These are **B: IMPLEMENTATION PARTIAL**, because corresponding domains already exist.

Actual absent capabilities, **A: IMPLEMENTATION MISSING**, are PW14 and PW15: organization/team reporting with a real `view_reports` consumer, a comprehensive audit-log product, and optional background shared-change delivery/general offline shared mutation queue. The latter are explicitly scope extensions; offline cached/read-only behavior is already deliberate. Their absence must be disclosed, but they need not block a release whose accepted scope excludes them.

No Google sign-in, SMS auth, destructive account-deletion API, full theme selector, user time-format selector, ALL/quorum completion, team unarchive or team-specific role system was found. These are not promised core requirements in this request; list them as unsupported, not as invented release blockers. Schema enum values `all`/`quorum` do not mean supported API behavior: creation explicitly accepts only ANY. Existing system-theme infrastructure does not provide a polished configurable dark theme across hardcoded light screens. Display helpers currently format 12-hour time.

## 7. Physical Validation Still Pending

No fresh device interactions were performed in this read-only audit. Historical screenshots/reports support only their stated observations.

| Vivo alarm scenario | Current classification / evidence |
| --- | --- |
| Actual Reminder main alarm | PARTIALLY VERIFIED: October 26 observed scheduled entry consumed and Android USAGE_ALARM audio-player start while backgrounded. Audible output and actual alarm screen were not confirmed. |
| Pre-alert notification/tap | NOT VERIFIED end-to-end physically; code and mocked/native historical tests exist |
| Background alarm | PARTIALLY VERIFIED by the same October 26 OS evidence; not full user-visible/audio acceptance |
| Lock screen / screen wake / unlock | NOT VERIFIED |
| App swiped from recents / ordinary process killed | NOT VERIFIED for full delivery/re-arm |
| Reboot restoration | NOT VERIFIED on physical OS receiver path; code/JVM restoration evidence only |
| Same-minute group, personal/shared mixed group | NOT VERIFIED for real grouping/card/audio/actions |
| Done, optional note/Skip Note/Cancel, Dismiss | NOT VERIFIED through native ringing UI/cold launch; current action-stack automated harness fails |
| Custom sounds, preview and vibration/silence | NOT VERIFIED as actual device output across current settings |
| Personal recurrence | NOT VERIFIED as repeated actual alarm deliveries for all rules |
| Shared recurrence | NOT VERIFIED as repeated actual alarm deliveries |
| Shared native automatic re-arm without JS/network/reopen | IMPLEMENTED; historical compiled parity/fire tests, NOT VERIFIED physically |
| Reschedule cleanup | Automated passes; actual AlarmManager old/new delivery validation pending |
| Delete/cancel cleanup | Historical personal remote deletion removed one native schedule (October 8). Shared cancellation/removal and subsequent non-delivery, all current recurring paths, remain pending. |

These cases belong to PW08. Force Stop is an expected platform restriction and is **not a product bug**. Normal process death/swiping away must be distinguished from Force Stop. Device shutdown, exact/full-screen permission, notification settings, alarm volume and vendor power restrictions are part of the physical acceptance setup.

PW09 covers a populated shared Reminder/Task/Event walkthrough: all target modes, individual/ANY responses, edits, target removal/readd, cancellation, offline recurring intent replay and recurrence turnover. Existing Inbox/Created empty-state navigation is insufficient.

PW10 covers Team entry → Organization contents; team/org nested Back and root Back; Home exit restoring normal nav; visual checks of Home/Reminders/Analytics/Profile; cold/deep-link entry; restore and logout/login without stale workspace state. Route-derived visibility and session-keyed navigator are TESTED, not physical certification.

PW13 covers actual recovery email delivery, OTP/reset/password-change on Vivo and resulting session invalidation. Registration/fresh login do not validate SMTP. PW17 covers personal CRUD/status/calendar/analytics/settings on populated current data; existing limited Reminder/session observations do not certify every type and setting.

## 8. Multi-Device Validation Still Pending

PW11: use a second actual installation/client with independent storage and real backend records. Single-active-session policy means simultaneous personal-account clients cannot both remain authenticated; explicitly take over and verify revocation while preserving the first device's pending data.

Required scenarios: clean restore of all four personal types and five recurring masters; no restored notification-handle reuse; zero duplicate items/alarms after restart/reconnect; actual recipient-device cancellation and target removal; shared individual versus ANY completion on separate recipients; account switching isolation; offline edit/delete/conflict resolution and remote tombstones; actual alarm restoration. Count comparison must include local files, server active/tombstoned rows and OS schedules.

October 17 auth, October 30 Admin/approval and October 31 Team validation used **one Vivo plus API identities**. October 8 deletion is a useful one-device+API physical result. `SECOND_DEVICE_RESTORE_VALIDATION.md` uses independent simulated Android clients and explicitly says no second phone/live-database validation. None establishes two-device UI/native-alarm completion.

## 9. Production / Deployment Work

PW01: assess tracked secret exposure, rotate affected credentials, remove secret material from tracking and plan history remediation with repository owners; do not mistake `.gitignore` for removal. No such changes were made here.

PW12: deploy a controlled HTTPS API and configure `EXPO_PUBLIC_API_URL` in the actual distributed build. Current fallback is LAN HTTP `192.168.1.239:5000`; server listens on all interfaces. Configure production SMTP and verify real recovery delivery, durable MongoDB, transactions/replica-set topology, indexes, monitoring, backups/restore, release signing/version identity and reproducible release bundle. The ignored generated Android `release` buildType currently uses debug signing; EAS credentials/build behavior still require inspection at release time and cannot be inferred from that local file alone. Expo Updates is disabled in the inspected generated manifest; do not assume a Metro-only JS change automatically reaches an installed standalone APK.

Historical deployment correction: October 26 standalone MongoDB blocked organization transactions; October 30 join report explicitly observed `rs0`/writable primary, and later live team mutations succeeded. **The old “administrator must enable replica set” blocker is superseded locally.** Current production topology was not queried; production correctness remains unverified. Current disposable test startup failures are a separate environment issue.

### Database/index audit

| Model | Constraints and indexes / implications |
| --- | --- |
| User | Sparse unique legacy email; sparse case-insensitive unique Notiva ID with `en` strength 2 collation. Startup creates replacements before dropping obsolete identity indexes. Pre-existing duplicates can block startup; no live production index inventory obtained. |
| Session | Unique userId slot and sessionId; expiresAt TTL 0. Explicit startup initialization. Auth checks expiry, so TTL lag does not authorize expired sessions. |
| Item | Unique ownerUserId/clientItemId; owner+updatedAt, owner+serverUpdatedAt, deletedAt and owner+deletedAt. Positive integer revision; conditional PATCH/DELETE. |
| DeletedItem | Unique owner/client/deletedAt lifecycle; owner/deletedAt feed index. Minimal metadata, intentionally no TTL. Tombstone expiry cannot be added safely without an offline-expiry policy. |
| Organization | Unique compatibility organizationCode, partial unique string joinCode; owner/status index; revision lock and explicit primary owner identity. |
| OrganizationMember | Unique org/user, partial unique org for active owner, user/status. At-most-one owner index plus transactional API invariants. |
| JoinRequest | Partial unique pending org/requester pair; org/status/requestedAt. Multiple historical decided requests remain valid. |
| Team | Partial unique active org/normalizedName; org/status/id. Archive permits future reuse of name without deleting history. |
| TeamMember | Unique team/user; org/user/status/team and org/team/status/id. Org relationship integrity is enforced by services/transactions, not a relational foreign key. |
| OrganizationItem | Org/status/update/id, org/creator/update/id; partial unique org/creator/clientRequestId. Master serverRevision/scheduleRevision and bounded history. |
| OrganizationItemTarget | Unique item/type/targetId; org/type/targetId. Inactive target rows retained for reactivation/history. |
| OrganizationItemRecipient | Unique item/user; org/user/accessStatus/update; org/item/accessStatus/status. Recipient revision and bounded history; no TTL. |

`server.js` initializes identity/session/org/item/archive indexes before listen. Organization initialization includes team/shared models. No schema definition proves indexes are actually deployed. No manual index change is inherently required for an empty healthy deployment because startup creates them; legacy duplicates/conflicts require a reviewed preflight/migration. PW18 covers legacy-unclaimed org mapping and imported data integrity; ownership must never be inferred just from knowing a join code. Cleanup scheduler removes soft-deleted item payloads after 15 days by default, archives before conditional removal, uses majority acknowledgement and retries; archival evidence remains indefinitely. No database was changed by the audit except disposable test fixtures attempted by existing safe tests.

Multi-instance rate limiting is not provided by the in-memory per-IP map. Edge/shared rate limiting and deployment-aware CORS/proxy policy require decisions in PW12. Unrestricted CORS is present; it is not evidence of authentication bypass by itself. No upload route or unrestricted file-upload subsystem was found.

## 10. Security Findings

| Severity | Finding / exact evidence | Impact and pending ID |
| --- | --- | --- |
| HIGH | `backend/.env` is tracked; key names include MONGO_URI, JWT_SECRET, SMTP_USER and SMTP_PASS. `.gitignore` does not untrack an existing file. | Credential disclosure risk; whether each credential is active/public is UNKNOWN. Rotate/assess before release, PW01 / P0. No secret values reproduced. |
| MEDIUM | `services/notificationHistory.ts`: one global key, unscoped `getNotificationHistory`, mark/clear, title/body persistence; notifications tab displays entries without owner filtering. | One local account can see another account's notification metadata. PW02 / P1. |
| MEDIUM | `services/apiConfig.ts`: HTTP LAN fallback, no release HTTPS requirement in current config. | Credentials and tokens can traverse plaintext if distributed unchanged. PW12 / P1. This is configuration risk, not a claim about an unseen production server. |
| LOW | `backend/controllers/recoveryController.js`: process-local IP buckets; `/register` has no rate-limit middleware. | Shared limiter/account-creation abuse protection requires deployment hardening; included in PW12. |
| INFORMATIONAL | `authenticate` accepts unbound legacy JWTs only when the user is not yet sessionEnforced; session-aware login persists enforcement. | Intentional compatibility window, not a demonstrated bypass. Decide legacy-token retirement during PW18/PW12 rollout. |
| INFORMATIONAL | Web auth uses localStorage; personal/shared data use plaintext app-sandbox JSON; Android notifications use public lockscreen visibility; native allowBackup is true with SecureStore exclusion rules. | These are actual storage/privacy policies, not demonstrated remote exploits. Review backup/lockscreen policy as part of PW12; SecureStore protects native auth, not all cached content. |

No evidence-backed CRITICAL finding or demonstrated remote auth/role/IDOR bypass was found. This is a code audit, not proof that vulnerabilities cannot exist. Owner/user/org scoping is explicit; roles in a JWT are not trusted for current organization authorization. Unknown-field filters, safe error serializers, hash-only refresh/OTP/reset proofs, bounded OTP attempts, revision guards and transaction locks are present. Controllers generally return generic failures instead of DB errors. No production token logging path was found in the inspected backend; native logs print a selected sound identifier, and the obsolete NewReminder screen logs reminder content (PW20).

## 11. Technical Debt

PW19: lint setup only ignores `dist/*`. Broad `eslint .` scans ignored `.build-tools` SDK code and yields irrelevant third-party errors; adding backend/scripts under Expo rules also yields false runtime implications (Node `Buffer`, SMTP destructuring and unnamed test components). Frontend source has seven real warnings: Profile refresh dependency, two duplicate imports, legacy organization dependencies, Sessions effect dependency and two unused itemStorage bindings. They are warnings, not proof the refresh actions fail.

PW20: retire or clearly isolate sample modal, log-only old NewReminder route, unused template components and duplicate route representations. Legacy `dailySeries` naming spans all frequencies and generated shared calendar adapters require `--check` after intentional calendar updates. `utils/itemAnalytics.ts` has an obsolete comment claiming no completedAt/history although both now exist. Some tests/log strings still describe pre-extension constraints, while current recurrence/target suites test the extensions. Do not confuse stale labels with an absent implementation.

PW21: notification setting copy says existing schedules are unchanged, but native `setPreAlertSettings` re-arms stored pre-alerts when settings change. Clarify copy to match observed settings semantics. Terms & Privacy Policy text in registration has no linked policy action. Theme/time-format selectors and account deletion are unsupported rather than fake working buttons. Normal screens use light styles despite system theme infrastructure; dark-mode polish is not complete.

PW22: configure `main` upstream and reconcile authorized GitHub credential context in a future explicitly scoped repository operation. Current clean tree and cached origin equality do not prove the old 403 is fixed.

## 12. Test Health

### Current executions

| Command / scope | Current result | Classification |
| --- | --- | --- |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false` | Exit 0; no diagnostics | PASS |
| Frontend-source ESLint on app/components/contexts/hooks/services/utils/types/constants, no cache | 0 errors, 7 warnings | PASS with warnings |
| ESLint including plugins/scripts/shared/backend | 29 errors, 29 warnings | TEST/CONFIGURATION FAILURE; Expo rules applied to Node/backend/test files; not 29 proven product bugs |
| Broad `eslint . --no-cache` | Exit 1, enormous SDK/toolchain diagnostics | TEST/CONFIGURATION FAILURE; unsuitable inventory scope, not a product failure count |
| `node --test tests/*.test.js` in backend | 116 reported tests: 110 pass, 5 fail, 1 cancelled, 0 skipped, 0 todo | ENVIRONMENT FAILURE for DB parents; cancellation also exposes fragile fixture teardown |
| Backend rerun `--test-concurrency=1` outside sandbox | Same 110/5/1/0 counts, exit 1 | Not fixed by serial execution or sandbox escape |
| 40 JavaScript suites, each with 120s bound | 38 pass, 2 fail, zero intentionally skipped within runner | One TEST HARNESS FAILURE and one ENVIRONMENT FAILURE |
| `node scripts/build-shared-calendar.cjs --check` | Exit 0 | PASS; checked without regeneration |
| `git diff --check` | Exit 0 | PASS before documentation addition |

Backend failures: organizations, sharedItems, sharedRecurrence integration parent, sharedTargets and teams all fail “isolated/test MongoDB must start.” organizationCreation is cancelled with a pending-promise/event-loop error. Thus 6 database fixture groups did not establish current integration success. Shared canonical calendar test and non-DB auth/item/profile/recovery/session checks pass. Disk was only about 25 MiB free; the fixture logs do not establish the exact database startup cause. Do not bypass resource safety with lower production disk thresholds. No existing server database was targeted by these test suites.

JavaScript failures:

1. `test-action-stack.cjs`: ENOENT opening `services/expo-notifications.ts` through its custom VM loader after NativeAlarmCompletion imports sharedAlarms. Missing Expo module mock/resolution is **TEST HARNESS FAILURE**, not evidence production Expo cannot resolve expo-notifications. Native Done/modal acceptance remains uncovered by this run.
2. `test-offline-mongo.cjs`: disposable MongoDB failed to start: **ENVIRONMENT FAILURE**. Its mocked stress/queue peers pass. Backend outside-sandbox rerun already reproduced analogous startup failure; this does not prove live Mongo correctness.

No executed test failure was established as a **PRODUCT FAILURE** during this audit. The source contract/privacy findings in sections 5/10 still require fixes; passing tests do not negate them.

### Complete frontend script inventory

All entries below are `scripts/<name>.cjs`.

| Group | Files and current outcome |
| --- | --- |
| Auth/onboarding | `test-login`, `test-onboarding`, `test-profile-session`, `test-session-renewal`, `test-recovery-auth`: PASS |
| Organization/team | `test-organization-create-ui`, `test-organization-create-session`, `test-organization-join-ui`, `test-admin-permissions-ui`, `test-team-ui`, `test-workspace-navigation`, `test-leave-organization`: PASS |
| Shared | `test-shared-items` (30 checks), `test-shared-ui` (22 rendered checks), `test-shared-targets` (8), `test-shared-recurrence` (15): PASS |
| Personal/sync/conflicts | `test-reminders`, `test-reminder-date-filter`, `test-item-sync` (38), `test-item-conflicts`, `test-item-delete-sync`, `test-item-deletion-feed` (12), `test-conflict-resolution`, `test-conflict-ui`, `test-device-restore`, `test-offline-stress`: PASS |
| Recurrence | `test-daily-recurrence`, `test-weekly-recurrence`, `test-weekdays-recurrence`, `test-master-recurrence` (904 assertions), `test-master-sync` (365 rollover/reconnect scenarios), `test-recurrence-preview-ui`: PASS |
| Settings/analytics/native contracts | `test-profile-preferences`, `test-create-analytics`, `test-status-bar`, `test-native-alarms`, `test-pre-alerts`, `test-notification-history`: PASS |
| Current failures | `test-action-stack`: harness failure; `test-offline-mongo`: environment failure |
| Not rerun | `test-daily-native`, `test-shared-native`: require compiled production classes/JDK/cached dependencies; shared-native writes generated harness files under `.shared-native-test`. Not run to preserve the one-new-document/read-only scope and avoid toolchain/disk changes. |

The 38 passing suites contain heterogeneous assertions/logging rather than a unified TAP count; do not add 904 assertions to 365 scenarios and call the sum “tests.” `test-reminders` is **currently PASS**: the older report describing its burst-notification expectation failure is superseded by the current script. The October 17 item-sync weekday failure is also superseded: current script has controlled date cases and passes 38 checks.

Backend test inventory: `deletedItemCleanup.test.js`, `itemDeletions.test.js`, `items.test.js`, `profile.test.js`, `recovery.test.js`, `sessions.test.js` use controlled doubles/real local HTTP as appropriate; `organizationCreation.test.js`, `organizations.test.js`, `teams.test.js`, `sharedItems.test.js`, `sharedTargets.test.js`, and sharedRecurrence's integration parent need disposable real MongoDB replica sets. `sessionDouble.js` and `teamFixture.js` are support harnesses, not standalone suites. Tests validate role/race/transaction behavior broadly but doubles do not prove live index or concurrent production Mongo behavior.

Other scripts: `build-shared-calendar.cjs --check` is generated-source verification (PASS); default generation writes files and was not run. `test-daily-native.cjs` also hosts Daily/Weekly/Weekdays/NativePreAlert Java regression programs. `SharedAlarmRegression.java` is the shared compiled Kotlin/OS-double runner. `native-device/PreAlertDeviceTest.kt` plus `native-device.init.gradle` require Android/device instrumentation. `validate-device-deletion.cjs` operates a connected debuggable device and can create/delete marked fixtures: NOT RUN. `backend/scripts/validateItemCleanup.js` and `validateDeletionFeed.js` target uniquely named local test databases and perform fixture cleanup: NOT RUN against the local service during this audit. `backend/{final-physical-fixture,admin-permission-physical,team-physical-validation}.mjs` are credential/session/live mutation helpers, not safe unit suites: NOT RUN. `scripts/reset-project.js` is a destructive template utility: NOT RUN.

There is overlap between service, rendered UI, recurrence, conflict and native-contract suites; overlap is intentional layered coverage. JavaScript contract tests do not execute Android services. No CI test orchestration beyond package scripts was found; root package has lint/start/build-launch scripts but no consolidated regression command. Historical counts 104/239/263 describe older run scopes, not today's results.

## 13. Native / APK Status

**Native changed during audit: NO. APK rebuilt during audit: NO. Native code changed since latest validated APK: UNKNOWN. APK rebuild currently required: UNKNOWN for the installed Vivo client; YES to produce a current signed standalone release artifact.**

All seven generated Kotlin files match their plugin sources byte-for-byte. SharedAlarmRecurrence exists in source and compiled class output. Local debug APK exists at `android/app/build/outputs/apk/debug/app-debug.apk`, size 224,473,216 bytes, modified October 22 at 16:35 local; compiled SharedAlarmRecurrence class modified October 22 at 16:32. Source timestamps are consistent with that build, but timestamps are not a source-to-APK provenance hash. Generated Android is ignored by Git and no exact installed APK hash/source manifest was verified. October 26 mentions an installed update, but does not certify shared recurring delivery. Later TS UI fixes require JS delivery; they do not by themselves establish a new native rebuild requirement for an already compatible dev client.

Native architecture confirmed in current source:

- Plugin adds exact/full-screen/foreground-media/wakelock/vibration/boot/notification permissions, non-exported alarm Activity/Service/receivers, package registration and raw sound copying.
- AlarmStore persists JSON in SharedPreferences, uses exact `setAlarmClock`, stable account-qualified IDs and independent main/pre-alert PendingIntents; channels separate silent foreground ringing control from normal pre-alert notifications.
- Fire snapshots same-minute account groups and re-arms recurring shared members **before** starting foreground service. Shared metadata includes timezone, anchor/effectiveFrom/notBefore, schedule revision and occurrence key. SharedAlarmRecurrence performs native calendar calculations without JavaScript/network.
- AlarmService owns one player/foreground card and vibration, handles groups and ten-minute timeout. AlarmAudio owns/releases playback and chooses system or bundled sound. AlarmPreview is foreground-only and yields to actual alarms.
- Done durably records an intent and stops current ringing; personal completion awaits optional note confirmation in JS. Shared Done opens shared detail for explicit server-aware action; it is not an automatic collective completion. Dismiss removes ringing, not completion or next series schedule.
- Receiver rejects stale shared occurrence fragments; cancel removes main/pre pair, persisted schedule and associated ringing source. Restore handles boot/package/time/timezone/exact-permission broadcasts; no direct-boot storage was added. Reboot restores next valid future alarm rather than replaying every missed one.
- Shared native re-arm has no JS/network/reopen dependency after a valid schedule has been synchronized; remote revocation still needs sync. Android Force Stop remains outside the guarantee.

Historical 1,320 JS/Kotlin parity cases are credible supporting evidence: current script generates 440 fixtures across five series zones/frequencies/edge dates and Java runner runs under three host zones. This audit confirmed source/harness presence, **did not freshly execute or recompile those 1,320 cases**. PW16 requires current toolchain rerun and build provenance; PW08 requires real Vivo outcomes. September build failure is superseded by October 22 successful build evidence, but no production build success is inferred.

## 14. Master Completion Matrix

Cell vocabulary: COMPLETE, PARTIAL, PENDING, NOT IMPLEMENTED, NOT APPLICABLE. COMPLETE in Implementation means the named core code exists; production/physical columns independently limit that claim. Evidence paths are repository-relative.

| Area | Implementation | Automated Tests | Physical Validation | Production Readiness | Pending Work | Priority | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Auth | PARTIAL | COMPLETE | PARTIAL | PENDING | Registration code mismatch; recovery device/SMTP; rollout | P1 | authController, AuthContext; PW05/12/13 |
| Sessions | COMPLETE | COMPLETE | PARTIAL | PENDING | Two installations, production indexes/config | P1 | sessions.js; AUTH_SESSION_LIVE_VALIDATION, SESSION_LOGIN_FIX_REPORT; PW11/12 |
| Personal Reminder | COMPLETE | PARTIAL | PARTIAL | PENDING | Done harness and native acceptance | P1 | itemStorage, notificationService; PW07/08/17 |
| Personal Task | COMPLETE | PARTIAL | PENDING | PENDING | Native/modal and full physical CRUD | P1 | itemStorage, itemStatus; PW07/08/17 |
| Personal Event | COMPLETE | COMPLETE | PENDING | PENDING | Physical schedule/status/edit acceptance | P2 | create/[type], itemStatus; PW17 |
| Birthday | COMPLETE | COMPLETE | PENDING | PENDING | Physical annual alert/calendar acceptance | P2 | notificationService, itemAnalytics; PW17 |
| Recurrence | COMPLETE | COMPLETE | PENDING | PENDING | Physical rollover/delivery; compiled native rerun | P1 | dailyRecurrence, shared calendar; PW08/16 |
| Offline Sync | COMPLETE | PARTIAL | PARTIAL | PENDING | Live isolated Mongo rerun; physical stress | P1 | itemSync*, OFFLINE_STRESS; PW06/11 |
| Conflict Resolution | COMPLETE | COMPLETE | PENDING | PENDING | Physical Keep Mine/Server under real takeover | P1 | sync-conflict, resolveItemConflict; PW11 |
| Second Device Restore | COMPLETE | COMPLETE | PENDING | PENDING | Clean real second installation and alarm restore | P1 | test-device-restore, SECOND_DEVICE_RESTORE; PW11 |
| Native Alarm | COMPLETE | PARTIAL | PARTIAL | PENDING | Full device alarm matrix; provenance | P1 | plugins/native-alarm; PW08/16 |
| Organization | PARTIAL | PARTIAL | PARTIAL | PENDING | Lifecycle frontend; normalized Profile | P1 | organizations.js, organization.tsx; PW03/04/06 |
| Join Requests | COMPLETE | PARTIAL | PARTIAL | PENDING | DB rerun; rejected/second-client physical cases | P1 | JoinRequest, join UI, approval report; PW06/09/11 |
| Admin Permissions | COMPLETE | PARTIAL | PARTIAL | PENDING | DB rerun; deployment; unused report/settings scope disclosed | P1 | organizationPermissions, member-role; PW06/12 |
| Teams | COMPLETE | PARTIAL | PARTIAL | PENDING | Current DB rerun and workspace Back acceptance | P1 | teams.js, teams.tsx, TEAM_MEMBER_PHYSICAL; PW06/10 |
| Team Workspace Navigation | COMPLETE | COMPLETE | PARTIAL | PENDING | Organization/Home/Back/logout/visual/deep links | P1 | tabs layout, TEAM_WORKSPACE_NAVIGATION; PW10 |
| Shared Reminder | COMPLETE | PARTIAL | PENDING | PENDING | Populated workflow/alarm and DB rerun | P1 | sharedItems, shared detail; PW06/08/09 |
| Shared Task | COMPLETE | PARTIAL | PENDING | PENDING | Individual/ANY cross-recipient walkthrough | P1 | sharedItems/sharedRecurrence; PW06/09/11 |
| Shared Event | COMPLETE | PARTIAL | PENDING | PENDING | Acknowledgement/status/device validation | P1 | shared create/detail; PW06/09 |
| Shared Targeting | COMPLETE | PARTIAL | PENDING | PENDING | All target modes on live recipients | P1 | expandTargets, TargetPicker; PW06/09/11 |
| Shared Completion | COMPLETE | PARTIAL | PENDING | PENDING | Per-occurrence and multi-recipient validation | P1 | actOnSharedRecipient/actOnRecurringRecipient; PW06/09/11 |
| Shared Target Editing | COMPLETE | PARTIAL | PENDING | PENDING | Add/remove/readd cleanup on recipient device | P1 | reconcileTargets, shared targets tests; PW06/09/11 |
| Shared Recurrence | COMPLETE | PARTIAL | PENDING | PENDING | Current DB and real rollover/offline replay | P1 | shared/recurrence, sharedWorkspace; PW06/09 |
| Shared Native Re-arm | COMPLETE | PARTIAL | PENDING | PENDING | Native rerun, physical no-reopen deliveries | P1 | AlarmStore.fire, SharedAlarmRecurrence; PW08/16 |
| Analytics | PARTIAL | COMPLETE | PENDING | PENDING | Personal physical acceptance; org/team reports absent | P2 | itemAnalytics, analytics tab; PW14/17 |
| Profile/Settings | PARTIAL | COMPLETE | PARTIAL | PENDING | Legacy org integration/privacy/copy; device preferences | P1 | profile, appSettings, notificationHistory; PW02/04/17/21 |
| Security | PARTIAL | PARTIAL | PARTIAL | PENDING | Tracked secrets, history isolation, HTTPS/deployment | P0 | Git env tracking, auth/history/config; PW01/02/12 |
| Database | COMPLETE | PARTIAL | PARTIAL | PENDING | DB tests/resources, production indexes/migration | P1 | models, index startup; PW06/12/18 |
| Deployment | PARTIAL | PENDING | PENDING | PENDING | HTTPS, secrets, SMTP, signing, provenance, operations | P1 | apiConfig, EAS, native build config; PW01/12/16 |
| Git/repository state | PARTIAL | NOT APPLICABLE | NOT APPLICABLE | PENDING | Secret tracking; no upstream; remote freshness unknown | P0 | git status/log/remote/ls-files; PW01/22 |

### Analytics and settings limits

Personal Analytics is real local data from account-selected item storage, not mocked backend metrics: total/type counts, completed/pending/missed/cancelled, actionable completion percentage and weekly completion activity, filtered by week/month/all, type and category. It expands stored occurrence history, excludes previews/future active slots, derives Event completion from time and uses completedAt/updatedAt fallback. Week start is persisted Sunday/Monday. “All Time” is limited by available local/server bounded history, not an unlimited immutable event ledger. Birthday contributes to totals/type counts, not actionable completion denominator. No separate shared/org/team dashboard or reports endpoint exists. `view_reports` alone provides no reporting implementation.

Profile edit, ID editing/availability, optional recovery verification, change password, sessions, logout, sound selection/preview, pre-alert/vibration and week-start preferences are connected implementations. Device-wide preferences can intentionally be global; personal notification content is a different privacy boundary. No supported user theme/time-format/account-delete control was found. Loading/error/read-only/permission states exist across shared screens; obsolete/sample routes are addressed separately.

### Backend route matrix

Prefixes: **A**=`/api/auth`, **O**=`/api/organizations`, **I**=`/api/items`, **o**=`/:organizationId`, **s**=`/shared-items/:itemId`, **t**=`/teams/:teamId`. Auth: Public, Bearer (current user/session), or Refresh proof. Tests: AUTH=profile/recovery/session, ITEM=item/deletion/cleanup, ORG=organization/creation, TEAM=teams, SHARED=sharedItems, REC=sharedRecurrence, TARGET=sharedTargets. ORG/TEAM/SHARED/REC-integration/TARGET are current environment-blocked, though historical passes exist. Status IMPLEMENTED is not a claim tests passed today.

| Method | Path | Auth | Role/permission | Frontend consumer | Test coverage | Status |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/` | Public | None | Operational health | Manual/fixture health | IMPLEMENTED |
| POST | A`/register` | Public | Valid account input; org code rejected | UserRegister | AUTH/frontend | IMPLEMENTED; PW05 mismatch |
| POST | A`/login` | Public + rate limit | Password + device UUID | Login | AUTH/frontend | IMPLEMENTED |
| POST | A`/replace-session` | Public proof + rate limit | Bound one-use transfer | Login takeover | AUTH/frontend | IMPLEMENTED |
| POST | A`/refresh` | Refresh proof + rate limit | Own unrevoked slot | sessionTransport | AUTH/frontend | IMPLEMENTED |
| POST | A`/logout` | Refresh proof or Bearer | Own current slot | sessionTransport | AUTH/frontend | IMPLEMENTED |
| GET | A`/sessions` | Bearer | Self | Sessions/AuthProvider validation | AUTH/frontend | IMPLEMENTED |
| DELETE | A`/sessions/:sessionId` | Bearer | Own current session only | Sessions | AUTH/frontend | IMPLEMENTED |
| GET | A`/profile` | Bearer | Self | profileService | AUTH/frontend | IMPLEMENTED; legacy org projection |
| PATCH | A`/profile` | Bearer | Self allowlisted fields | EditProfile | AUTH/frontend | IMPLEMENTED |
| PATCH | A`/change-password` | Bearer | Current-password proof | ChangePassword | AUTH/frontend | IMPLEMENTED |
| POST | A`/join-organization` | Bearer | Pending request alias | Legacy wrapper, current Join uses O | AUTH/ORG | IMPLEMENTED compatibility |
| POST | A`/leave-organization` | Bearer | Self metadata, or normalized ID | Legacy Profile Organization | AUTH/frontend | IMPLEMENTED; PW04 mismatch |
| POST | A`/organization-register` | Bearer | Becomes new Owner | Compatibility; current create uses O | ORG/AUTH | IMPLEMENTED alias |
| POST | A`/notiva-id/suggestion` | Public + rate limit | Safe suggestion | Registration/identity service | AUTH/frontend | IMPLEMENTED |
| GET | A`/registration/notiva-id/availability` | Public + rate limit | Safe availability only | Registration hook | AUTH/frontend | IMPLEMENTED |
| GET | A`/notiva-id/availability` | Bearer + rate limit | Self excluded | IdentitySettings | AUTH/frontend | IMPLEMENTED |
| POST | A`/set-notiva-id` | Bearer | Self | IdentitySettings | AUTH/frontend | IMPLEMENTED |
| POST | A`/send-recovery-email-otp` | Bearer + rate limit | Own stored email | IdentitySettings | AUTH/frontend; SMTP mocked | IMPLEMENTED |
| POST | A`/verify-recovery-email` | Bearer + rate limit | Own OTP | IdentitySettings | AUTH/frontend | IMPLEMENTED |
| POST | A`/forgot-password` | Public + rate limit | Generic response | ForgotPassword | AUTH/frontend; SMTP mocked | IMPLEMENTED |
| POST | A`/verify-reset-otp` | Public + rate limit | Stored account OTP | ForgotPassword | AUTH/frontend | IMPLEMENTED |
| POST | A`/reset-password` | Public + rate limit | Expiring single-use reset proof | ForgotPassword | AUTH/frontend | IMPLEMENTED |
| POST | I | Bearer | Authenticated owner | itemSyncService | ITEM/frontend | IMPLEMENTED |
| GET | I | Bearer | Owner scope | itemSyncService | ITEM/frontend | IMPLEMENTED, unpaginated |
| GET | I`/deletions` | Bearer | Owner scope | itemSyncService | ITEM/frontend | IMPLEMENTED |
| GET | I`/:clientItemId` | Bearer | Owner scope | Sync create recovery | ITEM/frontend | IMPLEMENTED |
| PATCH | I`/:clientItemId` | Bearer | Owner + expectedRevision | itemSyncService | ITEM/frontend | IMPLEMENTED |
| DELETE | I`/:clientItemId` | Bearer | Owner + expectedRevision | itemSyncService | ITEM/frontend | IMPLEMENTED |
| POST | O | Bearer | Creator becomes Owner | OrganizationRegister/shared wrapper | ORG/frontend | IMPLEMENTED |
| GET | O | Bearer | Own active memberships | organizationApi/workspace | ORG/frontend | IMPLEMENTED |
| GET | O`/permission-options` | Bearer | Canonical public-to-authenticated list | member-role | ORG/frontend | IMPLEMENTED |
| POST | O`/join-request` | Bearer | Valid join code | JoinOrganization | ORG/frontend | IMPLEMENTED |
| GET | O`/join-requests/mine` | Bearer | Requester only | JoinOrganization | ORG/frontend | IMPLEMENTED |
| GET | O+o | Bearer | Active org membership | organizationApi/detail | ORG/frontend | IMPLEMENTED |
| GET | O+o`/join-code` | Bearer | view_join_code/Owner | No dedicated wrapper; summary exposes allowed code | ORG | IMPLEMENTED API-only |
| GET | O+o`/members` | Bearer | Safe directory to active members | Organization/targets/Teams | ORG/frontend | IMPLEMENTED; view_members not exclusive gate |
| GET | O+o`/join-requests` | Bearer | approve_join_requests/Owner | Organization | ORG/frontend | IMPLEMENTED |
| POST | O+o`/join-requests/:requestId/approve` | Bearer | approve_join_requests/Owner | Organization | ORG/frontend | IMPLEMENTED |
| POST | O+o`/join-requests/:requestId/reject` | Bearer | approve_join_requests/Owner | Organization | ORG/frontend | IMPLEMENTED |
| PATCH | O+o`/members/:userId/role` | Bearer | Owner | member-role | ORG/frontend | IMPLEMENTED |
| PATCH | O+o`/members/:userId/permissions` | Bearer | Owner | member-role | ORG/frontend | IMPLEMENTED |
| DELETE | O+o`/members/:userId` | Bearer | manage_members; Admin target Owner-only | None | ORG | API implemented; UI MISSING PW03 |
| POST | O+o`/leave` | Bearer | Self non-Owner | None | ORG | API implemented; UI MISSING PW03 |
| POST | O+o`/transfer-ownership` | Bearer | Owner | None | ORG | API implemented; UI MISSING PW03 |
| POST | O+o`/regenerate-join-code` | Bearer | Owner | None | ORG | API implemented; UI MISSING PW03 |
| DELETE | O+o | Bearer | Owner | None | ORG | API implemented; UI MISSING PW03 |
| PATCH | O+o`/sharing-policy` | Bearer | Owner | None | SHARED | API implemented; UI MISSING PW03 |
| POST | O+o`/teams` | Bearer | manage_teams/Owner | Teams | TEAM/frontend | IMPLEMENTED |
| GET | O+o`/teams` | Bearer | Active member | Teams/targets | TEAM/frontend | IMPLEMENTED |
| GET | O+o+t | Bearer | Active member | No dedicated detail wrapper; list/local selection | TEAM | IMPLEMENTED API-only |
| PATCH | O+o+t | Bearer | manage_teams/Owner | Teams | TEAM/frontend | IMPLEMENTED |
| DELETE | O+o+t | Bearer | manage_teams/Owner | Teams archive | TEAM/frontend | IMPLEMENTED |
| POST | O+o+t`/members` | Bearer | assign_team_members/Owner | Teams | TEAM/frontend | IMPLEMENTED |
| POST | O+o+t`/members/bulk` | Bearer | assign_team_members/Owner | None (single assignment UI) | TEAM | IMPLEMENTED API-only |
| GET | O+o+t`/members` | Bearer | Active member | Teams | TEAM/frontend | IMPLEMENTED |
| DELETE | O+o+t`/members/:userId` | Bearer | assign_team_members/Owner | Teams | TEAM/frontend | IMPLEMENTED |
| GET | O+o`/members/:userId/teams` | Bearer | Self or Owner/Admin | Member teams | TEAM/frontend | IMPLEMENTED |
| POST | O+o`/shared-items` | Bearer | create_shared_items/Owner or permitted Member | Shared create | SHARED/REC/frontend | IMPLEMENTED |
| GET | O+o`/shared-items` | Bearer | edit_shared_items/Owner | Manage list | SHARED/frontend | IMPLEMENTED |
| GET | O+o`/shared-items/inbox` | Bearer | Own active receipts | Inbox/runtime | SHARED/REC/frontend | IMPLEMENTED |
| GET | O+o`/shared-items/created-by-me` | Bearer | Own creation | Created | SHARED/frontend | IMPLEMENTED |
| GET | O+o+s | Bearer | Active receipt or creator/manager | Detail/edit/cache | SHARED/REC/frontend | IMPLEMENTED |
| GET | O+o+s`/recipients` | Bearer | Creator or edit_shared_items/Owner | Detail summaries | SHARED/REC/frontend | IMPLEMENTED |
| GET | O+o+s`/history` | Bearer | Same detail access; own vs master history | No dedicated wrapper; embedded history used | REC | IMPLEMENTED API-only |
| PATCH | O+o+s | Bearer | Edit permission/allowed Member creator + revision | Shared edit/targets | SHARED/REC/TARGET/frontend | IMPLEMENTED |
| POST | O+o+s`/cancel` | Bearer | Same management + revision, idempotent cancel | Shared detail | SHARED/REC/frontend | IMPLEMENTED |
| POST | O+o+s`/acknowledge` | Bearer | Own active receipt + revision/key | Detail/offline recurring queue | SHARED/REC/frontend | IMPLEMENTED |
| POST | O+o+s`/complete` | Bearer | Own active receipt; Event excluded | Detail/offline recurring queue | SHARED/REC/frontend | IMPLEMENTED |

No inconsistent `/v1` versus `/v2` URL scheme found; APIs use `/api/*`. No frontend request to a nonexistent backend path was confirmed. Real mismatches are payload/semantic mismatches above. API-only routes are not inherently defective; lifecycle UI absence is a user-visible gap. Personal GET/deletion feed are unpaginated; shared pages use offset pagination with client dedup/missing-detail safety and a 100,000 offset ceiling. Large-account/organization scalability requires production load assessment, not a claim of present data loss. Full immutable audit event logging is absent: current actor/time/status/history fields provide bounded or last-state evidence.

### Existing report reconciliation

Current source/current test results take precedence over every entry below.

| Report | Reconciliation |
| --- | --- |
| AUTH_SESSION_REPORT.md | Still accurate core design; validation-only/no-live limitations partly superseded by October 17/28; old test counts not current |
| AUTH_SESSION_LIVE_VALIDATION.md | Validation-only; credible one-Vivo+API scope; old date-sensitive item-sync failure superseded by passing current controlled cases |
| SESSION_LOGIN_FIX_REPORT.md | Still accurate guard and October 28 fresh login/restore evidence; exact cause of original physical incident remains unproven |
| ITEM_SYNC_DATE_REGRESSION_REPORT.md | Still supported by current controlled-clock sync regressions; not a physical all-date certification |
| ITEM_CONCURRENCY_REPORT.md | Core revision/race architecture supported; later conflict-choice and restore work extend it; historical test counts superseded |
| SECOND_DEVICE_RESTORE_VALIDATION.md | Still accurate automation-only two-client evidence; real second device remains pending |
| ITEM_CONFLICT_RESOLUTION_REPORT.md | Source/current conflict tests support implementation; physical choice walkthrough remains pending |
| OFFLINE_STRESS_RECOVERY_REPORT.md | Mock stress remains current/pass; live Mongo claim cannot be freshly repeated in present environment |
| backend/ORGANIZATION_FOUNDATION.md | Backend design retained; Team/shared/UI deferrals partly superseded; lifecycle UI still incomplete and legacy migration remains pending |
| backend/TEAM_FOUNDATION.md | Team design retained; shared delivery/switcher deferrals superseded; unarchive/team roles/full audit UI remain unsupported |
| backend/SHARED_ITEM_FOUNDATION.md | Partially superseded: recurrence and target editing are implemented now; ALL/quorum/general offline writes still absent |
| SHARED_FRONTEND_FOUNDATION.md | Partially superseded: Team management, recurrence, targets and native re-arm were added. Old fixed-target/nonrecurrence/no-management claims are historical. |
| SHARED_RECURRENCE_FOUNDATION.md | Core design accurate; stopped-app re-arm limitation, target-fixed claim and no-native-rebuild conclusion superseded by follow-ups |
| SHARED_RECURRING_ALARM_REARM_REPORT.md | Current source confirms native implementation and historical compiled test structure; no physical certification. Its compatible APK prerequisite remains. |
| SHARED_TARGET_EDITING_REPORT.md | Still accurate audience diff/revision/history/cleanup behavior; physical validation remains pending |
| FINAL_PHYSICAL_VALIDATION.md | Validation-only, partially superseded: October 26 create/management/standalone DB blockers closed by later work. Its unresolved shared/alarm cases remain open. |
| ORGANIZATION_CREATE_VIVO_VALIDATION.md | Earlier creation validation; cleanup/contact metadata follow-up supersedes stale-process/field limitations |
| ORGANIZATION_CREATE_CLEANUP_VALIDATION.md | Current four-field/no-GST UI/backend evidence aligns; only create was physically covered |
| ORGANIZATION_JOIN_APPROVAL_VALIDATION.md | Current Join/requests/member UI aligns; Owner approval physically checked, second identity API; regeneration/deletion not covered |
| ADMIN_PERMISSION_PHYSICAL_VALIDATION.md | Still accurate hybrid evidence; not proof all ten names have consumers or second-phone UI coverage |
| TEAM_MEMBER_PHYSICAL_VALIDATION.md | Still accurate Owner Vivo/API validation; its run-specific lack of fresh login does not negate October 28. Current DB rerun environment is now unhealthy. |
| TEAM_WORKSPACE_NAVIGATION_REPORT.md | Still accurate source and explicitly incomplete physical scope; no later report found closing Organization/Home/Back/logout/visual gaps |
| ANDROID_ALARM_VALIDATION.md | September build failure/old test-reminders failure superseded by October build/current tests; physical pending cases mostly remain |
| ANDROID_NOTIFICATION_TESTING.md, NOTIFICATION_TESTING.md | Manual test guidance, not acceptance evidence; older notification architecture must be read alongside current native pre-alert/re-arm implementation |
| NOTIFICATION_HISTORY.md | Device history behavior exists, but global account key is a current privacy gap; not complete account-isolation evidence |
| CREATE_ANALYTICS_REPORT.md | Real personal analytics retained and current tests pass; history handling extended later; no shared/org reports implied |
| LOCAL_FIRST_SYNC.md | Core architecture retained; later deletion/conflict/restore/master work supersedes initial limitations |
| RECURRING_SERIES_REPORT.md, WEEKLY_IMPLEMENTATION.md, WEEKDAYS_STATUS_BAR_REPORT.md | Personal series/calendar/status-bar code/tests remain; later common-master/shared/native work extends earlier descriptions |
| RUNTIME_FIX_REPORT.md | Historical fixes/supporting evidence; not independent current device acceptance |
| backend/AUTH_MIGRATION.md | Legacy identity/index/recovery compatibility still relevant; production/live SMTP migration proof still required |
| backend/ITEM_API.md, ITEM_DELETION_FEED.md, ITEM_RETENTION.md | Current ownership/revision/deletion/retention source aligns; production index/job verification outstanding |
| backend/DELETION_VALIDATION.md | Historical one-Vivo+API deletion/OS schedule cleanup; does not establish full second-device restore/current shared cancellation |
| README.md, AGENTS.md, CLAUDE.md | Setup/working instructions; not validation certificates |

## 15. Prioritized Pending Work

Exactly one category per ID: A missing; B partial implementation; C automated validation; D physical device validation; E multi-device validation; F production/deployment; G UX/polish; H technical debt. IDs can contain related acceptance cases, but counts are **work packages**, not individual test scenarios.

### P0 — 1

| ID | Category | Work / completion evidence required |
| --- | --- | --- |
| PW01 | F | Resolve tracked environment-secret exposure: determine affected credentials/history exposure, rotate as needed, stop tracking secrets and verify clean distribution. Do not print credentials. |

### P1 — 12

| ID | Category | Work / completion evidence required |
| --- | --- | --- |
| PW02 | B | Scope personal notification history/read/clear/capture to account, with safe legacy ownership handling and account-switch regression. |
| PW03 | B | Expose normalized member removal/self-leave/Owner transfer/org delete/join-code regeneration/sharing-policy controls with backend permissions and confirmations. Backend already exists. |
| PW04 | B | Reconcile Profile Organization with normalized multi-org memberships; make Leave mean actual normalized leave and retain Owner restriction. |
| PW05 | B | Correct registration's optional organization-code contract; direct the user through post-registration sign-in/join-request flow without offering a rejected field as supported registration input. |
| PW06 | C | Restore a healthy disposable-Mongo test environment and rerun all six database integration groups plus offline-mongo; capture actual startup diagnostics and full pass counts. Free-space change is not authorized by this audit. |
| PW07 | C | Repair action-stack Expo module mocks/resolution; rerun real component/native Done/note/cancel/confirmation scenarios. Do not weaken assertions. |
| PW08 | D | Complete the Vivo alarm matrix in section 7, including shared recurring native no-reopen re-arm, groups, sound, vibration, lockscreen, reboot and cleanup. |
| PW09 | D | Complete populated shared business/UI workflows including recurrence, targets, recipient statuses and offline intent replay. |
| PW10 | D | Close Team workspace Organization/Home/Back/protected-screen/logout/session/deep-link physical gaps. |
| PW11 | E | Run real independent second-client/device restore, conflicts, session takeover, account isolation and shared recipient/OS-alarm propagation. |
| PW12 | F | Complete production API/HTTPS/env/SMTP/replica-set/index/signing/JS distribution/operational rollout and backup/restore verification. |
| PW13 | D | Physically validate recovery-email/OTP/reset/change-password and current-session invalidation without conflating mocked mail with real delivery. |

### P2 — 5

| ID | Category | Work / completion evidence required |
| --- | --- | --- |
| PW14 | A | If included in finished scope, implement organization/team reports, meaningful view_reports consumer and comprehensive audit-log UX. Otherwise explicitly exclude from release scope. |
| PW15 | A | If required by product scope, implement background shared-change delivery and broader offline mutation semantics. Current foreground/read-only design must remain explicit if excluded. |
| PW16 | C | Revalidate compiled native regressions, 1,320 parity cases and source/APK/installed-build provenance using healthy existing toolchain. No audit-time rebuild performed. |
| PW17 | D | Validate current personal four-type CRUD/calendar/status, Analytics on populated recurring history, sound/settings/session screen presentation and failure states. |
| PW18 | F | Review legacy-unclaimed organizations/user code links, identity index preflight and legacy JWT retirement policy before production migration; no automatic ownership claims. |

### P3 — 4

| ID | Category | Work / completion evidence required |
| --- | --- | --- |
| PW19 | H | Scope lint/toolchain exclusions and backend/test environments; address seven frontend warnings and consolidate safe test commands/CI. |
| PW20 | H | Retire log-only/sample/dead routes/components; update stale comments/test descriptions and calendar-generation maintenance documentation. |
| PW21 | G | Align notification-settings copy, Terms/Privacy link behavior and supported theme/time presentation with actual product behavior. |
| PW22 | H | Configure upstream and verify intended repository credential context in an authorized future Git operation; current remote refs are only cached evidence. |

## 16. Recommended Next Execution Order

**NEXT 1 — PW01: contain tracked environment-secret exposure.** Why: credential risk precedes release validation/deployment. Dependencies: authorized credential/repository owners. Needs Vivo: No. Needs backend: Yes for credential rollout. Native rebuild: No for backend-only rotation; client config changes may require a release JS bundle.

**NEXT 2 — PW06, then PW07: recover trustworthy automated acceptance.** Why: current Mongo suites cannot establish live transaction/index behavior and completion UI harness is broken. Dependencies: adequate disk/toolchain and captured Mongo startup logs. Needs Vivo: No. Needs backend: Yes, disposable instances only. Native rebuild: No.

**NEXT 3 — PW02: close notification-history account privacy gap.** Why: local account isolation is incomplete even though item/shared caches are scoped. Dependencies: agree safe treatment of unknown-owner legacy history. Needs Vivo: Yes for final verification, not implementation. Needs backend: No. Native rebuild: No if existing bridge unchanged; standalone JS release still required.

**NEXT 4 — PW05, PW04, PW03: finish coherent organization journeys.** Why: registration and Profile misrepresent backend semantics; lifecycle backend is otherwise usable. Dependencies: passing organization tests, existing normalized APIs and explicit Owner/non-Owner behavior. Needs Vivo: Yes for acceptance. Needs backend: Yes. Native rebuild: No expected for TS/API-wrapper-only work.

**NEXT 5 — PW16: establish compatible native build provenance.** Why: physical no-reopen alarm testing is meaningless against an unknown pre-rearm APK. Dependencies: healthy disk/JDK/compiled classes; compare source/artifact/installed capability. Needs Vivo: Yes to identify installed build. Needs backend: No for parity. Native rebuild: Only if capability/source mismatch is found; currently UNKNOWN.

**NEXT 6 — PW10, PW09, PW13, PW17: run remaining one-device acceptance.** Why: close documented navigation/shared/recovery/personal gaps on the final fixed JS/backend. Dependencies: previous steps, reachable backend/Metro or release bundle and test account access. Needs Vivo: Yes. Needs backend: Yes. Native rebuild: No additional rebuild expected after compatibility is established.

**NEXT 7 — PW08: complete actual alarm acceptance.** Why: audible/full-screen/native reliability is still the major unverified core promise. Dependencies: compatible installed native build, permissions and prepared personal/shared test series. Needs Vivo: Yes. Needs backend: Yes for preparing/syncing shared data; no network during no-reopen re-arm scenario. Native rebuild: Only for discovered native defects.

**NEXT 8 — PW11: independent second-client/device acceptance.** Why: mock restoration cannot certify actual storage/OS behavior and remote recipient suppression. Dependencies: stable single-device acceptance and explicit takeover sequence. Needs Vivo: Yes plus another actual installation/device. Needs backend: Yes. Native rebuild: No expected on compatible clients.

**NEXT 9 — PW18 and PW12: production preflight and release.** Why: current LAN/debug evidence is not deployment readiness. Dependencies: secrets contained, full tests, accepted device evidence, migration review, signing and production services. Needs Vivo: Yes for final installed release smoke test. Needs backend: Yes. Native rebuild: Yes for a current signed standalone artifact; do not assume local debug release signing is production-safe.

**NEXT 10 — PW14/PW15 scope decision, then PW19–PW22 maintenance/polish.** Why: unsupported extensions should not silently become core release requirements; remaining debt should be scheduled explicitly. Dependencies: product scope and deployment constraints. Needs Vivo: Where visual/background behavior changes. Needs backend: For reports/background delivery only. Native rebuild: Only if chosen implementation adds native capabilities.

No next-work task was implemented in this audit.

## 17. Final Definition-of-Done Checklist

- [ ] PW01: tracked secrets/history assessed, credentials rotated and safe configuration distributed.
- [ ] PW02–PW05: notification account isolation and coherent registration/normalized organization lifecycle/Profile journeys complete.
- [ ] PW06–PW07: disposable Mongo/HTTP/transaction suites and completion-modal regression pass with no unexplained failures/cancellations.
- [x] Current strict TypeScript passes; current frontend-source lint has no errors (seven warnings recorded).
- [x] Current 38 passing JavaScript suites independently confirm substantial implementation; tests do not substitute for device evidence.
- [ ] PW16: native source/artifact/installed-build identity and compiled parity/regressions freshly established.
- [ ] PW08: actual main/pre/group/recurring/reboot/lockscreen/Done/Dismiss/sound/vibration/cleanup acceptance recorded on Vivo, including shared no-JS/no-network/no-reopen re-arm.
- [ ] PW09–PW10: populated shared workflows and remaining Team navigation/restore/logout/deep-link cases physically pass.
- [ ] PW11: real independent second installation/device validates restore, conflicts, account isolation, takeover and remote shared/alarm changes.
- [ ] PW13/PW17: recovery/SMTP and personal Analytics/settings/device cases physically accepted.
- [ ] PW12/PW18: production HTTPS, database topology/indexes/migration, signing, bundle distribution, operational health and backup/restore accepted.
- [ ] PW14/PW15: missing extensions either implemented/tested or explicitly excluded from accepted release scope.
- [ ] PW19–PW22: debt/polish assigned and policy/link/privacy copy truthful; no stale validation claim used as current proof.

Audit change boundary: this documentation file only. Native changed: No. APK rebuilt: No. Application/backend/test source modified: No. Existing production/application database destructively operated: No. Git commit: No. Git push: No.
