# Testing strategy

| Level | What | Status |
| --- | --- | --- |
| Round trip | Every codec variant on pseudo-random traces | Working |
| Negative | Verifier finds a changed register; bad input throws | Working |
| Format | VGM write then read | Working |
| Hardware | Simulate every example song | Working (needs Icarus) |
| Z80 | Delta traces in emulator; bounded LZ expansion and base-codec checks | Working |
| Fuzz | Random bytes into every decoder and reader | Phase 1 |
| Cross-check | Trace and audio against an independent emulator | Phase 1 |
| Browser | Playground flows in two engines; accessibility scan | Phase 4 |

The verifier is shared by all codecs, so a verifier bug would hide codec bugs. Keep it tiny, review
every change to it, and keep the independent simulation test.
