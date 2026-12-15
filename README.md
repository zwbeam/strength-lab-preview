# Strength Lab

Strength Lab is a kettlebell and heavy-club training companion built around the relevant principles in Mark Wildman's teaching: practice good technique, accumulate volume, improve density when appropriate, earn heavier loads, and keep training sustainably.

This is the **official source repository for Strength Lab**. The existing repository name and URL are retained so links and installed copies continue to work. There is one active application; older plans and interfaces are historical material, not competing versions.

**[Open Strength Lab](https://zwbeam.github.io/strength-lab-preview/)** · [How the code works](docs/ARCHITECTURE.md) · [Code reading guide](docs/CODE-READING-GUIDE.md)

## What the app does

1. Set your equipment, training days and workout duration. New users begin six easy **Learn and establish starting weights** sessions; Settings can begin, restart or skip them.
2. Open **Train** to see the next workout, including warmup and cooldown.
3. Record what you actually did, including lighter weights or incomplete work.
4. Use **Training Log** to see your calendar, rotation, movement cycles and history.
5. Use **Learn** for movement paths, programming explanations and selected source videos.

Single and double kettlebells and clubs are the primary tools. Simple stationary bodyweight work supports preparation, mobility and supplemental training. The timer helps pace work; it never counts completed repetitions for you.

To start the introduction on an existing installation, open **Settings → Learn and Establish Starting Weights → Yeah, let’s start here**. Alternatively choose **I’ll fill them in manually** to open **KB Fundamentals** and **Club Fundamentals** directly. Review each movement lesson, record short easy practice sets and feedback, and explicitly accept the starting-point review after six visits. Unfamiliar movements can remain unloaded practice. History is preserved; the introductory schedule and trial rules are app adaptations, not a strength test or a universal Wildman protocol.

**Yin Yoga:** Train has separate Mobility, Yin Yoga and Alternative Activities dropdowns. Yin Yoga links to [Yin Yoga with Matt](https://www.youtube.com/c/YinYogawithMatt), with recent-training suggestions, YouTube keyword searches and actual-minute logging. Individual videos are not yet reviewed; the current option provides keyword searches and channel navigation, not reviewed class recommendations. See [scope and logging](docs/YIN-YOGA.md).

## Current status

The core engine and interface are implemented and under regression testing. Real-phone use and physical workout acceptance are still important: automated tests cannot assess technique, diagnose pain, or prove every future prescription is correct.

The `preview` branch is the active development branch and the source of the linked GitHub Pages installation. Its development/PWA identity remains explicit. Calling this the official source repository does **not** claim a finished production release or replace another deployment. No merge into `main` or production promotion is part of routine cleanup.

## How the files work together

The app is a static website: the browser loads ordinary HTML, CSS and JavaScript. There is no training-data server and no required application build step.

| File or group | Its job |
| --- | --- |
| `index.html` | Opens the app and loads the modules in dependency order. |
| `app.js` | Connects the four tabs, user actions, workout execution and saving. Start here for screen behavior. |
| `yin-yoga.js` | Suggests a mobility focus from completed training and prepares explicit yoga activity records; video review limits are documented in `docs/YIN-YOGA.md`. |
| `introduction.js` | Schedules six learning visits, validates practice feedback and suggests provisional starting loads without awarding progression. |
| `coach.js` | Chooses the next useful workout from preferences, equipment, recovery and completed history. |
| `engine.js` | Defines movements and their programming methods; computes earned cycle state, prescriptions and validation. |
| `complexes.js` | Validates saved combinations and keeps their progression separate from component movements. |
| `notebook.js` | Converts prescriptions into editable workout rows and explicit actual-work reports. |
| `training-settings.js` | Applies shared preferences consistently across Train and Settings. |
| `rolling-calendar.js` | Places training opportunities and actual history on dates; future workouts remain provisional. |
| `session-timer.js` | Runs pacing and named preparation/mobility steps without awarding training credit. |
| `storage-journal.js`, `vendor/` | Protect saved state and unfinished workouts with rollback journals and lossless compression. |
| `learning.js`, `movement-instruction.js`, `programming-education.js` | Provide practical instruction, preparation explanations and source-linked teaching. |
| `training-atlas.js`, `training-atlas-layout.js`, `training-atlas-layout.css` | Present Learn's approved movement maps, teaching path, lessons and touch zoom. |
| `training-atlas-data.js`, `training-language.js` | Supply reviewed map data and consistent Learn/Log terminology. |
| `styles.css`, `interface-polish.css`, artwork | Style the shared interface. The dedicated Learn stylesheet is scoped to its maps. |
| `sw.js`, `manifest.webmanifest` | Cache the app for offline use and describe its home-screen installation. |
| `sources-*.json`, `source-index.json`, `research/` | Preserve source transcripts, evidence and research decisions. They are not a checklist of features to implement. |
| `tests/`, `scripts/`, `.github/workflows/` | Verify behavior, generate research assets and run GitHub's automated checks. |

The main loop is **settings + completed history → coach → engine prescriptions → workout → actual work → validated save → next workout**. The detailed [architecture guide](docs/ARCHITECTURE.md) follows that loop and explains the boundaries.

The [beta source-to-engine audit](research/beta-source-audit-2026-12-07.md) traces core methods into behavior and distinguishes verified teaching from app adaptations. The broader [deliberate synthesis review](research/deliberate-engine-audit-2026-12-07.md) accounts for all 40 reconciled rules and findings, including explicit scope exclusions and human technique limits. Its source receipts and completeness checks run in CI; that is separate from claiming every transcript is fully implemented.

The [engine beta acceptance record](research/engine-beta-acceptance.md) documents the repaired legacy-complex boundary, five-year active-coach scenarios and the distinction between programming checks and physical technique verification.

For hands-on phone checks, see the [mobile beta verification guide](docs/MOBILE-BETA-VERIFICATION.md).

## Your training data

Workout history lives in your browser, not in this GitHub repository. Export a JSON backup from Settings regularly and keep a copy outside the browser.

Before changing devices, browsers or app addresses, export from the old installation, import into the new one, and verify your history and equipment. Clearing site data can remove your local history. Git recovery tags restore code, not personal workouts.

Keep the existing `sl-dev-preview-data-v33`, `sl-dev-preview-draft-v33` and `sl-dev-preview-transaction-v33` storage keys stable unless a deliberate, tested migration is provided. A setting change or restored backup must never invent completed training.

## Run locally

Install Node.js 22 or newer and Python 3. From the repository directory:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/`. Use a separate local browser profile or export a backup before experimenting. Localhost has separate storage from the hosted app.

## Run checks

Node tests use Node's built-in tools. Browser tests use Playwright and Chromium:

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/test.cjs node
node scripts/test.cjs browser
```

Keep the local server running for browser checks. If using an existing Chromium installation, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its path. `STRENGTH_LAB_TEST_URL` can target another test installation; browser fixtures use synthetic data.

The test runner reads the test commands in the GitHub workflow so local and CI coverage do not drift. See [Contributing](CONTRIBUTING.md) for focused checks, generated files and safe changes. A successful older run does not verify a newer commit.

## Project documents

- [Product direction](PRODUCT-DIRECTION.md): what belongs in the app.
- [Training rules](TRAINING-RULES.md): programming and data-integrity requirements.
- [Development status](DEVELOPMENT-STATUS.md) and [continuation notes](NEXT-CONTINUATION.md): recent changes and remaining acceptance work.
- [Engine knowledge status](ENGINE-KNOWLEDGE-STATUS.md): source integration and its limits.
- [Cleanup record](docs/REPOSITORY-CLEANUP.md): removed material, archives and recovery points.
- `research/archive/` and `tests/archive/`: historical material, not current instructions.

The research archive contains 720 inventoried sources, 719 usable; source 441 is excluded. Faithful use of relevant principles matters more than implementing every transcript example. This project is not presented as an official Mark Wildman product or endorsement.
