# Shared Basic Physical Validation

**PARTIAL · 26 November 2026 (IST).** The exercised live flows and regression checks passed. Vivo covered the organization reminder lifecycle, Created cards and organization switching, and a Member reminder Inbox. The remaining creator flows used authenticated API fallback.

## Environment

- **PHYSICAL VIVO** — Vivo V2432 connected over ADB after the debugging prompt was accepted. The installed Expo SDK 54 dev client loaded Metro over USB. The existing device account remained signed in and successfully saved, edited, and cancelled a shared item against the backend.
- MongoDB service was running on port 27017. The configured `notiva` database was on writable replica set `rs0`. The existing backend returned HTTP 200 on port 5000 and served the updated code after the fix. Metro started successfully for the development client.
- **ENVIRONMENT FAILURE, resolved** — The first bundle could not reach the workspace. It fell back to a LAN address that differed from the host's current address. Started Metro with a process-local API URL and ADB reverse forwarding. The configured database had zero organization documents before setup. The earlier validation organization could not be reused.
- **PHYSICAL VIVO / API FALLBACK** — Created the disposable Shared Basic Validation organization on Vivo. Used regular API operations to register and approve three Members, assign two active teams with one overlapping Member, and create a second organization for isolation checks. The device account was approved as a Member of the second organization for the physical Inbox check. Test fixtures and their history remain available.

## Shared Reminder

| Target | Result |
| --- | --- |
| Entire Organization | **PHYSICAL VIVO / API FALLBACK** — Saved a future, non-recurring reminder from Team → Created. Detail showed four recipients. The three approved Members each received one Inbox item. Database contained one master and one receipt per active organization member, including the Owner. Recipient edit/cancel and outsider read returned 403. |
| One Team | **API FALLBACK** — Sales delivered to the two active Sales members. The Development-only Member received no item. |
| Multiple Teams | **API FALLBACK / PHYSICAL VIVO** — Sales + Development Team expanded to three Members. The overlapping Member received one Inbox item and one receipt, with a stable logical schedule key. Both team names and the three-recipient count appeared on the Created card on Vivo. |
| Selected Employees | **API FALLBACK** — Only the selected Member received the item. Other Members had no Inbox row. A foreign employee target was rejected with HTTP 400. |

## Created

- **PHYSICAL VIVO** — Entered Team → Created from the normal tabs. Inspected active reminder and event cards and the cancelled reminder card. Cards displayed type, title, schedule and status. The post-fix Vivo bundle displayed team names, selected employee names and the organization audience on inspected cards. Switching to the second organization showed an empty Created list and Member controls. The original organization's items did not carry over.
- **API FALLBACK / AUTOMATED TEST** — Each of the seven core Owner-created test items was returned once. Verified that a cancelled item with a previously edited audience reports Development Team alone in the list. Rendered regression coverage verifies the card replaces its previous audience when refreshed.

## Inbox

- **PHYSICAL VIVO** — The same device account, acting as a regular Member in the second organization, saw one assigned reminder. Detail displayed the creator, title, schedule, organization context and pending response. Acknowledge and Complete were visible. Edit and Cancel controls were absent. After cancellation by the creator through the API, Vivo displayed the reminder in the Cancelled filter.
- **API FALLBACK** — Checked assigned and unassigned items under three Member identities, recipient detail, edit/cancel denials, organization scope and absence from the active Inbox after cancellation.
- **AUTOMATED TEST** — Rendered tests covered the empty/error paths and safe authorization failure. The initial connection-error message and empty workspace were observed physically. The final physical Active-filter recheck could not run because the additional ADB command was denied. API confirmed removal from Active.

## Shared Task

- **Individual completion · API FALLBACK** — Both recipients started pending. One completed and the other stayed pending. The creator's recipient summary showed one completion, the actor's receipt stored completion time, a repeated completion succeeded safely, and an unassigned Member received 403.
- **Collective ANY · API FALLBACK** — Both recipients started pending. One recipient completed and both became effectively completed. The creator's recipient summary showed two effective completions. The completing actor's receipt held the timestamp. Repeated completion succeeded safely. **AUTOMATED TEST** also covered actor presentation and concurrent completion.

## Shared Event

- **API FALLBACK** — Created a non-recurring event for two selected employees. Both had receipt rows and the event appeared once in the checked recipient's Inbox. Recipient edit and cancel returned 403. The authorized schedule and title edit preserved the event ID, advanced the revision to 2, and returned the new schedule and logical schedule key to the recipient.
- **PHYSICAL VIVO** — The edited event appeared in Created with its new title, date/time, active state and the two selected employees.

## Edit

- **PHYSICAL VIVO** — Edited the organization reminder title and moved it from 26 November to 27 November at 4:58 PM IST. The device displayed the updated detail.
- **API FALLBACK / MongoDB** — The same reminder master advanced to item and schedule revision 2, with all four receipts preserved. Recipient detail reflected the new title and schedule. A recipient edit attempt returned 403. Schedule representation was checked through the API and automated reconciliation coverage.

## Target Editing

- **Add · API FALLBACK** — Expanded Sales to Sales plus Development Team. Both previous recipients remained and the Development-only Member gained Inbox access.
- **Remove · API FALLBACK** — Removed Sales and left Development Team. The Sales-only Member lost Inbox access and detail returned 403. The retained overlap and Development-only recipients stayed active. Removed access remained in the historical receipt row.
- **Deduplication · API FALLBACK / AUTOMATED TEST** — One receipt per user after both edits. Original row IDs and creation timestamps were preserved. The list showed only the current target after removal. Automated assertions covered preservation of completed state and timestamps during audience edits.

## Cancel

- **PHYSICAL VIVO** — The Owner confirmed cancellation of the edited organization reminder. Detail showed Cancelled and all four historical recipients. The reminder also appeared in Created's Cancelled filter.
- **API FALLBACK / MongoDB** — Verified revision 3, cancellation timestamp, retained master and receipts, and inactive recipient Inbox state. Also cancelled the target-edited Sales reminder and confirmed it appeared only in cancelled history. Normal recipient cancellation returned 403.

## Admin Permissions

- **API FALLBACK** — The disposable Admin with `create_shared_items` and `edit_shared_items` created, edited and cancelled a reminder. Owner-only join-code regeneration returned 403. Removing create permission blocked creation immediately. Removing edit permission blocked edit and cancel immediately on the same token. The test Admin was restored to Member.

## Member Sharing Policy

- **API FALLBACK** — Default Member creation returned 403. The Owner used the existing sharing-policy endpoint to enable sharing. Selected-employee creation succeeded. Organization and team targeting returned 403. The Member cancelled the test item while permitted. Sharing was restored to disabled and a new create returned 403.
- **PHYSICAL VIVO / code inspection** — The default Member view hid creation. The policy is supported by the Owner API. The current organization UI has no policy toggle.

## Cross-Organization Security

- **API FALLBACK / AUTOMATED TEST** — Cross-organization read, edit, cancel and recipient listing returned 403. An item looked up beneath the wrong organization returned 404. Foreign team and employee target references returned validation HTTP 400 with no foreign item or recipient data disclosed. Vivo physically switched organization scope.

## MongoDB Integrity

- Read-only queries verified 11 masters, 16 target rows and 21 recipient rows across the two validation organizations, including supplementary controls and historical rows. Each test title had one master per organization. All target and receipt organization IDs matched their masters. No duplicate logical receipts were found.
- Checked target expansion, overlapping team membership, historical access revocation, actor completion timestamp, cancellations, record identity and revision progression. The organization reminder advanced from 1 to 2 on edit and to 3 on cancel. The Sales reminder reached 4 after two audience edits and cancellation. No database documents were manually written.

## Bugs Found and Fixed

- **PRODUCT FAILURE, fixed** — Created cards omitted the audience because the list endpoint omitted target definitions and the card had no audience rendering. The authorized creator/management lists now include current target definitions from a single page-scoped query. Cards reuse the detail audience naming logic. Recipient Inbox list responses continue to omit target IDs.
- Regression checks verify the current targets after removal, absence of target IDs in the recipient list, and updated card labels. Retested on Vivo with team, employee and organization audiences visible.

## Automated Tests

- **AUTOMATED TEST** — Initial backend run reported 170 passing checks across shared items and targets, organizations, organization creation, teams, sessions and recovery. The affected shared backend rerun reported 67 passes.
- **AUTOMATED TEST** — Thirteen frontend scripts passed, including shared UI, shared services, target handling, Team workspace navigation, team and Admin permissions UI, organization join/create, and login/session/recovery. After the fix, shared UI passed 23 checks, shared services passed 30, and workspace navigation passed.
- TypeScript and diff whitespace checks passed. Lint completed with zero errors and five pre-existing warnings. No automated failures remained.
- Some existing shared scripts bundle recurrence, offline and mocked scheduling assertions. Those bundled assertions ran with their suites. Dedicated recurrence, offline and native validation suites were excluded from this task.

## Physical Coverage

- **PHYSICAL VIVO** — Normal and Team tab navigation, Team → Created, organization registration, organization-wide reminder create/edit/cancel, Created card audiences, cancelled history, organization switching, Member Inbox with one assigned reminder, and Member detail without creator-only controls.
- **API FALLBACK** — 125 successful HTTP status checks including fixture setup and expected denials. Covered remaining target creation, Task completion, Event creation/edit, audience edits, permission changes and organization isolation. The existing Owner's active session was used in memory for Owner API setup without replacing the Vivo login.
- **AUTOMATED TEST** — Isolated backend/MongoDB suites, mocked frontend suites and static checks. No native Android source changes or APK rebuild. No Git commit or push.

## Remaining Work

- Physical creator walkthroughs for team/employee targeting, task and event creation, event editing and target editing remain API-covered.
- Intentionally excluded shared recurrence physical validation, actual alarm validation, native automatic recurring re-arm, offline/reconnect validation and second-device physical restore.
- Next planned task is shared recurrence physical validation.
