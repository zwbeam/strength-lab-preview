# Development status — fundamental reset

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

Next concrete work after this batch: custom saved complexes and the remaining
simplified progression/complexity adapters; finish removing unused legacy UI code.
No production changes or main merge.

Verified reset batch: 98 retained Node/setup commands passed, including the new
coach year-long 30/45/60-minute simulations and legacy decade lifecycle/data
compatibility. Three focused Chromium suites passed: six mobile product cases,
eight preparation cases, atomic-start/recovery/legacy-draft/concurrency scenarios
and a 2,600-workout history pagination/reload case. The final lesson-copy change
was rechecked in the six-case product suite. Source-rule and generated synthesis
checks passed. Historical browser suites are archived, not claimed as passing the
new product interface. Real Android/physical technique acceptance remains open.
