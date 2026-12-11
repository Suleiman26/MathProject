# משוואות מתקדמות (equations-advanced): audit, 2026-12-11

How it was checked: every generator run 2000× in node (`scratchpad/ea/gen-audit.mjs`, each answer plugged back into the
original equation, denominators checked, coefficients checked); chapters 1–3 (the "חדש" engine) by their own
`node --test src/topics/new/new.test.mjs` (3000 runs per generator, independent verify); every chapter opened at
375×812 (WebKit, touch) and 1280×800 (Chromium); steps solved in the page with right and wrong answers.

## Chapters 1–3 (חוק הפילוג / פירוק לגורמים / שברים אלגבריים): shared "חדש" engine
- Math: 175 tests, 0 failures (3000 cases per generator, each with its own verify). No errors found.
- Lessons: explanation → worked examples → common mistake, as Sulaiman likes. Fine on phone and desktop.
- Small: the formula `(a + b)(c + d) = ac + ad + bc + bd` wraps onto 2 lines at 375px (shared engine, not changed here).

## Chapter 4 — לינארית עם מכנה
- BUG: level "נעלם במכנה", form a/(x + p) + b = c: when p = 0 the equation showed **"x + 0"** in the denominator
  (4.5% of those questions).
- Typed common denominator for level 3 refused the real minus sign "−" (only "-" passed).
- Otherwise correct: 2000 per level, rejected solutions (x = −p) really zero the denominator, the domain step works.

## Chapter 5 — ריבועית עם מכנה
- BUG: levels 1 and 3 could never be reached (state fixed at level 2, no level buttons since the original HTML).
  Level 1 (x + a/x = b) is the natural first step; level 3 (two fractions, brackets step) is the real grade-9 challenge.
- BUG (hidden level 3): 12% of equations had a **double root** (x₁ = x₂) while the page asks for two different
  solutions.
- Level-3 common denominator refused "−" and spaces inside the brackets.

## Chapter 6 — כפל מקוצר
- BUG: sub-tabs ד/ה, linear level: 21% of equations showed **"(x + 0)²"**.
- BUG: the expanded-equation input's grey placeholder **showed the answer**, with a typo: "−6xx + 9 = 12".
- CONFUSING: ד (solve with factoring), linear: step 2 and step 3 checked the *same* answer — the student typed the
  same line twice. Step 2 also refused the natural first form ((x+3) + (x+1))((x+3) − (x+1)).
- CONFUSING: ה (solve with expanding), linear: step 3 and step 4 also asked for the same equation twice, and the real
  skill (expand each square, then mind the minus before the second bracket) was never asked step by step.
- No help when the student forgets that the minus flips every sign of the second square (the classic mistake).
- Dull: the factor/expand generators have only 12 different questions at easy and hard (b = 2…5).

## Chapter 7 — הכל יחד
- BUG: levels 1 and 3 could never be reached (no level buttons). The subtitle promises "גורם משותף", which only
  level 3 has.
- BUG: the hint at step 2 said **"כפול כל איבר ב-undefined"** (level 2 has no number denominator); at step 1 it
  called (x + a)(x − a) "a square"; level-1 hints still said "גרור" (dragging, gone since EqBox).
- BUG (hidden level 3): the common-factor card showed the text **"x²"** literally and "x² + -5x"; its first
  step was a passive "הבנתי" card, and the next step showed the full answer in a hint box before the student typed it.
- WORDING: "פרק לפי נוסחאות כפל מקוצר" where the student must **expand** (פתח), not factor.
- Dull: level 2 had only 11 fixed equations.
- BUG (found while solving as a student): the typed steps were checked at two points with 2% slack, so a wrong
  expansion passed — e.g. for (x − 4)²/x = −25 the line **x² + 16 = −25x** (middle term forgotten) was accepted, and
  so was an identity like x² − 1 = x² − 1. A correct line with "−x" or "x(x + 1)" could be refused for a negative x.
- BUG (hidden level 1): a negative number showed as "− -6" ((x − 3)²/2 − -9 = …).
- Level 3, common-factor row: "x · (x + ?) = 0" was laid out right-to-left (the "= 0" came first).

## Found while testing (all chapters)
- ch.4 level 1 showed "x/3 +0 = 4" when b = 0, and numbers with a hyphen ("-3") instead of a minus sign; ch.5 showed
  "x + -6/x". ch.5 level 2 refused "x − 2" typed with a real minus sign.
- ch.6: the step titles "(x + 4)² דומה ל…?" were mirrored to "²(x + 4)" by the Hebrew text direction.

## Ideas, ranked by value for the student
1. Make every level of ch.5 and ch.7 reachable, with one clear skeleton per level (× the common denominator →
   expand with the formulas → arrange in EqBox → finish). Built.
2. Fix every display/answer-leak bug above. Built.
3. ch.6 ד/ה: turn the duplicated steps into the real method (identify a and b → substitute; expand each square →
   mind the minus), with a smart message for the "minus before the bracket" mistake. Built.
4. Right hints per level and step in ch.7 (math shown left-to-right). Built.
5. More variety: ch.7 level 2 generated instead of 11 fixed cases; ch.6 b = 2…9. Built.
6. Not built: a visual "area model" for (a + b)² (would fit chapter 1, which is the shared engine); a graph of the
   two sides showing why the excluded value is "a hole" (nice, but heavy for the value); asking for the domain in
   ch.5 like ch.4 does (changes Sulaiman's method — question for him).
