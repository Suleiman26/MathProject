# linear-function — improve audit (2026-12-11)

Topic: "פונקציה קווית", `src/topics/linear-function/Topic.jsx` (11 chapters, 0–10). Checked on the dev server
(:5292) as a student: phone = Playwright WebKit 375×812 touch with the site keypad, desktop = Chromium 1280×800.
Generators: `node design/improve/linear-function/gen-check.mjs 2000` (mirrors every generator; `BEFORE=1` = the
old ch.8 and ch.7 generators). Screens: `before-*.png` / `after-*.png` in this folder.
Chapter numbers in the audit below are the OLD ones (before #149 merged 6 + 7): old 7 = now 6 › תרגול, old 8–10 = now 7–9.

## Sulaiman's board items (2026-12-10) — done first

| # | Request | Done |
|---|---|---|
| 149 | merge ch.6 + ch.7 (הסבר / תרגול) + a new sub-tab: pick the graph of an equation from 4; draw the line on empty axes, hint "find another point", option to solve an equation (EqBox) | ch "6. משוואת y=mx+b" now has 3 sub-tabs: הסבר (old 6 + the m/b play), תרגול (old 7), משוואה וגרף (new, `LineGraphPractice.jsx`, the two types take turns). Chapters 8–10 became 7–9; `chapters.js` (+ RENAMED), `chapterInfo.js`, duel `registry.js`, "שלב N" titles updated. |
| 150 | ch.1: two points, not three | done |
| 151 | ch.4: a simulation — drag the line (move it) and change its slope, see its equation live | ch.4 "4. נסו בעצמכם": drag the line itself, or A / B; y = mx + b (stacked fractions when needed), m = Δy / Δx, Δx / Δy guides, all live |
| 152 | ch.3 › תרגול: no rising / falling questions | generator removed from the practice list (the lesson part on rising / falling stays) |

## Bugs and math errors (proved)

| # | Where | What | Proof |
|---|---|---|---|
| 1 | ch.8 סידור וזיהוי | 1 of the 5 equation shapes is `y = b + mx` (or `y = mx` when b = 0). EqBox already counts that as y = mx + b, so the tool is "solved" before the student does anything and the m / b boxes show at once, while the task line says "המשוואה הבאה אינה בצורה y = mx + b". | gen-check BEFORE: **373 of 2000 (18.7 %)** start already sorted (e.g. `y=1-3x`, `y=-3+2x`). Browser: `before-phone-ch8-already-sorted.png`. |
| 2 | ch.9 + ch.10 (PointSlopeEditor) | When the point has y = 0 the code skips the solving step: after "הצבה נכונה!" the page jumps straight to step ב / "מצוין", the student never sees `y − 0 = m(x − x₁)` opened to y = mx + b. | gen-check: 151 / 2000 in ch.9 (7.5 %), 132 / 2000 in ch.10 (6.6 %). Code: `if(leftC===0){setMoved(true);cb()}`. |
| 3 | ch.1 קריאת נקודות | The check uses `parseInt`, so "2.5" or "3abc" counts as 2 / 3 — a wrong answer is marked right. | code `parseInt(vals[i].x)`. |
| 4 | ch.6 example drawing | The point (0, −3) is labelled "b = (0, −3)": b is a number (−3), the point is (0, b). The text right above says it correctly. | `before-phone-ch6.png`. |

No math errors in the answers: every generator was checked with exact maths (slope from the two points, the
point on the line, the ch.8 equation true on y = mx + b and false off it, ch.7 text parsed back to m and b).

## Per chapter

**0. מערכת הצירים** — clear, coloured axes, quadrant tap, drag-the-point already interactive. Nothing to fix.

**1. קריאת נקודות** — fine drawing. Feedback after a wrong answer is only "יש טעות — בדוק שוב" (and ✗ per row):
it does not say *what* is wrong. The two classic mistakes (x and y swapped; a sign) are easy to detect.
Also singular "בדוק" while the rest of the topic speaks in plural (board #117). Bug #3.

**2. סימון נקודות** — tap = answer (board #109). Wrong tap says only "לא מדויק — סימנת (a, b). נסו שוב." Same
two classic mistakes can be named.

**3. מבוא לפונקציות** — shared "חדש" module (own engine + tests); not touched here.

**4. קו ישר ושיפוע** (lesson) — good text, static drawings. The core idea (m = Δy / Δx, rises / falls / flat) is
exactly what a draggable picture teaches best. Idea: drag A and B, see Δx, Δy and m change.

**5. חישוב שיפוע** — SlopeWork is good (either order, consistency hint). After a right answer only the line
appears; the Δx / Δy steps are not drawn, so the numbers are not tied to the picture. 87 % whole slopes, 13 % halves.

**6. משוואת y=mx+b** (lesson) — text only + one static line. The biggest chance in the topic: "what do m and b do
to the line?" is learnt in seconds by moving them. Bug #4.

**7. זיהוי שיפוע וחיתוך** — always written `y = mx + b` in that order, so a student can pass by "first number = m,
second = b" without understanding. Real exam forms like `y = 4 − 2x` never appear. Wrong answer: the right answer
is just shown; the two common mistakes (m and b swapped, the sign of b dropped) are not named. No picture at all.

**8. סידור וזיהוי** — Bug #1. Only 5 shapes (628 different equations in 2000); the textbook form `ax − y = c` and
`3y = …` never appear.

**9. ישר מ-m ונקודה** — Bug #2. Step ב (tap another point): a wrong tap only says "הנקודה לא נמצאת על הישר"; it
can show the substitution that checks it.

**10. ישר מ-2 נקודות** — Bug #2. A is always left of the y-axis and B right of it. Part titles are singular
("מצא", "כתוב … השתמש") while the rest of the topic is plural (board #117).

## Ideas, ranked by value to the student (built = ✓)

1. ✓ ch.8 never starts already sorted; 6 shapes instead of 5 (`y + c = d + mx`, `ax − y = c`, `2y / 3y = …`).
2. ✓ ch.6 "נסו בעצמכם": drag b on the y-axis and the slope handle (or − / +); the line, the staircase "1 right,
   m up" and y = mx + b change together, with one plain sentence for m and one for b.
3. ✓ ch.4 "נסו בעצמכם": drag A and B; Δx, Δy and m = Δy / Δx (stacked, reduced) change live; vertical lines
   are refused (same x), m = 0 shows a flat line.
4. ✓ ch.7: 30 % of the equations as `y = b + mx`; named hints for swapped m / b and a dropped sign; after a right
   answer the line is drawn with (0, b) and the slope steps. Same picture after ch.8.
5. ✓ ch.1 / ch.2: named hints for x ↔ y swapped and a wrong sign ("x שלילי — זזים שמאלה").
6. ✓ ch.9 step ב: a wrong tap shows the check "מציבים x = 2: y = 3 · 2 − 1 = 5".
7. ✓ ch.5: after a right answer the Δx / Δy steps are drawn on the graph.
8. ✓ ch.9 / ch.10 with y = 0: the opened equation is shown before going on (bug #2); ch.10 points anywhere.
9. Not built — EqBox could open the brackets itself in ch.9–10 (now "פתחנו סוגריים" is done for the student):
   Sulaiman's method shows the opened equation; changing who opens the brackets is his call.
10. Not built — fraction slopes (½, ⅓) in ch.7–10: the y = mx + b steps would then need fraction input in
    PointSlopeEditor; ask Sulaiman if grade 8 needs it.
11. ✓ Labels on the play graphs (A, B, Δx, Δy, (0, b), the staircase "1" and m) are placed where they touch no
    line, guide, drag point or other label (`placeLabel`, `stairPlan` in LinePlay.jsx). Sweeps: m / b play, all 93
    (m, b) pairs clean (`after-desktop-ch6-labels.png`); ch.4, all 47,250 A / B positions: only ~3 % of far-apart
    pairs, all at the grid edge, still touch a line (the white outline keeps them readable).

## Final check (2026-12-11)

- Student flows, 10 rounds per exercise type, wrong answers first (`e2e/after.mjs`): phone (WebKit 375, site
  keypad, 320 typed inputs) 293 checks and desktop (Chromium 1280) 292 checks, 0 failures.
- Generators (`gen-check.mjs`, 3,000 each): 0 failures; ch.7 never starts sorted; ch.6 "pick the graph" always
  4 different graphs with exactly one right.
- `node --test`: new module 174/174, duels 154/154, EqBox 33/33. `verify-logic.py`: math and text untouched
  (after `record-patches.py`).
