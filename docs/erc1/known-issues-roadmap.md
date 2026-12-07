# Known issues, limitations and IT roadmap

## Current limitations

- Production authentication is not implemented: shared demo-password login is for testing only; Entra ID/SSO, MFA, lifecycle and lockout are pending.
- No company-approved SQL Server/MySQL/PostgreSQL adapter is included. Node runtime uses SQLite; Cloudflare uses D1.
- No machine-readable OpenAPI contract, general cursor pagination for every list, dedicated health/metrics endpoint, central log pipeline, or tested automatic backup schedule.
- No validated 10/50/100/300-user load profile or formal external penetration test.
- Outlook mailbox/OAuth integration is not implemented; imported email/file flows remain client/user initiated.
- LLM endpoint is only a compatibility adapter; no provider configured. Hostname approval is mandatory; IT must check network egress, model/data policy, retention and logging.
- Classic MRC and some classic records are JSON object documents. Revision coverage is application-level and not a full immutable event store. Meeting action reminders are derived when `/api/notifications` is read and rendered in Meeting Mode; background push/email scheduling is not included.
- Node SQLite synchronous operations and current fixed result windows may constrain multi-node/high-volume operation; measure before scaling.
- Upload MIME is checked from request headers; server-side image decode/re-encode and malware scanning are not part of this release.
- Automated tests run isolated fixtures. There is no proof of production browser, network, organization directory, or mailbox behavior.

## IT-owned decisions

1. Approve deployment network/TLS, hostnames, reverse proxy and trusted header policy.
2. Select identity: Entra app registration, claims-to-unit/role mapping, MFA and deprovisioning process.
3. Select company database/object storage and define a non-destructive migration from SQLite/D1/R2; preserve audit/history and hashes.
4. Approve LLM host/model, egress restrictions, secret vault, prompt/data logging and retention policy.
5. Set data classification, retention/legal hold, audit retention and attachment scanning requirements.
6. Set SLO, capacity target, load mix, backup cadence, RPO/RTO, monitoring and incident contacts.
7. Execute security review and user acceptance across factories, languages, themes, roles and devices.
8. Approve release tag and deployment; maintain rollback decision and DB restore plan.

## Suggested sequence

ERC 1 code acceptance -> identity and SQL adapter decision -> isolated integration -> security/load/restore validation -> business UAT -> IT release approval -> controlled deployment. No production deployment is made by this PR.
