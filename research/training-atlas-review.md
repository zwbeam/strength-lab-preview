# Wildman training maps for Learn

This batch adds two educational movement webs with separate handling branches:

1. Single implements: single kettlebell; one club with distinct two-hand and
   single-arm paths.
2. Paired implements: double kettlebells; double clubs.

The visible web shows families, preparation paths and documented combinations.
Expandable video lists hold the detailed source lessons and variants, so hundreds
of clips do not become hundreds of user-managed programs. The supplied archive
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

Tetris and heavy/light are separate visual explanations with video dropdowns.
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

The app has a readable horizontally scrolling map on small screens, an overview
on wider screens, a view-size control, a text connection list, native disclosure
controls, keyboard-accessible nodes and local descriptions. Source dropdowns show
video titles linked directly to the indexed YouTube URLs. Diagrams, lists and
explanations work offline; playing YouTube videos requires a connection. No CDN
or graph-rendering service is required. No storage migration or production change.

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
