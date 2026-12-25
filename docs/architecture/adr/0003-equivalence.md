# 0003 Exact register-state equivalence

**Status:** accepted

## Context
Audio similarity is fuzzy and write-order equality is needlessly strict.

## Decision
Require equal register state, including the noise reset flag, at every frame.

## Consequences
Cheap exact checking. Effects that depend on timing inside a frame, such as sample playback, are out of scope.
