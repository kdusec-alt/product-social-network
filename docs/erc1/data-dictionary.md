# Database schema and data dictionary

The migration SQL under `drizzle/` is authoritative. This release does not alter table structure. All IDs are text unless shown otherwise; timestamps are stored as ISO-like text; foreign keys are enabled in Node SQLite.

| Table | Purpose and important columns |
|---|---|
| `users` | `id` PK; unique `email`; `display_name`, `unit`, `role`, `created_at`. |
| `invites` | Invited email PK; display name, unit, role, adding actor and creation time. |
| `models` | Product/model + colorway master. Unique `(code,color)`; season, factory, phase, launch/readiness dates and creator/timestamps. |
| `posts` | Issue/social records linked to model and author; kind/title/body/status/owner/due/source/source_hash/timestamps. Unique partial index prevents duplicate non-null source hashes; model/time index supports feed. |
| `assignments` | Work unit/person, request, status, due date, update actor and timestamp, linked to post. Index on `(assignee_id,status)`. |
| `comments` | Post discussion with author, body and creation time. |
| `notifications` | Per-user notification, kind/message/actor/post, created and read timestamps. Indexed by user/time. |
| `audit_events` | Actor, action, entity type/id, JSON details and time. API currently exposes latest 100 to admins. |
| `attachments` | SQL metadata and object key for post/comment attachments; uploader, name, MIME, byte size, time. |
| `checklist_items` | Model checklist with template ID/unit, zh/vi/en labels, target rule, status/note/update actor/time. Indexed by model/unit. |
| `demo_sessions` | SHA-256 token hash PK, user ID and expiration. Session cookie is HttpOnly/Secure/SameSite=Lax. |
| `direct_messages` | Sender, recipient, body and timestamp; sender/time and recipient/time indexes. |
| `direct_message_attachments` | One attachment record per message, with owner, object key, name, MIME, size and time. |
| `storage_objects` | Object key PK, BLOB value, metadata JSON, byte size, updated time; per-object <=1 MiB and key <=512 bytes. |
| `storage_usage` | Singleton byte counter maintained atomically by triggers; total object-store quota 300 MiB. |
| `classic/*` objects | JSON documents stored in object layer for classic posts, MRC projects, history/revisions, profiles and evidence metadata; actual shape is owned by classic app routes and JS. |

## Indexes and constraints

- `users.email` unique; `models(code,color)` unique; foreign keys link relational entities.
- `posts_source_hash` partial unique index blocks duplicate imported source records.
- Feed, assignee, notification, message, and checklist indexes are listed in migrations.
- Object layer triggers enforce quota and maintain usage. Migration DDL is additive/`IF NOT EXISTS`; ERC 1 adds no migration.

## Data integrity caveats

Classic MRC/post state is partly JSON object storage, not normalized SQL. `mrc/records/{id}.json` stores meeting agenda, notes, decision, action references, status and minutes under a canonical `projectId`; each update writes a `mrc/history/{id}/` snapshot and an audit event. Linked issue IDs refer to existing posts, and checks/images remain in the MRC project record. Published meeting decisions are projected into `/api/knowledge`; no parallel product master is created. These JSON records have no cross-record SQL transactions or database-level field constraints. IT should decide whether and when to normalize it after preserving compatibility and validating a data migration on a copy.
