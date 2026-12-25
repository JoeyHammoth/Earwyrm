# Security configuration

## Enable in repository settings
Private vulnerability reporting, dependency graph, Dependabot alerts and security updates, secret
scanning and push protection. Code scanning runs from `codeql.yml`; do not also enable default setup.

## Already in the repository
| Control | Where |
| --- | --- |
| Actions pinned to commit hashes | all workflows |
| Least-privilege `permissions` | all workflows |
| Checkout credentials not persisted | all workflows |
| Dependency updates with a 7-day cooldown | `dependabot.yml` |
| New vulnerable dependencies blocked | `dependency-review.yml` |
| Supply-chain score | `scorecard.yml` |
| Token-free, provenance-backed publishing | `release.yml` |
| Content Security Policy | each site page |

## Threat model
| Threat | Mitigation |
| --- | --- |
| Crafted song or VGM exhausts memory | Frame and output caps; decoders throw |
| Script injection in playground | Text inserted with `textContent`; CSP |
| Malicious module name in Verilog | Name checked against an identifier pattern |
| Compromised third-party script | Libraries are installed from the lockfile and served from the site's own origin |
| Workflow abuse from forks | No `pull_request_target`; read-only token |

## Limits
GitHub Pages cannot set custom HTTP headers, so the CSP is a meta tag and cannot forbid framing.
Lookup-based decoders have not been fuzzed yet.

## Maintainer account
Passkey or hardware-backed two-factor on GitHub and npm; recovery codes stored offline.
