# VP Product Collaboration Network — ERC 1 handover pack

Target handover: 2026-12-15. This pack describes the repository on the `feature/erc1-enterprise-readiness` branch. It does not claim production acceptance, company SSO/database/LLM integration, or deployment of the Cloudflare test site.

| Document | Purpose |
|---|---|
| [Architecture](architecture.md) | Current runtime boundaries and deployment topology |
| [Database schema and dictionary](data-dictionary.md) | SQL tables, fields, indexes, storage layer |
| [API specification](api.md) | Implemented routes, methods, authentication and limits |
| [Intranet deployment](deployment.md) | Node.js + SQLite setup and environment |
| [Security and permissions](security.md) | Implemented controls, test coverage and IT decisions |
| [Acceptance and regression matrix](acceptance.md) | Existing feature groups mapped to automated coverage |
| [Test report](test-report.md) | Actual commands/results and scope boundaries |
| [Performance report](performance.md) | Local test scope and limitations; no fabricated load figures |
| [Backup and recovery](backup-recovery.md) | SQLite and Cloudflare data protection procedures |
| [Known issues and IT roadmap](known-issues-roadmap.md) | External dependencies, constraints and ownership |
| [Release notes](release-notes.md) | ERC 1 changes and compatibility notes |
| [Environment template](environment.md) | Configuration reference without secrets |
| [UI design system](ui-design-system.md) | Additive visual tokens and consistency rules |

## Source of truth

The SQL in `drizzle/*.sql`, route handlers in `worker/index.js`, standalone runtime in `scripts/server.mjs`, browser assets in `classic/` and `ui/`, and automated tests in `tests/` are authoritative. Where the document says a control is not implemented or not tested, do not infer completion from the roadmap.
