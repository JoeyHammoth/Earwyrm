# Distributed search and cloud

**Status: planned (Phase 5).**

```mermaid
sequenceDiagram
  participant W as Browser worker
  participant C as Coordinator (Workers + D1)
  participant G as GitHub pull request and CI
  W->>C: claim job (song hash, search range)
  C-->>W: lease with expiry
  W->>W: search and verify locally
  W->>C: best size and program
  Note over C: stored as "unverified"
  W->>G: submit record
  G->>G: CI re-runs decoder and verifier
  G-->>C: mark verified
```

## Rules
- Clients are untrusted. Only CI-reproduced results appear as verified.
- Jobs are idempotent and keyed by hash. Expired leases are reissued.
- Submitted programs are data interpreted with a step limit and memory limit.
- The coordinator does not search: the Workers free plan allows 100,000 requests a day and 10 ms CPU
  per request ([limits](https://developers.cloudflare.com/workers/writing-workers/resource-limits/)).
- GitHub Actions checks submissions to this repository; it is not used as a compute farm.

## API sketch
| Method and path | Purpose |
| --- | --- |
| `POST /v1/jobs/claim` | Lease a job |
| `POST /v1/jobs/{id}/result` | Report a candidate |
| `GET /v1/leaderboard` | Verified records |

Before launch: rate limits, input size limits, CORS restricted to the site, no accounts, no personal
data, and a privacy note update.
