# Warmup and cooldown prescribing review — 2026-12-05

Scope: the simplified single/double kettlebell and heavy-club coach. Reviewed the
full archived texts of warmup sources #550, #670, #30 and #376 and cooldown
sources #126–139. These are teaching transcripts, not physical technique review.
Exact hashes and implementation anchors for the adopted rules are in
preparation-engine-evidence.json. Source #441 remains excluded.

## Source teaching and engine implementation

| Teaching | Implementation | Boundary |
| --- | --- | --- |
| #550 describes a format, not one mandatory warmup: two rounds of four one-minute families: light movement, shoulders/neck, spine/rolling, hips. | Eight protected minutes. Engine selects the actual station instructions; notebook only presents them. Gentle spinal rocks have a seated pelvic-rock fallback. Hips use simple dynamic switches or supported squat/hip preparation. | Individual choices and exact workload matching are app adaptations; no advanced rolls or travel required. |
| #670: prime the actual workout patterns; weighted rehearsal can use the exact movement at 50% or below the working load; equipment and ability matter. | Written familiar simple KB movements can receive an owned half-load-or-lighter primer. Doubles require an owned lighter pair. Current direct practice, prerequisites and holds still apply. Otherwise use unloaded practice. | No imaginary lighter bell, automatic halo competence, complex-component credit, prescribed minimum repetition target or warmup progression receipt. |
| #550 gives light club work; #376/#30 illustrate halos with context-dependent loads and doses. | Existing exclusive club-role preference remains authoritative. Explicit familiar easy owned warmup-club choice is respected; training-role clubs never become loaded warmup clubs. Legacy role-absent backups retain conservative existing behavior. | Club-role exclusivity is this user's product choice. Fifty halos and a demonstrator's personal load are not universal prescriptions. |
| #130/#129/#136: extend before flexing, then rotate and address hips. #137: equal time both sides. | Sphinx, forward fold, seated twist and hip work remain identifiable. Each bilateral time slot includes both sides equally. | Ten minutes including changes/rest is an app budget. It cannot contain the preferred 2–3 minutes for every pose on every side. Shorter-start windows are supported; no forced continuous holds. |
| #132 addresses wrist/elbow preparation after gripping work. | Grip-demanding prescriptions add basic wrist/forearm work as a fifth cooldown slot, sharing the existing ten minutes. | It no longer replaces forward folds. #132 has no numerical hold prescription; the app's two-minute window is an allocation. |
| #126 distinguishes dynamic shin-box warmup from static cooldown; #130/#127/#131 discuss changing stretch exposure rather than demanding identical long holds daily. | Club/squat days alternate static shin-box and hip-flexor positions across actual strength-session ordinals. Static shin-box offers the hip-flexor position as a same-time fallback. | This particular A/B selection is a Strength Lab adaptation, not a Wildman recipe or qualification to harder stretches. Saved coach plans freeze their selection ordinal. Preview, elapsed time and mobility do not advance it. |
| #139 is useful for symmetrical overhead work but requires firm support. | Supported upper-back extension remains a clearly conditional local instruction alternative. | No support is assumed owned; it is not automatically inserted. |

## Deliberate exclusions

- #127 elevated pigeon requires extra support and changes angles; no mandatory box or height system.
- #128 requires a Pso-Rite device; not assumed owned and no therapeutic claims adopted.
- #133 seal and #134 prone single-arm elbow stretch are substantially more advanced; not earned by increasing lifting loads or elapsed training years.
- #138 bent-leg twist is a more complex variation; baseline straight-leg seated twist remains sufficient.
- #131 frog and #136 pigeon are not automatically escalated into for variety. Existing supported pigeon detail remains optional, with equal sides and comfortable range.
- #30/#376 halo demonstrations do not justify automatically prescribing a new loaded overhead pattern or fifty repetitions to a beginner who only owns a 12kg bell.

## Verification and limits

Regression tests in preparation-engine.js include 5,280 registry/duration cases,
936 task/duration/ordinal cases, owned half-load selection, no lighter equipment,
no/future/stale/changed-method history, role exclusivity, exact allocations,
equal sides and immutable state/plans. cooldown-fidelity.js and
preparation-routing.js verify retained foundations and the compact presentation.
Browser-focused-preparation verifies both narrow viewport sizes, 45/60-minute
workouts, local instructions and saved unfinished workouts after offline reload.

There is no storage migration and no main-work progression algorithm change.
Preparation does not establish technique, award completed strength work, certify
physical safety or promise outcomes. Real-device and physical comfort acceptance
remain necessary. This batch does not close the separate five-year recurrence,
snatch/complex exposure or large-history journal findings.

Verified batch receipt: all 108 retained Node/setup commands and all 11 browser
suites passed locally (the browser job also runs the sample generator). The final
focused preparation browser suite was rerun after refining unloaded hinge/hip
instructions. Source reconciliation, generated curriculum/integration reports,
product contract, coaching-rule source anchors, syntax and diff checks passed.
CI and deployed DEV verification are separate from this local receipt.

## Optional longer cooldown holds

User-approved follow-up: the engine now exposes optional upper windows, normally
three minutes per side/pose; the basic wrist slot stays at its allocated duration.
The lower windows still sum to ten minutes. The five-slot grip routine can run
10–20 minutes if every optional hold is extended. The exact caps and interface
are app adaptations, not a new universal Wildman dose (especially #126/#132).
No main work or warmup is removed to accommodate optional extra cooldown time.

New drafts snapshot their cooldown rows. Start cooldown timer loads each pose
and side separately. Expiry pauses for the user's decision; Add 30 seconds stays
within the displayed cap. Extensions are chosen on the first side and mirrored
to the second; independent second-side extension is unavailable. Next movement /
side remains voluntary. Offline reload preserves rows, position and extensions.
Old drafts without these rows retain their original timer; no data migration.
Neither prescribed nor extended windows record completed physical work or earn
progression. Timer-regression and browser-focused-preparation exercise these
contracts, including exact 600/1200-second endpoints and no record mutation.

Draft validation also checks baseline sums, hold caps, extension amounts and side
positions. Backup-integrity tests round-trip a valid extended cooldown and reject
malformed values. Browser tests caught and repaired a disclosure-state bug so
Start cooldown timer actually opens the pacing controls.

Flexible-hold batch verification: all 108 retained Node/setup commands and all
11 browser suites passed. The preparation browser suite passed after correcting
the timer disclosure; storage/backup browser checks were rerun after draft-field
validation. Baseline/maximum pacing, mirrored sides, caps and no physical-work
credit have direct timer tests. Production remains unchanged.

## 52-week generated-workout replay

`tests/preparation-year-replay.js` is now an active CI regression. Reproduce and
export the deterministic result with:

```
STRENGTH_LAB_PREPARATION_REPORT=/tmp/preparation-year-results.json node tests/preparation-year-replay.js
```

The recorded result is `research/preparation-year-replay-results.json`. Eight
52-week scenarios each generate 125 actual strength workouts after 18 mobility
days and 13 missed/absence opportunities: 1,000 workouts total. Scenarios cover
beginner mixed tools, 30/60-minute mixed training, matched double kettlebells,
matched double clubs, explicit club-warmup-only use, a single 12kg bell, and
conditioning preference. Actual generated movements include snatches, complexes
and both paired modalities. A three-week absence, periodic mobility weeks,
30-minute weeks/days and low-readiness sessions are included.

All generated workouts fit their selected duration; none is empty. Every routine
retains eight minutes of warmup and ten minutes of baseline cooldown. Checks
preserve extension/flexion/rotation/hips, add grip work without replacing flexion,
exercise both simple hip choices, verify genuinely owned/familiar half-load KB
primers or unloaded fallback, respect exclusive club roles, and preserve saved
selection across the next day. Optional timer windows are capped at 20 minutes,
match both sides, and leave main prescriptions and training state unchanged.
Monthly-style backup round trips remain valid. Limited 12kg-only equipment never
receives an imaginary lighter kettlebell. Eligibility metadata is not counted as
loaded preparation when an explicit warmup-club choice takes precedence.

Simulation assumptions: users complete the recorded work cleanly and explicitly
confirm offered new skills after learning them outside the simulation. Familiar
fixtures begin with self-reported technical familiarity, not invented completed
history. This verifies prescribing and pacing contracts over a year; it does not
certify physical technique, individual stretch tolerance, or resolve the separate
five-year recurrence and large-history persistence findings.
