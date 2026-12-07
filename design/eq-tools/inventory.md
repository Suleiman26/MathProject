# Equation-solving tools on the site: inventory (2026-12-06)

This inventory only reads the code. Nothing was changed.
Each screenshot was taken on a local dev server at 375×812 (Playwright Chromium, 2x). Before each one, the earlier steps were answered.
Exception: shots 10, 16 and 17 jumped to the step by setting the component's state directly. The equation shown is still the real generated one.

"Own code" means the place copies the look or idea of another tool, with its own separate code.
Chapter names are the exact button texts. Open a chapter with `/topics/<slug>?ch=<text>`. Sub-tabs use `&sub=a › b`.

## Summary: 20 implementations in 8 kinds

| # | Kind | Tool (plain name) | How it works for the student | Code | Screenshot |
|---|---|---|---|---|---|
| 1 | A. Op box over both sides | **Original op box** (Sulaiman) | Pick + − × ÷ and a number (or "x" for ±kx). The box sits over both sides and a faint preview of the step appears. ✓ applies it to both sides. Tap like terms, then "פשט". The steps list builds below. The canceled pair goes away by itself. | `equation-solver/Topic.jsx` OpBox :181, doOperate :43, PreviewSide :165, App :200 | 01-equation-solver-opbox.png |
| 2 | A | Rearrange op box (y, x, number) | Looks like #1 but own code. "פשט" joins everything on each side (no tapping). No preview. Has a steps list. Ends at y = mx + b, then m and b boxes. | `linear-function/Topic.jsx` RqOpBox :385, ChapterRearrangeIdEq :1193 | 02-linear-function-rearrange-opbox.png |
| 3 | A | Proportion op box | Looks like #1 but own code. The student first writes the proportion in 4 boxes, then "הכפלה בהצלבה" (or "flip the fractions"). Then op boxes with a whole-side "פשט". No steps list. | `ratio-percent/Topic.jsx` PqOpBox :122 (Ch2 :790, Ch4 :976, Ch5 :1182) | 03-ratio-percent-opbox.png |
| 4 | A | Triangle op box (+ typed equation first) | Step 1: type the equation (`x+119=180`). It is checked against one fixed linear form (`checkLinearEquation` :62). Step 2: op boxes like #1 but own code. No auto-cancel, no steps list, whole-side "פשט". **Variant:** an optional "כותבים משוואה" panel (board #135/136). It checks the typed equation by value with `eq-tool.js` checkAngleEquation :59, then uses the same op boxes. | `triangles/Topic.jsx` SlvOpBox :121, Ch1 :544, ChRightExercise :719, IsoBasicsExercise :1135, AngleEqTool :1433, ChEquilateral :1794 | 04-triangles-opbox.png, 21-triangles-optional-equation-tool.png |
| 5 | A | Angle-relations op box (+ typed equation first) | Type the equation (checkLinearEquation :51, own copy). Then op boxes like #1 but own code (`eqs-` classes). Whole-side "פשט". No steps list. | `angles-parallel/Topic.jsx` EqSolverBox :254, RelationEquation :406, Ch6Equation :477 | 05-angles-parallel-opbox.png |
| 6 | B. One operation row + steps list | **Operation row** (qs-op) | One row: "איזו פעולה עושים על שני האגפים?", ± × ÷, a number box and a term-type chip (number / x / x²), then "החל על שני האגפים". Every step is kept as a line with "↓ what we did". Tap like terms, then "פשט". Has "↶ צעד אחורה" and "⇄ החלפת אגפים". | `quadratic-solver/Topic.jsx` Phase1 :141 (used by Practice :801) | 06-quadratic-solver-op-row.png |
| 7 | B | Pythagoras: squares, then op row, then root | Looks like #6 but own code (same qs- classes). 1) type each square in boxes. 2) op row with x² / number chips until x² = number. 3) type x (must be positive). | `pythagoras/Topic.jsx` Step4 :526 | 07-pythagoras-isolate-x2.png |
| 8 | B | Inequality op row | Looks like #6 but own code (`iq-`). ×/÷ is shown written out first, then "פשט ⟵". Dividing by a negative flips the sign and shows a note. Tap to simplify. No undo. Ends with confirming the answer. | `inequalities/Topic.jsx` IeqSolver :214 | 08-inequalities-op-row.png |
| 9 | C. Drag terms across "=" | Intersection drag | Drag a term chip to the other side and its sign flips. Tap like terms, then "פשט". Then type x after "divide by…" (or choose "no solution / infinitely many"). In quadratic mode the goal is "… = 0". | `intersection/Topic.jsx` DragEqSolver :115 | 09-intersection-drag-across.png |
| 10 | C | Equations-advanced drag | Same idea as #9 but own code, written **4 separate times in one file**: Section1 inline :452, Section2 inline :830, DragStep :1689, TermDragStep2 :2393. Mouse events only. Phones work through the finger-to-mouse shim in `src/lib/mp-runtime.js` :637. | `equations-advanced/Topic.jsx` | 10-equations-advanced-drag-across.png |
| 11 | C | Point-slope: substitute, then drag one chip | Type y₁, m, x₁ into y − y₁ = m(x − x₁). Then drag the one marked number to the green side to get y = mx + b. | `linear-function/Topic.jsx` PointSlopeEditor :964 | 12-linear-function-point-slope-drag.png |
| 12 | D. Free-typed lines | **Write the story's equation, then solve it line by line** | Type the equation of the story. It is checked by value with a safe parser, so any correct form is accepted. Then type each next line. Each line is accepted if it is still linear with the same root, until "x = number". Optional. A motion table comes first when relevant. | `new/WordWork.jsx` EquationPad :21, SolvePad :48. Logic `new/work.js` checkEquation :39, checkSolveStep :85 | 13-word-problems-write-and-solve-lines.png |
| 13 | D | Equations-advanced typed steps | Type each intermediate equation (after × common denominator, after expanding…). Section5 checks equivalence (clean / numeric). SimplifyStep :1627 and Sections 1–3 compare to a fixed target. Own code. | `equations-advanced/Topic.jsx` Section5 :2558 (submitStep :2700), SimplifyStep :1627 | 11-equations-advanced-typed-steps.png |
| 14 | E. Write the equation with "?" | Quadrilaterals | Type an equation with `?` for the unknown (`88=11*?`). Then type the final answer (no solving tool). | `quadrilaterals/Topic.jsx` EquationSideQuestion :483, checkEquation :31 | 14-quadrilaterals-write-equation-with-q.png |
| 15 | E | Similar triangles | Same idea as #14 but own code. Find the ratio, then type a proportion with `?`, then type the side. | `similar-triangles/Topic.jsx` EquationStep :209, checkEquation :49 | 15-similar-triangles-write-proportion-with-q.png |
| 16 | F. Fill-in step boxes | Quadratic special cases | Guided boxes: `x · ( _x + _ ) = 0`, then `x₂ = _`. Or `x² = _`, then `x = ± _`. | `quadratic-solver/Topic.jsx` SolveCommonFactor :492, SolveNoB :543 | 16-quadratic-solver-fill-in-steps.png |
| 17 | F | Circle step cards | Per task: "שלב 1 — כתוב משוואה: 2πr = _ π", "שלב 2 — פתור: r = _". Also "חלק ב-π", "הוצא שורש" and similar. | `circle/Topic.jsx` Ch2 :199, Ch4 :398, Ch5 :594 + genCh5More :510 | 19-circle-fill-in-steps.png |
| 18 | G. Formula template | Quadratic-formula template | Chips show a, b, c. Type each into the formula's slots. The computer then shows Δ, √Δ and x₁, x₂ step by step. | `quadratic-solver/Topic.jsx` FormulaTemplate :584 | 17-quadratic-solver-formula-template.png |
| 19 | G | Parabola roots template | Looks like #18 but own code (`pp-`). Type a, b, c, fill the formula slots, choose how many solutions, then type the roots (RootsAnswer, `practice-ui.jsx` :100). | `parabola-practice/Topic.jsx` QuadSolver :564 | 18-parabola-practice-formula-template.png |
| 20 | H. Inequality wizard | Quadratic inequality | Algebra: type the roots, pick the shape, mark the range on a sketch, write it. Graph: mark, then write. | `new/QuadWork.jsx` :106, logic `new/quad-work.js` | 20-inequalities-quadratic-wizard.png |

**Simple rule:** kinds A and B are the real "solve the equation step by step" tools. Together they are 8 separate pieces of code: 5 op-box copies and 3 operation-row copies.

## Where each tool is used (exact chapter buttons)

| # | Topic (slug) | Chapter → sub-tab path |
|---|---|---|
| 1 | equation-solver | `4. פתרון משוואות` › `תרגול` |
| 2 | linear-function | `8. סידור וזיהוי` |
| 3 | ratio-percent | `2. פרופורציה` › `א. פרופורציה`; `2. פרופורציה` › `ב. יישום של פרופורציה - אחוזים`; `3. עלייה/ירידה` |
| 4 | triangles | `1. זוויות`; `3. משולשים מיוחדים` › `ישר זווית` › `שטח המשולש` (only the random "equation" task) and › `משפט פיתגורס`; `3. משולשים מיוחדים` › `שווה שוקיים` › `הגדרות ותכונות` › `זווית חסרה`; `3. משולשים מיוחדים` › `שווה צלעות`; **variant (AngleEqTool, optional):** `3. משולשים מיוחדים` › `שווה שוקיים` › `הגובה לבסיס` › `זווית גובה-שוק` and › `זווית בסיס ממחצית` |
| 5 | angles-parallel | `1. קודקודיות`, `2. צמודות`, `3. מתחלפות`, `4. מתאימות`, `5. חד-צדדיות` › each `ג. משוואה`; `6. הכל יחד` › `מציאת זווית עם נעלם` |
| 6 | quadratic-solver | `2. גורם משותף`, `3. בידוד x²`, `4. נוסחת השורשים`, `5. סיכום ותרגול` › `תרגול` (step 1 "סדר את המשוואה" of every exercise; practice unlocks after "הבנתי") |
| 7 | pythagoras | `פרק 1 — משולשים`, `פרק 2 — יישום` (step 4 "חישוב ופתרון") |
| 8 | inequalities | `1. אי-שוויון פשוט`; `3. מערכת אי-שוויונות` (twice per exercise) |
| 9 | intersection | `1. ישר–ישר` (linear); `2. ישר–פרבולה` (quadratic mode: to "… = 0") |
| 10 | equations-advanced | `4 — לינארית עם מכנה`; `5 — ריבועית עם מכנה`; `6 — כפל מקוצר` › `ד — פתרון עם פירוק` and `ה — פתרון עם פיתוח` (level `לינארית`); `7 — הכל יחד` |
| 11 | linear-function | `9. ישר מ-m ונקודה`; `10. ישר מ-2 נקודות` |
| 12 | equation-solver | `5. שאלות מילוליות` › `תרגול` ("כותבים משוואה" chip; "בונים טבלת עזר" on motion stories). Not in quadratic-solver `6. שאלות מילוליות` (those stories have no `work`). |
| 13 | equations-advanced | `4 — לינארית עם מכנה`, `5 — ריבועית עם מכנה` (type both sides after × the common denominator); `6 — כפל מקוצר` › `ד…`/`ה…` (type the expanded equation); `7 — הכל יחד` (typed lines, equivalence check) |
| 14 | quadrilaterals | `2. מלבן` › `צלע`; `4. מקבילית` › `צלע`; `5. טרפז` › `כללי` › `בסיס שני`; `5. טרפז` › `ישר זווית` › `בסיס שני` |
| 15 | similar-triangles | `2. יחס דמיון וצלע חסרה` › `סוג ב׳ — צלע חסרה`; `3. דמיון בתוך צורות` › `מקרה א׳ — קו מקביל` |
| 16 | quadratic-solver | `2. גורם משותף`, `3. בידוד x²`, `5. סיכום ותרגול` (step 3–4, after steps 1–2) |
| 17 | circle | `3. היקף` (random task "מציאת רדיוס מהיקף"); `5. קשת` (angle / radius from an arc); `6. הכל יחד` (radius / diameter from area or circumference, angle / radius from an arc) |
| 18 | quadratic-solver | `4. נוסחת השורשים`, `5. סיכום ותרגול` |
| 19 | parabola-practice | `8. שורשים`, `11. חקירה מלאה` |
| 20 | inequalities | `4. אי-שוויון ריבועי` › `תרגול` |

## Not counted (checked)
- systems (מערכת משוואות), statistics and two-parabolas (`intersection › 3. פרבולה–פרבולה`) are "חדש" engine chapters. The student types only final answers and can reveal the worked steps.
- Plain coefficient boxes: quadratic-solver step 2 (a, b, c) and intersection ch2 "זהה מקדמים".
- Static worked examples: EqLesson, the quadratic-solver lessons, the quadrilaterals examples, the circle π examples.
- Not equation solving: directed-numbers, powers-roots, solids3d, proofs.
- Dead code: `IeqTermPill` (inequalities :102), `Phase3` / `StepItem` (quadratic-solver :313–404), equations-advanced `Section4` (no tab).

## Notes found on the way
- The equations-advanced drag (#10) is mouse-only code. It works on phones only because of the runtime finger shim (`MOUSE_DRAG_PAGES`).
- Kind C ("move the term across, its sign flips") teaches a different method from the one EqLesson teaches ("the same operation on both sides"). Kinds A and B follow EqLesson.
- Checking the typed equation is done 5 different ways: fixed-form `checkLinearEquation` in triangles and in angles-parallel, value-based `eq-tool.js`, value-based `new/work.js`, and `?`-substitution `checkEquation` in quadrilaterals and in similar-triangles.
