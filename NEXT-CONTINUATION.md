## Yin Yoga mobility option — video access still required

Train now has three matching sibling dropdowns: Mobility · 20 min (green), Yin
Yoga with Matt (purple), Alternative Activities (amber). Removed the yoga time/
area pickers. It suggests relevant areas from seven-day actual-work exposure and
links to real YouTube keyword searches, explicitly not retrieved video results.
Only actual-minute reporting records a normal mobility activity.
Replacement versus extra mobility is explicit; fatigue recovery, pain holds,
calendar, Log, backup and offline history retain existing rules. No strength credit
or data migration. See docs/YIN-YOGA.md and yin-yoga.js.

Important remaining scope: the user successfully added YouTube hosts, but actual
CONNECT requests still return proxy 403. Do not repeat instructions to re-add those
hosts without checking status. No video was reviewed and no specific
video is recommended. Current links browse/search the user-provided channel and
suggest only relevant areas. `reviewedVideos` must remain empty until actual source
verification. Do not describe the specific-video shortlist as finished.

## Intro workout preview

Train labels queued visits “Intro Workout Session N/6” and uses the standard
selected-workout layout: expandable warmup, vertically stacked practice movements
with easy rep targets, expandable cooldown, then Start/Continue. Reuses the actual
preparation components and next learning plan, not static placeholder text. Weight
selection remains in practice feedback; no prescribed working weight is invented.

## Guided introduction or manual fundamentals

Top Settings box is now an orange, initially closed disclosure: Learn and
Establish Starting Weights. It explains six paired visits, feedback-based load
checks and explicit final application to KB Fundamentals / Club Fundamentals.
The bottom action says “Yeah, let’s start here”. Manual entry skips an active
introduction and opens the existing fundamental fields; completed runs are not
rewritten when navigating to manual setup. Neither route creates earned progress.

## Introduction interface follow-up

The introduction now has its own top Settings card; results populate familiar
movements and initial weights after explicit final review. Begin queues it on
Train and the Log calendar. Start/Continue opens practice; Back preserves recorded
sets and pauses its clock. Finishing returns to the next queued visit. The calendar
shortcut opens the actual calendar; Tetris shows the six-visit, two-week plan.
Special sessions contain no mobility/activity forms or interval editor. Optional
warmup/cooldown clocks retain the shared orange appearance and +30 seconds.
Progression, storage schema and the six-session engine rules are unchanged.

## Learning introduction — current product direction

New installs enter six easy learning/load-check visits (three per week over two
weeks). Existing installations can begin/restart/skip under the top Settings box → Learn and establish starting weights; 42-day absence offers a restart.
`introduction.js` keeps optional version-1 reports separate from normal strength
sessions. Reports may establish explicitly reviewed provisional initial loads,
never cycle progress or doubles/complex readiness. Pain holds persist across
skip/restart. Old histories, backup version 33 and storage keys remain unchanged.
The six-day schedule and trial doses are app adaptations, not a universal Wildman
test. See PRODUCT-DIRECTION.md, TRAINING-RULES.md and docs/ARCHITECTURE.md.

Verification: 133 registered Node/setup commands and all 23 browser suites pass,
including an actual mid-introduction browser backup/import and offline reload.
Syntax, scoped teaching receipts, atlas/synthesis generation and suite registration
checks pass. Physical technique and actual starting-load suitability remain human
acceptance checks.

Phone acceptance: configure actual owned equipment, begin in Settings, follow
lessons and easy/unloaded preparation, report short sets/feedback, check recovery
spacing and review the final starting-point table. Unfamiliar skills can remain
practice-only; the application cannot observe technique or certify a working load.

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

## Current cleanup handoff

Start with README.md and docs/ARCHITECTURE.md. The app uses the approved Learn
layout; do not restore the removed standalone proposal. Seven November root plans
are now research/archive/november-planning/. The source tree before cleanup is
tagged pre-code-cleanup-2026-12-07. No training-data keys or progression rules
were intentionally changed. Earlier entries below are chronological history and
may describe superseded UI experiments.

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

# Continue the fundamental product reset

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


Read PRODUCT-DIRECTION.md first. It is the governing direction. Stop the former
exhaustive-integration roadmap and do not resume squat-height work or optimize an
isolated scheduling metric as the prerequisite to further development.

Checkpoint: origin tag pre-fundamental-reset-2026-12-04 at 4b95660. Verified bundle
and unshipped squat-depth experiment are in /workspace/strength-lab-reset-archive.
Preserve the separate dirty /workspace/strength-lab-preview checkout.

Settings/Log rebuild is implemented: coaching-preferences.js and
browser-coaching-settings.cjs verify exclusive club roles, explicit easy-load prep,
conditioning selection and actual-only progress summaries. Keep Train/Workout
layouts intact. Settings apply to future work only and retain original histories,
methods and skill reports; no raw block/profile administration is reintroduced.
Conditioning is not a claim that the five-year curriculum defects are fixed.

The user also requested the old Train calendar/focus layout back and a sample
backup. Those are restored without reverting the focused coach or Settings/Log.
Train/Workout now have explicit overview/resume/back navigation. Read
train-overview.js and browser-train-overview.cjs; imports/reloads with a draft show
the overview and must Resume before editing actual sets. The sample generator is
scripts/generate-interface-sample.cjs; keep its data strictly synthetic/separate.

New highest priority after the user's five-year beginner stress test: read
research/beginner-five-year-stress-test.md and reproduce its two failures before
further cosmetic work. The full 671-workout backup imports but cannot start a new
workout because localStorage journaling duplicates history; preserve transactional
rollback and all real data when fixing it. A compact synthetic preview works but
is not a runtime repair. Significant real-data migrations still need deliberate,
reversible tests and user approval under the governing instructions.

The same scenario has 507/1394 re-entry records, no snatch development and only six
complex workouts. Investigate actual recurrence and qualification in this mixed
single-tool scenario, including mobility weeks and manually reduced heavier offers.
Do not merely raise recency limits, fake technique flags or delete foundations.
The earlier automated suites remain passing, but this real-shaped stress case
shows why engine coherence and large-history acceptance are still open.

Current implementation starts with coach.js: one automatic tool-focused planner,
legacy method-specific prescriptions and validation retained as services; no active
bodyweight programs or competing block coordinator. The focused interface and built-in complex entry now have regression coverage.
Saved custom complexes and owned-load inventory review are implemented. Read
complexes.js and tests/saved-complexes.js: definitions compile isolated registries;
sequence identities cannot change underneath old actuals. Preserve canceled-backup
catalog isolation and recovery exports for invalid stored definitions. Contextual
get-up/drill/intermediate-club load review is now implemented and tested. Retired
advanced-programming and encyclopedic Learn renderers/save handlers are archived
in research/archive/retired-programming-ui and removed from app.js.

Natural skill entry is implemented in coach.js. Read research/focused-coach-evidence.md,
tests/natural-development.js, tests/modality-preferences.js and the longitudinal
replay before changing scheduling. A movement review uses actual supporting work,
explicit technique/owned-load confirmation and independent progression. It is not
a program picker or permission to infer skills from experience or equipment.
Paired-only preferences use labeled supporting foundations; bulk skill controls
are removed without clearing stored skills. Maintain the one developing task,
foundation-slot variants and bounded real-work follow-up, not the old coordinator.

Heavy/light progression now requires genuine clean endpoint work on BOTH tracks;
see tests/automatic-wave-progression.js. Preserve original configurations, immutable
history, fresh comparison boundaries and explicit review for larger fixed-load gaps.
The initial wave ready flag alone is insufficient for an automatic new pair.

Explicit bilateral rep reporting is implemented in notebook.js/app.js; read
tests/prescribed-set-confirmation.js and tests/browser-prescribed-sets.cjs. It requires
a user report and never infers side counts from timers or timed prescriptions.
Preserve changed/skipped/done actuals and transaction rollback.

Next: run the complete first-use/workout/log/backup usability acceptance pass, then
address demonstrated usability defects. The explicit bilateral rep shortcut now
has local/live mobile coverage, including manual lower loads and shared
Settings/Train duration/readiness. Next review the clarity of quick completion,
per-set editing and timer controls together; preserve separate actual counts for
timed bilateral work. Timers must never fabricate completed work.
Remaining unused legacy coordinator/calendar
code is cleanup, not a reason to postpone a usable app. Real Android/PWA and physical
technique acceptance remain unverified by headless browser tests. No broad visual
redesign is needed to prove the focused workflow.

Do not migrate/delete history or restore old program selectors to make old UI tests
pass. Retain relevant behavior assertions; archive superseded product tests with a
manifest and checkpoint. Preserve timers, actual-work recording, backups, offline,
old snapshots and corrected history. No production changes or main merge.

Report actual changes, verified commits/checks and remaining product blockers.

## Personal preparation and compact controls — 2026-12-07

Settings now records independent untrained movement starting loads alongside foundational familiarity. Established working loads remain controlled on Train; changing familiarity never awards completed work. Global experience and starting-load controls are hidden, with compatibility APIs retained.

Optional familiar kettlebell warmup drills and an explicitly selected owned easy bell support around-the-world, halo, standing pullover and goblet squat. Unknown drills, unavailable/heavy weights and relevant holds use unloaded preparation. Existing explicit club warmup selection retains its slot. No equipment or proficiency is assumed from the user's recollection of using 10 kg.

Train controls sit beneath the dated prescription title. The manual orange timer has a top-right settings gear and differentiated control colors. Preparation movement dialogs now include practical coaching and video links.

learn-layout-proposal.html is a standalone interactive proposal organizing existing lessons into fundamentals, development and complexes, plus ordered teaching chapters. Active Learn maps are unchanged pending the user's explicitly requested layout review.

Verification: full 125 Node/setup checks and 17 browser suites plus sample-data generation passed. Targeted preparation test repeated after preserving the explicit club warmup slot. Real device and physical technique acceptance remain outstanding.

### Learn proposal fit and touch review
The proposal now retains a fixed-width movement canvas fitted to the viewport on
opening, with pinch/trackpad/keyboard zoom and scrolling for inspection. The six
teaching chapters form one connected map with tappable lessons, replacing nested
chapter disclosures. All four tool disclosures and the teaching map start closed.
Browser regression verifies mobile initial fit, pinch spread, reset and lesson
videos. The active Learn page remains unchanged pending layout acceptance.

The teaching proposal now uses three columns: Understand the Principles, Build
Your Program, Train for the Long Term. Six lesson groups and all 28 lessons remain;
only the three columns connect with arrows. This replaces the previous elbow-arrow
experiment. The heading is Wildman Teachings · Learning Path. Fit and pinch zoom
remain unchanged; mobile browser regression verifies grouping and retained lessons.

## Approved Learn layout installed
The user accepted the proposal. The active Learn tab now uses
training-atlas-layout.js and its scoped stylesheet: four tool maps arranged as
fundamentals, development and combinations, plus the three-column Wildman
Teachings · Learning Path. The existing atlas detail API still supplies all 49
movement and 28 teaching lessons, practical instructions, curated videos and
cross-links from the Log. Existing touch zoom/navigation is retained, with the
new 1000px canvases fitted on opening. New layout assets are precached for offline
use; no training state, equipment, history or progression changes are involved.
The standalone proposal is retained as a review artifact, not a separate app flow.

Cleanup verified locally: 125 Node/setup checks and all 17 browser suites plus
backup generation passed. Source-sensitive test extractors now tolerate formatting;
preparation routing executes real rendering and checkpoint behavior. Product,
coverage, source/atlas and precache checks passed. GitHub About-field editing was
rejected with HTTP 403; repository contents, recovery tag and preview pushes remain
available. Do not rename the repo or storage keys to compensate for that API limit.

Beta audit verification: all 126 Node/setup checks and all 17 browser suites plus
demo generation passed. tests/beta-source-audit.js reproduces the prior forced
density preference, verifies earned smallest-load selection, constrained-equipment
density, old written density-plan compatibility, protected budgets and modified/
recovery evidence exclusions. The two-year replay requires earned higher-load
volume OR density; the focused audit separately enforces real density availability.

Unified-emphasis verification: 126 Node/setup checks and 17 browser suites plus
demo generation passed. The real Settings-page test saves 75/50/25%, checks the
actual endpoint action, help and Log explanation, reloads and proves history and
working weights unchanged. Node checks also cover 0/25/50/55/75/100%, both active
cycle phases, completed density, independent club progression and recovery gates.

Restore-lifecycle verification passed: 126 Node/setup checks and 18 browser suites
plus demo generation. The new real-file mobile regression includes canceled and
quota-failed imports, retry, old mobility checkpoint cleanup, paused workout and
orange interval clocks, changed-load partial actuals, offline reload and no earned
original-load credit. No engine or storage-schema changes. Use the phone guide for
OS background/lock-screen checks that headless Chromium cannot certify.

Access-recovery verification: all 19 browser suites plus demo generation passed.
Focused Node checks passed for storage journals, shared prescription storage,
backup integrity, draft save/rollback and the product contract. The new test also
forces a stale read-only fallback before reacquisition and proves current saved
data wins, then completes the explicit fresh-user reset in an isolated context.
