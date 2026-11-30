# Second-Device Restore Physical Validation

**PARTIAL · 28 November 2026, IST.** Vivo baseline was inspected. The project’s isolated second-client fallback passed its restore and reconciliation checks. **PHYSICAL SECOND DEVICE · PENDING.**

## Environment

- **PHYSICAL VIVO.** ADB found one device, Vivo V2432 on Android 15. The primary account retained its existing local session and account-scoped files. No second Android device or emulator was attached. No live device takeover was performed.
- **PHYSICAL VIVO.** The app was running in the Expo dev client. Vivo reached the backend health endpoint on port 5000 and Metro on port 8091 through USB reverse. The backend’s health route returned HTTP 200.
- **ENVIRONMENT FAILURE.** The configured MongoDB Windows service was stopped and port 27017 had no listener. Standalone startup failed to open its configured log. A retry with a temporary log path reached storage initialization and Windows denied access to the existing `WiredTiger.lock`. This blocked current authenticated live restore and MongoDB inspection. Neither the configuration nor existing database files were edited.

## Primary Baseline

**PHYSICAL VIVO.** Read a small account-scoped diagnostic sample from the signed-in test profile `jothi-prakash07` and inspected its native schedule registry. Server revisions are locally acknowledged values from earlier sync.

| Local item | Type and rule | Completion | Alarm evidence |
| --- | --- | --- | --- |
| Notiva Validation Basic | Reminder, one-time | Open, past due | No pending native schedule in sampled registry |
| Notiva Validation Daily | Reminder, Daily | Active with one history entry | Next registered for 29 Nov at 14:00 |
| OFFLINE TEST - A | Reminder, Daily | Current local occurrence completed, two history entries | Next registered for 29 Nov at 15:09. Current completion acknowledgement remains pending |
| OFFLINE TEST - BASELINE EDITED | Reminder, one-time | Open, past due | Revision 2 locally, no pending native schedule in sampled registry |
| SHARED NATIVE REARM DONE | Shared reminder, Daily | Cached series, previously completed occurrence established in prior run | Next registered for 29 Nov at 14:35 |

The sampled personal records had acknowledged server revisions 1–4 and included a synced deletion tombstone from the prior offline run. The current outbox held three pending operations. No fixtures were added to the primary account. Tasks, events and birthdays were covered in the isolated client fixture.

## Second Device Login

**CLIENT FALLBACK.** The restore harness began with empty client B storage, no alarms, and separate module state. It selected the same fixture account under a distinct device identity and authorized sync. **AUTOMATED TEST.** Login UI and session tests covered actual controller calls using disposable identities and a session double. **PHYSICAL SECOND DEVICE · PENDING.** The fallback used an authorized fixture context. A fresh credential login to the live account remains unverified.

## Session Takeover

**AUTOMATED TEST · PASS.** The session controller suite verified the takeover challenge, one-use proof, one active slot under simultaneous attempts, metadata sanitization, old token rejection and revoked refresh behavior. The client fixture verified that the former device's sync stopped and that its local records survived. **PHYSICAL VIVO · PENDING** for the primary device's response to a real second-device takeover.

## Personal Data Restore

**CLIENT FALLBACK · PASS.** After its first sync, client B held exactly 10 active records matching the fixture server's 10 eligible records. The restore included Reminder, Task, Event, Birthday, five recurring masters and a completed record. The deleted fixture stayed out of the active list. IDs and revisions matched, the outbox was empty, and client B made zero item POSTs.

## Recurrence Restore

**CLIENT FALLBACK + AUTOMATED TEST · PASS.** Daily, Weekly, Weekdays, Monthly and Yearly each restored as one master with stable identity. The restore fixture asserted five masters and exercised replay and restart. The calendar and master-sync suites covered occurrence calculation, rollover, history, offline completion and bounded storage.

## Alarm Restore

**CLIENT FALLBACK · PASS.** The isolated Android scheduler mock received nine eligible future alarm registrations for the ten active restored records. Completed and deleted fixtures did not receive alarms. Three restarts and concurrent reconciliations preserved the same registration set. When a remote deletion was applied the registry dropped from nine to eight. An iOS scheduling retry test eventually registered one main/pre-alert pair after permission recovery. **PHYSICAL SECOND DEVICE · PENDING** for OS registration and expiry.

## Restored Alarm Physical Fire

**PHYSICAL SECOND DEVICE · PENDING.** No second physical Android device was attached. No restored alarm firing, content or navigation claim is made.

## Shared Inbox Restore

**AUTOMATED TEST · PASS** for shared client logic. The shared services tests covered recipient inbox and detail loading, deduplication, cancellation history, completion refresh, account and organization isolation, and cache and alarm removal at membership loss. Shared recurrence and targeting tests covered eligible recipient scheduling, target removal and late join activation. **PHYSICAL SECOND DEVICE · PENDING** for a fresh authenticated Inbox restore.

## Completion State Restore

**CLIENT FALLBACK · PASS.** The server-completed personal fixture remained completed after import and was excluded from alarm registration. **AUTOMATED TEST · PASS** for recurring completion history and scoped replay, shared individual completion refresh and Collective ANY occurrence reset. **PHYSICAL SECOND DEVICE · PENDING** for live completion restoration.

## Tombstone/Delete Restore

**CLIENT FALLBACK · PASS.** The deleted fixture restored only as a synced tombstone. A later remote delete removed a previously restored record, advanced the deletion cursor and cancelled one associated alarm. **AUTOMATED TEST · PASS** for stale merge and deletion replay protection.

## Account Isolation

**CLIENT FALLBACK · PASS.** Account B could not see A’s personal records after switching. Switching back restored A’s nine remaining records. **AUTOMATED TEST · PASS** for account-scoped outbox, alarm and shared cache namespaces and organization membership checks.

## Logout/Relogin

**AUTOMATED TEST · PASS** for logout revocation, refresh proof scope, stale session rejection, queued data retention and legitimate session recovery. **CLIENT FALLBACK · PASS** for content persistence across identity reselection and repeat sync. The full live logout and fresh login sequence on a second device remains pending.

## App Restart

**CLIENT FALLBACK · PASS.** Repeated cold module restarts and concurrent sync calls preserved ten unique records, an empty outbox and the original nine alarm IDs. **AUTOMATED TEST** also covered session restoration guards. A second physical process restart remains pending.

## Interrupted Restore

**CLIENT FALLBACK · PASS for offline restart and reconnect.** The client retained all ten restored items across offline restart. It replayed an offline edit on reconnect without duplicating records. **AUTOMATED TEST** covered transient and interrupted sync outcomes. An interruption during the initial download on a physical second device remains pending.

## Conflict Safety

**AUTOMATED TEST · PASS.** A revoked device stopped uploading. After legitimate session reacquisition, its edit retained base revision 3 and conflicted with server revision 4. The conflict was preserved, unrelated work progressed and the reviewed resolution workflow remained available in the supporting tests. A live second-device stale write was not attempted.

## MongoDB Integrity

**CLIENT FALLBACK + AUTOMATED TEST.** The fixture's active and deleted IDs, revisions, alarms and single-session invariants reconciled. The live MongoDB session, item, tombstone and membership audit remains blocked by the service outage and storage permissions.

## Local Storage Integrity

**PHYSICAL VIVO.** Examined account-scoped local item and outbox state and the native registry without writing local storage. **CLIENT FALLBACK · PASS.** The clean restore matched logical IDs and revisions, kept one record per item and showed no orphan alarm after the deletion test.

## Bugs Found and Fixed

No product failure was established. No source or native code changed, no APK was rebuilt, and nothing was committed or pushed.

## Automated Tests

- **AUTOMATED TEST · PASS.** `test-device-restore`, item sync (38 checks), item conflicts, item delete sync, deletion feed (12 checks), master recurrence (904 assertions), master sync, shared recurrence (16 checks), shared item services (30 checks), shared targets (8 checks), login, session renewal, profile session and native alarm integration.
- **AUTOMATED TEST · PASS.** 54 targeted backend session, item, deletion feed and cleanup tests. TypeScript passed and lint reported zero errors and five warnings.
- **ENVIRONMENT FAILURE.** Three shared backend integration cases failed and the independent calendar case passed. The focused retry again failed with `Isolated MongoDB must start`. The shared frontend and recurrence fallback results above ran independently.

## Physical Coverage

| Area | Evidence | Status |
| --- | --- | --- |
| Primary baseline and native registry | PHYSICAL VIVO | Observed, current live DB comparison pending |
| Login, takeover, logout and local restart | CLIENT FALLBACK / AUTOMATED TEST | Supporting checks passed, physical pending |
| Personal, recurrence, completion and tombstone restore | CLIENT FALLBACK / AUTOMATED TEST | Passed |
| Shared Inbox and recipient isolation | AUTOMATED TEST | Client logic passed, live second-device restore pending |
| Alarm scheduling and deduplication | CLIENT FALLBACK | Passed against scheduler mock |
| Restored Android alarm fire and navigation | PHYSICAL SECOND DEVICE | Pending |
| Live MongoDB and session integrity | PHYSICAL VIVO | Blocked |

## Remaining Work

Start the configured MongoDB service under its service account and attach a second Android device for the live checks. The pending coverage includes fresh login and takeover, live logical count and session comparison, shared Inbox restore, and a timed alarm restored and fired on the second handset. The next planned task is the production readiness audit.
