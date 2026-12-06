# Training Log: recorded-work charts

Superseded presentation: see training-cycle-insight-review.md. Main-screen bars
are now compact movement navigation, not lifetime-session-length graphs; cycle
interpretation and actual work are in the clicked detail view. The four tool
categories and full-workout drilldown remain.

The main Log view groups recorded movements into single kettlebell, double
kettlebell, single club and double club. Historical bodyweight/other work remains
in a separate recorded-work group when present. Group colors match the Learn tools.

Bar length is the number of past/current sessions with actual performed sets,
using a common scale across groups. A partially performed workout counts once;
a zero-work or future entry does not count. Duplicate movement rows in a single
session do not inflate the session count. Sets remain actual recorded sets.

The headline load is the engine's current working reference, explicitly labeled.
When current equipment/readiness does not permit a working prescription, the chart
shows the last recorded load. A different last actual load is identified separately.
Paired load units are per bell/club; kilograms and pounds are not compared as bar
length. Cycle/method labels come from existing state, with original review, pain,
load and cycle controls retained in collapsed details. No percentage completion
score or new progression credit is invented by the visualization.

Clicking a bar opens the existing paginated movement history, limited to actual
performed work through today. Its workout link reveals and scrolls to the complete
workout record. The full workout table, filters, corrections, undo, activities,
backup and offline paths remain. Read-only movement history and pagination are
available even when training writes are blocked. No storage or history migration.

Verification includes a new CI browser suite at 320/390/1200px with all four tool
groups, current/per-implement loads, a partial session, zero work, a future entry,
shared chart scale, movement-to-workout navigation, unchanged state and offline
reload. Existing pagination and history-correction regressions remain. The broader
browser run exposed a mobility test synchronization race: an empty-history restore
could satisfy its old seed predicate before restoration finished. It now waits for
the committed restore view and started routine; all original checks are retained.

Verified receipt: 111 Node/setup commands and all 14 browser suites passed. The
final chart suite was rerun after shared-scale, per-implement and accessible-load
labels were finalized. It also verifies read-only chart-to-history access with
storage writes blocked. Mobile appearance was inspected using synthetic data.
Product, coaching-rule, pagination, suite-coverage and diff checks passed. No engine
or progression algorithm changed, and the test snapshots confirm unchanged state.
