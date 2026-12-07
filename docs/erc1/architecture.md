# System architecture

## Current components

- **Browser clients:** `classic/` is the active Worker root route and legacy-complete workspace; `ui/` is a parallel application surface retained in the asset bundle. Both call the same `/api/*` interface. This release preserves both and does not consolidate their UI code.
- **API/runtime:** `worker/index.js` implements the fetch handler and API. `worker/storage.js` exposes the object bucket abstraction. Cloudflare runs the Worker entrypoint; Node.js adapts HTTP requests to the same handler.
- **Relational data:** Cloudflare D1 or local SQLite stores identities, product models, posts, assignments, comments, notifications, audit events, attachments metadata, checklists, sessions, and direct messages.
- **Object data:** R2 when explicitly bound; otherwise D1 `storage_objects` or Node's SQLite-backed object adapter stores JSON and binary attachments. No separate object-store migration happens automatically.
- **Schema changes:** ordered SQL files in `drizzle/`; Node records applied filenames in `_app_migrations`. D1 uses the repository migration process/configuration.
- **AI adapter:** `/api/mrc-ai` is provider-neutral and only sends data to an explicitly allowlisted endpoint. No company provider is configured by this repository.

## Deployment topology

```text
Browser -> HTTPS edge/reverse proxy -> Worker API -> D1 + optional R2
                                   \-> Node HTTP adapter -> SQLite + local object storage
```

The Node runtime defaults to `127.0.0.1`; expose it only behind an IT-managed HTTPS reverse proxy. Cloudflare test hosting remains separate. Repository README states GitHub pushes do not deploy the live test site.

## Trust boundaries

1. Browser input is untrusted; API validates session, same-origin write requests, input size and access rules.
2. `oai-authenticated-*` headers are ignored by standalone Node and are only trusted when deployment explicitly enables the trusted gateway flag.
3. AI endpoint/key are runtime secrets. Hostname allowlisting and redirect rejection prevent accidental forwarding to an unapproved endpoint.
4. GitHub stores source and documentation only. Runtime data, uploaded content, identities, and secrets must stay in approved private services.

## Not decided here

Company SQL vendor, Entra ID/SSO mode, approved network topology, LLM provider, data classification/retention, backup RPO/RTO, and production deployment remain IT decisions. SQLite is a functional standalone runtime, not a claim of production-scale multi-node SQL service.
