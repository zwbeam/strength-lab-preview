# Mobile beta verification

## Interval editor and interruption follow-up

See [the timer acceptance record](TIMER-INTERRUPTION-VERIFICATION.md) for the
manual-editor wiring fix, correct paused remainder across repeated reloads,
read-only ownership, delayed warmup callbacks and actual backup transfer into a
separate profile. This does not replace the physical-device checks below.

## Restore lifecycle baseline

Successful restore now stops the previous mobility routine, removes its temporary
checkpoint, pauses the old interval timer and clears old history editors/filters.
This cleanup happens only after the replacement data and draft have saved together.
Canceling or failing the save leaves the existing session intact. The same selected
backup file can be retried after a cancellation or failure.

Export freezes a copy of the unfinished workout's pacing clock at its current
remaining time, without stopping the live workout. Import also pauses clocks in
older backups and retains their captured remaining time. Time spent in a backup
file must not become workout time or automatic progression.

The existing renderer already synchronizes duration/readiness after restore; that
behavior is now covered by the lifecycle regression rather than replaced.

## Automated acceptance

`tests/browser-restore-lifecycle.cjs` exercises actual file export/import and mobile
controls at 320/390px, cancellation, injected storage failure and successful retry.
It checks cleanup of old mobility/checkpoints and history views, restored control values and reload.
It also records one lighter set, exports a running rest timer, restores an older
running-clock payload while a manual orange timer is running, verifies both stop, reloads offline and finishes the partial workout. The
original prescription and reported actuals survive, with no original-load credit.

Existing browser suites cover writer conflicts, malformed backups, history
corrections, manual interval/guided timers, offline drafts and long training logs.
Training methods and storage keys are unchanged.

## On your physical phone

Headless mobile-browser tests cannot reproduce every Android/iOS power-management,
lock-screen or installation behavior. During normal beta use:

1. Start a warmup or rest timer, lock the phone briefly and return. Check the displayed
   step and remaining time; no set should become complete merely because time passed.
2. Change a set's weight manually, record what you actually did and leave the app.
   Reopen it and confirm the prescription and your changed actual work are distinct.
3. Save a partial workout and compare its Log entry with what you performed.
4. Export a backup and keep it outside the browser. On a spare browser/device, import
   it and check history, equipment, cycle state and the paused unfinished workout.
5. Open the installed app offline after a normal online update and repeat a short
   resume/check. Report the phone, browser/PWA, expected behavior and what happened.

Do not clear your only copy of training data to test recovery. A Git checkpoint
protects source code, not the personal workouts stored on your device.

Earlier restore-pass verification: all 126 registered Node/setup checks and all 18 browser suites plus
demo generation passed locally. The final targeted lifecycle rerun also verifies
the real orange manual timer, old backup deadlines and stale editor/filter reset.
Live deployment is checked separately after publishing. Physical Android/iPhone
acceptance remains hands-on work.

## If the browser and installed app are both open

They can share the same training data and editing lock. Only one copy may write;
the other shows a read-only notice. Close the browser copy or other app window.
The access-recovery update adds **Try editing again** to that notice. It requests
only a free lock, then reloads the latest saved snapshot; it never steals a lock.
App Update remains available even in read-only mode. Clearing data stays protected
until editing access is available and both reset confirmations are completed.

The two-window regression verifies update checks, rejected lock theft, latest-data
reload (including stale read-only fallback recovery), and a fully confirmed fresh
reset after the original copy closes. It uses isolated synthetic browser data.
