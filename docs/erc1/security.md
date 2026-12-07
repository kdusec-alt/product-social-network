# Security and permission design

## Implemented controls in ERC 1 branch

- Session cookies are HttpOnly, Secure, SameSite=Lax; session token is stored hashed in SQL and expires after seven days.
- Standalone Node ignores `oai-authenticated-*` identity headers. Sites identity headers are not trusted unless explicitly enabled.
- Mutating API routes require exact same-origin `Origin`; absence and mismatches are rejected. This is defense in depth, not a replacement for SSO/CSRF tokens if future deployment topology changes.
- JSON and binary inputs are size-bounded while streaming, including requests without `Content-Length`; malformed JSON returns a client error.
- API and asset responses receive `nosniff`, `SAMEORIGIN`, and strict referrer policy; HTTPS gets HSTS. A CSP is not added because the existing app uses inline scripts/styles.
- SQL uses bound parameters. File/MRC/message permissions are checked in route code. Upload type allowlists and size caps exist; D1 object store quota and per-object limits are enforced in SQL.
- MRC LLM requests need an explicitly allowlisted hostname, reject URL credentials, require HTTPS except explicit localhost development and reject redirects. API key is runtime-only.
- Audit events and revision snapshots are available for supported content/MRC changes.

## Existing identity limitation

The standalone runtime uses a shared demo password per configured profile. It is intended for demonstration/testing and is not production authentication. There is no Entra ID SSO, MFA, account lockout, login rate limit, or organization-wide identity lifecycle integration in this branch. IT must select identity, session duration/revocation, role mapping, proxy trust and account lifecycle before production.

## Permission model

Roles and units are represented as strings in `users`. Route handlers make authorization decisions: admin-only invite/storage/audit/legacy migration; PM/admin model and template management; checklist/evidence assigned to the responsible unit plus CM/PM/admin; message access limited to participants; post edits and withdrawal are owner/admin controlled with history/reason requirements. These controls have automated integration coverage, but require IT's role mapping and independent review before production.

## Security review scope and gaps

This is source review and automated test coverage, not a third-party penetration test or formal OWASP certification. CSP, rate limiting, malware scanning, content-disarm/re-encode for uploads, centralized secret vault, full account lockout, security event export, and approved retention/deletion rules remain open. Do not send company data to public LLM services; only IT-approved internal hosts may be added to `MRC_LLM_ALLOWED_HOSTS`.
