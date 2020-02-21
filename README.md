# scorelint

Static semantic linter for digital music scores (**MusicXML 4.0**), available as a Python CLI package and a zero-dependency client-side browser inspector.

Web inspector (GitHub Pages): [https://lorenhey.github.io/scorelint/](https://lorenhey.github.io/scorelint/)

---

## Purpose

`scorelint` inspects digital music scores for structural defects, rhythmic duration mismatches, and unclosed notation spans without imposing stylistic or compositional judgments. Stylistic choices such as dissonances, voice crossings, or parallel fifths are intentionally left unflagged under the default ruleset.

```bash
scorelint lint demo.musicxml

error   Part Violin I M1 V1
rhythm.measure-duration
Voice 1 contains 3/4 of notated duration in a 4/4 measure (expected 1).

warning Part Violin I M3 V1
ties.pitch-mismatch
Tie starts on written F#4 and ends on F4.

error   Part Violin I M3 V1
slurs.unmatched
Slur 1 started in M3 was never closed.

3 problems
```

---

## Browser Inspector (Static Site)

The repository root (`index.html`, `css/style.css`, `js/`) serves directly on GitHub Pages with no build step and no external CDNs:

- **Proof-sheet staff renderer**: draws 5-line notation staves (treble, bass, and alto clefs), noteheads, accidentals, ledger lines, rests, tie/slur curves, and proofreading markers on flagged measures.
- **Local MusicXML / JSON loading**: drag-and-drop or file picker parsing `.musicxml`, `.xml`, and exported `.json` scores entirely client-side, accounting for `<chord/>`, `<grace/>`, `<divisions>`, and `<time-modification>`.
- **Critical findings table**: lists severity (`ERROR` / `WARNING`), musical location, rule ID, and diagnostic message, with JSON export and plain-text report copy.
- **Semantic score diff**: compares any two catalog excerpts or locally loaded files across parts, measures, time signatures, voices, written pitches, division-normalized rational durations, and ties/slurs.

---

## Implemented Rules

| Rule ID | Category | Default Severity | Description |
| :--- | :--- | :--- | :--- |
| `rhythm.measure-duration` | `RHYTHM` | `ERROR` | Verifies that the exact rational sum of durations per active voice matches the declared time signature (pickup measures exempt). |
| `ties.pitch-mismatch` | `TIES` | `WARNING` | Flags ties connecting two different written pitches. |
| `ties.unmatched` | `TIES` | `ERROR` | Flags tie starts without a matching stop, or stops without a preceding start. |
| `slurs.unmatched` | `SLURS` | `ERROR` | Flags unclosed or orphaned slur spans. |
| `tuplets.unmatched` | `TUPLETS` | `ERROR` | Flags unclosed tuplets, orphaned stops, or tuplets closing with fewer members than declared. |
| `structure.empty-measure` | `STRUCTURE` | `WARNING` | Detects measures containing zero notes and zero explicit rests across all voices. |

---

## Rational Timing Model

MusicXML stores durations as integers relative to `<divisions>` per quarter note. To avoid floating-point drift across triplets or long movements, `scorelint` represents every event duration as an exact reduced fraction of a whole note (`Fraction(duration, 4 * divisions)`):

- **Measure budget**: per active voice (excluding `<chord/>` tones and `<grace/>` notes), `sum(duration_k / (4 * divisions)) == beats / beat-type`.
- **Tuplet modification**: durations scale by `normal-notes / actual-notes` in exact rational arithmetic.

---

## Built-in Browser Excerpts & Fixtures

1. `demo-scorelint-two-part` — Two-part string demo mirroring `demo.musicxml` (3/4 deficit, tie pitch mismatch, unclosed slur, and deliberately unflagged parallel fifths in Violin II).
2. `benchmark-beethoven-ode-clean` — Four-measure 4/4 excerpt from Beethoven's Symphony No. 9 (clean reference, 0 findings).
3. `benchmark-beethoven-ode-revised` — Variant encoded with `divisions=4` plus two deliberate musical edits, for demonstrating division-invariant semantic diffing.
4. `pathology-rhythm-incomplete-measure` — 3/4 duration in a 4/4 measure (`rhythm.measure-duration`).
5. `pathology-tie-pitch-mismatch` — Tie from written F#4 to F4 (`ties.pitch-mismatch`).
6. `pathology-unmatched-slur-tuplet` — Unclosed phrasing slur and 2-note triplet (`slurs.unmatched`, `tuplets.unmatched`).
7. `pathology-empty-ghost-measure` — Bass-clef 3/4 cello excerpt with an empty second measure (`structure.empty-measure`).
8. `pathology-multi-voice-collision` — Polyphonic measure where Voice 1 fills 4/4 while Voice 2 overflows to 5/4 (`rhythm.measure-duration`).

---

## Local Python Installation & CLI

Requires Python 3.12+. Install in editable mode with [uv](https://github.com/astral-sh/uv):

```bash
git clone https://github.com/lorenhey/scorelint.git
cd scorelint
uv venv
uv pip install -e .
```

Run the test suite:

```bash
uv run python -m unittest discover tests -v
```

CLI commands:

```bash
# Lint a MusicXML file
scorelint lint demo.musicxml

# Output JSON or generate a standalone HTML report
scorelint lint demo.musicxml --format json --html-report report.html

# List all registered rules
scorelint rules

# Compare two MusicXML files semantically
scorelint diff demo.musicxml demo2.musicxml

# Run the built-in synthetic demo
scorelint demo
```

---

## Public Domain Dedication (CC0 1.0 Universal)

All original source code, tests, synthetic fixtures, documentation, and static web files in this repository are dedicated to the **Public Domain** under **CC0 1.0 Universal (`CC0-1.0`)**.

- Human-readable summary: [https://creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/)
- Full legal text: [LICENSE](LICENSE)

**Third-party scope:**
- The four-measure thematic excerpt from Ludwig van Beethoven's *Symphony No. 9* (1824) in `js/sl-catalog.js` is in the historical public domain.
- The static web interface has zero external third-party runtime dependencies or CDN assets.
- External Python packages declared in `pyproject.toml` (`lxml`, `colorama`) are installed separately by package managers and retain their respective original licenses.
