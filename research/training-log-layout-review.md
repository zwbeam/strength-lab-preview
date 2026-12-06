# Compact Training Log review

User choices: actual prescribed target with a small bar; all history initially
closed. No general fitness percentage.

## Comparison

Reviewed official product descriptions:

- [Strong exercise detail](https://help.strongapp.io/article/237-about-exercise-detail):
  separate instruction, history, charts and records views for an exercise.
- [Hevy exercise performance](https://www.hevyapp.com/features/exercise-performance/):
  exercise summary/graphs, separate exercise history and links to full workouts.

Useful pattern: a clear exercise overview with deeper records available on demand.
Strength Lab's overview focuses on the current method and prescription, actual
recorded work and loads. The main missing elements were a compact method-specific
target indicator and separation of overview from long history tables.

## Implemented layout

One small How to read this log link at the page heading. Full workout history and
Other workouts logged use matching compact cards, closed initially, including an
empty activity card. Existing date filters, pagination, full-record navigation,
activity editing and history corrections remain available.

Movement detail:

1. Movement → underlined method link, opening the appropriate Learn lesson.
2. Small prescribed-target bar and explicit units; no percentage printed.
3. Closed How this cycle works disclosure with the movement's actual endpoint,
   earned work and repeat/next-step explanation.
4. Started / Working / Highest in one compact weight strip.
5. Last actual workout; a separate next-target row only when the bar does not
   already contain the complete prescription.
6. Closed Work by load, applicable training controls, and Workout history.

The repeated help/method buttons and expanded movement history table are removed.
Empty controls are omitted. Pagination preserves an explicitly opened movement
history. The third-person coach narration was replaced with direct instructions.
Read-only lesson links and native dialog closing now bypass the write guard;
training changes still require the existing writer checks.

## Accuracy and preservation

The bar represents the next prescribed task within the current cycle, not earned
completion. Only authoritative ready state says Cycle goal earned. Density uses
its decreasing-round direction; timed work preserves duration scope; complexes
use sequence counts. Independent heavy/light tracks do not get a fabricated
combined percentage. Reduced, inactive, held and maintenance work do not get a
normal-cycle bar. Maintenance displays its actual reduced prescription.

Started is the first actual recorded load (including a mixed-load range); Working
comes from the current engine state; Highest is the actual historical peak,
excluding future work. Historical peaks are not recommendations. These meanings
are also explained in the Learn reading-the-Log lesson.

No engine progression rules, storage schema/keys, actual records or migration were
changed. Source archives and original reviewed evidence remain intact.

## Verification

Focused Node checks cover method-specific target values, final-target versus
actually earned distinction, maintenance/reduced work, mixed weights, actual
receipts, immutability, archive evidence, history filtering/correction, backup and
offline asset integrity. All fourteen browser suites pass after updating the
Settings/Log test that formerly opened the removed redundant weight disclosure.
Its replacement assertions verify inactive status and the actual first/peak loads
in the compact strip; original history/skill/role/draft assertions remain.
Final Log checks pass at 320/390/1200 px, including compact equal-size history
cards, initially closed disclosures, method/help links, read-only access, full
record navigation, unchanged data and offline reload. Mobile screenshots were
visually inspected.
