<p align="center"><img src="docs/assets/banner.svg" alt="Earwyrm: every song gets its own chip" width="100%"></p>

# Earwyrm

[![ci](https://github.com/JoeyHammoth/earwyrm/actions/workflows/ci.yml/badge.svg)](https://github.com/JoeyHammoth/earwyrm/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/code-Apache--2.0-blue)](LICENSE)

Earwyrm compiles a chiptune into a compact encoding, **proves** it plays back exactly, and writes a
Verilog circuit that plays that one song.

> **Status: early prototype.** One chip (SN76489). It does not yet beat general-purpose compression:
> see [benchmarks](docs/project/benchmarks.md).

[Live site](https://joeyhammoth.github.io/earwyrm/) ·
[Playground](https://joeyhammoth.github.io/earwyrm/playground.html) ·
[Docs](docs/README.md) · [Roadmap](docs/project/roadmap.md)

## Quick start
```bash
git clone https://github.com/JoeyHammoth/earwyrm && cd earwyrm
npm ci
node packages/cli/bin/earwyrm.js compile examples/songs/first_light.wyrm -o build
```
This writes `first_light.vgm`, `.bin`, `.wav`, `.v`, `_tb.v` and `.report.json`.

Simulate the circuit (needs Icarus Verilog):
```bash
iverilog -g2012 -o build/sim build/first_light.v build/first_light_tb.v && vvp build/sim | head
```

## How it works
```mermaid
flowchart LR
  A[.wyrm or .vgm] --> B[Register trace]
  B --> C[Candidate encodings]
  C --> D{Exact match?}
  D -- no --> X[Rejected]
  D -- yes --> E[Smallest wins]
  E --> F[VGM, data, audio]
  B --> G[Verilog and testbench]
```

## Interfaces
| Interface | Status |
| --- | --- |
| CLI `earwyrm` | Working |
| JavaScript library | Working, not yet published to npm |
| Web playground | Working |
| MCP server, GitHub Action | Designed, not built |

## Contributing and licence
See [CONTRIBUTING.md](CONTRIBUTING.md). Code is Apache-2.0, docs CC BY 4.0, example songs CC0-1.0.
