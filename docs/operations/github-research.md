# GitHub setup research

Findings used to configure this repository. Sources are first-party GitHub documentation or the
official action repositories; settings that GitHub exposes only through its web interface are noted
in [repository setup](repository-setup.md).

## Findings

- GitHub Pages supports workflow-based publishing when the site needs a build step. The deployment
  workflow uses the Pages artifact and deployment actions, and its deploy job receives only
  `pages: write` and `id-token: write`.
  [Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site),
  [Pages deployment workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
- GitHub recommends read-only default `GITHUB_TOKEN` permissions, granting the minimum permissions
  required to individual jobs. Actions can access the token through the context even when it is not
  passed explicitly, so job-level permissions matter.
  [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use),
  [Using `GITHUB_TOKEN`](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token).
- Pinning actions to full commit SHAs is GitHub's immutable reference option. The workflow SHAs
  below were resolved from version tags in the official action repositories:
  [checkout](https://github.com/actions/checkout),
  [setup-node](https://github.com/actions/setup-node),
  [Pages artifact](https://github.com/actions/upload-pages-artifact),
  [Pages deploy](https://github.com/actions/deploy-pages),
  [CodeQL](https://github.com/github/codeql-action),
  [dependency review](https://github.com/actions/dependency-review-action), and
  [Scorecard](https://github.com/ossf/scorecard-action).
- Projects integrate issues and pull requests as linked items and keep item metadata synchronized.
  The Projects GraphQL API supports the requested board updates; GitHub documents the `project`
  token scope for mutations and `read:project` for queries.
  [About Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects),
  [Projects API](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects).
- Repository rulesets can target the default branch and enforce pull requests and required checks.
  The `main` ruleset is intentionally installed only after CI has produced its first status check,
  as the repository setup plan requires.
  [Rulesets REST API](https://docs.github.com/en/rest/repos/rules).
- Deployment environments can restrict branches and require reviewers. On a personal account,
  the repository owner configures environments; required reviewers are supported for public
  repositories on current GitHub plans.
  [Managing deployment environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments),
  [Environments REST API](https://docs.github.com/en/rest/deployments/environments).
- Repository settings, including merge strategy and feature flags, are exposed through GitHub's
  repository REST API. Pages can be set to workflow publishing through the Pages REST API, subject
  to repository administration permission.
  [Repositories REST API](https://docs.github.com/en/rest/repos/repos),
  [Pages REST API](https://docs.github.com/en/rest/pages/pages).

## Repository-specific consequences

- The local site build is `npm run build:site` and emits `dist/`; CI tests use `npm test`.
- The project board already exists as user project **Earwyrm** (#18), so setup should add the
  roadmap issues and pull request there rather than create a duplicate board.
- Creating the first wiki page is a prerequisite documented by the project itself; GitHub's wiki
  Git repository is not available for synchronization until that first page exists.
