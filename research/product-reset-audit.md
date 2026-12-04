# Fundamental reset — implementation audit

Authoritative direction: ../PRODUCT-DIRECTION.md. Recovery: origin tag
pre-fundamental-reset-2026-12-04 at 4b95660 and verified local Git bundle.

| System | Decision | Current implementation |
| --- | --- | --- |
| Reviewed source archive and coaching specification | Retain | Research/reference, not a 719-feature checklist |
| Method-specific prescriptions, actual-work replay, source snapshots | Retain | engine.js remains a compatibility/progression service |
| Competing block, core reservation and curriculum coordinators | Replace in active app | coach.js selects one workout; old coordinator is bypassed, pending code extraction |
| Bodyweight programs, stations, crawling and sliding-plank pathways | Archive active use | No new selection; IDs/records remain valid for history and unfinished drafts |
| Stationary bodyweight basics | Supporting only | Simple preparation/mobility; no dedicated primary program |
| Timers, recording, storage lock/transactions, backup/restore | Retain | Established services; focused browser coverage verifies integration |
| Train | Simplify | Duration/readiness, equipment/load setup, protected warmup, main work, cooldown, start |
| Settings | Simplify | Equipment/modalities, experience/frequency/time, optional initial references/familiarity, timers, data controls |
| Learn | Simplify | Four tool categories and practical reviewed instruction/principles; book roadmap removed |
| Training Log/corrections | Retain then refine | Historical data and set-level detail preserved; bounded 2,600-workout browser replay retained; additional cleanup pending |
| Exhaustive research release gate | Supersede/archive | Focused product acceptance now governs; no false full-research claim |
| Historical UI suites | Archive old product contract | Original files/checkpoint preserved; retained interaction assertions ported into focused suites |
| Existing Node compatibility tests | Retain during extraction | Method/history/timer/backup checks remain meaningful, even for retired IDs |
| Built-in complex development | Implement/verify | Existing compatible combinations, component evidence and independent records |
| Custom saved complexes | Next required implementation | Not marked complete; needs compatibility and independent identity/storage tests |
| Old unused UI/coordinator code and assets | Cleanup phase | Do not re-expose; remove after focused behavior is verified |

The new coach never calls the former block/curriculum planner. It reuses the
method services, reads actual histories, respects equipment and fatigue, chooses
whole prescriptions that fit, and prepares already-earned phase/load changes only
when a new workout is started. No source-authored universal scheduling algorithm
or physical technique certification is claimed. Familiarity/spacing/breadth and
conservative load-offer thresholds remain software adaptations.

Remaining focused-coach review: changed inventory with an established unavailable
working reference needs a simple replacement control, including old heavy/light
configuration. Custom saved complexes and broader movement-complexity admission
remain required follow-up work. These are product gaps, not transcript-accounting
failures. No storage migration was introduced in this batch.
