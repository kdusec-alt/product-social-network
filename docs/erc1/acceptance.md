# Function acceptance and regression matrix

`npm test` invokes `tests/run.mjs`; it rebuilds assets and runs the listed scripts. A passing automated case confirms only the specific code path/test fixture, not operational acceptance by business users.

| Area | Existing regression coverage | ERC 1 acceptance boundary |
|---|---|---|
| API auth, invite, model/post/checklist, assignment/notification, report/audit | `tests/backend.test.mjs` | Memory SQLite fixtures; role/access/lifecycle assertions. |
| D1 object storage, attachments, quota and ACL | `tests/backend.test.mjs` with `TEST_D1_STORAGE=1`, `tests/storage.test.mjs`, `tests/storage-edge.test.mjs` | Adapter-level tests; no live D1 production data. |
| Node runtime, login, profile, simultaneous reads, restart persistence | `tests/runtime.test.mjs` | Isolated temporary SQLite directory. |
| Migration import, duplicate handling, conflicts, attachment hash | `tests/migration.test.mjs` | Mocked source and isolated destination. |
| Trial notice to exact model/color, six checks, evidence, ACL, revision conflicts | `tests/trial.test.mjs` and backend tests | Automated mapping/permission/state assertions. |
| Meeting mode: MRC Ready gate, source-linked issue/action, publish history, closure evidence, knowledge projection, assigned overdue notices | `tests/backend.test.mjs` | Both object-store and D1-adapter backend fixtures. Browser visual acceptance and multi-user live UAT remain outstanding. |
| Messages/chat and image ACL/window | Storage and backend tests | Fixture-level tests; no multi-browser live chat session tested here. |
| UI smoke and source syntax | Build and `tests/trial.test.mjs` parser coverage | Browser visual acceptance is still needed across languages, themes, viewport sizes and user roles. |
| Import Outlook MSG | Existing classic route/source; no external mailbox connection in tests | No real Outlook OAuth/mailbox integration. User-driven file import only. |
| Entra SSO / enterprise SQL / company LLM | No company integration test | IT-owned pending integration. |

## No-regression rule

Keep the branch based on `9795b18894995ea38ee08e240a1fe3c1d40763af`; do not merge/rebase into the live site until IT/business acceptance. Run `npm test` after each commit. PR must remain unmerged and the Cloudflare test site unchanged until approval.
