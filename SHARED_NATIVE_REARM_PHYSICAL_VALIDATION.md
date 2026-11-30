# Shared Native Re-arm Physical Validation

**PASS.** Vivo V2432, Android 15 (API 35) · 27 November 2026 · all times IST.

## Environment

- ADB was connected to Vivo. The installed Notiva debug APK matched the existing workspace APK by SHA-256 (`7c7c78a87b1cbdaf8810e62531929289c6c7c9d4267b95c690acd02642523c5e`).
- MongoDB was running and the local backend responded on port 5000. The existing app bundle initially displayed a network error. A separate Metro session on port 8091 used `EXPO_PUBLIC_API_URL=http://127.0.0.1:5000` through USB reverse. The Vivo app then fetched the organization, saved its shared reminders and displayed server-backed recipient details and Inbox entries. No source configuration changed.
- Android user 0 had notification permission granted and exact-alarm AppOps `allow`. DND was off and internal and external ringer modes were Normal. Speaker alarm volume was 15/15, media volume 4/15, and neither stream was muted. System ring vibration was enabled and the stored shared alarm payload had `vibration=true`.
- Android's main `notiva-native-alarm-v2` channel had high importance, no channel sound and channel vibration disabled. Notiva's native alarm service supplies sound and vibration separately. Volume, DND and vibration settings were left as found.

## Shared First Alarm

**PASS on Vivo.** Created `SHARED NATIVE REARM TEST` as a Daily Shared Reminder, selected only the signed-in Vivo user, and verified it was pending in that user's Inbox. The series timezone was `Asia/Calcutta`. Android registered one exact main wakeup for **27 November at 14:32:00**.

The phone was locked before delivery. Android started Notiva via `AlarmReceiver` at **14:32:00.060**, enqueued the public alarm notification at **14:32:03.008** and displayed the native alarm activity at **14:32:04.671**. The native screen showed `Shared · SHARED NATIVE REARM TEST`, the correct date and time, and Done and Dismiss. The test reminder had no description.

## Audible Sound

**PASS on Vivo, confirmed by the person at the device.** They heard the 14:32 alarm. The service logged `sandy_summer` playback selection at 14:32:02.997. The human observation confirms audible output.

## Vibration

**PASS on Vivo, confirmed by the person at the device.** They physically felt the 14:32 alarm vibrate.

## Native Automatic Re-arm

**PASS on Vivo.** At 14:31:19 the app's previous process was gone, Android reported `stopped=false`, keyguard was showing, and the phone had no active default network. Wi-Fi and mobile data were temporarily disabled and all ADB reverse mappings were removed. The app was never force-stopped. At 14:32 the OS started a fresh process for the native receiver. The phone still had no active default network at 14:32:02.

Before any app reopening, action, network restoration or manual refresh, `dumpsys alarm` showed a single exact `RTC_WAKEUP` for **28 November at 14:32:00** (`1795856520000` ms). Android recorded its creation at 14:32:02. The native registry preserved series fingerprint `449E99BCC2AE` and advanced the occurrence from `1|2026-11-27T14:32` to `1|2026-11-28T14:32`. The old wakeup was absent. Connectivity and the original two USB reverse mappings were restored after capture, along with the temporary Metro mapping for follow-up tests. The second physical delivery is due the next day.

## Re-arm After Done

**PASS on Vivo.** The separate `SHARED NATIVE REARM DONE` reminder was due on 27 November at 14:35:00. Android enqueued its alarm at 14:35:00.146. I tapped the native Done button and the shared detail opened for that reminder with the alarm handoff message. The detail showed the 27 November 14:35 occurrence as Completed, one of one eligible recipients completed, and the Daily series active. The capture shows the completed state after the alarm handoff. It does not show a separate confirmation tap.

Android had one exact main wakeup for 28 November at 14:35:00 (`1795856700000` ms) before Done and one after the completed state was visible. The native registry preserved the series fingerprint `40DBD7C17868` and recorded the next occurrence key `1|2026-11-28T14:35`.

## Re-arm After Dismiss

**PASS on Vivo.** Android enqueued the separate `SHARED NATIVE REARM DISMISS` alarm at 14:38:00.616. I tapped Dismiss while its title was visible. Android removed the alarm notification at 14:38:12.121, and the native alarm service was no longer listed. The recipient detail showed `Your response: pending`, zero of one recipients completed, and an active Daily series. The occurrence badge displayed **Missed** after its due time.

Android retained one exact wakeup for **28 November at 14:38:00** (`1795856880000` ms). The series fingerprint stayed `689D45F6A8A9` and the occurrence key advanced to `1|2026-11-28T14:38`.

## Duplicate Prevention

**PASS on Vivo.** Immediately after the isolated fire, AlarmManager contained one exact wakeup at the next TEST time and zero at its expired time. After the two action checks and an app refresh, there was still exactly one pending main wakeup for each test series at its next due minute, 14:32, 14:35 and 14:38. The test series had no pre-alerts.

## Automated Supporting Tests

- Shared recurrence backend passed **24 of 24** tests using the isolated MongoDB fixture with the supported 32 MB test-only index reserve. Shared recurrence frontend passed **16 of 16** checks.
- The shared native JVM harness passed **1,320 JS/Kotlin parity cases** and Kotlin receiver/scheduler tests for native re-arm, deduplication, offline grouping, restoration, edits and cleanup. The compiler reported an archive-cleanup access warning in the Gradle cache. The Java assertions ran and the harness exited successfully.
- Native alarm integration, native pre-alert integration and the Kotlin Daily scheduler regression passed.
- TypeScript passed. Project lint passed with **0 errors and 5 warnings**.

## Bugs Found and Fixed

No product defect was established. No product code changed. Native changed **No**. APK rebuilt **No**. Git commit **No**. Git push **No**.

## Remaining Alarm Gaps

The next physical deliveries are due on 28 November at 14:32, 14:35 and 14:38 IST. The three test series were left active. This run verified the next Android registrations. It ended before those next-day alarms were due.
