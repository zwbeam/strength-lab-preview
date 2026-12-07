# Reading the code

You do not need to understand the whole application to understand one behavior.
Start with the README's file table, then follow one of these paths.

| Question | Read in this order |
| --- | --- |
| Why did I get this workout? | `coach.js`: `plan`, `nextPrescription`, `fitDose`; then `engine.js`: `prescription`, `timeBudget`. |
| Why did this movement progress? | `engine.js`: `records`, `stateFor`, the movement's method profile; then its regression tests. |
| What happens when I finish? | `notebook.js` actual-work conversion, the finish action in `app.js`, then `persistTraining`. |
| Why is my setting also changing on Train? | `training-settings.js`, then `changeSharedControl` and `commitSharedPreferences` in `app.js`. |
| What happens if I close the app? | `app.js`: `recoverTrainingStorage`, `loadTrainingSnapshot`, `persistTraining`; then `storage-journal.js`. |
| Why is this on a calendar date? | `rolling-calendar.js`, then the coach's `calendar` facade. |
| How do the maps open instructions? | `training-atlas-layout.js`, `training-atlas.js`: `detail`, then the atlas dialog handler in `app.js`. |
| Why did the timer not check off my sets? | `session-timer.js`; the timer intentionally has no authority to log training. |

## JavaScript conventions

- `const` names a value that is not reassigned; `let` is used when reassignment is needed.
- `function` introduces a named operation. The exported names at a module's end show what other files can call.
- `{ ...s, field: value }` makes an updated copy instead of editing every caller's existing state.
- `s?.field` safely reads a field that may not exist in an older saved record.
- `opts = {}` means callers may supply options such as a test date.
- `throw Error(...)` rejects invalid input before it can become saved training data.
- Browser globals expose modules in script-load order. Node's `require(...)` exposes the same logic to tests.

Comments explain responsibilities and constraints rather than repeating each line.
The most useful comments answer why a restriction exists, which evidence is trusted,
and why old compatibility code has not been deleted.

## Working safely

Read a matching test before changing a programming rule. Separate a prescription
from actual performed work. Keep the history and storage tests when removing an
old screen: old records can still refer to movements no longer offered in Settings.

Generated research data and third-party compression code are intentionally not
rewritten merely to resemble hand-written application code. Their source or license
information is documented separately.
