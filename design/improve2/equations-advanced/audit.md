# משוואות מתקדמות (equations-advanced): round 2 audit, 2026-12-11

Round 1 audit: `design/improve/equations-advanced/audit.md` (not repeated here). This pass re-checks everything,
including what round 1 and board #159/#163–#167 built, and walks the topic as an 8th/9th grader on a phone.

How it was checked
- Every generator 2000× in node (each answer put back into the original equation, denominators, coefficients,
  duplicates); chapters 1–3 by `node --test src/topics/new/new.test.mjs` (172 tests, 3000 runs per generator).
- Every chapter opened at 375×812 (WebKit, touch, the site keypad) and 1280×800 (Chromium), screenshots looked at.
- End to end, right and wrong answers, every level: ch4 + ch5 (3 levels × 3 desktop, × 2 phone), ch6 ד/ה (3),
  ch7 (3 levels × 3 desktop, × 2 phone): all finish, no page errors (baseline before any change).
- Phone walks with the site keypad (tap the box, type with the keys, ✓ on the keypad) for ch5 levels 1 and 3.
- Checkers probed in node with natural student forms ("3+x", "(x−5)(x−5)", a real "−").

## Chapters 1–3 (חוק הפילוג / פירוק לגורמים / שברים אלגבריים: the shared "חדש" engine)
- Math: 172 tests pass, 0 failures. No errors found in the lessons, the arrows (#159) or the sub-chapters (#163/#166).
- Student view: clear (explanation → example → practice). The phone layout is good.
- Gap (question for Sulaiman, not changed): ch3 "צמצום אחרי פירוק" asks to factor x² − 49 as a difference of squares,
  but since #166 that factoring is only practised in ch6 (after ch3). The hint gives the formula, so it is solvable.

## Chapter 4 — לינארית עם מכנה
Bugs
- PHONE: the explanation panel (board #164, the LCD arrows example) is folded behind "עוד" on phones, so the student
  does not see the example; the "·3" chip of the arrows floats over the fade, next to the "עוד" button (looks broken).
  (`before-ch4-explain-folded-phone.png`)
Check errors
- The common denominator "3+x" (for x + 3) is refused; only "x+3" passes (also in ch5 level 2).
Confusing
- Level 3, LCD step: the note "הביטוי מכיל x" does not say anything a student can use.
- Wrong domain: "✗ לא נכון. מה מאפס את המכנה?" The typical mistake is the sign (x ≠ 3 for x + 3); the message
  does not show why.
- Wrong LCD at levels 1–2: "✗ לא נכון — נסה שוב" (there is only one denominator; nothing says so).
Ideas (value order): keep the example open on phones; say why a domain answer is wrong (put it in: x + 3 = 6, not 0);
accept any order of x + 3; a clearer LCD note.

## Chapter 5 — ריבועית עם מכנה
Bugs
- PHONE, level 3, step 2 (the bracket form): the three answer boxes are ~190 px wide on a phone, so the line
  "?·(x + 2) + ?·(x − 2) = ?·(x − 2)(x + 2)" breaks into three ragged lines with a "·(x − 2)" alone at the start
  of a line. Hard to read. (`before-ch5-lv3-brackets-phone.png`)
- PHONE: the explanation (board #165: algebraic LCD + domain) is folded behind "עוד".
- Every box turns red when one value is wrong ("✗ אחד הערכים שגוי — נסה שוב"): the student cannot see which.
Math / method gap
- The explanation (board #165) says "בסוף בודקים כל פתרון: פתרון שמאפס מכנה נפסל", but no equation in the chapter
  ever has such a solution (2000 runs per level: 0), and there is no step that checks the solutions. The idea the
  chapter is about is never practised. (Dead code: "אחד הפתרונות מאפס מכנה — פסול!" can never show.)
Check errors
- LCD at level 2: "2+x" refused (as ch4). Level 3: "(−2+x)(x+1)" refused.
Confusing
- "תנאי: x ∉ {2, -3}" — set notation and a hyphen for minus; the explanation above it says "x ≠ 0 וגם x ≠ 1".
- "הביטוי מכיל x" (level 3 LCD note), as in ch4.
- Wrong coefficients / solutions: "✗ אחד המקדמים שגוי" / "✗ לא נכון — נסה שוב", no reason. Typical mistakes: the
  sign of b or c (x² − 4x + 3 → b = 4), and the solutions with the wrong sign.
- The solved banner "x₁=-3, x₂=2" uses a hyphen.
Dull: level 1 has only 52 different equations (fine for its size).
Ideas (value order): 1) a final "בדיקה" step: is each solution in the domain? plus a new level-2 kind where one
solution IS rejected ((x² − 5x)/(x − 3) = −6/(x − 3) → x = 3 נפסל, x = 2); 2) the bracket row laid out for phones;
3) mark the wrong box and say why (sign); 4) "תחום הגדרה: x ≠ 2, x ≠ −3"; 5) keep the explanation open on phones.

## Chapter 6 — כפל מקוצר
Check errors
- א (factoring), step 3: (x − 5)(x − 5) is refused for x² − 10x + 25, but it is a correct factorisation.
- A real minus "−" in (x−5)² is refused (only "-").
Confusing
- א, step 2: for (x − 5)² a student who types b = −5 gets "✗ b לא נכון: מה בריבוע נותן את המספר?" — but (−5)² is 25,
  so the message contradicts what they did. The real point: the minus is already in the formula a − b.
- א/ב, step 1 (which formula): a wrong pick only says "✗ לא נכון — נסה שוב"; nothing about what to look at (how
  many terms, the sign of the middle term).
- ב (expanding): a wrong expansion only says "בדוק את הפיתוח שוב". The classic mistakes ((x + 3)² = x² + 9; the
  middle term without the 2; (2x)² = 2x²; the sign of b² in a square) get no help.
- ד (solve with factoring), quadratic: step 2 jumps straight to "פרק לגורמים וכתוב את המשוואה" with no help, while
  the linear version (round 1) first asks for a and b and shows the substitution. Step 3 never says that a product
  is 0 when one factor is 0.
- Worked example א, step 2 on a phone: "a = x (כי x² = a²), b = 5 (כי 25 = 5²). בדיקה: …" breaks badly between
  lines; "(כי x² = a²)" is written backwards (a² = x²).
- The formula chips use a hyphen: "(a-b)² = a² - 2ab + b²".
Ideas (value order): smart wrong-answer messages (formula pick, b sign, the classic expansion mistakes); accept
(x − 5)(x − 5); ד-quadratic: a/b step + substitution like the linear one, and the zero-product line; a cleaner example.

## Chapter 7 — הכל יחד
Confusing
- The level button "x במכנה" reads in Hebrew order as "במכנה x" (it starts with a Latin letter); ch5 calls the same
  thing "מכנה x".
- Typed steps (expanding): a wrong line only says "✗ לא נכון — בדוק את החישוב ונסה שוב". The most common mistake,
  (x + a)² = x² + a², gets no hint, though round 1's exact check now catches it.
- The solved banner uses a hyphen for negative numbers.
Ideas: name the missing middle term / the wrong sign in the typed step; label "מכנה x".

## All chapters
- Numbers in banners and conditions use "-" instead of "−" (ch5, ch6, ch7).
- The phone fold ("עוד") hides the two explanations Sulaiman asked for on the board (#164, #165).

## What I would build, ranked by value to the student
1. ch5: domain check of every solution + equations where one solution is rejected (the chapter's main idea).
2. ch5 level 3: the bracket step laid out for phones, the wrong box marked, a sign hint.
3. ch4/ch5: the explanation stays open on phones.
4. ch6: smart messages for the formula pick, b's sign and the classic expansion mistakes; accept (x − 5)(x − 5).
5. ch6 ד-quadratic: a/b step + substitution (like the linear one) and the zero-product line.
6. ch7: say which expansion mistake was made; the level label.
7. ch4/ch5: say why a domain / LCD / coefficient / solution answer is wrong; accept "3+x".
8. Real minus signs in banners and conditions; the example in ch6 א.
Not now: an area model for (a + b)² (ch1, shared engine); graphs showing the "hole" of a rejected value (heavy).

## Built in this round (2026-12-11)
- ch4/ch5: the two explanations stay open on phones (`data-mp-nofold`, a new opt-out in `src/lib/mp-runtime.js`).
  `after-ch4-explain-phone.png`, `after-ch5-explain-phone.png`.
- ch5: a last step "בדיקה: האם כל פתרון בתחום ההגדרה?" (מתקבל / נפסל per solution) on every equation, and 40% of
  level 2 is a new kind (x² + sx)/(x + p) = t/(x + p) where one solution is rejected. `after-ch5-domain-check-phone.png`,
  `after-ch5-rejected-solved-phone.png`.
- ch5 level 3: the bracket row keeps "box·(bracket)" together (two clean lines on a phone), only the wrong box turns red,
  and the message says why (sign / swapped / right side). `after-ch5-lv3-brackets-phone.png`.
- ch5: "תחום הגדרה: x ≠ …" under the equation; wrong coefficients and solutions get a reason; only the wrong box is red.
- ch4: the domain message puts the typed x into the denominator ("x + 3 = 6, לא 0"); smallest-LCD message.
- Checks by value: "3+x", "(−2+x)(x+1)", "(x − 5)(x − 5)", "(5 + x)²", a real "−", "+4" all count.
- ch6: smart messages for the formula pick (א, ב, ד), b's sign, a/b squares, and the expansion mistakes (missing middle
  term, missing 2, (2x)², b² sign, middle sign, a middle term in (a + b)(a − b)); ד-quadratic: a guiding line, a
  concrete a/b hint, the zero-product line, sign hint on the solutions. Worked example fixed.
- ch7: level button "מכנה x"; the typed step names a missing middle term of (x + a)²; sign hint on the solutions.
- Real minus signs in the banners and equation numbers of ch5, ch6, ch7.
- Tests: `src/topics/equations-advanced/logic.test.mjs` (6 tests, 3000 runs per level).
