# Contributing

Thank you for helping. Small, focused pull requests are easiest to review.

## Set up
Node 22.14 or later. Icarus Verilog is optional; without it the hardware tests are skipped.

```bash
npm ci
npm test
npm run serve   # site on http://localhost:8000
```

## Rules that keep the project honest
1. **The verifier is the authority.** Never relax it to make a result pass.
2. **Measured claims only.** Size claims come from `npm run bench` and say what is not counted.
3. **Music you may share.** Your own work or CC0. No game rips.
4. **No new runtime dependency** without an architecture decision record in `docs/architecture/adr/`.

## Workflow
Branch from `main` (`feat/...`, `fix/...`, `docs/...`), use
[Conventional Commits](https://www.conventionalcommits.org/), open a pull request.

## Adding an encoding
Add `{ name, variants, encode, decode }` to `packages/core/src/codecs.js` and list it in `CODECS`.
The round-trip test picks it up. `decode` must throw on malformed input and bound its memory use.

## Licensing of contributions
Code is accepted under Apache-2.0, documentation under CC BY 4.0, songs under CC0-1.0.
Sign off commits (`git commit -s`) to certify the
[Developer Certificate of Origin](https://developercertificate.org/).

## AI-assisted contributions
Allowed. You are responsible for every line, its licence and its tests. Say so in the pull request.
