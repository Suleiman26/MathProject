# Circle (מעגל): improve2 audit, 2026-12-11 (second pass, as an 8th grader on a phone)

Walked every chapter, sub-tab and exercise type on the dev server (port 5313): phone = WebKit 375×812 with touch and
the site keypad, desktop = Chromium 1280×800. Screens: `before/` (as found this afternoon), `after/` (after this pass).
Round 1's audit (`design/improve/circle/audit.md`) was read first; its fixes were re-checked, not redone.

Checks run:
- node: 600–3,000 cases per generator (14 types in "הכל יחד" × 600+), answers, steps and checkers recomputed; new test
  file `src/topics/circle/circle.test.mjs` (6 tests).
- "label touches a line" check in the browser: 80 exercises per chapter, every text box in every drawing against the
  drawing's lines (with their rotation) and circles. Before: 20 hits in 6 places. After: 0.
- student run (keypad on phone, keyboard on desktop): 12 exercises per type, a typical wrong answer first (a tip must
  appear), odd input (fractions, empty box above π, "25π" vs 78.5), then the right answer to the end banner.

## Chapter 1: היכרות
- **Drawing bug:** in the quiz the drawing is turned (rot), but the letter O was always written up-left of the centre,
  so a turned sector or radius ran through the O (`before/phone-ch1-0.png`). Fixed: O goes on the side away from the
  drawn part.
- **Drawing bug:** "רדיוס וקוטר": "r = 14…20" was written across the circle line (`before/phone-ch1-1.png`). Fixed (centred).
- Fine: wrong pick → the definition of the picked name (round 1). The "מרכז" quiz drawing is only a slightly bigger dot:
  easy to miss (idea below).

## Chapter 2: רדיאנים
- א: **drawing bug:** for 2/3, 3/4, 5/6 of a turn the O sat on the second radius (`before/phone-ch2-1-0.png`, 7 hits).
  Fixed: O goes in the middle of the unshaded part (works for every angle; tested 30°–300°).
- ב "זווית ברדיאנים": **check error:** the answer typed as a fraction was rejected. L = 20, r = 8: typing "20/8" (exactly
  L/r) got "✗" and the tip "זווית ברדיאנים = אורך הקשת חלקי הרדיוס: 20/8", i.e. "write what you just wrote".
  Fixed: 2.5, 2,5 and 20/8 are all accepted; the keypad gets a "/" key for this box.
- ב: the drawing showed the arc but not its length; now "L = 15" stands beside the orange arc.
- ב "אורך קשת ברדיאנים": the angle label in the drawing was "π/3" with a slash (Sulaiman's rule #54). Now stacked.
  Also 180° was ~35% of these exercises (see "angle mix" below).
- ב, the idea itself: "לאורך מעגל שלם נכנסים קצת יותר מ-6 רדיוסים: בדיוק 2π" is only said. A 13-year-old has to take
  it on trust, and chapter 3 then builds on it ("בפרק הרדיאנים ראינו…"). **Built:** a small "lay radii around the
  circle" moment: tap "+ עוד קשת באורך r", numbered 1-radian slices appear, each arc marked r; the 7th does not fit
  (only ≈ 0.28r, the rest dashed past the start) → "6.28 radii = 2π, half a turn = π". The definition drawing also marks
  the arc "r", so "arc as long as the radius" is visible.
- ג "המר π/3 רדיאנים למעלות", step 1 shows "□/□ · 180": the π silently disappears. A student who just learnt
  "deg = rad · 180/π" does not see why. **Built:** a line above the boxes: "ה-π במונה וה-π במכנה מצטמצמים: π/3 · 180/π"
  with both π struck out in red.
- ג "מעלות → רדיאנים", step "פשט": for 60° the answer π/3 has to be typed as 1 over 3; students write π/3 and leave the
  box above π empty → it was an error. Now an empty box above π counts as 1 (and an empty denominator as 1 for 180° = π).
- ג table on phones: "מעלות" and "רדיאנים" spilled into the 0° column (`before/phone-ch2-3-full.png`). Fixed.
- ב info text on phones: a line started with the comma ", ולכן L = r · θ". Fixed (math + comma kept together).
- Dull: the same exercise came twice in a row 5–7% of the time in ג. Now never twice in a row.

## Chapter 3: היקף
- The rolling circle (round 1) works and stops cleanly at exactly πd (checked value 1000/1000, button turns to "↺ לגלגל
  שוב"). **Bug:** with the slider dragged to 999 the label already says "↺ לגלגל שוב", but pressing it only finished the
  last 0.1% instead of rolling again. Fixed (starts over from 0). Switching chapter mid-roll: no errors.
- The roll drawing had ~45 px of empty space above the wheel; trimmed.
- **Layout bug (phone):** "מציאת רדיוס מהיקף" step 1 broke "2πr =" into two lines ("2πr" over "=") (`before/phone-ch3-full.png`).
  Fixed: equation rows never break inside a piece.
- Confusing: the info box gives three paragraphs about π in words before the roll. The roll is the "aha"; reading
  order could be roll first, then the words (question for Sulaiman, not changed).

## Chapter 4: שטח
- **RTL bug:** the sector formula beside the question read "πr² · θ/360° = שטח גזרה" from the left, i.e. the math
  island was not isolated and its order flipped (`before/phone-ch4-2.png`). Fixed.
- **RTL bug:** "(π ≈ 3.14)" in the answer note broke into "(… ≈ π" + "3.14)". Fixed.
- Checker fine: 25π, 25 π, 25pi, 78.5, 78.54 all accepted for 25π; "25" alone → "שכחתם את π".
- Sector angles: 90° and 180° were 45% of sectors (round 1 noted it for the angle audit; still open). Fixed (angle mix).

## Chapter 5: קשת
- **Drawing didn't match the numbers:** "אורך קשת" says θ = 90° but the drawing had one radius and no angle
  (`before/phone-ch5-0.png`). Now the second radius and "90°" are drawn (light shading, so it still reads as an arc).
- **Angle mix (all arc exercises):** the generator picked an angle, then retried the radius until the arc was whole, so
  angles with many good radii won: **180° = 38%** of all arc exercises (3,000 runs), 30°/150° only 5% each. A student
  gets half circles again and again. Fixed with one helper (`pickAngleR`): every angle equally likely (now about 14% each),
  same rule in שטח גזרה, הכל יחד and רדיאנים.
- Sector perimeter: Enter in the first of the two boxes now checks too.

## Chapter 6: הכל יחד
- **Ugly number in a hint:** "מגזרה לרדיוס" with 150°: "הכפל ב-2.4:" (360 : 150). Now "הכפל ב-12:" (the denominator of
  5/12, the fraction EqBox shows), integer for every angle.
- **Drawing bug:** ring: "R = 11" was written across the outer circle, "r = 6" across the hole, and O on the hole's edge
  when the hole is small (`before/phone-ch6-2.png`). Fixed: R stands past the end of its radius, r above the hole when
  the hole is small, O inside the hole or just outside it.
- All 14 types: 0 wrong answers or steps in node.

## What a 13-year-old would still trip on (ideas, ranked by value)
1. (built) radian wrap: 2π radii in a turn. 2. (built) π cancelling. 3. (built) drawings that match the numbers.
4. Not built: "מגזרה לרדיוס": the hint line shows 120/360 · πr² = 3π, the equation tool then shows πr²/3 = 3π. One
   reduced step is skipped silently; could show "120/360 = 1/3" in the hint line.
5. Not built: "מרכז" in the quiz: draw it as a dot with a small ring so it reads as "marked".
6. Not built: interactive "why πr²" slices (round 1 idea; static drawing works).
