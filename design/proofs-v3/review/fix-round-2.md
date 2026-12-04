# Proofs v3 — fix round 2 (2026-12-04)

Answers `check-2-g8a.md` (A1–A22), `check-2-g8b-g9a.md` (B1–B28) and `fix-list.md` items 16–38. Based on `main` @ 179f829
(grade 9 ch2, ch3, ch5, ch6 merged and included in every test). Shots: `fix2-shots/` (`before-*` = the checkers' shots,
`after-*` = this round, `log-recheck.txt` = what the re-check scripts read on the screens).

**Tests:** `node --test $(find src/topics/proofs-v3 -name '*.test.mjs')` → 116 pass, 0 fail (new: `model/fixes2.test.mjs`,
20 tests; the content test now also checks every later exam / master try and the authors' other numbers).
`python3 tools/verify-logic.py` → "math and text untouched". `next build` not run (lead runs it).
**Browser:** WebKit 375×812 with `hasTouch` and real `touchscreen.tap` on chips, options, keypad keys and drawing parts;
one Chromium 1280×800 pass. Not tested: a real iPhone; the auto-opened help strip inside a *master* try (logic + unit
test only); a long given pushing the plan chips (fix-list 24).

**Counts:** A: 21 fixed, 1 not fixed. B: 28 fixed. fix-list 16–34, 37: 19 fixed, 1 partly (32); 35, 36 not done; 38 partly.

## Check 2a (grade 8 ch.1–3)
| # | Status | How |
|---|---|---|
| A1 | fixed | Help that opens by itself counts as a hint (`ProofBoard.mistake`, `Calc.check`, once per line), so a master try with it gets "עם רמז", never level 3. Test `A1`. Not re-run in the browser. |
| A2 | fixed | Calc joins the keypad's contract: the thumb zone is `data-kp-scope`, "בודקים" is `data-kp-ok` (✓ checks), Calc sends `mp:fb` (wrong → keypad stays, number selected), and with `html.kp-open` the thumb zone sits above the keypad. WebKit: feedback 334–399, field 409–465, "בודקים" 475–529, keypad top 541 (`after-A2-*`). |
| A3 | fixed | `model/pick.js pickStep`: the same wrong choice again changes nothing. Test + `after-A3-A14-double-tap-wrong`. |
| A4 | fixed | `Exam.jsx` renders the result before the wait screen; whether the try counts is frozen when it starts. Seen: "פתרתם את שאלת השולט · עם רמז…" (`after-A4-master-result-hint`). |
| A5 | fixed | The draft is one `<bdi dir="ltr">` ("△___ ≅ △___"); in a similarity proof "△___ ∼ △___". |
| A6 | fixed | `problem.js` "שוות". Test. |
| A7 | fixed | "איזה משפט?" accepts any theorem that proves the key line from the lines before it (`justifies`); the line's "why"/notebook use the reason picked (`row.by.adjacent` in u-a3). Test + `after-A7-plan-adjacent`. |
| A8 | fixed | gg-p6 has its own drawing: CO = OD drawn (true) but only AO = OB marked (`after-A8-q6-drawing`). |
| A9 | fixed | New row field `work`: the notebook shows "∢BDO = ∢A + ∢ACD, ∢CEO = ∢A + ∢ABE — הסכומים שווים" under every exterior-angle line of ch.3 (`after-A9-A10-master-notebook-full`). |
| A10 | fixed | New stage field `carry`: part ב shows "∢BDO = ∢CEO · סעיף א" and "∢DBO = ∢ECO · נתון: ∢ABE = ∢ACD" (muted, on the board and in the notebook). Test. |
| A11 | fixed | A shown step closes the help strip; the existing scroll lifts the newest step above the thumb (`after-A11-steps-shown`). |
| A12 | fixed | The "נתון" strip says "בנתון כתוב: AE = EB" itself (`after-A12-given-strip`). |
| A13 | fixed | A false line with a congruence in the given: "לא בדיוק: לפי סדר האותיות, AB מתאימה ל־FE."; tints no longer count as marks. Test. |
| A14 | fixed | `wrongText` may be per choice; gg-p1 and gg-p5 have their own sentences. |
| A15 | fixed | The pill lists the lesson's own reasons first, then the chapter's others (2 lines, "…" after) (`after-A15-A16-…`). |
| A16 | fixed | "נימוקים שכבר מכירים". |
| A17 | fixed | `המשפט "…" לא מתאים כאן. מה כתוב בנתון, ומה צריך להוכיח?` |
| A18 | fixed | "נכון! משתמשים ב**צ.ז.צ**." (statement, no question mark). |
| A19 | fixed | `.pv3-pin-in` solid white with a border. |
| A20 | not fixed | Not touched this round (cheap but not reproduced; the example strip was not re-checked). |
| A21 | fixed | U+2212 in the maths of ch.3, ch.5, g9 ch.4, ch.11 content (59 places, only inside strings). |
| A22 | fixed | Exam result: "עם עזרה ("הראו לי")…" for a proof or a calculation (`after-A22-exam-result`). |

## Check 2b (grade 8 ch.4–5, grade 9 ch.0–1)
| # | Status | How |
|---|---|---|
| B1 | fixed | "משולשים" builds ∼ when the proof writes a similarity (both kinds → two chips "≅ / ∼" after the 6th corner); new kind "יחס": tap 4 (or 6) sides in order, a side may repeat (`after-B1-*`, desktop `after-desktop-ratio`). |
| B2 | fixed | `tryOf(p, k)`: every later master try = new drawing + the author's other numbers (`variants` on ch.3 exam, ch.5 exam/master, g9 ch.4 and ch.11 exam/master). Content test checks every try; unit test checks new answers. Seen: new letters (`after-B2-master-try2`). |
| B3 | fixed | = A4. |
| B4 | fixed | `continueTarget(state, built, ch, now)`: never a locked / waiting master; a chapter with nothing to do today goes on to the next chapter ("ממשיכים · פרק 5"). Test + `after-B4-continue-next-chapter`. |
| B5 | fixed | משלימים: the first line asked is lifted when it is really under the chips (row bottom 556 < thumb 572). |
| B6 | fixed | A side offers bisector + median + altitude together (`after-B6-side-chips`). |
| B7 | fixed | Isosceles (and quadrilateral) chips moved to their own kind "צורה" (3 or 4 corners); "משולשים" never shows them (`after-B7-*`). |
| B8 | fixed | `model/pick.js choiceOrder`: stable shuffle per question (yes/no pairs keep their order); `answer` and per-choice `wrongText` keep authored indices; why-chips of the example shuffled too; two ch.5 yes/no pairs swapped. Right answer first now in ≤ 1/3 of the 3–4-choice questions per chapter. Test. |
| B9 | fixed | ≠ ≤ ≥ in the maths pattern (now `model/mathtext.js`). Test + `after-B9-not-equal`. |
| B10 | fixed | Shape cards read `gender: 'm'` (the field the g9 ch2/ch5/ch6 authors already use): "אם זה דלתון, אז…". |
| B11 | fixed | Kite card: one sufficient condition + `note` under it. |
| B12 | fixed | In לבד / exam the goal may be written by any reason of the chapter that proves it from what is known (KL = KM straight from the two equal angles); the proof then ends. Test + `after-B12-goal-shortcut`. |
| B13 | fixed | Card flag `oneColour` (G2, G3, G4, B1): the wording in one colour, no wrong אם/אז split. |
| B14 | fixed | d-p3: "…מקבילית (תלמדו עליה בהמשך) — לא דלתון." |
| B15 | fixed | In לבד / exam / master the pill shows only the plan the student picked, else the chapter list; ch.5 plan = ז.ז + the congruence theorems; ch.4 L2/L3 problems got `theorem` (`after-B15-…`). |
| B16 | fixed | משלימים pill = the problem's `theorem` first ("תיכון שהוא גם גובה" on v-c1). |
| B17 | fixed | `examTries`: every exam retry is a new drawing (+ new numbers where written). |
| B18 | fixed | Grade 9 boards fold finished stages (`after-B18-stage-folded`). |
| B19 | fixed | A chapter without own memory questions uses its cards' ones (`after-B19-*`). |
| B20 | fixed | Shown answer: "הנה הדרך המלאה למטה." (`after-B20-calc-shown`). |
| B21 | fixed | Kite master: E, F at 0.55, K at the middle of AC (`after-B21-*`); lookalike checks now run on every later try. |
| B22 | fixed | "נכון (בניסיון השני)." |
| B23 | fixed | Review exam E = [0, 3]. |
| B24 | fixed | "(הראש A)" joined by no-break spaces; calc steps without a reason use the full width, reason chip narrower. |
| B25 | fixed | A part's goal is one text block: the tag never stands alone. |
| B26 | fixed | A one-letter island at a sentence end keeps the word before it (no-break space). |
| B27 | fixed | Amber "נדחתה" tag on the old page strip. |
| B28 | fixed | "שתי צלעות לא שוות". |

## fix-list
| # | Status | How |
|---|---|---|
| 16 | fixed | = B1. |
| 17 | fixed | "מרשימה" has "חזרה לציור". |
| 18 | fixed | A number on a whole side with a point on it sits beside a thin line along the whole side. |
| 19 | fixed | Decimal point between digits stays in the island. |
| 20 | fixed | Wrong ratio / side in a similarity: its own sentence (corresponding sides by letter order). |
| 21, 22 | fixed | = B10, B19. |
| 23 | fixed | "בשני המשולשים" chip when the side / angle is in any two of the drawing's triangles. |
| 24 | fixed (not seen) | Plan phase scrolls the drawing above the chips when they cover it. |
| 25 | fixed | A shared corner: "A משותף לשני המשולשים, ולכן הוא מתאים לעצמו". |
| 26 | fixed | Chapter / lesson names are maths-aware in the course, the lesson bar and the sheet. |
| 27 | fixed | Proof and counter-example drawings write given values (`after-27-right30-values`). |
| 28 | fixed | `area('ABC')` / `area('DBCE', 'שטח הטרפז')`: measured, "S△ABC", "?" or "S = 5" inside the shape; ch.11 area answers have `of`, given areas are facts, the sim-area card example is "S△DEF = 9 · יחס השטחים" (`after-28-*`). |
| 29 | fixed | Two sides → "½" chips (both ways); one part → value chips from the problem's numbers; "מרשימה" never offers a line that cannot come yet. Test. |
| 30, 31 | fixed | `keyTheorems(chapter, R)` adds the theorem cards a chapter reuses; the exam pill adds the theorems its lines use. |
| 32 | partly | Calc steps: no reason → one column; reason chip narrower. Not re-checked on g9 ch2/ch3 screens. |
| 33 | fixed | ":" before a number joins the island. |
| 34 | fixed | Two sides / angles → "> " chips both ways. |
| 35 | not done | Content-level (coordinator: later). |
| 36 | not done | `askOf` already falls back to a general question. |
| 37 | fixed | Second parallel pair: two arrows. Test. |
| 38 | partly | ":" and "(הראש …)" fixed; other "(" breaks not looked at. |

## New schema fields (backward compatible)
`row.work` (notebook line under a claim) · `row.by: { <reason>: { why, work } }` · `stage.carry: [{ claim, from }]` ·
exam/master `variants: [{ fig, parts: { ב: {…} } }]` · Pick `wrongText: { <index>: '…' }`, `order: 'fixed'` · card
`oneColour`, shape card `gender`, `note` · term `area(p, label?)`.

## Re-check first
1. Pick shuffle everywhere (answer index semantics) and the goal shortcut ending a proof early (notebook with fewer lines).
2. Exam / master retries: a new drawing (and numbers) on every later try, the calc parts' new answers.
3. The keypad on calculations on a real iPhone (thumb zone above it, ✓ = "בודקים").
4. The pill / plan lists after `keyTheorems(chapter, R)` (more theorems listed for chapters that reuse cards).
