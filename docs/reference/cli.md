# CLI reference

**Status: working.** `earwyrm <command> <file> [options]`

| Command | Does |
| --- | --- |
| `stats <song>` | Compares encodings |
| `compile <song> -o <dir>` | Writes `.vgm`, `.bin`, `.wav`, `.v`, `_tb.v`, `.report.json` |
| `verify <song> --against <other>` | Compares two register traces |

`--json` prints the report as JSON. Input ending `.vgm` is read as VGM, otherwise as `.wyrm`.

| Exit code | Meaning |
| --- | --- |
| 0 | Success, or traces match |
| 1 | Traces differ |
| 2 | Usage or input error |

`compile` overwrites files of the same name in the output directory.
