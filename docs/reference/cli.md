# CLI reference

**Status: working.** `earwyrm <command> <file> [options]`

| Command | Does |
| --- | --- |
| `stats <song>` | Compares encodings |
| `compile <song> -o <dir>` | Writes `.vgm`, self-describing `.bin`, `.wav`, `.v`, `_tb.v`, `.report.json` |
| `verify <song> --against <other>` | Compares two register traces; either input may be `.bin` |

The `.bin` contains its codec ID, parameters, and decoded frame count, so it does not require the
`.report.json` sidecar to identify its decoder.

`--json` prints the report as JSON. Inputs ending `.bin` are decoded as containers, `.vgm` inputs
are read as VGM, `.vgz` inputs are bounded gzip-compressed VGM, and other inputs are parsed as `.wyrm`.

| Exit code | Meaning |
| --- | --- |
| 0 | Success, or traces match |
| 1 | Traces differ |
| 2 | Usage or input error |

`compile` overwrites files of the same name in the output directory.
