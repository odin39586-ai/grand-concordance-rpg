# Staff Command Room setup and release notes

The Staff Command Room is a server-authoritative feature. The visible staff badge is informational only; every request is checked against the signed-in account, assigned staff position, permissions, and the room access code.

## Required Cloudflare Worker secrets

Set these under **Cloudflare Dashboard → Workers & Pages → gc-rpg → Settings → Variables and Secrets**:

- `STAFF_ROOM_ACCESS_CODE`: a randomly generated high-entropy access code. Keep it in the Worker secret store; never place it in source control or a client-side file.
- `ADMIN_EMAIL`: the Founder account email, configured as a Cloudflare Worker **secret** (not a checked-in `[vars]` value). The Worker uses it to identify the sole protected Founder account. Non-Founder staff actions are routed through the role-aware Staff Command Room API; legacy moderation endpoints are Founder-only.

The access code is a second gate, not a substitute for the Founder/staff role. A normal player cannot enter the room even if they learn the code. The code is held only in page memory after entry and is not written to localStorage.

## First-time Founder setup

1. Add `ADMIN_EMAIL` as a Worker secret containing the email address used by the Founder account. Do not add it to `wrangler.toml` or GitHub source control.
2. Set `STAFF_ROOM_ACCESS_CODE` as a high-entropy Worker secret. Because the earlier code was disclosed in chat, generate a fresh replacement privately before release.
3. Deploy the Worker and apply migrations `0002_expand_base_levels.sql`, `0003_staff_command_room.sql` and `0004_seasonal_shop.sql` and `0005_staff_personnel_cases.sql` and `0006_base_decorations.sql` through the release workflow.
4. Sign in using the Founder account and open Staff Command Room.
5. Assign staff positions from the Personnel panel. Founder is intentionally excluded from the assignable role list.

## Security behavior and current scope

- Five failed access-code attempts in a 15-minute window lock that account out for 15 minutes; failed attempts are audited.
- Staff ranks and permissions are checked by the Worker, not trusted from the browser.
- The Founder is derived from the protected `ADMIN_EMAIL` Worker secret and cannot be removed through the staff interface.
- Chief Executive of Staff can appoint/remove only Chief Executive Moderator and Chief Executive Administrator.
- Head of Game Direction can manage all lower staff ranks; branch heads manage appointments within their own branch.
- Surveillance Watch is server-timed and pauses/resumes through the duty endpoint. Legacy moderator routes are blocked while a new staff position exists or an active watch is in effect.
- Executive-only appeals are branch-restricted for Chief Executive Moderator and Chief Executive Administrator.
- Missing evidence is visible in the logs as requiring executive review.
- The executive channel is visible only to executive ranks; the other three channels are available to all staff.

The initial interface provides staff chat with periodic refresh, rank assignment/removal, watch controls, player moderation, a rate-limited player report submission form and Moderation report queue, supervisor discipline requests, HR-level time-limited staff suspension, punishment logs, executive approvals and player/staff appeals. Worker/game restart controls are deliberately not exposed: this Worker has no safe restart-management API, and a UI button without a real, permission-checked operational action would be misleading. Executive-reviewed termination case management is implemented: supervisors submit a reason and optional evidence reference; only the appropriate executive branch may decide; approval removes staff privileges while preserving the person's player account. Secure evidence-file uploads with controlled retention and independent device/load testing remain release work. Player reports currently accept an optional text evidence reference; secure file uploads require a separately configured private object-storage bucket and retention policy.

## Release gates

Do not merge or deploy this feature until CI passes, the migration is checked against the current D1 schema, the Founder account is confirmed, the access-code secret is configured, and real-account role-boundary tests pass.
