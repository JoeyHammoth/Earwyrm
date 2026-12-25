# Furnace VGM export research

## Findings

- Furnace's command-line guide documents `furnace -vgmout <path> <module>` as a VGM export
  workflow; a module file is required. The GUI export supports selecting the VGM version, loop
  behavior, and chips to export.
- Furnace supports macOS releases. Its README directs users to the official GitHub Releases page
  and documents the macOS installation flow.
- Earwyrm's `.wyrm` files are not Furnace module files. A VGM produced by Earwyrm alone cannot
  establish that a Furnace export of the maintainer's own song was parsed correctly; that check
  needs an original Furnace module or a VGM exported from it.

## Sources

- [Furnace command-line guide](https://github.com/tildearrow/furnace/blob/master/doc/8-advanced/command-line.md)
- [Furnace export guide](https://github.com/tildearrow/furnace/blob/master/doc/2-interface/export.md)
- [Furnace README and installation instructions](https://github.com/tildearrow/furnace/blob/master/README.md)
- [Official Furnace releases](https://github.com/tildearrow/furnace/releases)
