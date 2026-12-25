# Data formats

**Status: working, unstable.** All integers are little-endian. `.bin` begins with a 16-byte
versioned header, followed by UTF-8 JSON codec parameters and the codec payload. The header is:

- `EWRM` magic (4 bytes)
- version (`u16`, currently 1)
- codec ID (`u8`: 1 raw, 2 delta, 3 blocks, 4 lz)
- parameter JSON length (`u8`)
- payload length (`u32`)
- decoded frame count (`u32`)

The decoder rejects unknown versions/codecs, malformed parameters, inconsistent lengths, and
payloads or traces beyond the configured bounds. The `.bin` can be decoded without `report.json`.

- **delta:** `u16 frames`, then events `u8 idleFrames, u16 mask, values`. Mask bits 0 to 7 select
  fields; bit 8 is `noiseReset`. Tone values are `u16`, others `u8`.
- **blocks:** `u16 frames, u8 split, u8 size`; per stream `u16 dictionarySize`, run-length coded
  blocks, then one index per block (`u8`, or `u16` when the dictionary exceeds 255).
- **lz:** `u8 base`, then tokens: `0..127` means n+1 literal bytes; `128..255` copies n-125 bytes from
  `u16` offset back.
- **VGM:** version 1.50 subset. Writes `0x50`, `0x62`, `0x66`; reads also `0x4F`, `0x61`, `0x63`,
  `0x7n`. `.vgz` imports use bounded gzip expansion (16 MiB maximum); GD3 metadata after `0x66` is
  ignored. `readVgmDocument()` exposes the loop start as a frame index, and `writeVgm()` can
  preserve it with `{ loopFrame }`.

## Z80 decoder test interface

The assembly sources under `packages/core/src/z80/` are validation fixtures, not part of the
published runtime API. Entry points take the input address in `HL` and byte length in `BC`; `A=0`
means success and `A=1` means malformed or over-limit input. `decode_delta` and `decode_raw` emit
12 bytes per frame to I/O port 0 in trace field order, with 10-bit tone fields little-endian.
`decode_lz` writes the expanded base payload at `0x8000`, stores its base ID and length in its
workspace, and does not itself interpret the base codec. `decode_lz_delta` composes that routine
with `decode_delta` for LZ streams whose base is delta.

These test decoders cap input at 16 KiB, LZ expansion at 16 KiB, and raw/delta traces at 1,024
frames. The LZ test checks the expanded payload for each base codec; raw and delta base payloads
are also decoded in Z80, while the existing JavaScript blocks decoder verifies the blocks base.
