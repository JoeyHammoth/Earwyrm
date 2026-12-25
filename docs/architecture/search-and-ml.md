# Agents, machine learning and computational physics

**Status: planned.** None of this exists yet, and the compiler must stay useful without it.

## LLM proposer (Phase 6)
An agent suggests decoder programs; the verifier scores them; failures are fed back as the first
differing frame. Models run locally (for example through Ollama). The agent never edits the verifier
or the test songs, and its output is parsed as operator trees, never executed as code.

**Experiment:** for a fixed evaluation budget, compare random search, beam search and LLM proposals
on held-out songs. Publish the result whichever way it goes.

## Learned ranker (Phase 6)
Predict a program's size from cheap song features to choose what to evaluate first. Train on search
logs from your own and CC0 songs. Metric: candidates needed to reach within 1% of the best known.

## Natural language (optional)
"Make the bass simpler and recompile" becomes edits to `.wyrm` source, shown as a diff to approve.

## Computational physics (Phase 7)
Model the analog output stage (summing, RC filtering) with ngspice, compare with the digital preview,
then fit a small model to the difference. Without measurements from real hardware this validates
against a circuit model only, and must say so.

## Computer vision (optional)
Read tracker screen recordings into `.wyrm`. Independent of the compiler; do not start it before
Phase 4.
