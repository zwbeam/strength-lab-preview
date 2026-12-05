# Simple, recent-work mobility

The engine now owns standalone mobility selection (`engine.js:mobilityFor`).
`app.js` presents movement names and doses with local instructions on tap. The
next prescribed workout and display-name keyword matching no longer select it.

Wildman foundation: source #599 describes simple repeatable big-joint mobility
(neck, shoulders, hips, core), and a separate twelve-minute paid follow-along
program. Source #322 teaches gentle unloaded spinal articulation without impact.
Source #126 distinguishes moving hip preparation from static hip holds. The
reviewed preparation/cooldown sources retain extension, flexion, rotation, hips
and relevant wrist/forearm work after gripping. Exact source hashes, quotations,
implementation paths and adaptation boundaries are in mobility-engine-evidence.json.
This app does not claim to reproduce the twelve exercises in the #599 program.

The app's routine remains twenty minutes: eight minutes of unloaded movement,
then twelve minutes of relaxed holds. The preceding seven calendar days of
actual recorded sets suggest relevant areas. More recent exposure carries more
selection weight, with capped set counts and big-joint tie preference. This is
an app heuristic for selecting gentle drills, not Wildman's recovery formula.
Partial physically performed work counts as exposure; elapsed timers, future or
planned work, zero-work records and stale history do not. No recent strength work
uses general full-body mobility. Correction of actual history changes the next
routine. Complex patterns inform movement demands without awarding component
practice or progression. All four training modalities retain independent cycles.

Always retain simple neck/shoulder, spine and hip movement. A targeted drill
responds to dominant recent exposure; hip/ankle preparation responds to squat
work, and grip exposure adds a wrist/forearm hold. Relaxed extension, flexion,
rotation and hip work remain present. Equal side windows include setup and rests;
the timer cues a bilateral change at the midpoint. No loaded strength work,
advanced mobility progression, special station, new equipment or setup settings.
Club-role choices for strength preparation are preserved; standalone mobility
stays unloaded rather than adding a second club training session.

An active routine is frozen, including local movement details, through reload and
offline recovery. Older nine-stage checkpoints remain valid; the new routine has
eight or nine stages. Partial mobility logging remains explicit and cannot create
strength records, consume a strength progression step or certify range/technique.
The app cannot know actual felt tightness from history. Comfortable range, rests
and stopping a painful movement remain part of the instructions.

Verification: mobility-engine.js tests recent versus future/stale/planned/zero
records, partially performed work, evidence cutoff, corrections, name independence,
complex demands without component credit, club-role/limited-equipment behavior,
source hashes/quotes, delayed midpoint cues and purity. A 52-week replay covers
135 genuinely generated strength workouts and six mobility focus combinations.
Browser-mobility-engine.cjs checks 320/390px layouts, shoulder/hip/general routines,
local instructions, frozen eight/nine-stage offline recovery and partial recording
with unchanged strength history. Existing preparation-year-replay also verifies
1,000 workouts across eight year-long scenarios after the shared pattern extraction.

The separate five-year recurrence and large-history journal findings remain open.
This mobility batch is not a claim that all engine or physical acceptance is done.

Local batch receipt: all 110 retained Node/setup commands and all 12 browser
suites passed. Source reconciliation, coaching-rule anchors, generated curriculum/
integration reports, syntax, suite coverage and product-contract checks passed.
The new mobility regression and the 1,000-workout preparation replay are in CI.
Production and main are unchanged; DEV verification is separate from this receipt.
