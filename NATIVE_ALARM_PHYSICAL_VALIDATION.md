# Native Alarm Physical Validation

**PARTIAL — 27 November 2026.** Vivo delivered a personal main alarm and a separate personal pre-alert/main pair. Android registered the next personal Daily occurrence. The critical shared native automatic re-arm case remains **PHYSICAL PENDING**.

## Environment

- 27 November 2026, IST. ADB identified Vivo V2432 after the USB debugging prompt was authorized. Android 15, API 35, active Android user 0. Device reported `Asia/Calcutta` and the expected date. Timing comparisons used the device clock.
- Notiva `com.anonymous.Reminder54` version 1.0.0, installed 12 November. Installed APK SHA-256 matched the existing workspace debug APK (`7C7C78A87B1CBDAF8810E62531929289C6C7C9D4267B95C690ACD02642523C5E`). This confirms the local artifact was installed. Build provenance against a freshly built checkout is unverified.
- MongoDB was running. Host backend on port 5000 returned HTTP 200 and Metro on port 8081 reported running. ADB reverse mappings were configured and the dev client showed the signed-in app and saved personal items. An authenticated recipient fetch from Vivo was unverified.
- **Physical Vivo** evidence below comes from on-device UI, AlarmManager, and Android logs. **Automated** results use test doubles or isolated databases. No live API fallback was used to claim delivery.

## Permissions / OS State

Android user 0 granted `POST_NOTIFICATIONS`. `SCHEDULE_EXACT_ALARM` AppOps reported `allow`, corroborated by exact wakeups. The standby bucket was 10 (active), background AppOps defaulted to allow, and the package did not appear in the device-idle whitelist inspection. Zen mode was 0 and lock-screen notifications were enabled. Denied/revoked permission, battery restrictions and DND behavior were not exercised. Personal alarm reporting with missing permission was covered by the pre-alert bridge harness.

## Basic Alarm

**Pass for save, registration and delivery.** Created `Notiva Validation Basic` in Notiva with description `Physical delivery check`. Android registered an exact wakeup for 13:54:00 IST (epoch 1795767840000 ms). Android posted the alarm at 13:54:00.454 and displayed the native alarm activity at 13:54:01.984. The notification title and body were not captured before the alarm screen closed.

## Pre-alert

**Pass.** The five-minute pre-alert for `Notiva Validation Daily` was registered separately for 13:55:00 and posted at 13:55:00.128. Vivo’s lock screen displayed the item title and `Notiva Validation Daily is due in 5 minutes.` The main alarm had its own 14:00 registration. Android posted the main alarm at 14:00:00.199. Both deliveries occurred within 0.2 seconds of their scheduled time, with one enqueue observed per test minute.

## Sound and Vibration

**Partial.** Vivo logged playback selection `sandy_summer` at 13:54:00.432. The high-priority `notiva-native-alarm-v2` notification had no direct channel sound or vibration on its enqueue record. The separate `reminders` pre-alert requested default sound and vibration. Audible output, sound identity by ear and motor vibration require physical confirmation. System volume and DND settings were left as found.

## Lock Screen

**Partial.** ADB confirmed keyguard showing before delivery. Android displayed the alarm activity and reported two actions on the public main alarm notification. The pre-alert text was directly visible on the lock screen. Notification tap navigation and privacy variations remain pending. The 14:00 alarm title and Done and Dismiss controls were visible in the lock-screen shade.

## Background

**Pass for delivery.** Home was pressed before the alarm, and the launcher was observed before the phone was locked. Android delivered the exact alarm and started Notiva’s native alarm activity from the background.

## Swiped Away

**Physical pending.** The observed basic delivery followed Home and screen lock. A separate Recents swipe test is required. Force Stop was not used. Android 15 cancels pending intents when an app enters the stopped state and gives the app a chance to re-register after user interaction leaves that state. [Android 15 stopped-state behavior](https://developer.android.com/about/versions/15/behavior-changes-all#stopped-state)

## Done

**Physical pending.** Verify the correct item or occurrence, recorded note, closure and idempotence after tapping Done.

## Dismiss

**Partial.** The lock-screen shade exposed Dismiss, but the notification remained after an ADB tap while the keyguard was engaged. Action and item-state verification require an unlocked device.

## Grouped Same-Minute Alarm

**Physical pending.** Verify two independently identifiable items, grouping, correct Done target, Dismiss scope and registration count.

## Personal Recurrence

**Partial.** Created `Notiva Validation Daily` on Vivo. The 14:00 main posted at 14:00:00.199. Android registered tomorrow’s 13:55 pre-alert (epoch 1795854300000 ms) and 14:00 main (epoch 1795854600000 ms) before Notiva was opened again for verification. Android recorded the next main registration at 14:00:00. Next physical delivery and the persisted master count remain unverified.

## Shared Alarm

**Physical pending.** Recipient delivery, shared identity, recipient action and cancel cleanup still require a one-time shared test.

## Shared Recurrence

**Physical pending.** No physical shared first-occurrence delivery was captured in this run.

## Native Automatic Re-arm

**Physical pending.** The JVM harness exercises the production Kotlin receiver and scheduler with Android test doubles. Physical proof requires a targeted shared series, before/after AlarmManager evidence, no Notiva reopening, no JS runtime and no Metro or network connection from the first delivery through re-arm. A second physical firing is still pending.

## Re-arm After Done

**Physical pending.** Verify shared occurrence completion and the next Android registration.

## Re-arm After Dismiss

**Physical pending.** Verify shared alarm closure and the next Android registration.

## Reschedule Cleanup

**Physical pending.** Check the old and new registrations, absence of delivery at the old minute and delivery at the new minute.

## Cancel/Delete Cleanup

**Physical pending.** Verify personal delete and shared cancellation remove future registrations. A cancelled shared series should leave no future registration.

## Target Removal Cleanup

**Physical pending.** Remove Vivo from a registered shared test series and confirm recipient alarm removal and retained creator/master history.

## App Restart

**Physical pending.** Compare registration counts before and after a normal app restart.

## Reboot Restore

**Physical pending.** Vivo was not rebooted. Observe restoration and delivery on a dedicated reboot run.

## Duplicate Prevention

The basic alarm had one matching exact wakeup at 13:54. The Daily reminder had separate main and pre-alert wakeups at different timestamps. Reschedule, shared re-arm, grouping and restart comparisons are still pending.

## Native Diagnostics

- `dumpsys alarm` showed zero-window `RTC_WAKEUP` entries for Notiva’s main `AlarmReceiver` and its separate `pre` registration.
- Android notification events recorded the one-time alarm at 13:54:00.454, the advance notification at 13:55:00.128 and the Daily alarm at 14:00:00.199. All are Vivo local time.
- The lock screen showed the advance notification body. The Daily main notification showed its title and two actions. Native logs selected the configured `sandy_summer` sound for both main alarms.
- After the Daily main fired, the next exact main and pre-alert were present in AlarmManager. The shared recipient, action handling, target removal and cancellation paths still need physical diagnostic captures.

## Bugs Found and Fixed

No product defect was established or fixed in the exercised paths. Native and application code were unchanged. No APK rebuild or reinstall was needed for this run. No Git commit or push.

## Automated Tests

- Backend: **263 passed**, 0 failed, cancelled or skipped. Initial parallel runs failed to start several isolated MongoDB fixtures or hit MongoDB’s 500 MB index reserve on the host. The serial retry passed using the repository’s `NOTIVA_TEST_INDEX_DISK_MB=32` setting for disposable fixtures.
- Shared native JVM harness: **1,320 JS/Kotlin parity cases passed** across all supported repeat types and three host time zones. Kotlin receiver/scheduler assertions also passed for native re-arm, paired pre-alerts, duplicate delivery, offline grouping, reboot persistence, edits and cancellation/membership cleanup using Android doubles. The harness emitted an access-denied message on compiler archive cleanup but ran the Java assertions and returned success.
- Native JVM Daily, Weekly, Weekdays and NativePreAlert Java regressions passed against existing compiled Kotlin classes. JS native alarm and pre-alert integration scripts passed.
- Personal master recurrence passed 904 assertions. Personal reminders, sync, deletion, conflicts, notification history and isolated device-restore scripts passed. Shared recurrence, targets and rendered UI passed 16, 8 and 24 checks respectively. Shared items, team UI and workspace navigation scripts also passed.
- `scripts/test-action-stack.cjs` failed before running its assertions. Its VM loader treated `expo-notifications` as the local path `services/expo-notifications.ts`. This is a test harness failure and leaves a gap in Done-action regression coverage.
- TypeScript `tsc --noEmit` passed. The project lint command `npm run lint` passed with 5 warnings and 0 errors. A bare ESLint scan of the whole directory also included generated build tooling and test scripts and failed. The reported lint result uses the project command.

## Physical Coverage Matrix

| Test | Physical Vivo | Automated | Result | Notes |
| --- | --- | --- | --- | --- |
| Basic Alarm | Observed in part or in full | Native alarm integration | Pass for save, registration and delivery | Created `Notiva Validation Basic` in Notiva with description `Physical delivery check`. Android registered an exact wakeup for 13:54:00 IST (epoch 1795767840000 ms). Android posted the alarm at 13:54:00.454 and displayed the native alarm activity at 13:54:01.984. The notification title and body were not captured before the alarm screen closed. |
| Pre-alert | Observed in part or in full | Native pre-alert bridge and Kotlin scheduling | Pass | The five-minute pre-alert for `Notiva Validation Daily` was registered separately for 13:55:00 and posted at 13:55:00.128. Vivo’s lock screen displayed the item title and `Notiva Validation Daily is due in 5 minutes.` The main alarm had its own 14:00 registration. Android posted the main alarm at 14:00:00.199. Both deliveries occurred within 0.2 seconds of their scheduled time, with one enqueue observed per test minute. |
| Sound | Native playback selected | Audio selection and notification configuration | Partial | Audible output and tone identity await confirmation. |
| Vibration | Motor output unverified | Audio selection and notification configuration | Physical pending | Pre-alert requested vibration. |
| Lock Screen | Observed in part or in full | Native alarm activity and notification contracts | Partial | ADB confirmed keyguard showing before delivery. Android displayed the alarm activity and reported two actions on the public main alarm notification. The pre-alert text was directly visible on the lock screen. Notification tap navigation and privacy variations remain pending. The 14:00 alarm title and Done and Dismiss controls were visible in the lock-screen shade. |
| Background | Observed in part or in full | Native receiver and service | Pass for delivery | Home was pressed before the alarm, and the launcher was observed before the phone was locked. Android delivered the exact alarm and started Notiva’s native alarm activity from the background. |
| Swiped Away | Pending | JVM receiver and persistence | Physical pending | The observed basic delivery followed Home and screen lock. A separate Recents swipe test is required. Force Stop was not used. Android 15 cancels pending intents when an app enters the stopped state and gives the app a chance to re-register after user interaction leaves that state. [Android 15 stopped-state behavior](https://developer.android.com/about/versions/15/behavior-changes-all#stopped-state) |
| Done | Pending | Kotlin action contracts and personal item sync | Physical pending | Verify the correct item or occurrence, recorded note, closure and idempotence after tapping Done. |
| Dismiss | Observed in part or in full | Kotlin action contract | Partial | The lock-screen shade exposed Dismiss, but the notification remained after an ADB tap while the keyguard was engaged. Action and item-state verification require an unlocked device. |
| Grouped Same-Minute Alarm | Pending | Kotlin grouping and duplicate delivery | Physical pending | Verify two independently identifiable items, grouping, correct Done target, Dismiss scope and registration count. |
| Personal Recurrence | Observed in part or in full | Daily, Weekly, Weekdays and master recurrence | Partial | Created `Notiva Validation Daily` on Vivo. The 14:00 main posted at 14:00:00.199. Android registered tomorrow’s 13:55 pre-alert (epoch 1795854300000 ms) and 14:00 main (epoch 1795854600000 ms) before Notiva was opened again for verification. Android recorded the next main registration at 14:00:00. Next physical delivery and the persisted master count remain unverified. |
| Shared Alarm | Pending | Backend shared items and frontend shared UI | Physical pending | Recipient delivery, shared identity, recipient action and cancel cleanup still require a one-time shared test. |
| Shared Recurrence | Pending | Shared recurrence backend/frontend and JS/Kotlin parity | Physical pending | No physical shared first-occurrence delivery was captured in this run. |
| Native Automatic Re-arm | Pending | Kotlin re-arm and 1,320 JS/Kotlin parity cases | Physical pending | The JVM harness exercises the production Kotlin receiver and scheduler with Android test doubles. Physical proof requires a targeted shared series, before/after AlarmManager evidence, no Notiva reopening, no JS runtime and no Metro or network connection from the first delivery through re-arm. A second physical firing is still pending. |
| Re-arm After Done | Pending | Shared occurrence completion and Kotlin action contract | Physical pending | Verify shared occurrence completion and the next Android registration. |
| Re-arm After Dismiss | Pending | Kotlin Dismiss contract and re-arm | Physical pending | Verify shared alarm closure and the next Android registration. |
| Reschedule Cleanup | Pending | Native integration, pre-alert bridge and Kotlin edit coverage | Physical pending | Check the old and new registrations, absence of delivery at the old minute and delivery at the new minute. |
| Cancel/Delete Cleanup | Pending | Personal deletion sync, shared cancellation and Kotlin cleanup | Physical pending | Verify personal delete and shared cancellation remove future registrations. A cancelled shared series should leave no future registration. |
| Target Removal Cleanup | Pending | Shared target frontend and backend, Kotlin cleanup | Physical pending | Remove Vivo from a registered shared test series and confirm recipient alarm removal and retained creator/master history. |
| App Restart | Pending | Shared reconciliation, pre-alert restart and device-restore harness | Physical pending | Compare registration counts before and after a normal app restart. |
| Reboot Restore | Pending | Kotlin reboot restoration with test doubles | Physical pending | Vivo was not rebooted. Observe restoration and delivery on a dedicated reboot run. |
| Duplicate Prevention | Observed in part or in full | Kotlin duplicate delivery and frontend reconciliation | Partial | The basic alarm had one matching exact wakeup at 13:54. The Daily reminder had separate main and pre-alert wakeups at different timestamps. Reschedule, shared re-arm, grouping and restart comparisons are still pending. |

## Remaining Work

- Confirm sound and vibration with a person near Vivo. Verify action taps and detail navigation after unlocking.
- Prioritize first shared recurring recipient delivery and offline native re-arm. Capture AlarmManager before and after the first fire while the app stays closed and the phone is isolated from Metro and network. Confirm the second occurrence actually fires when practical.
- Complete the physical checks marked pending or partial in the matrix, including reboot on a suitable test device. The two personal validation items were created on the signed-in Vivo account.
