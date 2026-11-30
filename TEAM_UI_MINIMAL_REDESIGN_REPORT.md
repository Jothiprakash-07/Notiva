# Team UI Minimal Redesign

## Screens redesigned

| Screen | Changes |
| --- | --- |
| Inbox | Compact header and organization switcher, Active / Completed / All filters, type icons, status chips, source organization and schedule metadata. |
| Created | Compact create action, Active / Completed / Cancelled filters, and cards with the saved audience, occurrence or schedule, completion information and recipient count where available. |
| Teams and Team detail | Compact team rows and real membership counts. Team detail separates assigned members from candidates and uses initials and short actions. Existing create, edit, assign, remove and archive flows are preserved. |
| Organization | Organization name and role, live member and team totals, permission-scoped join code and pending request count, and compact links to the directory, teams and requests. Counts appear when the corresponding read succeeds. |
| Member detail | Identity, initials, role, joined date, assigned teams and existing Admin permission controls. Management remains Owner-gated. |
| Join Requests | Identity and status chips, compact Approve and Reject actions, and preserved request and decision history. |
| Shared item detail | Type, status, schedule, recurrence, creator, audience and recipient information. Existing recipient and creator controls use compact buttons. |
| Create and edit shared item | Grouped Details, Schedule and Recipients, with compact fields, recurrence choices, target choices and save controls. Existing fields and payloads are preserved. |

## Shared components and colors

- Updated the Team screen shell, organization switcher, shared item card and loading, error and empty states.
- Reused the existing Notiva purple, text, surface and status colors from the Profile styles and item color tokens. Added Team-only button, field, icon, initials, status and row styles. Controls keep a minimum 44 dp tap height and wrap for narrow layouts.
- Kept the five Team tabs and their destinations. The Team tab bar is two points shorter and uses a border in place of its shadow. Normal tabs keep their original styling.
- Used the written design direction. The attachment contained the brief and supplied no image files.

## Scope verification

| Item | Changed |
| --- | --- |
| Existing Notiva colors preserved | Yes |
| Normal Home UI | No |
| Reminders UI | No |
| Analytics UI | No |
| Profile UI | No |
| Normal navigation styling | No |
| Team authorization, mutations and business logic | No |
| Backend | No |
| Native code | No |
| APK rebuild required | No |

The redesign adds display filters and read-only summaries. Organization, team and shared item mutations retain their existing APIs and checks. Recurrence, alarm, authentication and session code were outside this redesign. Existing workspace changes from the earlier validation tasks were left in place.

## Files changed for this redesign

- `app/(tabs)/_layout.tsx`
- `app/screens/shared/create.tsx`, `item.tsx`, `member-role.tsx`, `organization.tsx`, `teams.tsx`
- `components/shared/SharedUI.tsx`, `SharedWorkspace.tsx`, `SharedDateTime.tsx`, `SharedTargetPicker.tsx`
- `scripts/test-workspace-navigation.cjs`, `test-organization-join-ui.cjs`, `test-shared-ui.cjs`
- `TEAM_UI_MINIMAL_REDESIGN_REPORT.md`

## Tests

- Backend Team, Organization and Organization Creation suites passed all **63 checks**. Default disposable MongoDB startup failed on the nearly full host drive. A serial rerun used smaller journals and a smaller index reserve for disposable test databases only. No MongoDB service or fixture source changes were made.
- Frontend Team workspace navigation, Team UI, Organization join and create UI, Admin permissions, shared UI, shared services, shared target and shared recurrence scripts passed. The shared UI suite passed 24 checks, including audience refresh and Active/All history filtering. The navigation test verifies both Team styling and the original normal-tab options.
- TypeScript and diff whitespace checks passed. Lint passed with zero errors and five pre-existing warnings.

## Physical Vivo result

- Inspected Inbox, Created, Teams, Organization, Team detail, Member detail, Join Requests, shared item detail and the shared create form with the installed Vivo dev client. Confirmed compact actions, readable long fixture titles and team names, real audience and count labels, Owner controls and restored normal tabs when leaving Team through Home.
- Inspected the Weekdays/Weekly controls and recipient choices without submitting a new item for the redesign. The Organization fixture had no pending requests, so the Approve/Reject interaction and permission gating were checked in the frontend and backend suites.
- Physical inspection was completed at the original Android font scale. An increased-font attempt restarted the app into the developer shell and did not yield a usable Team screen. Restored the original 1.0 setting. Physical rendering at elevated font scale remains unverified.

No Git commit or push.
