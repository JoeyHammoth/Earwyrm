# 0002 JavaScript before Rust

**Status:** accepted

## Context
An earlier research note proposed Rust compiled to WebAssembly. The first question is whether the idea works, and CLI, library and browser must share code.

## Decision
Write the core as dependency-free ES modules.

## Consequences
No build step. Move hot search code to Rust/WASM only if profiling shows a need.
