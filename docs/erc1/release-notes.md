# Release notes — ERC 1

Candidate version: `1.1.0-rc.1`.

## Changes

- Standardized user-facing brand to **VP Product Collaboration Network** and aligned UI version/title metadata.
- Added streaming request-body size enforcement and consistent malformed-JSON 400 handling.
- Require exact same-origin validation on unsafe API requests, including login and logout.
- Added response security headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`; HSTS on HTTPS.
- Added IT-approved LLM hostname allowlist and redirect rejection; carried setting into Node runtime and `.env.example`.
- Added security regression assertions for origin, malformed JSON, headers and unapproved AI endpoint.
- Added a non-disruptive UI token/focus/reduced-motion layer; existing views, selectors and layout remain in place.
- Added ERC 1 handover documentation.

## Compatibility

No schema migration or data deletion is included. Existing Worker, D1/R2 fallback, Node/SQLite, both `classic/` and `ui/` assets, multilingual/theme features remain. Deploying an LLM requires the new `MRC_LLM_ALLOWED_HOSTS` setting; an unapproved/missing host fails closed.

## Deployment

Not deployed. The repository states GitHub changes do not automatically publish to the Cloudflare test site. Candidate must be accepted before deployment.
