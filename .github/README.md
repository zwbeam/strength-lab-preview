# GitHub automation

This directory contains the checks for the single Strength Lab application.

- `workflows/research-coverage.yml`: product/coverage checks, Node regressions,
  source/atlas audits and browser regressions, including offline and history checks.
- `workflows/synthetic-history.yml`: additional synthetic long-history and storage
  regressions for changes affecting training or persistence.
- GitHub Pages publishes the root of `preview` at the current app URL. Its deployment
  workflow is supplied by GitHub's Pages integration, not a second app build here.

The repository default branch is `preview`. A green result belongs to one commit;
inspect its commit hash before assuming it verifies a later change.

Use [Contributing](../CONTRIBUTING.md) for local commands. Do not add a second
release workflow or silently promote another deployment during routine maintenance.
