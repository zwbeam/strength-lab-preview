# Strength Lab — Primary App

## Active direction: philosophy synthesis only

The user has frozen feature, interface and programming development at preview
`b2d5f8ede66052f4766bd344e80c550c2e9ef01b`. Read
[the synthesis brief](research/wildman-coaching/README.md) and
[the working coaching specification](research/wildman-coaching/COACHING-SPECIFICATION.md).
Synthesize the archive as a whole first. Preserve existing code and data; retain or
revise the engine only after the coherent coaching model is established. Necessary
data-integrity or research-blocking repairs are the only implementation exception.
Older engine-phase priorities below are historical and superseded by this direction.


Current engine/research completion work: [Completion control](research/COMPLETION-CONTROL.md).
This distinguishes full-text synthesis, bounded source evidence and implemented behavior.

This repository's `preview` branch contains the rebuilt Strength Lab app. The retired interface was removed from the working branch after an archive was created.

## Recovery checkpoint

The GitHub branch `archive/rebuilt-preview-qa-2026-11` preserves the earlier source tree, including the retired legacy interface. Do not delete that branch during the primary-version migration.

## Data safety

Strength Lab stores training data in the browser's local storage. GitHub branches and repository backups **do not** contain a user's workout history.

Before changing deployment origin, domain, browser profile, or device:

1. Open the currently used Strength Lab installation and export its JSON backup.
2. Save that backup somewhere outside the browser.
3. Open the new installation and import the backup.
4. Confirm workout history, equipment settings, progression, and unfinished-workout behavior before retiring the old URL.

Local storage is scoped to an origin; deploying the same code to a different domain does not automatically transfer stored history. Keep the storage keys `sl-dev-preview-data-v33`, `sl-dev-preview-draft-v33`, and `sl-dev-preview-transaction-v33` stable unless a tested migration is provided.

## Engine and knowledge integration

**Release gate:** [Wildman-to-engine evidence matrix](WILDMAN-ENGINE-GATE.md). Research fidelity and behavior tests take priority over cosmetic UI work. Do not promote preview while gate rows remain unresolved.

The [capacity-aware curriculum strategy](CURRICULUM-STRATEGY.md) describes protected
foundations, focused learning, earned maintenance and queued saved programs. Its
app adaptations and remaining source/physical limits are explicit.

Run `node scripts/check-wildman-gate.cjs` to validate audit tracking, and `node scripts/check-wildman-gate.cjs --release` to require closure before promotion. The normal CI check does not certify the engine: unresolved rows are deliberately permitted during development.

See [the engine and transcript integration map](ENGINE-KNOWLEDGE-STATUS.md) for
how reviewed knowledge becomes actual training, implemented methods, prerequisite
pathways and the remaining limits. Archive coverage is not full engine integration.

## Verification

Run **Research coverage audit** from GitHub Actions on the `preview` branch. Both the `audit` and `browser-smoke` jobs must finish successfully for the **current commit** before promotion. Earlier passing runs do not verify later commits.

The audit executes the Node regression suites, verifies the offline cache and packaged review build, and uploads a review artifact. The browser job tests the interface at multiple viewport sizes, including long-history and backup/reload scenarios.

See [Settings and Train control audit](SETTINGS-CONTROLS-AUDIT.md) for shared preference behavior, actual training effects and regression coverage.

## Release boundary

Commits to `preview` do not constitute a verified Cloudflare production deployment. Keep production unchanged until the current commit passes QA, a user data backup is secured, and the new build is intentionally deployed and checked.

## Verified QA checkpoint

GitHub Actions run [43156130077](https://github.com/zwbeam/strength-lab-preview/actions/runs/43156130077) completed successfully for commit `7d498ab97fb94eb36716fa0463d99d12f66f22eb` (both `audit` and `browser-smoke`). The exact passing source tree is preserved at `archive/primary-qa-pass-2026-11-11`. Changes after that commit require another full QA run.

## Current preview identity

The installed web manifest intentionally identifies this branch as **Strength Lab Development Preview**. The visible release-candidate banner and `sl-dev-preview` storage namespace remain in place. Do not remove or rename them during routine cleanup: they distinguish testing from production and prevent accidental mixing of training histories. A production promotion needs a deliberate installation and data-migration decision.
