# Strength Lab — focused training companion

## Governing direction

[PRODUCT-DIRECTION.md](PRODUCT-DIRECTION.md) implements the user’s Fundamental
Project Reset. It supersedes the previous exhaustive-integration roadmap and
conflicting block/curriculum architecture. Focus: single/double kettlebells and
heavy clubs, simple stationary bodyweight support, automatic programming and
protected preparation/cooldown. Preserve training data and research.

## Current preview UI review

The unified coaching/UI batch is described in [DEVELOPMENT-STATUS.md](DEVELOPMENT-STATUS.md).
Train contains the current workout; Log contains calendar/Tetris and progress;
Settings contains equipment, familiarity, schedule and conditioning share.
[Open the DEV preview](https://zwbeam.github.io/strength-lab-preview/). Production is unchanged.

## Recovery checkpoint

The fundamental-reset recovery tag is `pre-fundamental-reset-2026-12-04` (`4b95660`). Later verified preview commits remain recoverable through Git. These code checkpoints do not contain personal browser training data.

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

**Current long-term acceptance remains incomplete.** The [6 December audit](research/current-product-audit-2026-12-06.md) identified storage and mixed-tool continuity gaps. The [journal repair](research/storage-journal-repair-2026-12-06.json) now passes full year-3/4/5 save/reload checks; mixed continuity and curriculum/source entry gaps remain engineering priorities.

**Product acceptance:** [Focused product requirements](WILDMAN-ENGINE-GATE.md). Relevant source fidelity and retained behavior govern release; exhaustive transcript implementation is no longer required. Production replacement still requires approval.

The active coach is described in [focused engine evidence](research/focused-coach-evidence.md): one workout, movement-specific cycles, natural skill development and independent complex history. The older capacity/curriculum strategy is historical compatibility research, not the active product roadmap.

Run `node scripts/check-wildman-gate.cjs` to validate audit tracking, and `node scripts/check-wildman-gate.cjs --release` to require closure before promotion. The normal CI check does not certify the engine: unresolved rows are deliberately permitted during development.

See [the engine and transcript integration map](ENGINE-KNOWLEDGE-STATUS.md) for
how reviewed knowledge becomes actual training, implemented methods, prerequisite
pathways and the remaining limits. Archive coverage is not full engine integration.

Learn and Training Log use a shared programming vocabulary. The teaching web
contains 28 practical programming lessons with relevant videos; movement history
links to those explanations and shows actual work by load. See
[Learn / Log review](research/learn-programming-review.md) for scope and evidence.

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
