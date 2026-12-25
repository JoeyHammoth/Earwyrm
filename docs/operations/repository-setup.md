# Repository setup

## Layout
```text
.github/      workflows, templates, dependabot, ruleset, CODEOWNERS
packages/     core library and CLI
tests/        node:test suites
examples/     CC0 songs
site/         landing page, playground, assets
scripts/      benchmark and site build
docs/         documentation (also rendered to the site)
wiki/         mirrored to the GitHub wiki
```

## First push
Confirm the owner in the package metadata and set the public contact address in `CODE_OF_CONDUCT.md`.
```bash
git add .
git commit -s -m "feat: initial prototype"
git push -u origin main
```

## Settings, in order
- [ ] **Pages:** source = GitHub Actions. Re-run the `pages` workflow.
- [ ] **General:** squash merge only; auto-delete branches; enable Issues, Discussions, Wiki.
- [ ] **Wiki:** ensure the wiki has an initial page, then let the `wiki` workflow copy `wiki/*.md` on changes to `main`.
- [ ] **Rules:** import `.github/rulesets/main.json` after CI has run once.
- [ ] **Actions:** default token read-only; require approval for first-time contributors' workflows. Each workflow grants only its required permissions.
- [ ] **Environments:** `npm` with yourself as required reviewer; `github-pages` limited to `main`.
- [ ] **Security:** see [security configuration](security-configuration.md).
- [ ] **About box:** description, website, topics `chiptune`, `verilog`, `compiler`, `sn76489`, `vgm`.
- [ ] **Social preview:** upload [`docs/assets/social-preview.png`](../assets/social-preview.png) in repository settings.
- [ ] **Labels:** `good first issue`, `codec`, `hardware`, `site`, `research`.

See [GitHub setup research](github-research.md) for the official API and workflow behavior behind
these settings. Repository settings, labels, milestones and project items are managed through the
GitHub CLI; uploading the social preview remains a repository-settings UI step.
