# Credential Containment Report

**PARTIAL.** The local Git index no longer tracks `backend/.env`. The developer's file remains byte-for-byte unchanged. JWT and SMTP rotation remains required, and the backend startup check stopped at the unavailable local MongoDB.

## Tracked Sensitive Files

| File | Secret type | Tracked before → after | In Git history | Severity |
| --- | --- | --- | --- | --- |
| `backend/.env` | JWT signing and HMAC secret | Yes → No | Yes | CRITICAL |
| `backend/.env` | SMTP authentication credential and account identifier | Yes → No | Yes | HIGH |
| `backend/.env` | Local MongoDB URI | Yes → No | Yes | LOW for the URI itself. The inspected URI values contained no username or password |

## Credentials Found

The env file held populated JWT and SMTP secret fields. The scan found zero confirmed hardcoded operational credentials outside that env file. It found no additional credential-bearing MongoDB URI, private key or clear provider token matching the scan's signatures. This is a scoped local scan. Credential validity and external exposure were unverified.

## Current Git Exposure

The index records a staged deletion. HEAD and its reachable history still contain the original file until a later commit and coordinated history cleanup. No commit, push or rewrite occurred. The staged review used filename/status and numstat and reviewed additions with deletions excluded. A raw diff of the deletion would render the prior credential lines.

## Files Untracked From Git

`backend/.env` was removed with `git rm --cached`. The local file still exists, its before/after hash matched, and Git reports it ignored. No unrelated staged change was introduced.

## .gitignore Changes

Consolidated the local env rules to ignore `.env` and `.env.*` at any depth and allow `.env.example`. Added an ignore rule for `*.keystore`. Verified root and nested env paths and that both examples are eligible for tracking.

## Environment Example

- `backend/.env.example` documents the actual `MONGO_URI`, `JWT_SECRET`, SMTP variables, listener port and deletion retention. Secret fields are blank and numeric/boolean settings are safe defaults. The application does not use a separate `JWT_REFRESH_SECRET` today.
- Root `.env.example` documents the public `EXPO_PUBLIC_API_URL` and keeps backend credentials out of the client build.

## Hardcoded Secret Audit

Scanned tracked paths, signature patterns and likely literal assignments in application, backend, scripts, test, configuration and report files with filename-only results. Compared the local and historical env JWT and mail values against tracked text files in memory. No exact matches outside the env file were found. Disposable fixture JWT/password literals were classified **FALSE POSITIVE** for operational credentials. The generated Android debug signing configuration remains a separate release blocker.

## JWT Findings

Signing, verification, refresh derivation and recovery OTP HMAC use `JWT_SECRET` from the environment. There was no production fallback. Production startup now rejects a missing or whitespace-only secret before database initialization. The rejection prints the variable name only. Backend database startup logging now reports the error class in place of driver error text.

## SMTP Findings

Transport reads `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER` and `SMTP_PASS` from the environment. No default username or password is used. Transport debugging is disabled. Missing required mail configuration fails before a transport is created, and recovery routes return generic errors. No email was sent or external credential provider contacted.

## Rotation Required

| Credential | Classification | Reason |
| --- | --- | --- |
| JWT secret in tracked env history | ROTATE REQUIRED | Committed signing/HMAC material |
| SMTP password/app password in tracked env history | ROTATE REQUIRED | Committed mail authentication material |
| SMTP account identifier | NO ROTATION NEEDED by itself | Rotate its authentication credential. Change the account if provider review calls for it |
| Inspected local MongoDB URI | NO ROTATION NEEDED for the inspected URI | No embedded credential was found |
| Disposable test credential literals | NO ROTATION NEEDED | Test-only values |

## Manual Rotation Plan

### JWT and session cutover

1. Identify each environment that ever used the exposed key. Generate a distinct high-entropy replacement for each with a cryptographic generator or secret manager using at least 32 random bytes. Store it directly in the approved secret store. Avoid console output, tickets, Git and client build variables.
2. Prepare a coordinated cutover. Pause ingress or drain old instances so none continue to accept the old signing key after traffic resumes. Set the new `JWT_SECRET` on every backend instance.
3. Before reopening traffic, revoke existing sessions using the approved administrative procedure. Clear active refresh proofs and takeover challenges and invalidate outstanding recovery/reset state as appropriate. JWT replacement alone does not revoke persisted refresh proofs. Plan for users to sign in again and request new recovery codes.
4. Restart all instances and verify production starts without credential output. From a controlled account, confirm an old access token fails on a protected route and an old refresh proof and takeover challenge are rejected. Confirm fresh login, refresh and logout succeed. Restore traffic only after old instances are confirmed retired.

### SMTP cutover

1. Open the mail provider credential settings through the account owner. Revoke the exposed password or app password; coordinate the cutover window if recovery mail is in active use.
2. Create a separate limited-purpose replacement credential and store it in the deployment secret store. Update `SMTP_USER` and `SMTP_PASS` as needed and verify host, port and TLS settings. Reload all application instances that send mail.
3. Under provider approval, confirm transport authentication and recovery email delivery using a controlled mailbox. Confirm the old password is revoked and review recent provider activity and send limits. No provider steps were executed in this task.

## Git History Risk

Reachable env commits include `81d3611` and `67a7072`. Rotate first. Plan a separately approved coordinated cleanup with git filter-repo or equivalent, including remote refs and collaborator clones. History cleanup cannot revoke an exposed credential. No history rewriting was performed.

## Tests

- PASS — 65 backend session, profile and recovery tests. Frontend session-renewal and recovery-auth checks passed.
- PASS — backend syntax check and production missing-secret guard. A blank JWT secret exited with status 1 before MongoDB initialization.
- PASS — missing SMTP rejected before creating a transport. No test email sent.
- PASS — TypeScript and project lint. Lint reported five warnings and zero errors.
- FAIL · ENVIRONMENT — `npm run dev` loaded the preserved local env and reached database initialization. It reported `MongooseServerSelectionError`; the MongoDB Windows service was stopped and port 27017 had no listener. The audit-started watcher was stopped. A healthy listen from this run could not be verified.

## Remaining Actions

Restore the configured development MongoDB service and repeat the startup smoke check. Rotate the exposed JWT and SMTP credentials through the account owners, review provider access and schedule approved Git history cleanup. The next release blocker is production HTTP/LAN fallback removal.
