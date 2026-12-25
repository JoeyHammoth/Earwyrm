# Data formats

**Status: working, unstable.** Packed `.bin` files have no magic number or version yet; the codec
name is in `report.json`. A versioned container is a Phase 1 task.

All integers are little-endian.

- **delta:** `u16 frames`, then events `u8 idleFrames, u16 mask, values`. Mask bits 0 to 7 select
  fields; bit 8 is `noiseReset`. Tone values are `u16`, others `u8`.
- **blocks:** `u16 frames, u8 split, u8 size`; per stream `u16 dictionarySize`, run-length coded
  blocks, then one index per block (`u8`, or `u16` when the dictionary exceeds 255).
- **lz:** `u8 base`, then tokens: `0..127` means n+1 literal bytes; `128..255` copies n-125 bytes from
  `u16` offset back.
- **VGM:** version 1.50 subset. Writes `0x50`, `0x62`, `0x66`; reads also `0x4F`, `0x61`, `0x63`,
  `0x7n`.
