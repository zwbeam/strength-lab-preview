# Repository cleanup — 7 December 2026

## Recovery and scope

Tag `pre-code-cleanup-2026-12-07` preserves the complete tree before this cleanup
(commit `52e410b`). The older `pre-fundamental-reset-2026-12-04` tag and archive
branches are retained. Recovery points contain source code, not personal workouts.

The current repository and app URL remain the single source of truth. Renaming a
repository is unnecessary to establish that identity and would change the app's
published path. No production promotion, `main` merge or training-data migration is
included.

## Removed from the active tree

- The replaced standalone `learn-layout-proposal.html`, whose approved content is
  already in the real Learn tab. The personal-setup browser test now exercises the
  installed Learn page instead of a second standalone copy.
- The unused SVG map renderer (`chart`, `mapPanel`, its status/color helpers) left
  behind when the approved Learn layout replaced it. Reviewed graph relationships,
  lessons and video data remain available for lesson navigation and evidence.
- The click handler for the removed equipment-preset button.

The deleted files/code remain recoverable from the tag and Git history.

## Archived rather than treated as current instructions

Seven November planning documents moved together into
`research/archive/november-planning/`: the old agent handoff, master plan, project
state, queue, decision log, UX review and integration ledger. The archive's README
explains that their old root-relative links describe the historical tree.

Current product requirements, training rules, status, research and continuation
notes remain in place. The transcript bundles, reviewed evidence, retired movement
identities, historical draft modes, old test archives and recovery branches were
not deleted: they still support traceability or saved-data compatibility.

## Readability and GitHub maintenance

Application JavaScript is indented and divided into readable blocks. Module reading
guides and comments explain selection, progression, actual work, paired-tool checks,
transactions, timers and offline responsibilities. Formatting was compared with
parsed JavaScript before writing it; harmless property spelling, regex flag ordering
and associative logical grouping were normalized for that comparison.

Learn layout markup is now indented HTML inside its module, and its stylesheet is
readable. Generated atlas data, transcripts and third-party compression code keep
their source formats. No progression rule was intentionally changed.

Formatting-sensitive test anchors were updated without changing the behaviors they
execute. Preparation routing checks retain real rendering, exact time allocations,
legacy duration disclosures and checkpoint recovery; duplicate source-punctuation
probes were replaced by actual checkpoint checks, including future/expired data.
UI start/cancel, shared clocks, reset and offline recovery remain covered by the
browser suites.

The README is the starting point, supported by architecture and code-reading guides,
contributor instructions and a GitHub automation overview. Local test commands read
the registered workflow test list and generate browser fixtures before running it.
Workflow path filters now include the approved Learn layout files.

## Remaining acceptance work

Keep using the app on a real phone and report demonstrated problems. Exercise
interrupted workouts, timer/background behavior, manual load changes, modified work,
backup/restore and offline updates. Automated checks are evidence of software
behavior, not physical technique assessment or a promise that no bugs remain.

## Verification

The cleanup passed all 125 registered Node/setup checks and all 17 browser suites
plus demo generation. Formatting-dependent source probes were corrected and rerun;
no behavioral failures were waived. Product/suite registration, offline precache,
source/curriculum integration and generated-atlas consistency checks also passed.
The live deployment is verified separately after publishing the commit.
