# MCP server

**Status: planned (Phase 4).**

Build with `@modelcontextprotocol/server` 2.x, which implements the
[2026-07-28 specification](https://blog.modelcontextprotocol.io/posts/2026-07-28/). Transport: stdio.

| Tool | Input | Output |
| --- | --- | --- |
| `compile_song` | `.wyrm` text | Sizes, winner, frame count |
| `verify_song` | Two songs | Match, or first difference |
| `emit_verilog` | `.wyrm` text, module name | Verilog text |

## Safety
- Inputs are text, not file paths; the server reads and writes no files.
- Size and time limits on every call.
- Tool results contain numbers and generated code only; song comments are not echoed back.

## Client configuration (once published)
```json
{ "mcpServers": { "earwyrm": { "command": "npx", "args": ["-y", "earwyrm", "mcp"] } } }
```

## Other integrations (planned)
A GitHub Action that runs `stats` on the songs in a repository and fails when a size budget is
exceeded.
