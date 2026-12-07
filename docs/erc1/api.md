# API specification (implemented route inventory)

All API calls are same-origin. Writes require an `Origin` exactly matching the request URL origin. Authenticated endpoints require the session/gateway identity and route-specific checks. JSON bodies are bounded to 1 MiB by default; raw evidence/files are bounded to 8 MiB, classic project JSON writes to 9 MiB. Exact schemas are validated in route handlers; there is no generated OpenAPI contract yet.

| Route family | Methods | Purpose / authorization notes |
|---|---|---|
| `/api/login`, `/api/logout`, `/api/me`, `/api/profile` | POST, GET, PUT | Demo login/session; profile belongs to current user; writes same-origin. |
| `/api/models`, `/api/models/:id`, `/api/models/:id/checklist` | GET, POST, PATCH | Product master and checklist; model writes are PM/admin controlled. |
| `/api/posts`, `/api/posts/:id`, `/api/assignments/:id`, `/api/comments` | GET, POST, PUT, PATCH | Product issue feed, assignments, comments; per-route owner/unit/admin checks. |
| `/api/notifications`, `/api/report`, `/api/audit`, `/api/invites`, `/api/users` | GET/POST as implemented | Notifications and reporting; invite/audit/admin routes enforce role checks. |
| `/api/checklist-templates`, `/api/checklist/:id` | GET, PUT/PATCH | Template and model checklist management with unit/PM ACL. |
| `/api/mrc-records`, `/api/mrc-records/:id/ack`, `/api/mrc-records/:id/history`, `/api/mrc-ai` | GET, POST, PATCH | MRC records, meeting drafts/published minutes, action links, revision history, acknowledgements and optional allowlisted LLM. Ready is checked against all six current MRC checks on the server; AI never approves readiness. `/api/notifications` also derives assigned/department MRC action due and overdue reminders. |
| `/api/classic-state?kind=posts|projects`, `/api/classic-state/{posts|projects}/:id` | GET, PUT, DELETE | Classic app data, MRC projects, revisions and soft withdrawal; delete route keeps source record. |
| `/api/classic-trial/:id`, `/api/classic-mrc/:id/checks`, `/api/mrc-check-evidence` | PATCH, POST | Six-item trial check status, audit/history and evidence. Unit/CM/PM/admin permissions apply. |
| `/api/classic-attachments`, `/api/files/:id`, `/api/message-files/:id` | POST, GET | Authorized attachment upload/download. Image MIME allowlist varies by route; max 8 MiB raw input. |
| `/api/messages`, `/api/messages/state`, `/api/messages/typing`, `/api/messages/:id/recall`, `/api/messages/:id/photo` | GET, POST | Direct messages, typing state, recall and image attachments; participant/recall-window checks apply. |
| `/api/knowledge`, `/api/knowledge-marks` | GET, POST, DELETE | Product knowledge and user marks; `/api/knowledge` includes published MRC meetings with source post IDs and the canonical project ID. |
| `/api/migration`, `/api/legacy-import`, `/api/storage` | POST, GET | Admin migration, storage use and legacy data import. |

## Contract status

The route inventory is derived from current source and test coverage; query/body schemas and response examples are not yet represented in a machine-readable OpenAPI file. Before production, IT should generate/approve an OpenAPI contract against the selected identity and SQL adapters and add contract tests. The source handler remains authoritative for this ERC 1 branch.
