# Circle (מעגל): improve audit, 2026-12-11

Checked on the dev server (port 5293): every chapter and sub-tab, phone (WebKit 375×812, touch, site keypad)
and desktop (Chromium 1280×800). Generators: 400+ cases per generator in node (5,600 for chapter 6 "הכל יחד"),
every answer, step, and checked value recomputed. **No math errors in any generator** (0 bad cases).
Screens: `before/` (as found), `after/` (after this pass), `eq/` (EqBox steps solved as a student).

Note: angles (central angles, arcs, sector angles and their drawings) belong to the parallel angle audit;
anything found there is listed under "For the angle audit", not changed here.

## Chapter 1: היכרות
- OK: parts explorer, "name the marked part" quiz (8 kinds), radius ↔ diameter.
- Confusing: a wrong answer only says "לא נכון, נסה שוב". A student who mixed radius and diameter gets no help.
- Idea (built): a tip after a wrong answer. Wrong name → the definition of the name they picked, "is this what's marked?".
  Radius ↔ diameter: "that's the radius; the diameter is two radii", "the radius is shorter: divide, don't multiply".

## Chapter 2: רדיאנים (sub-tabs א/ב/ג)
- **Bug:** ג "מעלות → רדיאנים", step 2 is called "פשט" (simplify) but accepted 60π/180 unreduced as finished
  (reproduced: typed 60 and 180, step marked done + banner).
- Clarity: fractions written with a slash everywhere (π/180, 180/π, π/6 in the table, "360 · 1/8", "(1/3)·180",
  "המר π/3 רדיאנים"), against Sulaiman's rule (#54: stacked, never a/b). The two-box answers were "[ ] π / [ ]" and
  "([ ]/[ ]) · 180".
- Feedback: no tips at all.
- Ideas (built): stacked fractions everywhere incl. the answer boxes (box over box); simplify step demands the
  reduced fraction and says "equal, but it can be reduced: divide both by g"; tips for every exercise type.

## Chapter 3: היקף
- **Bug:** "חישוב מספרי" (π ≈ 3.14) needed the right answer TWICE: after ✓ the box emptied and asked again
  (totalSteps was 2 for a one-box exercise). Reproduced on phone and desktop.
- **Drawing bug:** in "חישוב היקף" the green diameter was drawn on top of the red radius, so "r = 9" labelled a
  line you could not see (the whole line was green).
- Dull/abstract: π is explained in words only. The best visual for π (roll the circle one turn, its rim
  becomes a line π diameters long) was missing.
- Ideas (built): rolling circle (play button + scrub slider), tips (forgot ×2, used r² instead, half circumference,
  forgot 3.14).

## Chapter 4: שטח
- OK: "why πr²" slices drawing, formula beside the question, π button, π or 3.14 answers.
- Slash fraction in the info line "(θ/360°) · πr²".
- Feedback: the classic mistakes (2πr instead of πr², 25 without π, d² instead of r², the whole circle instead
  of the sector, r² instead of r) all got the same "try again".
- Ideas (built): a tip that names the mistake.

## Chapter 5: קשת
- Slash fractions in the formula, the step rows, the done lines and the hint ("(60/360)·12π").
- "1π" shown in done lines when the arc is π.
- Sector perimeter step 3 had a branch meant to catch "arc + 2r added together" that never ran (dead code);
  no tips. Enter did not check in its second box.
- Abstract: "an arc is a part of the circumference" is said, not shown.
- Ideas (built): angle slider: the sector grows, and the arc is the same part of the circumference, shown as an
  unrolled bar under the circle with "θ/360 = reduced fraction of a turn → L is that part of the circumference";
  stacked fractions; tips (forgot ×2, used the whole circumference, π + number added, one radius instead of two).

## Chapter 6: הכל יחד
- 14 exercise types, all correct; the 11 newer ones already had tips, the 3 older ones (circumference → area,
  sector → radius, ring) had none. Ring: "added the areas" and "(R − r)²" are typical mistakes.
- "r = √36" written with a plain √ character instead of the site's real root sign (board #65).
- "(90/360)·πr² = 1π" in the sector → radius hint.
- Ideas (built): tips for the 3 older types; real root sign; stacked fraction; π instead of 1π.

## For the angle audit (not changed here)
1. Radians ב "אורך קשת ברדיאנים": the drawing passes the angle label ("π/3 rad") but CircleSVG only draws a
   label together with a sector, so no label and no second radius appear: the student sees an arc and one
   radius only (`arcHighlight` without `sectorAngle`).
2. Chapter 5 "אורך קשת": same, the arc has one radius and no angle mark (the angle is only in the text).
3. Chapter 4 sector angles are biased to 90° and 180° (the generator rejects non-whole areas): 90° and 180° are
   ~45% of sector exercises (node, 2,000 runs).

## Ideas not built
- An interactive version of the "why πr²" slices (slider: 8 → 32 slices). Nice, but the static drawing already
  works and it is a second big moment in one chapter.
- Ring as "drag the hole": low value over the current steps.
- Chapter 1 "find the center" game: fun, but outside the curriculum focus.
- Radians: "π rad = 180°" as a half-turn animation. The rolling circle already carries the π idea.
