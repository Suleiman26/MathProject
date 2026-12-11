# linear-function — improve2 audit (2026-12-11, second pass)

Topic "פונקציה קווית" (grade 9), 10 chapters 0–9. Round 1 (d941e73, `design/improve/linear-function/`) was read first and
not redone; this pass re-checked everything, round 1's new parts included, as a student on a phone.

How it was checked
- Dev server :5312. Phone = Playwright WebKit 375×812 with the site keypad; real finger drags = Chromium 375×812 with
  CDP touch events (`e2e/touch.mjs`: goes through touch-action, pointer capture and page scroll like a finger);
  desktop = Chromium 1280×800. Shots: `before-*` / `after-*` / `flow-*` in this folder.
- `gen-check.mjs` runs the REAL generators and answer checkers (pulled out of Topic.jsx / LineGraphPractice.jsx by
  name, JSX compiled with typescript), 1000 cases each, and checks the maths, the forms the checker must accept /
  refuse, and that every drawing stays on the grid.

## Bugs, math and check errors (all reproduced first, all fixed)

| # | Where | What | Proof |
|---|---|---|---|
| 1 | ch.5 + ch.9 (SlopeWork) | Any slope that is not a number counted as RIGHT: `x`, `2x`, `½`, `1.5x`. `Math.abs(NaN − m) > 0.01` is false, so NaN passed. The phone keypad has `x`, so a student can hit it. | gen-check before: 3,000+ "wrong accepted: −6 / 4 = x"; now refused with "השיפוע הוא מספר (בלי x)…". |
| 2 | ch.5 + ch.9 | A right Δ written the way the page itself writes it, `5 − (−1)`, was "הפרש ה-y לא נכון" (brackets not parsed). The keypad has `(` `)`. | gen-check before: every case with a negative y_A refused; now accepted. |
| 3 | ch.4 "נסו בעצמכם" | At the very first view the label `A(−2, −1)` sat on the x-axis and its numbers −5…−3, and `Δx = 4` on the y-axis numbers −1, −2. Lesson drawings: `(−3, −2)` on the x numbers, `(1, 2)` across the y-axis. Round 1's label check weighed "touches an axis number" at 4 (less than half a line). | `before-phone-ch4.png`, touch.mjs "clashes" list. Now: axis band weighs 9 and labels get spots further out / past the axis numbers; start = 0 clashes; far-apart A / B (Δx ≥ 3, Δy ≥ 2) with a label on a line or label 6.8 % → 2.8 %, over the axis band 42 % → 24 % (all 47,250 positions swept; "before" = round 1's weights and spots); ch.6 play (0, b) over the axis numbers 56 → 2 of the (m, b) pairs (new `linear-function.test.mjs`). |
| 4 | ch.4 play on a phone | Dragging B made the page jump 14 px under the finger: the y = … line lost its stacked fraction and the box shrank at the bottom of the page. | touch.mjs: scrollY 1482 → 1468 while dragging; now fixed height, 0 px. |
| 5 | ch.6 › משוואה וגרף, small graphs | Numbers 6.9 px and axis letters 7.7 px on a 375 phone; the letter badge covered the drawing (in one graph it hid the line's end). | touch.mjs sizes; `before-phone-ch6-graph.png`. Now 10.7 px numbers, a tick at every unit, badge on the card's edge. |
| 6 | All coordinate grids | Axis numbers 8.8 px on a phone (grid 305 px wide). | touch.mjs. Now 12.5 font and the grid takes the card's width on phones: 10.3 px, grid 331 px. |
| 7 | ch.9 / any point on y = −7 | A label under the point sat on the frame line (`B(2, −7)`). | `before-phone-ch9.png`. Now goes above the point. |
| 8 | ch.6 › משוואה וגרף, help "בוחרים x" | A right point outside the drawing (x = 20) said "סמנו אותה בגרף". | Now "…מחוץ לשרטוט. נסו x קטן יותר". Same for "בוחרים y". |
| 9 | ch.8 substitution | `Number("")`-style parsing: "2abc" counted as 2 for m; "+3" refused everywhere (m, b, x₁, y₁). | Now one parser; gen-check "leading + refused" 1000 → 0. |

No math errors in any answer: every generator checked on 1000 cases (slope from the two points, the point on the line,
ch.7 equation true on the line and false off it and never already sorted, ch.6 text parsed back to m and b, "pick the
graph" always 4 different lines with exactly one right).

## Per chapter, as the student

**0. מערכת הצירים** — clear. Finger drag works, the page stays still while dragging and scrolls when the finger starts
on empty grid. Handle 43 px. Nothing to change.

**1. קריאת נקודות / 2. סימון נקודות** — round 1's hints work. Only the bigger axis numbers apply.

**3. מבוא לפונקציות** (shared "חדש" module) — writes the line as `y = ax + b` ("a הוא קצב השינוי"), while chapters 4–9 use
`y = mx + b`. A student meets two letters for the same number with no word about it. Fixed on our side (ch.6 lesson
line, below); the module itself was not touched.

**4. קו ישר ושיפוע** — bugs 3, 4. Δx / Δy labels in the lesson drawing were 11 px grey-green with no halo (8 px on a
phone); now 13 with a white halo, Δx inside the step. "Δ" itself is never explained in words (see ideas).

**5. חישוב שיפוע** — bugs 1, 2. Otherwise good: either order, consistency hint, steps drawn after a right answer.

**6. משוואת y=mx+b** — הסבר: one example only (`y = 2x − 3`) while the practice shows `y = 4 − 2x` (30 %), `y = −x + 5`,
`y = 3x` (b = 0, 7 %). A student who saw only "y = mx + b" does not know that m in `y = 4 − 2x` is −2 or that b in
`y = 3x` is 0. תרגול: typing `2x` in the m box (very natural) only said "השיפוע לא נכון… m = 2" — but they DID write 2;
typing the point `(0, −3)` in b (the task asks for "נקודת החיתוך") said "wrong, b = −3". משוואה וגרף: bug 5, 8.

**7. סידור וזיהוי** — the task says "המשוואה הבאה אינה בצורה y = mx + b" but the equation only appears far below, under
the tool's buttons; and there is no example of how to sort one (the chapter has no lesson at all).

**8. ישר מ-m ונקודה** — the formula `y − y₁ = m · (x − x₁)` appears with no word on where it comes from or which number
is x₁, y₁. The commonest mistake (typing 3 for y₁ = −3 because "y − (−3)") got only "y₁ אמור להיות −3", no reason.
Tapping the given point in part ב did nothing at all (looked broken).

**9. ישר מ-2 נקודות** — bug 1, 2, 7; same formula issue as ch.8 (it reuses the editor).

Dull / ramp: fine. Variety is good after round 1; ch.9 has A or B on the y-axis in 25 % of cases (the answer can be read
off) — kept, it rewards noticing b.

## Ideas, ranked by value to the student (built = ✓)

1. ✓ Fix bugs 1–9.
2. ✓ ch.8 / ch.9: a folding "מאיפה הנוסחה? דוגמה פתורה" — the slope between (x₁, y₁) and any (x, y) is m, multiply by
   (x − x₁), then m = 2 through (1, 3) solved to y = 2x + 1. Open on the first exercise, folded after.
3. ✓ ch.6 הסבר: "5. איך מזהים את m ואת b?" — one rule line, 4 cards (`y = 4 − 2x`, `y = −x + 5`, `y = 3x`, `y = x − 6`)
   with m / b chips and one reason each, and one line tying ch.3's `a` to `m`.
4. ✓ ch.7: the equation is shown in the "נתון" box; a folding solved example (`2x + y = 5`, `3y = 6x − 9`).
5. ✓ Smarter hints: `2x` in m, a point in b, x in b; y₁ / x₁ sign flipped; x₁ and y₁ swapped; tapping the given point.
6. ✓ ch.6 practice task: "…ואת b (הישר חותך את ציר ה-y בנקודה (0, b))", so the box "b =" matches the question.
7. Not built — one line explaining Δ ("Δ, דלתא, פירושו הפרש") in ch.4: Δx / Δy are used from ch.4 on but never named in
   words. Small; needs Sulaiman's wording.
8. Not built — ch.8 alternative method (put the point in y = mx + b and find b): many Israeli classes teach it first.
   Sulaiman's method is point-slope; his call.
9. Not built — ch.3 module text `a` → `m`: the module is shared and has its own tests; the bridge line in ch.6 covers it.
