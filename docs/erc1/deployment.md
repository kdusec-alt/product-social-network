# Intranet deployment guide

## Prerequisites

- IT-approved Node.js 22.13+ runtime (Node 24 is the documented recommendation).
- Private server filesystem with a persistent local data volume.
- HTTPS reverse proxy managed by IT; keep the app bound to loopback unless network policy says otherwise.
- A controlled service account, monitoring/log retention policy, and backup destination.

## Install and start

1. Obtain the accepted source commit/tag from the ERC 1 PR; verify its SHA and review approvals.
2. Run `npm run build`, then `npm test` in the release checkout.
3. Copy `.env.example` to a private environment file outside version control. Configure demo identity values only for pilot use. Do not use shared demo-password mode for production.
4. Set `DATA_DIR` to persistent disk. Keep it out of the source tree and restrict file permissions to the application service account.
5. Start with `node --env-file=/private/path/pcn.env scripts/server.mjs`. Defaults: `HOST=127.0.0.1`, `PORT=3000`.
6. Configure reverse proxy TLS and `PUBLIC_ORIGIN=https://<approved-intranet-host>`. Preserve `Set-Cookie`, streaming request bodies, and forwarding of the external host/origin. Do not rewrite caller identity headers into trusted identity unless the approved gateway validates them.
7. Configure health monitoring through an IT-owned probe. There is no dedicated readiness/health endpoint in this branch; `/` returning the app is a basic process check only.

SQLite uses WAL and foreign keys. The launcher applies pending `drizzle/*.sql` files transactionally and records names in `_app_migrations`. Do not mount the same SQLite database over shared network storage for multiple writers. For multi-instance/high concurrency or corporate SQL Server/PostgreSQL/MySQL, IT must select an adapter and validate its transaction/index behavior; none is claimed here.

## Cloudflare test environment

The Worker remains in the repository and `wrangler.jsonc` keeps the current D1 binding. This repository documents that GitHub pushes do not deploy the current Cloudflare test site. Use the existing controlled Cloudflare workflow; do not deploy this branch before acceptance.
