# Environment configuration reference

Copy `.env.example` to a protected location; never commit populated values.

| Variable | Purpose | Status |
|---|---|---|
| `HOST` | Node bind address; defaults to `127.0.0.1`. | Implemented |
| `PORT` | Node HTTP port; defaults to `3000`. | Implemented |
| `DATA_DIR` | Private persistent SQLite/object data directory. | Implemented |
| `PUBLIC_ORIGIN` | Public-facing origin used by Node adapter; set to approved HTTPS reverse-proxy URL. | Implemented |
| `DEMO_PASSWORD` | Shared password for configured demo profiles. | Pilot only; replace with IT identity integration for production |
| `DEMO_PROFILES_JSON` | Demo account map of `[name, unit, role]`. | Pilot only; no real user data in repository |
| `OWNER_EMAIL`, `OWNER_NAME` | Owner identity for approved gateway/invite flow. | Runtime configuration |
| `TRUST_SITES_HEADERS` | Whether trusted Sites gateway headers are accepted. | Leave off outside that trusted gateway |
| `MRC_LLM_API_URL` | OpenAI-compatible internal completion endpoint. | Optional, IT approved only |
| `MRC_LLM_API_KEY` | Provider key/token. | Secret; secret store only |
| `MRC_LLM_MODEL` | Approved model identifier. | Optional |
| `MRC_LLM_TIMEOUT_MS` | Request timeout; default 20 seconds. | Optional |
| `MRC_LLM_ALLOWED_HOSTS` | Comma-separated allowlisted endpoint hostnames. | Required to enable LLM route |

Cloudflare-specific bindings remain in `wrangler.jsonc`; do not copy database IDs or secrets into public documentation. Values in `.env.example` are blank placeholders, not usable credentials.
