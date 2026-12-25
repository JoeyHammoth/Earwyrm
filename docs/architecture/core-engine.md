# Core engine

**Status: working**, except where marked.

## Register trace
| Field | Bits | Meaning |
| --- | --- | --- |
| tone0, tone1, tone2 | 10 | Divider; pitch = 3579545 / (32 × divider) Hz |
| att0..att3 | 4 | Attenuation in 2 dB steps; 15 is silent |
| noise | 3 | Noise type and rate |
| noiseReset | 1 | The noise register was written in this frame |

`noiseReset` matters because writing the noise register restarts its shift register, so the same
state sounds different with and without a write.

## Search
`compile(trace)` runs every codec variant, decodes each result, compares it with the trace and keeps
exact matches sorted by size. It is exhaustive over a small space (43 candidates today).

| Codec | Idea | Weakness |
| --- | --- | --- |
| raw | 12 bytes per frame | Baseline only |
| delta | Changed fields plus a wait count | No reuse of repeated phrases |
| blocks | Dictionary of fixed-length blocks, per stream | Misses repeats that do not align |
| lz | Back-references over another encoding | No entropy coding |

## Planned: decoder language (Phase 2)
Search moves from choosing a codec to composing one from operators:

| Operator | Meaning |
| --- | --- |
| `split(fields)` | Encode groups of registers separately |
| `delta`, `rle` | Change and run encoding |
| `ref(offset,length)` | Copy earlier output |
| `transpose(k)` | Copy a phrase at another pitch, using a note table |
| `huffman(table)` | Entropy code symbols |

A program is a small tree of operators. Cost = `data bytes + decoder bytes for the operators used`,
measured on a real target. Search order: exhaustive for small trees, then beam search, then learned
ranking. Every candidate still passes the same verifier.

## Limits for untrusted input
Songs and VGMs are capped at 36,000 frames; LZ output is capped at 2 MiB; unknown VGM commands are
errors. Compressed `.vgz` is not read yet.
