# How Strength Lab works

The browser runs the whole app. GitHub Pages serves files; it does not store your workouts or calculate your training program.

## A workout's trip through the code

1. **Load:** `index.html` loads the movement engine and supporting modules before `app.js`. The app reads the saved state and unfinished workout, checks for interrupted writes, validates both and acquires permission to be the writing tab.
2. **Choose:** `coach.js` reads equipment, familiarity, preferred schedule, conditioning share and actual training history. It selects eligible work and asks the engine for each movement's current prescription. It reserves preparation and cooldown time before fitting main work.
3. **Prescribe:** `engine.js` replays movement records into that movement's cycle. Different methods retain their own rules; a complex does not give its components free progress. A proposed target is never a completed result.
4. **Present:** `notebook.js` produces workout rows. `app.js` displays those rows and lets you record sets, repetitions, sides, actual weights and modifications. `session-timer.js` runs clocks independently.
5. **Save:** the reported work is validated, then state and draft are written as a recoverable pair. `storage-journal.js` keeps rollback data and compresses repeated information losslessly. Closing a timer is not a save of completed work.
6. **Repeat:** the next coach query uses the newly completed records. The calendar and Log project or explain the same history instead of operating a separate progression system.

```mermaid
flowchart LR
  H[Settings and completed history] --> C[Coach: choose today's work]
  C --> E[Engine: movement prescriptions]
  E --> W[Workout: report actual work]
  W --> S[Validate and save]
  S --> H
  T[Timer: pacing only] -.-> W
```

## Before ordinary programming

`introduction.js` is a small pure module loaded before the engine. A new install
has an active introduction; older saved states without it remain valid. Its six
visits and feedback live in optional `state.introduction`, with previous runs in
`introductionArchive`. These reports never enter `sessions` or earned progression.
The coach gates normal work while introduction is active; the calendar projects
its recovery-spaced visits and Log displays the reports. `app.js` presents lessons,
collects trial feedback and explicitly applies eligible initial-load choices.

`engine.js` validates this optional schema on backup import and reads pain reports
as real holds. Pain-resolution keys preserve review across archived runs. The
introduction itself never imports the engine, keeping the dependency one-way.
Completing/skipping restores pre-introduction interval preferences; timer use is
pacing only. Existing loads with actual history retain the engine's normal return
review instead of being overwritten by a learning trial.

## The main nouns

| Name in code | Meaning |
| --- | --- |
| `state` / `s` | The saved training record: equipment, preferences, sessions, progression information and other activities. |
| `draft` | An unfinished workout. It can survive a reload but is not completed history. |
| `plan` / `p` | A proposed workout. Viewing it does not change earned progress. |
| `rx` | One movement's prescription: load, method, target sets/reps/time and restrictions. |
| `actuals` | What the person explicitly reports doing. Progression depends on this evidence. |
| `profile` | A movement-specific programming method, not a user-managed separate program. |
| `opts.now` | The date supplied to a calculation, allowing repeatable tests and previews. |

In `app.js`, `E` is the engine, `Q` the coach, `N` the notebook, `T` the timer and `C` the coach-backed calendar. Most modules expose a browser global and a Node `module.exports` API so the same calculations can be tested without a screen.

## Important boundaries

- **Selection versus progression:** the coach chooses what fits today; the engine decides what a movement has earned. Shortening today's dose must not quietly replace the cycle's full target.
- **Familiarity versus evidence:** checkboxes permit appropriate practice. They do not create completed sessions, heavier load capacity or technical proof.
- **Single versus paired tools:** owning a matched pair is not enough to demonstrate capacity or familiarity. Paired work retains its own requirements and history.
- **History versus previews:** future calendar entries can change. Only recorded training and activities receive completed marks.
- **Presentation versus source data:** Learn layout markup lives in `training-atlas-layout.js`; reviewed content lives in `training-atlas-data.js`. `training-atlas.js` opens focused lessons and handles zoom. Teaching navigation cannot change training state.
- **Compatibility versus active features:** retired movement IDs and older draft modes remain where needed to read real backups. Hiding an old feature does not make its stored data disposable.

## Storage and offline operation

`app.js` coordinates the state/draft transaction and the single writing tab. The storage journal checks integrity and preserves a previous pair for interrupted-write recovery. Existing data keys retain their v33 names for compatibility; those names do not mean the app is a second product.

The service worker caches the explicit `FILES` list. New HTML, JavaScript, CSS or artwork dependencies must be added to that list. Removing a listed file without updating the manifest can break offline installation. A changed cache name tells an installed app to fetch the new set of files; it must not rename training-data keys.

`manifest.webmanifest` controls the PWA's identity and scope. Changing repository URLs, origins or installation identity is a deployment/data-transfer decision, not ordinary code cleanup.

## Research and generated files

`research/` holds source evidence, scope choices and historical reviews. The root source bundles retain transcripts. Source count is not a claim of exhaustive engine integration.

`training-atlas-data.js` is generated by `scripts/build-training-atlas.cjs` from reviewed research definitions. Change the inputs and regenerate it; do not patch generated data to make an audit pass. The approved layout is hand-maintained; tests check that every reviewed lesson appears exactly once.

## What is deliberately outside this cleanup

No training-data migration, movement-rule rewrite, production promotion or history deletion. Real-device workout acceptance is still needed. Cleanup makes the current implementation easier to inspect; it does not turn automated testing into physical technique verification.
