# Isolated Version 2 Development Worker

The development Worker is deliberately separate from production:

| Environment | Worker | D1 database | Deployment |
|---|---|---|---|
| Production | `gc-rpg` | `gc-rpg-db` | Existing production workflow on `main` |
| Development | `gc-rpg-dev` | `gc-rpg-dev-db` | Manual workflow from `version-2-2d-development` only |

Do not point the development Worker at `gc-rpg-db`. Do not run the production deployment workflow to test Version 2.

## One-time Cloudflare setup

1. In Cloudflare, open **Workers & Pages → D1 SQL Database** (or **Storage & databases → D1**).
2. Create a new database named exactly `gc-rpg-dev-db`.
3. Open that database and copy its **Database ID**. This is an identifier, not a password.
4. In GitHub, open the repository **Settings → Secrets and variables → Actions → Variables**.
5. Add a repository variable named exactly `GC_RPG_DEV_D1_DATABASE_ID` and paste the development database ID as its value.
6. Confirm the repository Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are available to the development deployment workflow. The API token must permit managing Workers and D1 databases in this account.

The development Worker config contains a deliberate placeholder database ID. The deployment workflow substitutes the GitHub Actions variable at run time; the placeholder must never be replaced with the production database ID.

## First development deployment

1. Open **GitHub → Actions → Deploy Grand Concordance Development Worker**.
2. Choose **Run workflow**.
3. Select branch `version-2-2d-development` and run it.
4. The workflow runs syntax, regression, migration and build checks, applies migrations only to `gc-rpg-dev-db`, deploys only `gc-rpg-dev`, and checks its health endpoint.
5. If the workflow reports a missing variable or permission, stop and correct that setup before retrying. Do not run the production deployment workflow as a workaround.

Expected development URL: `https://gc-rpg-dev.grandconcordance.workers.dev`.

## Supabase evidence secrets

After the first successful development deployment, open the **gc-rpg-dev** Worker in Cloudflare and add these as Worker **Secrets** (not plain-text variables):

- `SUPABASE_URL`: the Supabase Project URL shown in the Supabase project API settings.
- `SUPABASE_SERVICE_ROLE_KEY`: the server-side Supabase service-role/secret key.

Never add the service-role key to GitHub, source files, browser code, or chat. Do not add these secrets to the production `gc-rpg` Worker during development. The Supabase bucket must remain private and be named `staff-evidence`.

## Safety boundary

- The development workflow is manual-only and refuses to deploy unless the selected GitHub branch is `version-2-2d-development`.
- The development Wrangler config names only `gc-rpg-dev` and `gc-rpg-dev-db`.
- The existing production deployment workflow and `worker/wrangler.toml` remain unchanged.
- This setup does not itself deploy anything, create a Cloudflare database, configure secrets, or prove that Supabase uploads work. Those steps require the one-time setup and successful real-account verification above.
