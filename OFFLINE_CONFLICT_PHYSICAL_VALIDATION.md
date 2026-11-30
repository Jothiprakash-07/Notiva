# Offline + Conflict Physical Validation

**PARTIAL.** Physical validation ran on 27–28 November 2026. Times are IST.

## Environment

**PHYSICAL VIVO.** Vivo V2432, Android 15, existing SDK 54 dev client. Used the signed-in test profile `jothi-prakash07` and the Shared Basic Validation organization. Metro ran on port 8091 and the API used port 5000 through USB reverse. MongoDB and authenticated sync worked on 27 November. On 28 November the phone still reached the backend and Metro health endpoints, but the workspace displayed a read-only snapshot, MongoDB service was stopped, port 27017 refused connections, and C: had zero available bytes. Wi-Fi, mobile data and the direct backend reverse mapping were restored after testing.

## Online Baseline

**PHYSICAL VIVO · PASS.** Saved `OFFLINE TEST - BASELINE` at 22:00. A read-only MongoDB query found one record at revision 1. The on-device outbox snapshot showed the same client ID at serverRevision 1. The retained session provided authenticated access. Fresh physical login was outside the exercised run.

## Offline Create

**PHYSICAL VIVO · PASS.** Disabled Wi-Fi and mobile data and removed the backend reverse mapping while Notiva stayed open. Android reported no active default network. `OFFLINE TEST - CREATE` saved locally with one persisted create and no server revision. MongoDB still held only the baseline record. After reconnect the same ID appeared once at revision 1 and the queue cleared.

## Multiple Offline Creates

**PHYSICAL VIVO · PASS.** A, B and C each produced a local item and a separate queued create. The database held none before reconnect. After reconnect it held one document per ID, each at revision 1, and the queue count returned to zero.

## Offline Edit

**PHYSICAL VIVO · PASS.** Renamed the baseline to `OFFLINE TEST - BASELINE EDITED` and changed the time from 22:00 to 22:15. The local update queued against revision 1. MongoDB retained the old title and time until reconnect, then showed the new title and time at revision 2 on the original ID.

## Offline Delete

**PHYSICAL VIVO · PASS.** Deleted `OFFLINE TEST - CREATE` offline. It disappeared locally and left a pending delete at expected revision 1 and a local tombstone marked `pending_delete`. On reconnect MongoDB had one soft-deleted document at revision 2 with `deletedAt`. The local tombstone became synced, the item remained absent locally, and the queue cleared.

## Lost Create Response Recovery

**AUTOMATED TEST · PASS.** The stress and isolated MongoDB/HTTP harnesses simulated a lost acknowledgement and retry. They verified one server record, original create evidence, and successful subsequent deletion without an orphan, including restart.

## Temporary Failure Isolation

**AUTOMATED TEST · PASS.** Isolated HTTP 500, network and timeout failures preserved retry state while healthy queued items progressed. The stress harness also covered ten attempts with bounded backoff and eventual recovery.

## Restart While Offline

**PHYSICAL VIVO · PASS for persisted state and replay.** A, B and C survived an actual process exit and relaunch (PID 16521 to 26636). Their three entries and local items remained in the same account file. The dev client required selecting its Metro entry after cold start. The offline UI capture caught the splash screen, so this run verifies durable state and eventual replay, with offline list rendering after cold start still unverified.

## Logout / Account Isolation

**AUTOMATED TEST · PASS.** Account switching preserved A's pending items and restricted uploads to the matching session, including same IDs across accounts, revoked sessions, and subsequent legitimate login. **PHYSICAL VIVO · PENDING.** Kept the existing session signed in. No second account or credential takeover was performed.

## Conflict UI

**PHYSICAL VIVO · PASS.** Vivo showed the global Sync conflict banner and the resolver. Its Local and Server cards displayed the two titles with the Title changed label. Both Keep Mine and Use Server Version were present. The local pending edit stayed visible while MongoDB held the competing version.

## Keep Mine

**PHYSICAL VIVO · PASS.** Tapped Keep Mine. Backend accepted the retry and returned revision 3. MongoDB and Vivo both showed `CONFLICT TEST - LOCAL` under the original ID. The resolved screen replaced the resolver and the queue cleared.

## Use Server Version

**PHYSICAL VIVO · PASS.** After a second 409, selected Use Server Version. Vivo adopted `CONFLICT TEST - SERVER TWO` at revision 4, matching the single MongoDB document. The rejected local edit was removed from the queue and the conflict cleared.

## Offline Conflict

**PHYSICAL VIVO + API FALLBACK · PASS.** Created `CONFLICT TEST` online at revision 1, then saved `CONFLICT TEST - LOCAL` offline against that revision. A temporary loopback relay made the competing authenticated PATCH immediately before forwarding Vivo's queued PATCH on reconnect. The backend advanced to revision 2 and returned real HTTP 409 `ITEM_REVISION_CONFLICT` for the queued write. The second conflict followed the same pattern from revision 3 to 4. The relay was scoped to the named test edits, forwarded the app's authorization without logging it, and was stopped after direct routing was restored. No database records were manually edited.

## Delete vs Edit

**AUTOMATED TEST · PASS.** A stale deletion preserved the authoritative newer item and a blocked local tombstone for conflict resolution. A remote deletion prevented resurrection by a stale update. Deletion evidence and cancellation retry remained account-scoped.

## Recurrence Offline Completion

**PHYSICAL VIVO · PARTIAL.** Converted the test A reminder to Daily at 15:09, synced it at revision 2, and marked its 28 November occurrence Done while Android reported no default network. Vivo displayed 28 November as Done and 27 November as Missed. The Daily master and its occurrence history remained in the same local record, with one queued update against revision 2. Server acknowledgement and the next occurrence check are pending because the local MongoDB service became unavailable. **AUTOMATED TEST · PASS** for occurrence-specific replay and future independence.

## Shared Offline Completion

**PHYSICAL VIVO · PENDING.** No dedicated shared task was saved before the environment interruption. On resumption the backend health endpoint responded but the workspace could only show cached data. **AUTOMATED TEST · PASS.** Shared recurrence tests covered scoped offline completion, durable dedupe, replay to the original occurrence and collective reset.

## Offline Alarm Interaction

**PHYSICAL VIVO · PENDING.** The recurring test item was completed from the list. A timed offline alarm delivery followed by native Done or Dismiss and reconnect acknowledgement was not observed in this run. **AUTOMATED TEST · PASS** for personal local completion persistence, queued sync, and same-time sibling isolation.

## Queue Integrity

**PHYSICAL VIVO.** On 27 November, the tested create, edit, delete and resolved conflicts drained. The deleted item retained a synced tombstone, with no duplicate or stuck conflict in the tested set. On 28 November the queue held the test recurrence update and two pre-existing item updates. Their final server state remains unverified.

## MongoDB Integrity

**PHYSICAL VIVO + READ-ONLY DATABASE CHECK.** The 27 November audit found six documents for six test IDs, including five active records and one tombstone, with expected revisions. A read-only follow-up on 28 November returned `ECONNREFUSED` on the configured MongoDB port. This prevented a final DB check of the completion and its history.

## Bugs Found and Fixed

No product defect was established. No source or native code changed, no APK was rebuilt, and nothing was committed or pushed. The initial isolated MongoDB harness failure and the later live MongoDB outage are classified as environment failures.

## Automated Tests

**AUTOMATED TEST.** All 263 backend tests passed using serial disposable MongoDB fixtures and the supported 32 MB reserve. Offline stress, item sync (38 checks), conflict state, conflict resolution and rendered conflict UI, delete sync, deletion feed (12 checks), master sync, master recurrence (904 assertions), shared recurrence (16 checks), login, profile session, session renewal and device restore passed. The isolated real MongoDB/HTTP offline harness initially hit the 500 MB index reserve. It passed when rerun with a 32 MB reserve applied only to its disposable MongoDB launch. TypeScript passed. Project lint reported zero errors and five warnings.

## Physical Coverage

| Check | Evidence | Result |
| --- | --- | --- |
| Online baseline, offline create, batch, title/time edit, deletion | PHYSICAL VIVO | Pass |
| Restart queue persistence and replay | PHYSICAL VIVO | Pass, offline list rendering pending |
| Conflict UI and both choices | PHYSICAL VIVO + API FALLBACK for competing writes | Pass |
| Account isolation and logout with pending local data | AUTOMATED TEST | Pass, physical pending |
| Personal recurring completion | PHYSICAL VIVO + AUTOMATED TEST | Local pass, physical reconnect pending |
| Shared offline completion | AUTOMATED TEST | Pass, physical pending |
| Native alarm action while offline | PHYSICAL VIVO | Pending |
| Queue and database integrity | PHYSICAL VIVO + read-only MongoDB | Pass for 27 November cases, 28 November pending |

## Remaining Work

Windows denied access to start the MongoDB service from this session. Restore free space on C: and bring MongoDB back online, then confirm the queued recurring completion reaches the server under the original master. Validate a cached Shared Task recipient completion and the physical offline alarm action through reconnect. Run account switching only with a designated second test account. The next planned validation is second-device restore.
