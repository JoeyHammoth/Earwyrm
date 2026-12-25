# UI and UX design

**Status:** the landing page, playground and examples pages are **working** prototypes.

## Audiences and first actions
| Visitor | Needs within 10 seconds | Primary action |
| --- | --- | --- |
| Recruiter or reviewer | What it is and that it works | Press Compile, then Play |
| Developer | How to run it | Copy the CLI command |
| Contributor | Where to start | Roadmap and contributing guide |

## Pages
| Page | Content |
| --- | --- |
| Home | Hero, four-step explanation, interfaces, honest status |
| Playground | Editor, size bars, verifier message, timeline, downloads |
| Examples | Audio and note plots that need no interaction, use cases |
| Docs | These Markdown files, rendered at build time |

## Playground layout
```text
+-------------------------+--------------------------+
| Example  [First Light]  | Size by encoding         |
| Song source             |  raw     ############    |
| [ editor              ] |  delta   ####            |
| [Compile] [Play]        |  lz      #               |
|                         | status: 896 frames match |
|                         | [Flip a bit] [VGM] [.v]  |
+-------------------------+--------------------------+
| Register timeline                                  |
+----------------------------------------------------+
```
Columns stack below about 560 px.

## States
| State | Behaviour |
| --- | --- |
| Loading example | First example loads and compiles automatically |
| Parse error | Message with line number; action buttons disabled |
| Success | Winner highlighted, candidate and frame counts shown |
| Bit flipped | Shows the first wrong frame and register |
| No WebGL | Hero canvas removed; page unchanged otherwise |
| Reduced motion | One static hero frame, no animations |

## Planned improvements
Playhead on the timeline, click a mismatch to jump to it, step grid editor, share a song in the URL
fragment, search progress for long runs in a Web Worker.

## Quality bar
Keyboard operable; visible focus; status messages announced; usable at 320 px; Lighthouse scores of
90 or more (target, not yet measured). Test in two browser engines before a release.
