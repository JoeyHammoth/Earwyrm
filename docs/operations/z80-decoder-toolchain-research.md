# Z80 decoder toolchain

## Decision

Use [`zat` 0.2.0](https://www.npmjs.com/package/zat) as a development-only dependency for Phase 1
decoder verification. Its official documentation says it assembles Z80 source with `maz`, executes
it in an emulator, and exposes memory, registers, I/O, and subroutine calls to JavaScript tests.
The default assembler is bundled as a dependency, so CI needs no system assembler or emulator.

The project repository identifies itself as MIT licensed and documents that its emulator is copied
from Lawrence Kesteloot's `trs80` at commit
[`25a156e56f3ede9d02b3c68157425d07a657c876`](https://github.com/lkesteloot/trs80/commit/25a156e56f3ede9d02b3c68157425d07a657c876).
It includes the upstream MIT license notices. This is suitable for test-only use without adding
third-party emulator code to Earwyrm's runtime package.

## Alternatives considered

- [`z80` 0.0.1](https://www.npmjs.com/package/z80) is an ISC-licensed emulator, but its
  [repository](https://github.com/jaz303/z80) has not changed since 2015 and it does not include an
  assembler.
- [`Z80.js`](https://github.com/DrGoldfire/Z80.js) is MIT licensed and documents a high-coverage
  core, but its latest repository commit is from 2020 and it also requires a separate assembler.
- The official [Homebrew `z80asm` formula](https://formulae.brew.sh/formula/z80asm) provides an
  assembler only and is GPL-3.0-or-later. It would add a native setup step without supplying the
  emulator required by the acceptance criteria.

## Sources

- [`zat` README](https://github.com/jamesots/zat/blob/main/README.md): API overview, assembler and
  emulator description, and work-in-progress warning.
- [`zat` documentation](https://github.com/jamesots/zat/blob/main/DOCS.md): `compileFile`,
  `CompiledProg.data`, 64 KiB memory, register access, bounded `run` options, and I/O hooks.
- [`zat` vendored-code notice](https://github.com/jamesots/zat/blob/main/src/vendor/README.md):
  emulator provenance and MIT license locations.
- [`zat` package manifest](https://github.com/jamesots/zat/blob/main/package.json): version,
  Node.js requirement, and MIT license.
