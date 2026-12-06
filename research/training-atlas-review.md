# Wildman training maps for Learn

This batch adds two educational movement webs with separate handling branches:

1. Single implements: single kettlebell; one club with distinct two-hand and
   single-arm paths.
2. Paired implements: double kettlebells; double clubs.

The visible web shows families, preparation paths and documented combinations.
The research catalog preserves the detailed source lessons and variants. The app
shows only explicitly curated videos for the box being viewed, so hundreds of
clips do not become hundreds of user-managed programs or a large dialog dump. The supplied archive
has 720 records, 719 usable; #441 is excluded. A complete disposition/hash ledger
is in training-atlas-inventory.json. The title inventory identifies 452 tool-lesson
entries; these are video entries, not 452 unique or compulsory exercises. Repeated
teachings and compilations remain distinguishable by original title and URL.

The web has 44 exact source-anchored connections. Sources #647 and #0 show
learning routes through basics and half-snatch breakdowns. #578/#581 distinguish
single-arm club cycles and inter-exercise rest; #3 describes the seven-family
level-based two-hand approach. #630/#639 show a shield-specific two-hand →
single-arm → paired path; this is not imposed on every club exercise. #205–207
break the paired swipe into the swing-clean and pullover, then distinguish
technical and performance versions. The wording slip later in #207 does not
reverse the explicitly introduced four-count technical/two-count performance
labels. Layout and family grouping are editorial navigation, not qualification.

Documented combinations include clean/press and monster lifts (#483), double
clean–squat–press (#335), double clean–press–squat (#623), snatch-press step-back
variants (#586/#587), get-ups with additional presses (#124), half-kneeling
clean/press with hip drops (#318), deadlift/row (#472), and double clean/push-up
(#172). Related rotational and club combinations remain accessible as source
lessons. Advanced reference material does not silently activate a coach path.

Tetris and heavy/light are focused boxes in the teaching web; their small visual
examples appear only when the corresponding box is selected.
#404, #548 and #606 present different example program layouts; none is copied as
the user's compulsory calendar. #403/#228 explain heavy/light demand and lower
total work on the heavier exposure; the displayed 16kg/24kg get-up arithmetic is
an explicit source example. #227 supports changing learned complexity when only
one weight is available, while noting added movements can take longer. #410
separates density, heavier load and complexity. #483 emphasizes established
fundamentals and appropriate rest for monster lifts. A complex does not by itself
make a session a density cycle, and variety is not a license for random movements.

## What is verified, and what is not

Directed teaching/component lines have exact transcript anchors and source hashes
in training-atlas-evidence.json and the map specification. Grey variation lines
are relationships rather than prerequisites. Some lessons are titled ambiguously
or archived in the wrong group: the generator explicitly corrects double-club
swing clean/pullover classification, single-bell two-hand catches, double-bounce
single-bell swings and multi-handling shield-cast videos. Hashes and original
archives remain unchanged. Ambiguous marketing titles have explicit editorial
family overrides; ordinary family matching only groups the index, never sets a
training decision or asserts a previously unreviewed prerequisite.

This is a finite catalog of the supplied videos and a reviewed family-level web,
not a claim of every possible complex or every variation's complete instructional
verification. #483 describes effectively unbounded combinations. Source support
for a sequence is distinct from support for its app dosage. Existing coach paths
are labeled separately from reference branches; current actual-work histories,
progression methods, equipment restrictions and saved custom complexes remain.
The maps do not modify prescriptions or add earned technique/progression credit.
The proposed Training Log complex-library move is a separate interface task.

## Current focused Learn presentation

Five prominent choices expose single kettlebell, club, double kettlebell, double
club and training teachings. Club maps have no hidden single/paired parent fold.
Only one web is open at a time. Wide screens fit the overview; readable-size
scrolling remains available on phones. Colors follow the source box through the
route and arrowhead; hover or keyboard focus emphasizes connected lines. Solid,
dashed, dotted and undirected lines preserve the distinction between a learning
route, combination, alternative and related idea.

Each box shows its foundational, skill-building, intermediate/advanced or teaching
role, a short explanation, incoming connections and a small visible list of only
its curated videoIds. Incoming movement/teaching buttons allow backward browsing
inside the dialog. Family keyword matches and the 452-entry research catalog do
not expand the dialog. Stage labels describe the teaching route rather than
personal readiness; advanced double-club preparation is labeled accordingly.

Sixteen teaching boxes cover Tetris, heavy/light, fundamentals, volume, density,
complexity, load, recovery, mobility, warmup, cooldown, equipment, time under
tension, club methods, structure/breathing and supporting/back-burner work. Their
13 connections carry exact source anchors; cycle-end choices are alternatives.
#549 describes supporting work, not a universal strength-maintenance formula.
#579 describes different breathing methods for different loads/purposes, rather
than one breathing script for every movement. Each topic has its own short video
list. Tetris and heavy/light visual examples live inside their boxes; the volume
box links to the three cycle-end options.

The original written movement instructions and skill-review controls remain in a
single secondary disclosure. The long duplicate principles page and broad video
lists are removed from the active Learn presentation. All research archives and
source indexing remain recoverable. No training settings, completed records,
progression methods or saved custom complexes are changed. No storage migration.
Map content and diagrams work offline; playing YouTube requires a connection.

## Reproduce

```
node scripts/build-training-atlas.cjs --check
node tests/training-atlas.js
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node tests/browser-training-atlas.cjs
```

The source test checks all 720 dispositions/hashes, the excluded source, indexed
lesson identities, original URLs, anchored connections, acyclic learning/component
relationships, explicit non-gating variation links, implementation badges, pure
rendering and offline assets. Browser tests cover 320/390/1200px, both web groups,
paired/reference distinctions, direct references, Tetris/heavy-light explanations,
map sizing, page overflow, unchanged training data and offline reload.

Physical technique, installed-device acceptance and the previously documented
five-year recurrence/large-history storage issues are not closed by these maps.

Local batch receipt: all 111 retained Node/setup commands and all 13 browser
suites passed. The final atlas browser suite was rerun after the snatch branch,
reference classifications and desktop overview controls were refined. Product,
source reconciliation, coaching rules, generated curriculum/integration reports,
syntax, offline assets and suite coverage checks passed. Additional movement-
method videos (#120/#366/#423/#658/#666) are references, not newly adopted doses.
The same synthetic browser fixtures leave real user data untouched.

Focused-presentation verification adds per-box exact video-list assertions,
source-arrow color/arrowhead checks, stage explanations, incoming navigation,
visible club selectors, one-open-web behavior and all sixteen teaching boxes.
The first browser attempt had no local HTTP server; after starting it, all browser
suites were rerun. This was test setup, not a suppressed application failure.

## Consolidated Learn follow-up

The main page now contains only Movement Webs (four colored tool dropdowns) and
Wildman Teachings Web. Removed the duplicate picker, hero copy, group headings
and separate written-instruction library. Box dialogs retain the existing reviewed
setup, execution, bracing, cues, common errors and explicit technique-review
controls. Supporting variants fold inside their family box; relevant variant videos
join the curated list at the bottom. Every active non-bodyweight movement is
accounted for by an instructionIds route; this is UI reachability, not a claim of
complete technique verification. Carry guidance remains app-authored and partial
double-club lessons retain their warnings. Reference-only branches explicitly defer
to the relevant source videos instead of fabricating missing written technique.

Review scope: checked all 44 movement connections and 13 teaching connections
against their existing exact source anchors, preserved reviewed instruction records
without rewriting technique, and tested complete retained instruction reachability.
Stages and colors organize teaching; they neither qualify a person nor prescribe
new progression. No engine, storage, research archive or training history migration.

Consolidation verification: 111 Node/setup commands and all 13 browser suites
passed. Updated old-library assertions to exercise the corresponding web box,
retained-technique review and saved-complex navigation; no checks were suppressed.
The browser suite checks actual dropdown text colors, mobile/desktop layout,
inline snatch instruction, focused video lists, unchanged state and offline reload.
Instruction-coverage regression exercises all 16 partial notices in both the web
renderer and standalone movement dialog. Coaching anchors, source hashes,
generation, reconciliation, product contract and suite coverage checks passed.

## Collapsed webs, pinch zoom and practical coaching

All five webs now start closed and fit to width when opened. No sizing buttons.
Local two-finger zoom anchors at the gesture midpoint, pans with ordinary scroll,
and clamps between overview and 2.5x. A scaled surface provides accurate scroll
bounds without page overflow. Post-pinch taps cannot accidentally open a movement.
Keyboard +/-/0 and trackpad pinch provide alternate access. Nothing is persisted.

Coaching presentation removes numbered transcript references without changing
archived text or audit IDs. Existing instructional boundaries remain visible.
Breathing cues appear separately when supported; absent cadence is not fabricated.
Revisited the swing, clean, press, goblet squat, inside circle and outside circle
lessons for setup, stance, order/rack, trunk control and successful endpoints.
Added same-movement setup and rep checkpoints, plus snatch endpoint checks from
its existing staged lesson. Exact anchors and hashes live in the evidence ledger.
The presentation is an app-authored paraphrase of the teachings, not a quotation
or a claim of technique certification. Source records and the 16 partial flags stay.

Pinch/coaching receipt: all 111 Node/setup checks and 13 browser suites passed.
Chromium multi-touch events verify spreading and pinching inward, initial fit,
no accidental dialog after a pinch, keyboard reset, no page overflow, unchanged
training data, and offline maps at 320/390/1200px. Coaching tests reject numbered
transcript references in displayed instruction fields and preserve underlying
review records/partial notices. Source-anchor, source-hash, generation, coaching,
product, reconciliation and suite-coverage checks passed. Physical installed-device
acceptance remains separate from headless multi-touch verification.

## Finished educational page: complete written routes

Removed the requested navigation paragraph. Every one of the 49 movement boxes
now renders written coaching plus exact-topic videos. Added 42 walkthroughs across
25 boxes, including every previously video-only or incorrectly mapped box: snatch halves and complexes,
rotational kettlebell work, preparation/transitions, club families and positional
work, mills and linked/pivot patterns, double-bell combinations and double-club
performance/shield/squat work. Lessons use setup, execution, successful endpoints
and breathing where supported. Secondary variants fold to keep dialogs concise.

research/learn-web-lessons.cjs records each walkthrough's actual source and exact
anchor. Generation checks every anchor; evidence retains original titles, URLs
and hashes. These are bounded educational outlines. We did not inspect physical
technique or certify a learner, and the 16 legacy partial-coverage audit records
remain unchanged. Generic audit banners are removed from Learn; movement-specific
control, preparation and video-demonstration cues remain. Training dialogs outside
Learn retain the existing coverage safeguard. No progression or user-data changes.

The audit caught a genuine mismatch: the lateral side-swing box displayed the
engine's fore/aft front-swing outline. It now teaches actual side swing, swing
clean and front press from their matching lessons. The unsupported front-swing
route is not relabeled as one of those movements. Likewise, walking/carrying is
discussed in the archive but does not establish a suitcase-carry technique lesson;
that entry is excluded from the Wildman map rather than given invented evidence.
Both legacy routes and their user histories are preserved in the engine. Active
engine/educational scope parity for these two app adaptations is a separate engine
review; this page does not claim that issue or physical verification is closed.

Inventory scope remains the retained tool families and reviewed teaching routes,
with variant groups. The 452-video catalog is not a list of required exercises.
Archive dispositions, omitted specializations and excluded source 441 are unchanged.

The symmetric double-club circle now has a distinct walkthrough: both clubs move,
with the side-catch positions described in its own lesson. Those catches must not
be confused with the earlier held-club patterns. The source review also corrected
a research classification error: clean–squat–press is explicitly taught as a
monster lift and one-weight heavy/light option. Its instruction now links those
actual teachings instead of calling the sequence an invented app arrangement.
Exact app sets/rest and a person's physical control remain separate questions.

Completion receipt: all 111 Node/setup commands and 13 browser suites passed.
The browser audit renders every one of the 49 movement boxes on mobile, desktop
and offline, requiring written setup, source-linked videos and no audit placeholders.
Pinch-in/out, collapsed defaults, readiness review, saved custom complexes and
unchanged training state remain verified. Two provenance failures exposed missing
canonical source-index entries for the newly corrected monster-lift references;
added the actual URLs and normalized hashes, then both suites passed. No assertions
were removed to accept missing provenance. Generated curriculum/integration reports,
source anchors/hashes, reconciliation, product contract and suite coverage passed.
Mobile screenshots were inspected; duplicate lesson headings and ambiguous half-
snatch descriptions were tightened. Physical certification is not claimed.
