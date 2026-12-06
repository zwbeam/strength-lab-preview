# Current product audit — 6 December 2026

**Acceptance: blocked for an unqualified “fully integrated / reliable for five years” claim.**
Runtime audited: `7ae0e687cbfd3d24b70a52f540bdf32fe810346d`, DEV preview.
No real user storage, production deployment, progression rule or curriculum was
changed by this audit. Machine-readable receipts accompany this report in
`current-product-audit-2026-12-06.json`.

## What is verified, and what that proves

All 112 Node/setup files and all fourteen browser suites pass. The browser audit
was rerun after restarting the local server following an environment reset; the
first attempts failed before loading the application. Source/coaching-rule and
focused-product checks also pass. These are baseline regression results, not
closure of the additional long-term acceptance failures below.

The retained implementation has tested actual-work recording, independent
movement/complex credit, method-specific volume/density/time-under-tension
mechanisms, owned-equipment and prerequisite restrictions, lower-load actuals,
recovery controls, corrections, backup validation, unfinished-draft protection,
manual new-workout pacing and offline operation. Protected warmup/cooldown and
recent-work-informed mobility have source reviews and behavior tests.

Those preparation principles are sourced; the exact eight-/ten-/twenty-minute
allocations, selected stations, hold windows and variation cadence are app
adaptations. Recent work suggests mobility emphasis; it does not diagnose
individual tightness. Physical technique and installed-device behavior remain
outside what these automated checks establish.

The existing synthesis supplies the relevant philosophy. Another wholesale pass
through 719 transcripts is not the immediate requirement. Instructional coverage,
operational progression functions and automatic curriculum entry are different
things and must not be counted interchangeably.

## 1. Storage is the first release blocker

The actual five-year beginner replay was rerun, and real year-three/four snapshots
were exported during the replay rather than reconstructed from final settings.
Each was imported into its own isolated DEV browser at the appropriate simulated
date, then the next workout was started and saved where possible.

| Actual checkpoint | Strength / mobility records | Full JSON size, approximately | Imports | Next workout starts / saves |
| --- | --- | --- | --- | --- |
| Year 3 | 404 / 66 | 2.56 MB | Yes | No / No |
| Year 4 | 540 / 87 | 3.44 MB | Yes | No / No |
| Year 5 | 671 / 111 | 4.23 MB | Yes | No / No |
| Year 5 compact synthetic control | 671 / 111 | 2.05 MB | Yes | Yes / Yes |

The full histories pass schema validation. `app.js::persistTraining` stores another
serialized copy of prior state/draft in localStorage's transaction journal, then
writes the new pair. That temporary duplication hits browser quota. Prior saved
history survives the failed attempt, but new training is blocked.

This is size-dependent, not a universal age limit. Records with larger snapshots
reach it earlier; smaller records can last longer. The compact control preserves
actual sets and method identities but removes optional duplicate display data.
It is diagnostic evidence, **not** an implemented repair or permission to prune
real records. A storage repair must preserve transactional recovery, current
backup compatibility and every actual record, and be tested with these full files.
A significant real-data migration requires a deliberate reversible plan and the
user's approval before execution.

## 2. Mixed-tool programming still loses long-term coherence

The reproduced scenario uses three appointments/week, single 12–32 kg adjustable
kettlebells, a 15/17.5/20 lb club, mostly 45-minute workouts, random mobility weeks,
regular/random 30-minute days, and a 10% annual simulated capacity ceiling. The
capacity ceiling and clean technique confirmations are test assumptions, not
Wildman rules or predictions about a trainee.

Results match the earlier stress finding:

- 671 strength workouts and 111 mobility sessions; no empty strength appointments.
- Zero prescribed time-budget overruns; eight-minute warmup and ten-minute
  cooldown remain protected; no unavailable pairs are prescribed.
- 45 manually lighter movement records; none earns the original heavier target.
- **507 / 1,394 movement records (36.4%) are re-entry or rebuilding.**
- **No snatch records**, despite a normal entry route existing in simpler replays.
- **Six complex records in five years**, the last on 10 May 2024.

`coach.js::development` waits on the current primary development task before
opening the next. The planner rotates a relatively broad foundation set while
`engine.js::practiceEvidence` requires recent comparable controlled work (with a
14-day default recency window and explicit app completion gates). In the final
state the single-arm swing is stale; clean/press have no consecutive qualifying
practice; the rack squat has only one qualifying practice toward its gate.
Snatch therefore remains unavailable. This traces interacting gates and scheduling;
it does not prove that raising one threshold or removing a gate is the right fix.

The passing two-year fresh replay is single-kettlebell training; several longer
legacy tests seed skills/history or use the old coordinator. They provide useful
regression coverage but do not resolve this mixed beginner case. An unchanged
maintenance load is not itself a defect. The repair must maintain foundations,
protect preparation and preserve honest independent progression, not invent
practice or squeeze unreasonable work into the session.

## 3. Relevant integration gaps beyond those two blockers

- **Get-up entry:** get-ups and staged drills have instruction and progression
  functions. They are absent from the current `BASE` / `DEVELOPMENT` introduction
  route. Retained/imported get-up history can be serviced; a normal fresh beginner
  is not offered that curriculum through the current development review.
- **Heavy/light entry:** existing wave profiles can maintain independent tracks
  and advance after both endpoints. Fresh setup gives the basic kettlebell lifts
  their default volume profiles. The current setup/coach has no initial wave
  creation route. Supporting an already-configured wave is not the same as
  automatically introducing a heavy/light A/B strategy.
- **Default source fidelity:** `BASE` still includes suitcase carry (`carry`) and
  the legacy fore/aft two-hand club front swing (`front`). Their instruction
  records explicitly have no verified source/video mapping. Learn excludes these
  unsupported matches, yet the automatic coach still prescribes the routes.
  Verify their exact teaching/role or deliberately replace/remove them from new
  automatic selection while preserving old records. Do not relabel a front swing
  as the separately sourced side swing.
- **Catalogue versus programming:** a movement-family box in Learn does not prove
  an automatic introductory path. Advanced/reference branches can be deliberately
  excluded, but their intended role should be explicit. The four supported tool
  families do not mean every lesson variation is an active curriculum requirement.

These are bounded engineering/source decisions, not a renewed requirement to
implement every example or reconstruct paid courses from announcements.

## 4. What “My complexes” actually is

It is an optional **custom sequence builder**, not your main program and not a
list you must populate to unlock ordinary training. It supports compatible
single/double kettlebell and club groups, checks owned equipment/component
familiarity, preserves fixed sequence identities, and gives each combination its
own actual-work history. Pausing it retains the definition and records.

The built-in engine catalogue contains three kettlebell sequences: single clean /
press, single clean / rack squat / press, and double clean / squat / press. Their
readiness and selection are automatic, subject to the continuity problem above.
Club combinations are taught/progressed as named movement variants or can be
saved manually; there is no equivalent curated built-in club-complex catalogue.

Custom definitions use a conservative **app-adapted** one-sequence repetition and
two-to-four-set volume cycle with generic rest/timing estimates. That is not a
verified Wildman recipe or proof that one method fits every club combination.
Compatibility checks cannot certify transitions. Completing a complex does not
advance component cycles.

Recommended product treatment: Training Log → Complexes, source-backed built-ins
first, with a closed **Custom complexes (optional)** section. Ordinary training
must work without designing a sequence. This audit leaves the feature/data in
place rather than changing the interface while the two blockers remain open.

## 5. What the user still needs to review personally

After the engineering blockers are repaired:

1. On the actual phone: install/reopen the PWA, airplane-mode launch, screen lock /
   background timer behavior, audible cues, and recovery of an unfinished workout.
2. Complete one real strength workout and one mobility session. Change a weight
   manually, stop one set early, add a note, and check that the Log matches actual
   work and the next prescription remains understandable.
3. Export a real JSON backup; restore it into a separate test profile/device and
   compare history, working loads, notes and unfinished work. Browser storage is
   local to its origin/profile; backups are not automatic cross-device sync.
4. Review physical instructions and transitions, especially snatches, get-ups,
   casting and double implements. Text/source matching and headless checks do not
   physically verify technique or clearance.

## Concrete next engineering order

1. Repair large-history persistence with full year-3/4/5 start/save/restore tests.
2. Repair mixed-tool recurrence, development entry and sustained complex selection
   against the reproduced scenario; test different frequencies and both 45/60
   minutes, including absences and lighter actual work.
3. Finish the intended fresh get-up/heavy-light paths and curated complex scope;
   settle unsupported default routes with actual source evidence or exclusion.
4. Finish complex-page organization and perform installed-device acceptance.

Further cosmetic polish is lower priority than the first two items. The app has
valuable verified components, but its current long-term acceptance is not closed.

## Reproduction

The scenario generator now also exports actual yearly checkpoint backups. The
browser diagnostic accepts an optional fourth argument for its simulated date:

```sh
node scripts/simulate-beginner-five-years.cjs /tmp/strength-audit
node scripts/check-five-year-browser.cjs /tmp/strength-audit/strength-lab-SYNTHETIC-year-3-backup.json /tmp/year-3-receipt.json 2024-12-06
node scripts/check-five-year-browser.cjs /tmp/strength-audit/strength-lab-SYNTHETIC-year-4-backup.json /tmp/year-4-receipt.json 2025-12-08
node scripts/check-five-year-browser.cjs /tmp/strength-audit/strength-lab-SYNTHETIC-five-year-backup.json
node scripts/check-five-year-browser.cjs /tmp/strength-audit/strength-lab-SYNTHETIC-five-year-preview.json
```

The diagnostic's JSON start/save fields determine acceptance; its process exit
alone is not a pass. Tests use isolated browser contexts. The exported histories
are synthetic and must not replace real training data. Checkpoint export was
verified to leave the final five-year backup byte-for-byte identical to the
baseline replay. Input file fingerprints are in the JSON audit receipt.
