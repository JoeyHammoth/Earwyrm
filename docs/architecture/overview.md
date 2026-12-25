# Architecture overview

```mermaid
flowchart TB
  subgraph Interfaces
    CLI[CLI: working]
    LIB[Library: working]
    WEB[Playground: working]
    MCP[MCP server: planned]
  end
  subgraph Core[Core library, plain ES modules, no dependencies]
    FE[Front ends: song, VGM] --> T[Register trace]
    T --> S[Search]
    S --> V{Verifier}
    T --> HW[Verilog emitter]
    T --> A[Audio preview]
  end
  CLI --> Core
  LIB --> Core
  WEB --> Core
  MCP -.-> Core
  V -.-> LB[Leaderboard service: planned]
```

## Principles
1. **One intermediate representation.** Everything goes through the register trace.
2. **Exact verification.** Lossy results are rejected, never scored.
3. **Proposers are untrusted.** Heuristics, models or people may suggest; the verifier decides.
4. **Local first.** No server is needed to compile.
5. **Zero runtime dependencies** in the core, which keeps the supply chain small.

## What "equivalent" means
Two traces are equivalent when all nine fields match in every 1/60 s frame. This is equality of
**register state at frame boundaries**, not of the order or timing of writes inside a frame, and not
of audio samples. See [core engine](core-engine.md).

## Deployment
Static files on GitHub Pages. Releases to npm (planned). No servers until the leaderboard phase.

## Decisions
- [0001 SN76489 first](adr/0001-first-chip.md)
- [0002 JavaScript before Rust](adr/0002-javascript-first.md)
- [0003 Exact register-state equivalence](adr/0003-equivalence.md)
- [0004 No server until needed](adr/0004-local-first.md)
