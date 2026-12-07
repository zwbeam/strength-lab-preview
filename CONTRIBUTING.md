# Working on Strength Lab

Read [the README](README.md), [architecture](docs/ARCHITECTURE.md) and
[product direction](PRODUCT-DIRECTION.md) before changing training behavior.

## Development cycle

1. Reproduce one concrete issue with synthetic data or a focused test.
2. Change the smallest responsible module. Keep progression rules in the engine,
   workout selection in the coach, and recording separate from timer playback.
3. Run the relevant test and the registered regression suites.
4. Update explanations or evidence when behavior changes.
5. Commit the verified change to `preview`; check GitHub Actions and the deployed files.

Use `node scripts/test.cjs node --list` and `node scripts/test.cjs browser --list`
to inspect the current suites. The commands come from the workflow. Running them
without `--list` executes them sequentially and stops on failure. Browser checks
require a running local server and Playwright/Chromium; see the README.

Useful focused checks:

```sh
node scripts/check-product-contract.cjs
node scripts/check-suite-coverage.cjs
node tests/offline-precache-integrity.js
node tests/training-atlas.js
node tests/backup-integrity.js
node scripts/build-training-atlas.cjs --check
```

## Formatting and comments

Application modules use Prettier 3.7.4 with a 100-character print width. Use
`npx --yes prettier@3.7.4 --write path/to/file.js` for a file you are editing.
Do not format generated source bundles or third-party vendor code. The service
worker's static `const FILES=...` manifest is intentionally kept machine-readable
for its existing integrity tests; avoid rewriting it casually.

Explain the purpose of a function, important evidence rules and compatibility
constraints. Do not comment obvious syntax or label a guessed rule as sourced.
Keep code changes separate from unnecessary text churn in research archives.

## Files requiring special care

- Do not rename v33 storage keys, rewrite completed history or infer actuals from timers.
- Do not delete retired movement identities just because they are not active options.
- Generate `training-atlas-data.js` from its research inputs using
  `node scripts/build-training-atlas.cjs`; commit generated changes with their inputs.
- Update `sw.js` when a runtime asset changes or is added/removed. Check offline reload.
- Never commit personal backup JSON, browser profiles or test screenshots.
- Local test artifacts belong outside the source tree or in ignored paths.

## Repository and releases

This repository is the single source of truth; `preview` is its active branch.
Archive branches/tags are recovery points, not alternate maintained applications.
Do not force-push history or delete recovery references during cleanup.

Changing the published URL, PWA installation identity, production deployment or
`main` requires a deliberate release decision and a training-data backup plan.
Green automated checks do not replace real-phone and workout acceptance.
