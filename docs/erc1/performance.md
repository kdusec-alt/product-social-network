# Performance and load-test report

## Measured facts

The automated suite exercised the standalone Node.js + temporary SQLite runtime with concurrent reads and restarted it to verify persistence. The tests report pass/fail, but they do not capture percentile latency, throughput, process memory, saturation point, or long-duration stability.

## Isolated local load smoke test (2026-12-07)

A single local Node.js 24.22.3 process, temporary SQLite database, one pre-authenticated test account, and concurrent `GET /api/me` requests were used. The temporary directory was deleted after the run. This is a small API smoke test, not a representative production workload or multi-user business workflow.

| Concurrent requests | Errors | Requests/sec | p50 | p95 | p99 |
|---:|---:|---:|---:|---:|---:|
| 10 | 0 | 440.2 | 15.64 ms | 17.71 ms | 17.71 ms |
| 50 | 0 | 521.6 | 71.51 ms | 79.45 ms | 80.50 ms |
| 100 | 0 | 1,128.4 | 53.74 ms | 69.14 ms | 69.29 ms |
| 300 | 0 | 1,174.9 | 169.33 ms | 197.19 ms | 198.03 ms |

The 100-user sample was faster than the 50-user sample, illustrating single-run scheduling/cache noise; do not infer a monotonic capacity curve. Results depend on this container and simple endpoint. Rerun repeated trials with realistic read/write mix, file uploads, feed/search, chat, longer duration, CPU/RSS and saturation monitoring on an IT-approved isolated host before setting production capacity. No traffic was sent to the live site or company network.

## Likely constraints to validate

Node adapter uses synchronous SQLite calls and a single local database file. Object records are bounded by storage limits. Feed/chat endpoints have bounded result counts but do not expose general cursor pagination for every collection. Production scale and concurrent write performance remain unverified.
