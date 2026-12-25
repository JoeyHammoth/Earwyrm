# Implementation plan

Each row is a pull-request-sized issue. Create one GitHub milestone per phase.

## Phase 1: measure
| ID | Task | Done when |
| --- | --- | --- |
| 1.1 | Container header: magic, version, codec, parameters | `.bin` decodes without the report |
| 1.2 | VGM import: gzip (`.vgz`) with size limit, GD3 skip, loop point | A Furnace export of your own song verifies |
| 1.3 | Collect songs with a manifest of author and licence | 30 entries, split into tuning and held-out |
| 1.4 | Run vgm2vgr3 and zstd in the benchmark | New columns, versions recorded |
| 1.5 | Z80 decoder for `delta` and `lz` | Runs in an emulator, registers verified, bytes counted |
| 1.6 | Report data + decoder + RAM | Benchmark page updated; gate decision written as an ADR |

## Phase 2: search
| ID | Task | Done when |
| --- | --- | --- |
| 2.1 | Operator tree representation and interpreter with limits | Reproduces current codecs |
| 2.2 | Huffman coding operator | Verified; size compared with gzip delta |
| 2.3 | Transpose and reference operators | Fuzz round trips pass |
| 2.4 | Cost model from real decoder sizes | Predictions within 5% of built decoders |
| 2.5 | Exhaustive and beam search, seeded and reproducible | Same seed gives same result |

## Phase 3: hardware
3.1 synchronous ROM; 3.2 nextpnr timing report in CI; 3.3 tone, noise and mixer stage with tests;
3.4 PWM output; 3.5 Bambu comparison; 3.6 board demo if hardware exists.

## Phase 4: interfaces
4.1 create the npm package with one manual first publish; 4.2 configure trusted publishing;
4.3 MCP server with tool tests; 4.4 GitHub Action; 4.5 TypeScript type declarations from JSDoc.

## Phase 5: distributed
5.1 threat model ADR; 5.2 D1 schema and Worker; 5.3 Web Worker client; 5.4 submission format and CI
check; 5.5 leaderboard page; 5.6 privacy update.

## Phase 6 and 7
See [search and ML](../architecture/search-and-ml.md). Write an ADR with the metric before coding.

## Definition of done
Tests, docs, changelog entry, no new warnings, claims backed by the benchmark script.
