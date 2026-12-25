# Security policy

## Supported versions
Only the latest release and `main`.

## Reporting a vulnerability
Use **Security → Report a vulnerability** on GitHub (private). Do not open a public issue.
Include the affected version, steps to reproduce and the impact.

This is a volunteer project. We aim to acknowledge within 7 days and to agree on a fix and
disclosure date within 30 days. These are goals, not guarantees. There is no bug bounty.

## In scope
- Crashes, hangs or unbounded memory use from a crafted `.wyrm`, `.vgm` or packed file.
- Script execution in the website or playground.
- A way to make the verifier accept output that differs from the target.
- Problems in the build and release workflows.

## Out of scope
Audio quality, and reports from automated scanners without a demonstrated impact.
