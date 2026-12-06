# Compact Training Log and meaningful cycle interpretation

The primary Log view is a compact list with movement names inside tool-colored
bars, the current working/last recorded load and a short task such as “Build sets
3 → 5.” On mobile these are tightly stacked rows; desktop uses two columns.
There is no numeric bar-fill score: lifetime session counts are not strength or
cycle completion. Cycle controls are moved from every main-screen row into its
clicked movement dialog. The Training Summary panel was subsequently removed.
Full workout history, filters, corrections and record drilldown remain below.

The dialog explains the specific method, previously earned dose where the engine
establishes it, last actual work/load/result, current target, cycle goal and what
earns the next change. It distinguishes fixed-rep volume, rep building, timed bouts,
get-up total time, continuous club work, snatch density, light/heavy and legacy row
tracks. A last-stage target is not labeled earned until the engine says ready.
No general repeat counter is imposed on alternating tracks. Reduced, held,
prerequisite and disabled-history states retain their distinct guidance.

All decisions come from existing stateFor/prescription data. No new progression
variables or scores, load changes, storage fields, history rewriting or migrations.
The read-only presentation lives in notebook.js, separate from training decisions.
Load/pain controls respect write/draft guards and refresh the dialog after a review.

Actual work is summed from performed, non-skipped sets. Left/right are independent;
a paired bell rep is not doubled into two reps; complex sequences are not credited
to components; get-up total time is not doubled into per-side time. Mixed actual
loads show a range. Legacy summaries are not assigned invented side totals.
Recorded round/rest durations are differentiated from prescribed targets, so a
planned interval does not masquerade as a measured density improvement. Results
name changed loads, unmatched sides, unfinished sets and reduced practice clearly.

Source anchors and archive hashes are in progress-interpretation-evidence.json.
These are bounded readings of the volume, snatch, club, get-up and heavy/light
lessons. Exact numeric cycle settings/repeat gates and UI phrasing remain Strength
Lab adaptations. No claim that every source uses one progression algorithm.

Tests cover actual totals, time, paired/complex counting, mixed loads, timing target
vs receipt, method-specific targets, earned-vs-next dose, final-stage-vs-completed,
repeat gates, reduced/held/history-only state and immutable input. Browser contracts
use the new bar → cycle dialog → full workout route, retain settings/load/wave
regression assertions, check mobile row heights, and cover offline/read-only access.

Verification receipt: all 112 Node/setup checks and 14 browser suites passed.
Moved-control regressions now follow bar → dialog → control, retaining the original
settings, wave completion, explicit weight review, cancel, low-readiness and immutable
history assertions. The new pure presenter suite covers the numerical/semantic
boundaries and verifies all six source quotes/hashes. The Log browser checks compact
row heights at 320/390/1200px, meaningful cycle content, full-workout navigation,
unchanged state, offline reload and blocked-write history access. Mobile main and
cycle-dialog screenshots were inspected. Product, coaching-rule, pagination, source
and suite-coverage checks passed. No strength score or new progression rule added.

## Detail clarity follow-up

Removed Training Summary from the Log and its now-unused aggregate calculations.
The opened movement view leads with Last workout, Next target and How to move on.
Repeat counts are explicitly workouts, not ambiguous “times.” The cycle principle,
longer-term goal and earned-dose background are folded under How this cycle works.
Weight controls use individual first/recent/heaviest labels, retain actual mixed
load ranges, and explain that a historical peak is not a load recommendation.
Main compact rows and full workout history remain intact. No model changes.

Verification: progression presenter and history pagination unit checks, product and
suite-coverage checks, and all 14 browser suites passed. The settings consistency
regression now explicitly checks the requested absence of the old summary while
retaining its preference/history assertions. Phone dialog appearance was inspected.
