# Roadmap

Phases end on evidence, not dates.

```mermaid
flowchart LR
  P0[0 Prototype: done] --> P1[1 Measure]
  P1 --> G{Worth searching?}
  G -- yes --> P2[2 Search]
  G -- no --> P3
  P2 --> P3[3 Hardware]
  P3 --> P4[4 Interfaces]
  P4 --> P5[5 Distributed]
  P5 --> P6[6 ML and agents]
  P6 --> P7[7 More chips and physics]
```

| Phase | Deliverables | Exit criteria |
| --- | --- | --- |
| 0 Prototype (**done**) | Trace, 4 codecs, verifier, Verilog, CLI, site | Tests and simulation pass |
| 1 Measure | 30+ shareable songs, fuller VGM import, versioned container, vgm2vgr3 baseline, Z80 decoders with byte counts | Table of data + decoder size |
| 2 Search | Operator language, entropy coding, search, cost model | Beats Phase 1 best on held-out songs, or a written negative result |
| 3 Hardware | Block RAM ROM, place and route, sound stage, HLS comparison | Timing met in tooling; audio matches preview within stated tolerance |
| 4 Interfaces | npm release, MCP server, GitHub Action | Installable with provenance |
| 5 Distributed | Coordinator, browser workers, verified leaderboard | A record submitted by another machine is reproduced by CI |
| 6 ML and agents | Ranker, LLM proposer, comparison report | Controlled experiment published |
| 7 Extensions | AY-3-8910, analog model, optional vision | Each has its own proposal |

**Decision gate after Phase 1:** estimate by hand or small experiment how much a better encoding can
gain. If per-song decoders cannot plausibly win, skip Phase 2 and present the project as a verified
song-to-hardware compiler.
