# Shared Recurrence Physical Validation

**PARTIAL · 26 November 2026 (IST).** All five recurrence rules passed live API and calendar verification, and each rule was displayed on Vivo. Daily creation and a Member's Weekdays completion were performed on-device. The remaining series creations and several mutations used API fallback.

## Environment

- **API FALLBACK** — MongoDB service was running on port 27017. The configured database reported writable primary on replica set `rs0`. The existing backend returned HTTP 200 on port 5000.
- **PHYSICAL VIVO** — ADB recognized Vivo V2432. The signed-in device used the existing Owner organization and a second organization where the account was a Member. Sales, Development Team and approved Members were available. The existing dev client loaded the updated SDK 54 bundle from Metro on port 8084 through USB forwarding and successfully reached the backend.
- **AUTOMATED TEST · ENVIRONMENT FAILURE, resolved** — Parity initially could not start because the configured Java executable path was stale. Retried with Android Studio's bundled Java. No global environment or repository configuration changes were needed.

## Previous Active Inbox Recheck

- **PHYSICAL VIVO · PASS** — In the Member organization, Team → Inbox → Active showed an empty list. The previously cancelled `SHARED TEST - VIVO MEMBER INBOX` was absent from Active and appeared once with Cancelled status in the Cancelled filter. This closes the prior report's physical gap.

## Daily

- **PHYSICAL VIVO · PASS** — Created `SHARED RECURRENCE - DAILY` through Team → Created. The detail showed Daily, active series, device time zone and one Sales recipient. Created displayed the saved item.
- **API FALLBACK · PASS** — Recipient Inbox contained one instance, with current key `1|2026-11-26T17:37`. The current schedule matched the eligible alarm time and the calendar derived 27 November at 5:37 PM as the next slot. The original series began with one master, one receipt and empty occurrence history.

## Weekly

- **PHYSICAL VIVO · PASS** — Opened the API-created Weekly series from Created and saw Weekly, the schedule and two recipients.
- **API FALLBACK · PASS** — Thursday persisted as weekday index 4. The current occurrence was Thursday, 26 November at 11:20 PM. The next was Thursday, 3 December at the same time. Verified one Inbox entry for the checked recipient, one master and two receipts.

## Weekdays

- **PHYSICAL VIVO · PASS** — Saw the Weekdays card in Created and opened a separate Weekdays reminder in the Member Inbox. After the JavaScript fix, detail loaded online and Complete recorded the current occurrence.
- **API FALLBACK / AUTOMATED TEST · PASS** — The current Thursday slot advanced to Friday, 27 November. The next slot after Friday was Monday, 30 November. The calendar skipped both weekend days. The principal Weekdays fixture retained one master and two receipts.

## Monthly

- **PHYSICAL VIVO · PASS** — Saw Monthly and the scheduled time on the Created card.
- **API FALLBACK / AUTOMATED TEST · PASS** — A 26 November anchor advanced to 26 December at 11:20 PM. The existing deterministic month-length test checks that a January 31 anchor skips February and advances to March 31. One master and two receipts were present.

## Yearly

- **PHYSICAL VIVO · PASS** — Saw Yearly and the scheduled time on the Created card.
- **API FALLBACK / AUTOMATED TEST · PASS** — The 26 November 2026 anchor advanced to 26 November 2027 at 11:20 PM. The leap-day regression checks that a 29 February 2032 anchor advances to 29 February 2036. One master and two receipts were present.

## Single Master Verification

- **API FALLBACK / AUTOMATED TEST · PASS** — Each of the five principal rules used one master and its own recipient snapshot. Calculating future dates did not create future masters, receipts or target rows. The isolated backend test repeated the row counts across a simulated rollover. The edit retained the original Daily master ID.

## Individual Completion Per Occurrence

- **API FALLBACK · PASS** — Recipient A completed 26 November while B stayed pending. Repeating the same completion preserved the recipient revision. The series remained active and the next eligible slot was 27 November. An attempt to complete that future occurrence returned 409.
- **PHYSICAL VIVO / AUTOMATED TEST · PASS** — Created showed one of two recipients completed. The isolated clock test advanced to the next day and verified A became pending for the new occurrence.

## Collective ANY Per Occurrence

- **API FALLBACK / AUTOMATED TEST · PASS** — A completed the current occurrence for both recipients. The series stayed active, the creator history retained A's actor ID and the next slot remained independently actionable on its date. Duplicate and concurrent completion produced one effective result. The isolated clock test confirmed the next occurrence starts pending.

## Occurrence History

- **PHYSICAL VIVO · PASS** — Member detail showed one dated completion and the active series label after completing the current Weekdays reminder.
- **API FALLBACK / AUTOMATED TEST · PASS** — Member and creator history responses were scoped by role and occurrence. MongoDB contained only 26 November actions for these fixtures. Isolated fixture coverage confirmed the 366-entry bound and rejection of premature future completion.

## Recurrence Edit

- **API FALLBACK · PASS** — Changed the Daily series title, time from 5:37 PM to 9:45 PM, and rule from Daily to Weekdays. The same master advanced to item and schedule revision 2. Recipient detail returned `2|2026-11-26T21:45`, replacing the prior schedule key. The next slot derived to Friday. A recipient edit returned 403.
- **PHYSICAL VIVO · PASS** — Created and detail showed the edited title, time, Weekdays rule and Sales audience. Save itself used the API.

## Target Editing

- **API FALLBACK · PASS** — Expanded a recurring Sales reminder to Sales plus Development Team, then removed Sales. Added recipients received eligible alarms. Sales-only access and further completion returned 403 after removal. The original receipt and occurrence history remained, Development recipients retained access, and the same master reached revision 3 before cancellation.
- **AUTOMATED TEST · PASS** — The live teams had no overlap at run time. Isolated target tests covered overlapping recipients, one logical receipt per user, preservation of historical outcomes, and the recipient eligibility boundary.

## Cancellation

- **API FALLBACK · PASS** — Cancelled the edited Daily fixture, target-edited fixture and Member Inbox fixture. Recipients had no future eligible slot, the master remained, and prior completion history stayed readable. A regular Member's cancellation attempt returned 403.
- **PHYSICAL VIVO · PARTIAL** — Opened Owner cancellation and tapped confirmation. The app remained pending and a read-only database check showed no revision change. The authorized API completed this cancellation. The physical confirmation path remains unverified.

## Offline Intent Replay

- **AUTOMATED TEST · PASS** — Duplicate intents deduplicated. Reconnect replay used the original occurrence key without completing the new day's occurrence. A stale result remained conflicted. Backend duplicate completion remained idempotent. No physical disconnect or full offline stress run was performed.

## Alarm Reconciliation Logic

- **API FALLBACK / AUTOMATED TEST · PASS** — Initial eligible keys matched recurrence slots. Series edits produced replacement keys, cancellation disabled future scheduling, and removed recipients lost schedule eligibility. Mocked reconciliation checked schedule replacement, idempotent registration, cancellation and removal. Native alarm firing, automatic re-arm and reboot behavior were excluded.
- **PHYSICAL VIVO · PASS** — The Weekdays Member detail opened online and completion advanced the API's eligible key to the next day after the scheduling payload fix. No alarm delivery was triggered for this check.

## JS/Kotlin Parity

- **AUTOMATED TEST · PASS** — Current harness output confirmed 1,320 JS/Kotlin calendar parity cases across three host time zones, including all repeat types, dates 28–31, leap dates and DST. Ran the parity portion of the existing JVM harness against already-built Kotlin classes. Its subsequent native firing, re-arm, grouping and reboot assertions were excluded.

## Cross-Organization Security

- **API FALLBACK / AUTOMATED TEST · PASS** — Foreign identity read, complete, edit, cancel and history access returned 403. Foreign team and employee references returned 400. The verified denials disclosed no recurrence history.

## MongoDB Integrity

- **API FALLBACK · PASS** — Read-only inspection found **9 masters, 16 target rows and 18 recipient rows** across the test fixtures, including supplementary tasks, the target-edit case and the Member Inbox control. All organization IDs matched their masters. No duplicate recipient or master rows were found. Revisions and cancellation status matched the transitions, and persisted actions referenced only the tested occurrence date. No manual live database writes.

## Bugs Found and Fixed

- **PRODUCT FAILURE, fixed · PHYSICAL VIVO / API FALLBACK / AUTOMATED TEST** — The live recurrence response supplied a default empty `weeklyDays` array for a Weekdays rule. JavaScript forwarded it to the Android bridge. Kotlin validates a provided list as nonempty, so the bridge threw `IllegalArgumentException` and online detail fell back to its cache. The JavaScript bridge now sends this field only for Weekly. Regression coverage checks legacy nonweekly responses and preserves explicit Weekly day selection. Vivo re-opened the same Member reminder online and completed it with the installed APK.
- The unrelated physical cancellation outcome remains unverified as noted above. The cancelling API and automated checks passed.

## Automated Tests

- **AUTOMATED TEST · PASS** — 194 backend checks across shared recurrence, shared items and targets, Organization, Team, sessions and recovery. Fourteen frontend scripts passed, including shared recurrence, shared UI/services, target editing, workspace navigation, organization/admin UI and authentication. Post-fix reruns passed 16 shared recurrence checks, 8 shared target checks and 30 shared service checks. TypeScript and diff whitespace checks passed. Lint reported zero errors and five existing warnings.

## Physical Coverage

- **PHYSICAL VIVO** — Prior Active Inbox gap closed. Daily creation from Created, display of all five rule types, revised series display, Individual Task creator summary, Weekdays Member Inbox and successful occurrence completion, and post-fix retest.
- **API FALLBACK** — 69 HTTP status checks including expected denials and the pre-fix payload diagnosis. Used existing test identities and a disposable Member Inbox series. The nine fixtures and their history remain available.
- **AUTOMATED TEST** — Fixed-clock rollovers and history bounds, overlap, scoped offline replay, mocked alarm reconciliation and calendar parity. No native changes, APK rebuild, Git commit or push.

## Remaining Work

- Physical creator saves for Weekly, Weekdays, Monthly and Yearly, plus physical recurrence edit, target edit and confirmed Owner cancellation.
- Actual alarm firing physical validation.
- Pre-alert physical validation.
- Grouped same-minute alarm.
- Custom sound/vibration.
- Background/lock-screen/swiped-away behavior.
- Shared recurring native automatic re-arm without app reopening.
- Reboot restoration.
- Second-device physical restore.
- Full offline/reconnect physical validation.
- Next task is native alarm and automatic recurring re-arm physical validation.
