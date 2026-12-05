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
