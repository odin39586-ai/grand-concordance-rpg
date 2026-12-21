# Version 3 Worker Observability Runbook

## What the Worker configuration enables

Both `worker/wrangler.dev.toml` and `worker/wrangler.toml` enable:

- Workers Logs and invocation logs, sampled at 25%.
- Workers Traces, sampled at 5%.
- Workers Issues for grouped failed invocations, uncaught exceptions and HTTP 5xx responses.
- Query-string redaction to avoid retaining credentials or one-time codes in URLs.
- Persisted logs and traces in Cloudflare's Workers Observability datasets.

The configuration is source-controlled. The development settings take effect only after the isolated `gc-rpg-dev` deployment succeeds. Production settings take effect only on a separately authorized production deployment.

## Dashboard verification

After a successful development deployment:

1. Open Cloudflare Dashboard → Workers & Pages → `gc-rpg-dev` → Observability.
2. Confirm invocation logs appear after a health/readiness request (allow ingestion time).
3. Confirm the Logs view can filter by outcome, status and route.
4. Confirm Issues is enabled and a controlled test exception in a non-production environment is grouped.
5. Confirm Traces contains sampled Worker requests and D1 binding activity.
6. Confirm query-string redaction is active before using real account traffic.

Repeat against `gc-rpg` only after production release is explicitly authorized.

## Recommended monitors

Create and validate Cloudflare Monitors from Workers Observability Query Builder. The exact field names should be selected from the dataset schema shown by the account's Query Builder, rather than hard-coded from an assumed schema.

| Monitor | Suggested starting threshold | Response |
|---|---:|---|
| HTTP 5xx rate | Above 2% for 5 minutes, with a minimum request count | Check Workers Issues and recent deployment |
| Worker exception count | Any sustained increase over baseline | Inspect grouped Issues and stack traces |
| p95 request duration | Above 1 second for 5 minutes | Inspect sampled traces and D1 calls |
| D1 failures | Any sustained increase | Check D1 health, migrations and query errors |
| Readiness failures | Two consecutive failed checks | Stop release progression and investigate |

Configure notifications to an owner-controlled destination in Cloudflare. Do not put credentials, session tokens, email verification codes or personal save payloads in log fields or monitor messages.

## Release acceptance

- [ ] Development Worker logs, Issues and traces are visible after deployment.
- [ ] Query-string redaction is confirmed.
- [ ] 5xx, latency, D1 and readiness monitors are created and notifications tested.
- [ ] The same configuration is included in the production Wrangler file.
- [ ] Production dashboard verification is completed only after an approved production deployment.

This runbook and Wrangler configuration do not claim that account-specific Cloudflare monitors or notification destinations have already been created. Those require access to the Cloudflare account dashboard.
