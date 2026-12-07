# ERC 1 test report

## Baseline

- Base commit: `9795b18894995ea38ee08e240a1fe3c1d40763af` (GitHub `main` at inspection time).
- `npm run build`: passed; Worker bundle contained 34 assets.
- Baseline `npm test`: pre-existing failure in `tests/runtime.test.mjs` because it asserted old UI name `Product Social Network`, while rendered site already used `Product Collaboration Network`. Remaining separately invoked migration, storage-edge and trial tests passed.

## Candidate branch

Commands run after update:

- `npm test` — passed through all runner stages: Worker build (35 assets), backend lifecycle in default and D1 adapter modes, storage, Node runtime/restart, migration, D1 compatibility, MRC meeting Ready/publish/history/permissions/knowledge/reminder checks, trial readiness/mail mapping and browser-script syntax.
- Runtime security assertions added for absent Origin, foreign Origin, malformed JSON, standard response headers and unapproved LLM host; these passed as part of the backend test.

## Not performed / external acceptance

No company network, real Outlook account, Entra tenant, approved LLM, live D1 production dataset, Cloudflare deploy, disaster recovery system, or external penetration-test service was accessed. Those are IT tasks. See `performance.md` for load-test boundary. Do not interpret this report as production acceptance.
