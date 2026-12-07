# Focused coach: principles, implementation and verification

PRODUCT-DIRECTION.md governs this product. This is a scoped implementation receipt,
not certification of every archived transcript, movement variation or device.
The 720-source inventory, 719 usable records and excluded #441 remain research
accounting. Historical exhaustive audits remain intact and superseded.

## Principles and their boundaries

| Relevant principle | Reviewed source basis | Active implementation and behavior proof |
| --- | --- | --- |
| Manageable volume, then earned change | #539/#666; existing scoped coaching specification | engine.js method replay and coach.js nextPrescription; focused-coach.js, endpoint-reviews.js |
| Snatch volume and density are distinct cycles | #411/#410 worked examples | Existing snatch method retained; beta-source-audit.js verifies exact density stages and equipment-limited entry; natural-development-replay.js starts from no history and reaches earned higher-load volume or density at 45/60 minutes |
| Heavier work has lower total work; light/heavy stay independent | #228/#403; numerical ratios remain app choices | Existing wave method/weighted-volume rule retained; automatic-wave-progression.js verifies BOTH endpoint tracks, owned increments, stage-zero restart and immutable prior work |
| Technique and complexity require relevant familiarity | Reviewed movement registry/instruction; #3/#363 contextual complexity principles | One offered movement at a time; real supporting records plus explicit user technique/load review; natural-development.js and browser-natural-development.cjs |
| Foundations and useful capability persist | #496/#674 with #606's stated context | Variants share corresponding foundation slots; one older maintenance candidate and bounded actual follow-up; two-year replay checks maintained squat/press/clean and independent prior hinge work |
| Complexes have their own performance history | Existing reviewed combination mappings; custom recipes are app adaptations | saved-complexes.js and browser-saved-complexes.cjs verify compatibility, component readiness, stable identity, pause, own progression and no component credit |
| Preparation and cooldown remain protected | #550/#130/#136 context; app time allocations | preparation-engine.js, preparation-routing.js and browser-focused-preparation.cjs; complete session budgets include warmup/cooldown and retain 20-minute mobility |
| A clock or number is not get-up load confidence | #557, reconciled in targeted-gap-review.json | contextual-load-review.js and browser-contextual-load-review.cjs; explicit familiar-control review, fresh comparisons, no automatic get-up load formula |

Source excerpts, hashes and qualifications remain in the reviewed coaching
specification/rule ledgers. No new exact transcript recipe is claimed here.

## What is deliberately an app adaptation

The curated development order, additional supporting-practice gates, balancing
across selected modalities, one active learning focus, foundation substitutions,
maintenance selection and return follow-up are software decisions. They do not
certify mastery or transfer volume/load credit to parent or component movements.
The same applies to automatic jump ceilings (25% kettlebell, 50% club), both-track endpoint counts and the
choice of smallest owned increments. Larger fixed-load steps require explicit
familiar-control review. A wave review retains the known light load; it does not
invent a new maximum or change the movement's programming method.

Technique confirmation uses only the offered movement's stated conditions and a
user-selected owned load. Outside familiarity, including the club foundation
condition across three weights, must be truthfully reported by the user. It is
never inferred from ownership, an experience dropdown, watching instruction,
calendar time or simulated success. Simulations explicitly provide those reviews
as fixtures; they are not predictions of physical learning speed. Previously trained
movements with missing confirmations can be reviewed at the current/lighter owned
load without extra exposures, unrelated skills or a new programming system.

Single/double preferences are independent. A paired-only beginner can receive
labeled single-implement supporting foundations before appropriate matched work.
No dedicated bodyweight program, station or crawl pathway is introduced. Bulk
skill switches were removed from Settings without clearing stored skill reports.

## Behavior receipts

- First-use: all four modality selections produce appropriate owned-equipment work
  or explicit supporting foundations. Setup changes create no workouts or skills.
- Single kettlebell: 45/60-minute two-year record simulations reach snatch volume,
  density and earned load progression while retaining foundation work, through
  missed sessions, low readiness, a 35-day absence and backup roundtrips.
- Matched kettlebells/clubs: paired-only fresh setups reach the three retained
  core matched skills through actual supporting records and explicit technique
  reviews. Their cycles and progression histories remain independent.
- Waves: automatic preparation uses both clean actual endpoint tracks; incomplete,
  reduced, forged or absent evidence cannot authorize a heavier pair. Prior
  configurations/history remain saved, and new cycles start without earned work.
- Browser: real setup, review cancellation/confirmation, actual bilateral logging,
  immutable resumed drafts, backups/restore, rejected changed identities, writer
  conflicts, 2,600-workout history and offline restoration are exercised.
- Recovered drafts: actual lighter work remains recorded, but an older prescription
  cannot replace a newer selected load or programming method. The real save-path
  regression covers both newer reference loads and independent wave revisions.
- Instruction: incomplete lessons are disclosed in the active library/dialog;
  the regression executes the active dialog, not an unused historical renderer.

The final test/deployment receipt belongs in DEVELOPMENT-STATUS.md and the commit
report. Archived UI tests describe a retired product; active suites are enumerated
in CI and guarded by check-suite-coverage.cjs.

## Remaining acceptance

Real-device installed Android/PWA behavior and physical technique are not certified
by headless Chromium or Node. Perform the focused workflow usability pass before
calling the product finished. Check the effort of bilateral/set confirmation as
well as prescription accuracy. Production replacement still requires approval.
Unused historical coordinator/calendar code is cleanup, not a new research gate.


## Settings/Log refinement

The exclusive club role is a user product choice. #550 supports familiar light
preparation; #606 supports club training as a progressive modality alongside
kettlebells. Neither supplies this settings UI or an automatic warmup weight.
The saved role, explicit easy owned-load confirmation and conditioning selection
cadence are Strength Lab adaptations. #674 supports distinct snatch conditioning
and clean/press foundations; it does not prescribe this app's alternate-opportunity
priority. Existing movement-specific methods and component/complex credit separation
remain unchanged. See tests/coaching-preferences.js and
 tests/browser-coaching-settings.cjs, including a 12-week comparative selection replay.
The five-year continuity and storage defects remain open.

## 2026-12-06: separate skill familiarity from cycle completion

`coach.js development` previously required the newest learned movement to finish
its entire volume cycle and, if available, its density cycle before offering any
other skill review. That coupled learning to a load/progression endpoint and could
block a mixed-tool beginner's snatch route indefinitely.

The review gate now uses `practiceEvidence.ready` for the current learning focus,
in addition to the candidate's existing supporting-practice and equipment gates.
Actual completed controlled practice, current technique confirmation and recency
still matter. Low readiness, pauses, unattempted pending tasks and missing parent
practice still prevent entry. `beginDevelopment` still requires an explicit
familiar-technique/load confirmation; it changes no workout records or earned
progress. No load or density advancement threshold changed.

Source context: “Kettlebell -the order of operation of learning”
(https://www.youtube.com/watch?v=LH5Na78H1pk, archived source 288) describes
manageable strength work, building volume and shoring up weaknesses before
advanced branches. It does not prescribe finishing every movement's whole
volume/density cycle before learning another fundamental. The bounded review
order and exposure threshold remain Strength Lab adaptations, not claims of
Wildman certification. This correction does not by itself close mixed-program
scheduling acceptance, and does not add an automatic get-up route.

Regression: `tests/natural-development.js` demonstrates a new review after two
controlled exposures while the current volume endpoint remains unearned;
one exposure, future work, an absence, missing technique and low readiness cannot
bypass the gate. It also verifies unchanged prior history and progression.
`tests/natural-development-replay.js` covers fresh single and paired modalities,
protected budgets, independent cycles and long-term foundation retention.

### Default exercise scope

The automatic foundation list no longer includes `front` (two-hand fore/aft
club swing) or `carry` (suitcase carry). Both instruction entries have empty
`sourceIds`/`videoSourceIds` and explicitly pending verification; they were already
excluded from the reviewed Learn curriculum. This is a conservative product
exclusion, not a claim that Wildman forbids either exercise. Historical engine
movement definitions, method replay, imported records and backup validation remain
intact. They are not renamed into a different sourced movement. Existing curated
club casts/circles and supported paired-tool development retain their own routes.
The same regression verifies exclusion from starters and new workouts with prior
records unchanged. Custom saved complexes are retained; this is not a deletion or
migration of user-authored recipes or history.

Beta source-to-code review: [audit](beta-source-audit-2026-12-07.md) and exact
[anchors](beta-source-audit-2026-12-07.json). Automatic snatch progression uses the existing emphasis preference at an earned
volume endpoint: conditioning-majority favors density; strength/skill or midpoint
favors a suitable owned increment, with density when equipment limits loading. This ordering is an app
adaptation of the supported choices in 411/410, not a mandatory Wildman sequence.
