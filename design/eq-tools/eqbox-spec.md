# EqBox — one shared "operation box" equation tool (Abed + Sulaiman, 2026-12-07)

## The request
Sulaiman marked the picture `00-all-tools.png` (copy: `marked-by-sulaiman.jpg`):
- **Circle = the standard:** Sulaiman's op box, equation-solver `4. פתרון משוואות` (Topic.jsx OpBox :181, App :200).
- **X = replace with the standard:** #6 quadratic-solver op row (step 1), #9 intersection drag, #10 equations-advanced drag,
  #12 linear-function point-slope drag, #11 equations-advanced typed steps, #14 quadrilaterals, #15 similar-triangles,
  #16 quadratic-solver fill-in (בידוד x²), #19 circle fill-in.
- **✓ or unmarked = leave as is:** word problems (#13), formula templates (#17, #18), the other op-box copies
  (linear-function 8, ratio-percent, triangles, angles-parallel), pythagoras, inequalities, inequality wizard.
- Abed: "make it a class so we can use it when we want; we use it a lot and will improve it later, so we don't
  have to search for every case." → ONE component, one model file, one CSS file. Every X place and equation-solver
  ch.4 itself use it, so a later improvement shows up everywhere at once.
- Abed: "if you can improve the one with the circle" → keep its look and method, make it better (below).

## Files (phase 1)
- `src/components/eqbox/eq-core.js` — pure model, no React (terms, operations, simplify, goals, parser, checks).
  Tests: `node --test src/components/eqbox/eq-core.test.mjs`.
- `src/components/eqbox/EqBox.jsx` — the component. `src/styles/eqbox.css` — styles, private prefix `eqb-`
  (safe to load site-wide). Dev preview page `/dev/eqbox` (one demo per config below; shows "not found" on the
  live site like the other /dev pages).
- A short usage guide at the top of EqBox.jsx + a row in the project CLAUDE.md "Where things are" table.

## What stays from the circled tool (the method and look)
Same operation on both sides: pick + − × ÷ and a number (or a term chip like x), a faint preview of the step on
both sides while typing, ✓ אישור applies it, the inverse operation cancels its pair at once (board #69), tap terms
of the same family on the same side then "פשט", the steps list ("שלבי הפתרון": equation + what we did), stacked
fractions (never "a/b"), raised powers (never "^"), Hebrew RTL around an LTR equation. Teal look of ch.4.

## Improvements (my design calls)
- Touch targets ≥ 40px on phones (today's op buttons are 22px). One op box, clearly joined to both sides.
- ↶ undo last step and ↺ start over; ⇄ swap sides.
- The steps list is the notebook: it grows under the equation in the same card, newest line slides in.
- Soft motion: preview ghosts fade in, a cancelled pair fades out, a new line slides in (transform/opacity only,
  respects prefers-reduced-motion).
- Clear error text in Hebrew (same tone as today); the phone keypad works with the number box (`data-kp-*`).
- Keyboard: Enter applies, all buttons reachable.

## Config the component must support (each X place needs one)
| Need | Used by |
|---|---|
| unknown letter any (x, y, a, m, the side's letter) | equation-solver (letters after 3 rounds), quadrilaterals |
| two letters (y and x), goal "y = mx + b" | linear-function 9–10 |
| x² terms (chip x²), goal "… = 0" in order ax² + bx + c = 0 | quadratic-solver step 1, intersection ch.2, equations-advanced ch.5 |
| goal "x² = number" (then the page's own ± root step) | quadratic-solver בידוד x², circle (r² = 25) |
| goal "x = number" (integer, fraction or decimal root) | equation-solver, intersection ch.1, equations-advanced linear, quadrilaterals, similar-triangles, circle |
| fractions in the equation, incl. a whole numerator over a denominator, e.g. (x + 1)/3, cleared by × the common denominator | equations-advanced ch.4–7 |
| π as a factor (2πr = 14π, ÷ 2π) | circle |
| proportion with the unknown in a denominator: "הכפלה בהצלבה" as an extra operation | similar-triangles |
| "no solution / infinitely many" end states | intersection ch.1, equations-advanced |
| callbacks: onSolved(result, steps), onStep; optional starting equation from a string ("2x+3=5x-1") | all |

## Phase 2 rules (each X place)
Replace only the solving tool; keep the rest of the exercise (its question, drawing, earlier/later steps, scoring).
- quadrilaterals / similar-triangles: keep "write the equation with ?" (it is the chapter's skill); then the student
  solves it in EqBox instead of typing only the answer.
- equations-advanced typed steps: the "× common denominator" step becomes an EqBox operation; typed "expand the
  brackets" steps that are not an operation on both sides stay as they are.
- quadratic-solver fill-in: only "בידוד x²" (SolveNoB) moves to EqBox; the common-factor boxes stay.
- Sulaiman's ORIGINAL blocks: allowed for this request; run `python3 tools/record-patches.py <slug> "eqbox: …"`.

## Round 2 (2026-12-07, after phase 2)
- Phone keypad: EqBox itself keeps its op box, equation and ✓ row above the open keypad (smooth scroll), also when
  the keypad jumps into its number box after a page's previous step. (equation-solver's own helper is gone.)
- Stats: a wrong move's message has the shared `err` class, so mp-runtime counts it once (like the old `.fb.err`);
  "write a number" for an empty box is a soft nudge, not counted. `.eqb` is a step scope in mp-runtime (only its
  number box turns red). A solve is still counted by the page's own success line.
- After a refused move the number box's text is selected: the next digit replaces it. "-" shows as "−".
- `whole`: whole numbers only, and a ÷ that would leave fractions is refused ("לא כל האיברים מתחלקים ב-2…"),
  like the old quadratic tool (quadratic-solver step 1, intersection ch.2).
- goal `square` done line: "בודדתם את x²" (x is not found yet). goal `clear`: stops when no unknown is left in a
  denominator (equations-advanced ch.7 level 2 step 1).
- Unknown in a denominator: "כפל במכנה" chips (each denominator + the common one) multiply both sides by that
  expression; a/(x + p), (x + r)/(x + p), (x + a)²/x, two denominators. Exact; the domain (x ≠ p) is kept from the
  starting equation: a pill next to the goal, a note at the × step, and the result says when x is the excluded
  value (`domain="page"`: the page checks it itself). Products stay as written (3x(x + 2), (x + 3)², c(x − p)(x − q))
  and open with a tap. `cross={false}`: a lone x-denominator fraction is cleared by × too (no proportion).
- Greek letters are unknowns (θ, α, β). π typed in the number box (the circle keypad's π key) is the π factor.
