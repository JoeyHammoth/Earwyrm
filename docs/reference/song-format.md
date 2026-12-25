# Song format (`.wyrm`)

**Status: working.** One directive per line. `#` after a space, or at line start, begins a comment.

| Directive | Meaning |
| --- | --- |
| `speed N` | Frames per step, 1 to 64 (default 8) |
| `pattern NAME VOICE step...` | Steps for voice `a`, `b`, `c` or `drums` |
| `order NAME...` | Pattern sequence; may repeat |

| Step | Tone voices | Drums |
| --- | --- | --- |
| `C4`, `F#3` | Start a note | |
| `-` | Hold and fade | No hit |
| `.` | Silence | No hit |
| `k`, `s`, `h` | | Kick, snare, hat |

Songs are limited to 10 minutes. This is a teaching format, not a tracker replacement: compose in a
tracker such as [Furnace](https://github.com/tildearrow/furnace) and export VGM for serious work.
Importing such files is a Phase 1 task, since only a subset of VGM commands is read today.
