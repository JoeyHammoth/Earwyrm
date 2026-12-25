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
