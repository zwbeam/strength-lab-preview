## Interval editor and interruption recovery

The manual interval editor now commits its visible values on Start. Reload pauses
at the actual remaining time rather than refilling the phase; the editing owner
persists that pause, while read-only copies cannot overwrite it. New delayed-
callback and spare-profile backup tests preserve lighter partial actual work,
written prescriptions and zero timer-earned progress. No schema migration or
screen redesign. See docs/TIMER-INTERRUPTION-VERIFICATION.md.

## Train activities and compact Settings

Pause/resume now lives in Settings; Train links there when paused. Four bottom
Settings tiles have compact matching rows. Train ends with Record alternative
activity: time/effort, optional details and an explicit keep-schedule/next-day-rest
choice. Swimming, skiing, kayaking, jogging and walking join the existing types.
Older activity records retain automatic recovery unless deliberately edited.
Starting-load copy explains its temporary, missing-foundations-only purpose.
See docs/ALTERNATIVE-ACTIVITIES.md. No strength credit or storage migration.

## One-time workout day changes

Train now offers Change day beside the next workout heading: choose a date,
then keep the remaining schedule or rest on the following scheduled day instead.
The Tuesday-to-Wednesday/Thursday-rest example is covered in Node and phone-width
browser tests, including cancellation, reversal, unchanged history/preferences,
backup validation and offline persistence. Normal weekdays stay unchanged.
See docs/CHANGE-WORKOUT-DAY.md. This user-directed exception is an app scheduling
adaptation; it grants no progression and does not override recovery limits.

## Active engine beta verification

See [engine-beta-acceptance](research/engine-beta-acceptance.md) and its JSON
receipt for the final active-coach checks. A reproduced custom-complex bypass
allowed the excluded two-hand club front swing to re-enter automatic workouts.
The coach now blocks that compiled combination; the builder omits the component,
while old definitions, records and unfinished prescriptions remain valid. No data
migration or source claim was invented. The 16 catalog flags are explicitly
split into 14 source-backed entries with technique limits and two legacy-only
entries excluded from new programming. Physical form assessment remains distinct
from programming-engine acceptance.

## Deliberate synthesis-to-engine review — 2026-12-07

The current-coach audit now explicitly disposes all 26 conditional rules and 14
targeted findings: 10 active contracts, 20 bounded implementations, 3 technique
references and 7 deliberate scope exclusions. The existing ledgers supply 110
exact anchors across 48 source records; the source checker and complete audit
accounting now run in CI alongside a new active-coach behavior regression.
See [the review](research/deliberate-engine-audit-2026-12-07.md) for the actual
boundaries, legacy-versus-active distinction and per-rule traceability.
This batch changes verification, not training decisions or stored data. It does
not certify all transcripts or physical technique. Continue beta acceptance using
docs/MOBILE-BETA-VERIFICATION.md; do not revive excluded curricula to close a gate.

## Installed app/browser editing access — 2026-12-07

A simultaneous browser and installed-app copy can hold the same writer lock.
App Update is now exempt from training-write gating. Ordinary read-only copies
show Try editing again, which requests only an available lock and reloads current
storage after discarding any stale read-only fallback. Reset remains protected;
conflicts, recovery failures and unavailable lock APIs cannot be bypassed.
The two-window regression verifies newer data, no stealing, update errors, reset
acknowledgment and a clean-user reset after the other copy closes.

## Mobile restore lifecycle reliability — 2026-12-07

Successful restore clears prior mobility/interval runtime, old checkpoints and
stale history editors/filters only after atomic persistence succeeds. Portable
backup clocks are paused snapshots; old imported running deadlines cannot autoplay
or count time in storage. Export does not pause the live workout. Same-file retry
is supported after cancellation/failure. Training methods and v33 data keys are
unchanged. See docs/MOBILE-BETA-VERIFICATION.md and browser-restore-lifecycle.cjs.

## Unified emphasis and next-cycle preference — 2026-12-07

The existing slider now guides both workout mix and the next eligible snatch
volume endpoint. Above 50% conditioning favors density; 50/50 or strength/skill
favors the smallest earned suitable owned increase, retaining density when no
suitable increase exists. Current volume/density cycles and written workouts
remain intact. Other movements retain independent methods.
Settings help, Log direction and Learn use the same explanation. No new setting
or storage migration. See research/emphasis-cycle-preference-2026-12-07.md.

## Beta source-to-engine review — 2026-12-07

See research/beta-source-audit-2026-12-07.md and its exact-quote/hash receipt.
The core retained methods were checked against bounded source evidence. The coach
now prefers the smallest earned suitable owned increase after snatch volume,
rather than forcing density first. Existing density cycles continue, unavailable
or oversized increments permit density, and recovery/absence/short-work exclusions
remain enforced. No storage migration or historical reinterpretation.
Learn's density lesson explains the same selection. This is not exhaustive
transcript certification; real workout and device acceptance remain necessary.

## 2026-12-07 — repository clarity and code cleanup

The official source home remains this repository and its existing URL. README now
explains the product, active branch, local setup, tests, storage and file relationships.
See docs/ARCHITECTURE.md, docs/CODE-READING-GUIDE.md and docs/REPOSITORY-CLEANUP.md.
The approved Learn layout is active; its standalone proposal and unused renderer
were removed. Older November planning moved to a clearly historical archive.
Application modules are formatted and commented without intentionally changing
programming behavior. Real-device/workout acceptance remains necessary.

## 2026-12-07 — dated prescriptions and readable Tetris

Train shows the next scheduled date in its prescription heading, including on
non-training days; preparation details use that same displayed prescription.
Tetris shows Sunday–Saturday vertically in two aligned, distinct week columns.
Workout headings open plain-language explanations of the saved/planned pairing,
conditioning, time budget, recovery and supporting doses. Movement buttons retain
their coaching links. The slider is the only visible emphasis control, and the
Log reports the same percentages.

The club familiarity list now distinguishes grouped two-hand inside/outside
circles and two-hand shield casts from the three single-arm foundations: inside
circle, outside circle and shield cast. Source review: research/club-foundations-ui-2026-12-07.md
(sources 237/238/578/581). Declarations add no completed work or earned progression;
missing single-arm loads do not remove available two-hand work. Existing history
and storage keys are unchanged.

Verification: 124 Node/check files and 16 browser suites plus backup generation
passed, including 320/390px, offline recovery, dated prescription/preparation
consistency, two-column week ordering, workout explanations and slider-only saving.
Next: review the deployed preview; production/main remain unchanged.

---

## 2026-12-07 — unified coaching and UI, verified locally

Ready for preview UI review. Production/main are unchanged.

- Train: current prescription, duration/readiness, protected preparation and mobility.
- Log: calendar, two-week Tetris, focus and four closed modality groups with shared Learn colors; custom complexes live here.
- Settings: actual weekday/rolling schedules, conditioning-share control, per-tool familiar foundations and starting loads. Changing setup does not create completed training.
- Workout: one orange manual/named timer for warmup, cooldown and mobility, matching side extensions and +30 seconds. Reload pauses guided playback; timers never record lifting work.
- Coach: source A/B foundations and independently allocated C opportunities; source-specific swing volume, continuous reverse ladders and small-increment paired five-rep cycles for fresh movements. Recorded methods are preserved. Short supporting doses do not earn full cycle steps.
- Reliability: real refresher work prevents stale club prerequisites from pinning double-club development; known technique does not erase pain/recovery or grant component progression. Five-year new-record snapshots are stored losslessly, with full expanded backups and raw recovery export on corruption. Unmarked legacy history remains unchanged.

Verification: 124 Node/setup files and 16 browser suites plus synthetic-backup generation passed. All workflow generator/product/suite checks passed. Final five-year replay: 671 strength workouts and 111 mobility sessions, zero empty strength days, protected budgets, snatch density and full get-ups. Isolated Chromium imported all 671 workouts, saved and reloaded workout 672, preserved the earlier history exactly and reported no alerts/errors.

Source and adaptation boundaries: research/unified-coaching-and-ui-2026-12-07.md. Release evidence: research/ui-review-release-2026-12-07.json. Source archive and historical Git checkpoints remain intact. This is focused product verification, not exhaustive transcript or physical-technique certification. Installed Android/PWA and user workflow acceptance remain hands-on checks.

Next: user UI review of the deployed preview. Correct concrete usability issues without adding new programming settings or reopening the superseded exhaustive-feature roadmap.

---

# Development status — fundamental reset

Verified future-calendar repair: two-week forecasts now rotate currently ready
movements instead of repeating today's workout. Provisional IDs/dates affect
selection only; they do not qualify skills, increase loads or advance cycles.
Saved manual calendar moves survive the focused view and reload. Train asks for
only the next opportunity instead of computing an unused 84-day forecast. The
full five-year browser history imports, saves/reloads workout 672 and preserves
all prior actual records. All 117
Node/setup files and 14 browser suites passed with fresh data, including 320/390
px/offline checks. Sixty nonempty year-1-through-5 actual prescriptions remain
identical to the previous verified coach. See
research/projected-rotation-repair-2026-12-06.json. This is not full classic A/B
heavy/light Tetris, mixed-tool continuity or consolidated interface completion.

Verified calendar/priority correction: the focused calendar now explicitly uses the
same coach in Node and the browser. A completed skill endpoint with no actual next
action no longer monopolizes every foundation turn. All 116 Node/setup files and
14 browser suites passed with fresh sample data. The complete mixed five-year
history imports, starts, saves workout 672 and reloads without changing prior
records. Its scheduling metrics remain the published baseline (408/1409 returns,
20 complex records): this is not full composition acceptance. See
research/calendar-cycle-repair-2026-12-06.json. Future preview ordering, staggered
composition, source-specific fundamental entry and the consolidated UI work remain
open; do not claim projected work as actual progression.

Current consolidated work: Settings supports chosen weekdays and rolling two on /
one off. Missed days are not on-days; real partial work can require rest without
earning progress. Replacement rides can count as training days; mobility is recovery.
Legacy automatic spacing remains available. All 114 Node/setup files and all 14
browser suites passed with fresh sample data. Existing history/loads/skills stay
unchanged. See research/training-schedule-2026-12-06.json and the December 6 section
of PRODUCT-DIRECTION.md for the full consolidated request.

Next engine work must address actual staggered composition, familiarity versus
capacity/progression, fundamental source-specific methods and paired-load entry.
Do not publish the rejected continuity experiment in the local Git stash: its
baseline tests passed but its mixed five-year replay lost snatch density progress.
Use research/fundamentals-and-tetris-review-2026-12-06.md; do not restart the full
transcript inventory. Calendar relocation, conditioning share and timer unification
are authorized and still pending; this schedule batch is not their completion.

Browser CI follow-up: the return-warning test now uses an explicit absence at
320/390 px instead of assuming a regenerated general sample needs a warning.
The CI failure was reproduced locally, repaired, and all 14 browser suites reran
successfully with a newly generated sample. Runtime remains the verified f8e3d0a
engine. DEV imported the full new five-year history, saved/reloaded workout 672,
and preserved every prior record. Current continuity experiments are not released.

Verified engine batch: 113 Node/setup files and all 14 browser suites pass.
The same mixed five-year replay now has 183 snatch sessions across volume/density,
20 complex records (previously six), and 408/1409 return/rebuild records (29.0%,
previously 36.4%). All 671 strength and 111 mobility sessions fit their prescribed
budgets. Complex recurrence and return frequency still block overall acceptance.
See research/skill-familiarity-repair-2026-12-06.json.

Skill-review correction: new movement reviews use recent controlled familiarity
rather than requiring a whole volume/density endpoint in the previous movement.
Explicit technique/load confirmation, candidate prerequisites, recovery and
independent progression remain enforced. See the 2026-12-06 entry in
research/focused-coach-evidence.md. This is not closure of mixed-program scheduling.

Storage repair verified: losslessly compressed, integrity-checked temporary
recovery journals remove the reproduced quota failure without changing primary
v33 records, storage keys or backup JSON. Full year-3/4/5 histories now import,
start, save and reload; every previous workout stays byte-identical. Old journals
still recover; damaged compressed recovery blocks writes. All 113 Node/setup
files and 14 browser suites pass. Browser storage remains finite; mixed-program
continuity and remaining source/entry gaps are still open. See
research/storage-journal-repair-2026-12-06.json.

The original whole-product audit remains a historical baseline; its storage
failure is now repaired as described above. Mixed-program continuity remains
open: the original five-year replay had excessive returns, no snatches and only
six complex records. Fresh get-up/heavy/light entry and curated club complexes also remain open.
Unverified front/carry defaults are excluded from new automatic prescriptions;
their existing records and historical definitions are retained. See
research/current-product-audit-2026-12-06.md for the original receipts.
Do not restart exhaustive research or claim whole-engine acceptance from baseline
regression suites alone.

Settings simplification: Training setup is first, with compact linked-help headings
and right-aligned decisions. Owned equipment and starting references remain folded.
Readiness is on Train only; Settings timer/alerts and pacing selectors are removed.
New workouts use manual pacing; existing recovered drafts retain their timer mode.
Training direction is a closed read-only summary at the top of the Log. Planned
pause/resume is retained on Train, preserving history and the unfinished queue.
Backup/restore, app update and guarded clear-data controls remain. No data migration.
See SETTINGS-CONTROLS-AUDIT.md for current control placement and verification.

Log receipt / load graph update: Last workout: date, actual work, then relevant
status and saved movement/session notes. Work by load is a compact horizontal
workout-count chart, with separate method/setup/track groups and expandable
first/latest receipts. Counts are not earned progression. All historical data,
notes and storage formats are preserved. See research/training-log-layout-review.md.

Compact Training Log refinement: one small page-level help link; matching closed
Full workout history / Other workouts logged cards. Movement dialogs now use a
Movement → underlined method header, method-specific prescribed-target bar, closed
cycle explanation, Started/Working/Highest strip and folded workout history.
Repeated help/method links and duplicate targets are removed. Maintenance shows
its actual reduced target; bars never award progression. Read-only Learn links
bypass write checks. No data migration or progression-rule changes. See
research/training-log-layout-review.md for comparison, scope and verification.

Learn / Log coherence update: the teaching web now contains 28 substantive
programming lessons, each with practical guidance, explicit app adaptations and
relevant videos below it. Added recording, reading the Log, lifelong cycles, goals,
A/B/C, ladders, mastery, work capacity, styles and movement analysis. Canonical
method names and Log labels are shared. Movement dialogs link to method lessons
and include folded Work by load: actual first/latest work per load/method/track,
including partial work, without inferring completed cycles. No engine progression,
data schema, storage key or training history changes. See
research/learn-programming-review.md for coverage, evidence and limits.

Training Log detail cleanup: removed Training Summary. Movement dialogs now lead
with Last workout, Next target and How to move on, with progression repeats named
as workouts. Cycle explanation/goal and weight controls sit in separate closed
sections. Weight history labels first/recent/heaviest clearly and preserves mixed
actual-load ranges. Targets are written “sets of reps.” No training/data changes.

Training Log compact update: movement names and loads sit inside close-set rows;
no lifetime-count fill or per-row expanders on the main screen. Four tool colors
remain, with a two-column desktop layout. A row opens the movement's current
method, earned work, next target, endpoint and repeat/recovery guidance, followed
by actual-work history. Numerical state stays in the existing engine. Actual side
counts, mixed-load ranges and recorded vs planned timing are distinguished.
Cycle/load/pain controls remain inside the dialog; full workout history stays below.
See research/training-cycle-insight-review.md and tests/progress-insight.js.

Learn completion batch: all 49 movement boxes now contain written instruction
and topic-specific videos, plus the 16-topic teaching web. Added 42 source-anchored
walkthroughs across 25 boxes, including every previously video-only/mismatched box. Variants fold
inside each box. Removed the navigation paragraph and user-facing audit banners;
source/visual verification states remain in research, not fabricated as certified.
Corrected side-swing vs front-swing mapping. Carry and the legacy front-swing route
are outside the Wildman lesson map because direct matching technique is unverified;
engine routes, data and their audit classifications remain unchanged. Do not restore
those mismatched links or mark physical verification complete from text-only work.
See research/training-atlas-review.md and research/learn-web-lessons.cjs.

Learn now includes two movement webs (four handling branches), Tetris/heavy-light
visuals and original-title YouTube dropdowns. Read research/training-atlas-review.md:
452 indexed video lessons are not 452 required exercises; 44 connections are
source-anchored. Reference branches do not change coach prescriptions or data.

Mobility now delegates to engine.mobilityFor: recent seven-day actual-work focus,
unloaded twenty-minute movement/hold routine, concise clickable instructions,
equal-side cues and frozen offline recovery. Read research/mobility-engine-review.md
for source boundaries and tests; no tightness diagnosis or strength credit.

Preparation now has an active eight-scenario 52-week replay: 1,000 actual generated
workouts covering all four tool modalities, limited gear, interruptions and optional
cooldown pacing. See research/preparation-year-replay-results.json; physical and
separate long-term acceptance limits remain explicit in the source review.

Flexible cooldown follow-up: ten-minute baseline plus optional longer hold ranges.
New drafts snapshot per-pose pacing; first-side extensions mirror to the other
side and remain optional/capped, with no training credit. Old drafts retain their
original timer. See timer-regression.js and browser-focused-preparation.cjs.


Warmup/cooldown prescribing review: research/warmup-cooldown-review-2026-12-05.md.
Engine-owned station instructions, familiar owned half-load KB priming, preserved
spinal/hip categories, supplemental grip cooldown without removing flexion, and
actual-session-based hip variation are implemented. Keep concise UI and exclusive
club roles. Source teaching versus app allocation/selection is explicitly recorded;
this does not close the five-year curriculum or large-history storage findings.


PRODUCT-DIRECTION.md is authoritative. Recoverable checkpoint:
pre-fundamental-reset-2026-12-04 at 4b95660 (origin tag and verified local bundle).

Phase 1: repository/history/source-model audit and checkpoint completed. The
unshipped squat-depth experiment is archived outside the working repository.
Phase 2: one focused coach implemented; method-specific services retained.
Phase 3: initial year-long 30/45/60-minute replay tests pass; focused and compatibility verification passed.
Phase 4: first Train, Settings and Learn simplification implemented.
Phase 5: first verification batch passed; extraction of unused legacy code remains.

Old UI suites remain archived and recoverable, not silently rewritten to claim
that retired program screens still exist. Focused suites must cover retained
workout, storage, backup, timer and offline behavior. Existing Node service tests
remain valuable compatibility coverage while the legacy implementation is extracted.

Next concrete work: focused workflow usability/acceptance, then demonstrated UI
friction (especially clear, efficient actual bilateral completion). Natural skill
entry and density reachability are implemented; do not restart that audit. Core
paired-only setup and earned heavy/light progression are covered. Remaining legacy
coordinator/calendar code is nonblocking cleanup.
No production changes or main merge.

Verified reset batch: 98 retained Node/setup commands passed, including the new
coach year-long 30/45/60-minute simulations and legacy decade lifecycle/data
compatibility. Three focused Chromium suites passed: six mobile product cases,
eight preparation cases, atomic-start/recovery/legacy-draft/concurrency scenarios
and a 2,600-workout history pagination/reload case. The final lesson-copy change
was rechecked in the six-case product suite. Source-rule and generated synthesis
checks passed. Historical browser suites are archived, not claimed as passing the
new product interface. Real Android/physical technique acceptance remains open.

Follow-up implementation: saved complexes, compatible tool/handling groups, stable
sequence identities and independent actual-work progression. The default engine
registry stays unchanged; custom definitions compile isolated engine instances.
Paused definitions remain readable in history. User-selected inventory replacement
starts a new comparison, preserves original heavy/light configuration and grants
no progress. No storage version/key migration.

Verification: all 100 Node/setup commands passed. Targeted reruns cover the final
state/catalog isolation and multi-month custom-complex replay. Five browser suites
cover the focused product, preparation, storage, inventory review and saved
complexes; all five passed on the final local runtime, including canceled-backup
catalog isolation and raw recovery export. Preview deployment verification follows
the verified commit.

Current follow-up: explicit controlled-load review after genuine eligible endpoint
work; cancellation and low readiness preserve current programming. Fresh comparison
boundaries prevent historical work at a selected load from being re-awarded.
Method/weak-side configuration, skills and all original actuals remain unchanged.
The #557 get-up structural/confidence distinction is source-supported; applying
this explicit review pattern to drills/intermediate clubs is an app adaptation.

Archived ~38 KB of unused programming/encyclopedia fragments as inert reference
under research/archive/retired-programming-ui (original commit 787c448). Historical
station/bodyweight drafts and actual-work correction/storage remain active services.

The active Learn library and movement dialog now flag incomplete lessons before
video links. The instruction regression executes the real dialog rather than
matching warning text in an unused renderer. All 101 Node/setup checks passed;
six browser suites passed after extraction, with final notice placement rechecked
before the preview commit.

Current engine batch: one actual-practice-based development review at a time,
foundation-slot variants, bounded real-work return follow-up and maintenance without
automatic load increases. Preferred single/double modalities work independently;
necessary foundation work for paired tools is labeled. Bulk skill switches are
removed while stored skills are preserved. Natural-entry and both-track wave
progression use existing method histories and create no completed work on selection.

Evidence and source/app boundaries: research/focused-coach-evidence.md. The final
Node/browser and DEV receipt follows verification of this batch. Physical technique,
installed Android/PWA and workflow usability acceptance remain open.


Final local receipt for the natural-development batch: all 105 Node/setup commands
and all eight browser suites (plus shared demo generation) passed on the final
runtime. This includes the real-save older-draft/lower-weight protection, retained
technique review, two-year cold-start volume/density replays, paired-only starts,
both-track wave progression and offline/backup/storage coverage. Product contract,
suite inventory, source-rule anchors, transcript reconciliation, curriculum and
integration checks passed; JavaScript syntax and staged whitespace checks passed.
The separate dirty checkout remains untouched. No migration or production change.
Preview deployment and live browser verification follow the verified commit.


DEV receipt: runtime commit 639d607 was pushed to preview and Pages deployment
succeeded. index.html, app.js, coach.js, engine.js, complexes.js and sw.js matched
local committed bytes. All eight browser suites passed again against the live DEV
URL, including offline restore; shared demo generation also passed. The synthetic
history GitHub workflow passed. The research-coverage workflow was still running
at receipt time (run 47402872427); all 105 local Node commands passed. Production
and main are unchanged. Next priority: focused workout-recording usability, then
real installed Android/PWA acceptance; preserve actual-work integrity.


## Explicit bilateral actual-work report

The prior natural-development runtime (639d607) completed all GitHub workflows
successfully. The next batch reduces repetition entry without changing progression:
Train offers an explicit report for untouched bilateral rep sets, showing the dose,
load and method before confirmation. Only the user confirmation supplies left/right
actuals. Existing done, skipped, edited or unknown-field sets remain untouched;
added/removed set layouts and timed/station/unknown historical targets are excluded.
Technique quality/pain remain unchanged. Cancellation, stale-writer rejection and
failed storage preserve the prior draft. No migration, programming-rule change or
new credit path; ordinary actual-work validation still determines completion.

Regression coverage includes a 20-round bilateral report, mixed changed loads,
partial actual credit, mobile confirmation/cancellation, offline draft recovery and
Train/Settings duration/readiness synchronization through persisted engine inputs.
Final full-suite and DEV receipts follow verification.


Final local receipt: all 106 Node/setup commands and all nine browser suites
(plus shared demo generation) passed on the final runtime. Product contract,
complete suite inventory, source-rule anchors and transcript reconciliation passed;
JavaScript syntax and staged whitespace checks passed. The original dirty checkout
still has its 18 preserved entries. No data migration or production change.


DEV receipt for 4791ffb: preview Pages deployment succeeded; all seven checked runtime
files (including notebook.js) match committed bytes. All nine browser suites passed
again against live DEV, plus shared demo generation. Confirmation/cancellation,
manual lower-load preservation, partial credit, Settings/Train synchronization,
offline drafts, backup/storage and independent complex histories passed. GitHub
workflows were triggered; inspect runtime commit 4791ffb for final CI conclusions.
No production change; clean continuation checkout and preview history preserved.


## Five-year beginner stress test — acceptance remains open

Reproducible scenario and receipts: research/beginner-five-year-stress-test.md,
scripts/simulate-beginner-five-years.cjs and scripts/check-five-year-browser.cjs.
671 strength sessions plus 111 mobility activities; 111 short strength workouts;
all protected budgets and lower-load credit assertions pass. However 507/1394
movement records are return/rebuild work, snatch is never reached and complexes
are not sustained. Full-backup import succeeds but subsequent workout start fails
at localStorage journal quota; previous history is retained. The synthetic preview
omits display duplication, preserves all actual sets and next-plan/progression
state, and imports/starts/saves successfully. This is not a runtime fix.
No training-engine or storage-runtime code changed in this diagnostic batch.
The tests correct earlier confidence: long-term coaching/storage acceptance remains
open despite previously green 106-file Node and nine-browser CI suites.


## Focused Settings and Training Log rebuild

Added balanced/conditioning selection, exclusive club training/warmup roles and
explicit familiar easy owned warmup-load confirmation. These affect actual coach
selection/preparation while preserving methods, histories, skills and immutable
active drafts. No loaded club preparation under saved training-only settings;
no club strength, development or load-review proposals under warmup-only settings.
Legacy backups remain readable; saving setup opts into the additive preferences.

Settings groups the ordinary choices and tucks equipment/reference loads behind
simple disclosures. Log groups selected tools separately from preserved history,
shows cycle status in collapsed rows and reports actual sessions, sets, last date,
first/latest/peak actual loads. Peaks use performed sets, including mixed loads;
future work and selected-but-unperformed loads are not reported as achievements.
Train/Workout renderers/layout are retained; warmup explanatory wording reflects
club roles. The conditioning cadence is a Strength Lab adaptation, not a sourced
Wildman universal schedule. Existing heavy/light and other methods are unchanged.

All 107 Node/setup files and ten browser suites passed locally. Targeted final
checks cover setup/preparation, mobile settings/Log, wave display and storage.
A same-user 12-week replay produced 31 snatch/complex records under conditioning
versus 29 balanced, retaining 69 foundation records (balanced 74); this demonstrates
selection behavior, not physical outcome prediction. Source-rule, product contract,
suite inventory, syntax and whitespace checks passed. Live DEV verification follows
commit. Five-year curriculum coherence, large-history journal quota and real-device
acceptance remain open; no production changes or real-data migration.


DEV receipt for f6739f1: preview deployment succeeded. All eight checked runtime
assets (including notebook.js and interface-polish.css) matched committed bytes.
All ten browser suites passed again on live DEV, plus shared demo generation.
The new 320/390px Settings/Log cases verify exclusive roles, real main-work selection,
explicit owned preparation, preserved actual history/skills, active-draft guards and
offline recovery. GitHub synthetic-history workflow passed; research audit was still
running at receipt time (47437390100). Original dirty checkout is untouched.
Train and Workout renderer text was compared with a5082c9 and is unchanged.
No production change, history migration or claim that five-year defects are fixed.


## Restored Train overview and importable interface sample

Restored the rolling calendar and focus bar graph using the existing calendar
layout and focused coach. Past dates link to actual history; future opportunities
remain provisional and cannot start early. Bars reflect selected main-work time
using the coach's own work/rest/transition cost calculation, not old inactive
major/minor settings. Chart/calendar navigation is pure and creates no progress.

Train now opens as an overview with a Resume Workout action for a saved draft.
Back to Train preserves written targets and actual sets; a fresh Start still enters
Workout immediately. Existing Workout execution, timers and actual-work validation
remain. Setup changes stay blocked during an active workout. Updated browser tests
explicitly Resume after reload while retaining original history/identity assertions.

scripts/generate-interface-sample.cjs generates a separate synthetic backup with
49 strength sessions, four partial sessions, two mobility activities, one easy ride
and an unfinished workout with one recorded set. The generator validates the full
V33 backup. Mobile tests import the actual file, browse calendar/history, exercise
resume/back and verify unchanged offline records. Sample is inspection data, never
real user history; restore replaces data, so export real backups first.

No programming or storage migration; the five-year coaching and large-history
storage defects remain open. Full suite and DEV receipts follow verification.

Final local receipt: all 108 Node/setup commands and eleven browser suites passed,
plus shared demo generation. The complex-resume suite was rerun successfully after
its explicit Resume navigation update. Focus-cost purity, source-rule anchors,
transcript reconciliation, product contract, full suite inventory, syntax and
staged whitespace checks pass. No real user history or programming method changed.

DEV receipt for 5c2a365: Pages deployment succeeded and all eight checked runtime
assets matched committed bytes. All eleven browser suites passed again on live
DEV, plus shared demo generation. The real 358 KB synthetic backup imported at
320/390px; calendar/history/focus inspection, Resume/Back, reload and offline work
all preserved original sessions, written targets and the one recorded draft set.
GitHub synthetic-history workflow passed; research audit was still running at
receipt time (47441062754). No production change or real-data migration.


## Train presentation cleanup

Removed the four user-specified explanatory sentences. Calendar and focus now use
collapsed details/summary controls; same-view disclosure state remains preserved.
Removed custom interval-timer UI only from the Train overview. Workout timer and
prescribed pacing remain unchanged. Mobile sample-import/navigation regression
checks collapsed defaults, removed text, expand/browse behavior, retained Workout
timer, resume/back and unchanged offline history. No engine or storage changes.

Local verification: all eleven browser suites pass, plus shared demo generation.
Targeted Node checks pass for overview cost/purity, active preparation routing,
timer-clear persistence, immutable draft save, product contract and suite inventory.
Workout renderer compared byte-for-byte with 335b165 and is unchanged. Syntax and
whitespace checks pass. No engine, progression, history or storage changes.

## Compact Train duration/readiness controls

Duration and readiness are inline in one 44px row, with a 62px close-fitting card.
Short visible labels/values avoid clipping at 320/390px; full accessible control
labels and the original saved values remain. Settings retains its full wording.
Scoped Train CSS preserves touch-size native selects and does not alter Settings
or Workout layout. Targeted mobile overview, coaching-settings and focused-product
browser suites pass, including 30/45/60-minute setup, shared preferences, immutable
work, backups and offline recovery. Preparation routing, product contract, syntax
and whitespace checks pass. No engine, history or storage changes.

## Balanced controls and shorter return-weight review

Train's inline native selectors now share equal widths rather than unequal columns;
44px touch targets and the tight card remain. Compact normal readiness reads Ready
(saved value remains normal). Main-work re-entry UI is one short row: After a break
and Review weight. Other compact prescriptions retain the shorter check-weight hint;
the detailed review choices and all return-load/progression rules are unchanged.
The mobile overview, coaching-settings and focused-product browser suites pass at
320/390px. Targeted preparation, re-entry load selection, draft-save, product and
suite-inventory checks pass. No engine/history/storage changes.


## Concise warmup and inline return-weight action

Replaced the long return reminder with one inline button, retaining the existing
load-review handler. Warmup shows its total, two rounds and four movement/time rows;
no inline source links or provenance paragraphs. Each movement opens a local detail
dialog with dose and brief practical instructions, including offline. Cooldown is
unchanged. notebook.warmupMovements presents named selections from the existing
station patterns without changing engine budgets, available light-load selection,
actual-work records or progression. No preparation credit is added.

Updated preparation-render tests to check the new concise UI and clickable names
instead of requiring the removed prose. Raw engine/source checks remain intact;
5,280 movement/duration cases also verify presentation allocation, plus legacy
variable budgets and pure state/plan preservation. Targeted preparation education,
re-entry load, immutable draft save, source anchors, product contract and inventory
checks pass. Full mobile/browser and DEV receipts follow verification.

Final local browser receipt: all eleven suites pass, plus shared demo generation.
The new warmup detail dialogs work on 320/390px screens and offline, preserving
sessions, saved targets and recorded draft sets. Cooldown source/side-window tests
remain unchanged and passing. Syntax and staged whitespace checks pass.


## Concise cooldown and movement details

Cooldown now matches warmup: a total-time header and four clickable movement/time
rows. Defaults remain Sphinx, forward fold, seated twist and hip-flexor stretch;
main times retain the original 3/3/2/2-minute windows, with the last two shown as
one minute per side. Instructions note setup/rest and shorter comfortable holds.
Workout-specific upper-back, wrist/forearm and hip options remain available inside
the relevant movement detail. No inline source links or programming/provenance wall.
The defaults do not rotate automatically; the former app only varied its focus
label and optional alternatives. No engine, budget, record, progression or storage
change; the new notebook helper is a pure presentation adapter.

Targeted raw/preparation presentation, cooldown fidelity, source/hash, education,
legacy-budget, immutable draft and coaching-preference checks pass. Browser tests
now verify practical local instructions/alternatives and equal-side doses rather
than requiring the removed source links; original immutable state/plan/offline
assertions remain. Full browser and DEV receipts follow verification.

Final local receipt: all eleven browser suites pass, plus shared demo generation.
Practical cooldown dialogs, relevant alternatives and equal-side timing pass at
320/390px for 45/60-minute overhead and grip workouts, including offline reload.
Syntax and staged whitespace checks pass. Source identities remain verified in the
engine/tests; no source/provenance text is required in the workout UI.

Cleanup verification: 125 Node/setup files and 17 browser suites plus demo generation
passed; storage, multi-year/decade simulations, preparation, timer rollback, history,
backup/restore and offline Learn are included. Formatting-dependent test extractors
were corrected and confirmed. Recovery tag: pre-code-cleanup-2026-12-07.
