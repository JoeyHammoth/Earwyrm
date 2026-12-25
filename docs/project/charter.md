# Project charter

## Problem
Chiptunes are small programs for sound chips. Trackers and packers treat every song with the same
player. What happens if each song gets its own decoder, and its own circuit, with exactness checked
automatically?

## Goals
1. Answer, with measurements, whether per-song decoders beat general tools once decoder size counts.
2. Demonstrate compilers, verification, digital design, web and release engineering in one codebase.
3. Stay free to run and open to contributors.

## Non-goals
Replacing trackers; cycle-accurate emulation; sample playback; fabricating silicon; hosting songs.

## Stakeholders
| Stakeholder | Interest | Interface |
| --- | --- | --- |
| Maintainer | Portfolio, learning | Everything |
| Homebrew developers | Smaller soundtracks | CLI, later GitHub Action |
| Hardware learners and teachers | Verifiable examples | CLI, Verilog |
| Researchers | Exact benchmark | Library |
| AI-tool users | Agent access | MCP (planned) |
| Reviewers and recruiters | Quick evidence | Website |

## Success measures
- Public benchmark set of at least 30 shareable songs.
- Size including decoder reported against gzip, brotli and vgm2vgr3.
- Every release passes trace and simulation tests.
- A newcomer can compile a song in five minutes from the README.

## Novelty statement
Searches in December 2026 found per-song players, register compressors and FPGA sound chips, but no
project combining per-song decoder search, exact trace verification and per-song hardware. This is
not proof that none exists. See [prior art](prior-art.md). Do not claim "first".
