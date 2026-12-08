# Alternative activities and occasional controls

**Train → Record alternative activity** is the primary entry point. It records
activity, date, minutes and effort. Choose **Stay on schedule** or **Rest the next
day**. Notes, distance, elevation, planned/completed status and whether the activity
replaces strength remain under Optional details. On Train the default date is
always today, even when a different calendar date is selected elsewhere.

Supported activities include hiking, road/gravel/mountain/indoor cycling,
swimming, cross-country skiing, kayaking, jogging/running, walking, trail building,
physical work and Other. Guided mobility keeps its own Train control; old mobility
activity records remain editable.

An activity is never a completed strength workout and earns no movement, load or
cycle progression. A replacement activity occupies its date without consuming
unfinished lifting work. Next-day rest blocks only the following date; the normal
weekly schedule is retained. Change day still handles one-time workout moves.
Other recovery, pain, equipment and prerequisite constraints still apply.

New records store the optional boolean `restNextDay`: false explicitly requests
normal scheduling, true reserves the next day for rest. `activityRecovery` retains
the original effort/duration/type heuristic when the field is absent. This keeps
older backups and previous activity versions unchanged. Editing an older record
shows its Automatic recovery choice unless the user deliberately changes it.
These choices are app scheduling adaptations, not a universal Wildman rest rule.
History edits and Restore previous version include the choice. No migration is
required and no strength history is rewritten.

Pause training now lives in Settings with the three existing maintenance boxes.
All four collapsed rows are compact. A paused Train screen links to Settings to
resume while retaining mobility and activity logging.

The starting-load prompt remains temporary. It lists only enabled foundational
movements lacking a working reference. It disappears once those references are
set, does not certify technique or award progress, and is not a full exercise
menu. Familiarity and per-movement starting loads remain configurable in Settings;
developing movements retain their own explicit entry/load review.

Behavior coverage: `alternative-activity-recovery.js`,
`browser-alternative-activity.cjs` and the Settings pause/resume flow in
`browser-coaching-settings.cjs`. The new phone-width tests include real form saves,
compact complete tile heights, explicit next-day rest, edits/undo, backup validation,
offline reload and completing missing baselines without invented training credit.

On a rest day, or after strength is already recorded for that date, a new activity
defaults to additional activity rather than replacing a strength opportunity.
The current moved workout is also recognized. Changing a new activity's date
updates that default; editing an existing record preserves its saved choice.

Verification: all 131 Node/setup files and all 21 browser suites passed. The final
focused phone-width activity suite also passed after adding the off-day default
check. Existing automatic recovery, explicit one-day choices, history edits/undo,
backup validation and offline storage remain covered. Source/product/suite checks
and whitespace validation passed. No production change or data migration.
