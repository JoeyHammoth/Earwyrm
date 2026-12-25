# Release process

1. Update `CHANGELOG.md` and `version` in `package.json` in a pull request.
2. Merge, then publish a GitHub release tagged `vX.Y.Z`.
3. `release.yml` runs the tests and publishes to npm with
   [trusted publishing](https://docs.npmjs.com/trusted-publishers/), so no npm token is stored.

**First time only:** npm needs the package to exist before a trusted publisher can be set. Publish
0.1.0 by hand with two-factor authentication, then add the publisher (repository, `release.yml`,
environment `npm`) and disallow token publishing.
