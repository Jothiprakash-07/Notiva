# Atlas staging integration checks

29 December 2026

**Open release risk.** Atlas reported only `readWriteAnyDatabase`. The application user can read and change data across application databases, including databases added later. Before release, use separate credentials scoped to the required database and retest startup, indexes and transactions. Keep production data off this cluster.

Before and after testing, the authenticated database inventory showed only `notiva_staging`, `admin` and `local`. This verifies visible database separation at test time. Atlas project configuration, other clients and network access were not independently verified.

All writes used fresh, randomly named databases on the staging cluster. Atlas rejected the initial long name and denied dropping a database. The runner removed test collections individually and verified no temporary databases remained visible.

| Check | Result |
| --- | --- |
| Cleanup script adapted in memory for Atlas | Passed minimal archival, removal, active item preservation and idempotent retry |
| Deletion feed script adapted in memory for Atlas | Passed owner isolation, soft and archived deletion visibility and incremental boundaries |
| Backend index preparation and loopback HTTP routes | Passed registration and login for two synthetic accounts, second-device conflict, profile, refresh, logout and rejection after logout |
| Item and organization routes | Passed item creation, owner read, other account 404 and organization creation |

The table covers the initial loopback run. The follow-up below used the existing deployment.

## Deployed HTTPS and regression follow-up

Verified https://notiva-tcov.onrender.com against `notiva_staging`. A random registration ID was available, became unavailable while its marker existed in staging, then became available after removal. The production EAS profile points to this same URL. Confirm a separate production target before release.

Two disposable accounts passed registration, login, second-device conflict, authenticated profile, unauthenticated rejection, item creation and owner read, cross-account denial (404), refresh, logout and rejection after logout (401). Verified removal of both accounts, sessions, the item and test markers. No email was requested.

All 267 backend tests passed using `NOTIVA_TEST_MONGOD` pointing at the installed MongoDB 9.0 executable. The default 8.0 path was absent. TypeScript, lint on changed scripts and mail files, and 14 client scripts passed, including action stack, Kotlin daily scheduling, recurrence, offline stress, item sync, permissions and session renewal.

Android 15 device inspection found notification permission denied and exact alarm app-op at default. The harness verified channel creation before prompting, denial handling, settings shortcuts and scheduling after grants. On a fresh test install, save a reminder, test both denial and grant paths, return from Alarms & reminders, edit and save again, then confirm delivery with the screen locked. No phone settings or UI changed.

## Email activation and release gates

[Render Free blocks SMTP ports](https://render.com/docs/outbound-connections). The new backend transport uses the [Resend HTTPS API](https://resend.com/docs/api-reference/emails/send-email). The [free plan](https://resend.com/pricing) allows 100 emails daily and 3,000 monthly. The [test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) only reaches the account owner.

1. Stay on Free. [Verify an owned sending domain](https://resend.com/docs/dashboard/domains/introduction) using the provider's DNS records for SPF and DKIM. Set backend-only `MAIL_TRANSPORT=resend`, `RESEND_API_KEY` (sending only) and `MAIL_FROM` on that domain. Local Gmail SMTP remains the default.
2. Deploy the backend after approval. Test both recovery email verification and password reset with a controlled inbox. Transport tests mocked delivery and covered provider failure, quota rejection and missing configuration. No provider was activated.
3. Narrow Atlas access and separate production from staging. Confirm rotation and revocation of the historically tracked JWT secret and Gmail app password, including invalidation of old sessions. Verify any previously exposed database credentials were replaced. Keep secrets out of client builds and Git.
