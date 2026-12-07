# Backup and recovery guide

## Node + SQLite

- Back up the complete private `DATA_DIR` using SQLite's online backup API or stop the service and copy the database plus WAL/SHM files as a consistent set. Never copy only the main `.sqlite` file while WAL writes are active.
- Encrypt backups at rest and in transit, restrict restore access, retain per IT-approved schedule and store at least one copy separately from the server.
- Test restores periodically into a separate directory and verify migration ledger, users, models, posts, comments, assignments, MRC JSON objects, attachments, messages and storage usage.
- Before a release, take a recoverable backup and record source SHA, schema migration names and restore verification.
- Rollback application code to prior accepted tag/commit. Database rollback is not automatic; this ERC 1 branch has no schema migration, so code rollback preserves schema. For future migrations, provide forward/backward or restore plan per migration.

## Cloudflare D1/R2

Use Cloudflare's approved D1 export/restore and R2 object versioning/backup procedures, if R2 is bound. Validate attachment references as well as SQL rows. The repository does not schedule or verify provider backups, and no production retention/RPO/RTO is asserted.

## Recovery acceptance

IT should record restore timestamp, source backup, row/object count checks, sample content hashes, application health, and approver. A successful local test is not proof that the company's disaster recovery target is met.
