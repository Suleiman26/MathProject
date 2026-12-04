# Proofs v3 — fix round 3 (2026-12-04)

Answers `check-3-g9b.md` (g9 ch.2–4, "b"), `check-3-g9c.md` (g9 ch.5, 6, 11, "c"), `check-3-g9d.md` (g9 ch.7–10 + course,
"d") and `fix-list.md` items 32, 35, 38, 40–45. Based on `main` @ db75407. Content fixes were done by three Opus helpers (one
per report, their own files only); the engine, rules, tests and the browser re-check by the lead of this round.
Shots: `fix3-shots/` (`before-*` = the checkers' shots, `after-*` = this round; logs `log-recheck-*.txt`).

**Tests:** `node --test $(find src/topics/proofs-v3 -name '*.test.mjs')` → 154 pass, 0 fail (new: `model/fixes3.test.mjs`,
19 tests; the content test now also checks that every val / gt / half / ∥ / ⊥ term of a לבד / exam / master line can be
tapped, that every value line's number is among its value chips, per-part `dir`, and `alsoPlans`; a new
`pgram-diags` rule test). `python3 tools/verify-logic.py` → "math and text untouched". `next build` not run.
**Browser:** `next dev -p 3089`, Playwright WebKit 375×812 `hasTouch` with `touchscreen.tap` on chips, drawing parts and the
site keypad keys; one Chromium 1280×800 pass (ch.8 exam, the new ch.5 exam). Not re-run in the browser: every chapter end
to end (only the repro flows below), a real iPhone, the turned / larger ch.4 retries, ch.11 master, the shape-card sheet.

**Counts:** b: 22 findings → 21 fixed, 1 partly (#10). c: 27 → 25 fixed, 2 partly (P5, U6). d: 23 → 21 fixed, 2 partly
(#23, #19). fix-list: 35, 40, 42, 43, 44, 45 fixed; 32, 38 partly; 41 not added (see below).

## Engine changes (shared, riskiest first)
1. **Other honest routes in לבד / exam** (`problem.js freeClaim`): a TRUE line that any reason of the chapter proves from
   what is known is accepted as the student's own extra line ("AB = AC · צלעות מתאימות"); a stage's goal may be written
   by any chapter reason (stages now close on their goal, `stageClosed`); the given lines a shortcut leans on are written
   for the student, muted (`autoLines`), so the notebook never skips a given. Tests b#3, c#M5, c#M1c.
2. **"איזה משפט?"** (`planAccepts`): accepts the key theorem, every reason any line uses, and `alsoPlans`; the feedback
   names what the chosen theorem gives and what closes the proof. The choice list always keeps a wrong option, tops up
   with the chapter's angle / parallel cards (also reused ones) before a later lesson's theorem.
3. **Ticks only from what is shown** (`marksFor`): a group never merges with another before the line that makes them
   equal (fix-list 42 / d#12); a given "½" joins the tick group of the two halves it equals (d#11).
4. **Tap input:** two sides → "= / ∥ / ⊥" chips when the proof has such a line; two right angles keep "= 90°"; a tapped
   part's own value is always among its value chips (angle chips padded so the right one is never alone); the chooser
   opens for a tap inside two corners' openings or near two wedges at one corner (`hit.js`); no auto-scroll while a
   line is built, and choosing a tap kind brings the whole drawing between the pinned צ״ל and the thumb zone.
5. **Rule** `pgram-diags` also proves AC = BD from a half of one diagonal known equal to a half of the other (d#8).

## Check 3 b (grade 9 ch.2–4)
| # | Status | How |
|---|---|---|
| 1 | fixed | `valueChipsOf`: the asked part's own value first, topped up to 3, stable shuffle. Seen: "∢KNM = 75° / 45° / 30°" (`after-b1-value-chips-KNM`). Content test on every try. |
| 2 | fixed | sa-a2 `angles:['QPS']`, ch3 master `angles:['LKM']` (every try); content test covers val/gt/half terms. Seen: tap gives "∢QPS = …" (`after-b2-tap-QPS`). |
| 3 | fixed | Extra lines + stage-goal shortcut. Seen: "AB = AC" by צלעות מתאימות, then "△ABC שווה שוקיים (הראש A)" by הגדרה, notebook complete (`after-b3-*`). |
| 4 | fixed | `planAccepts`; ch3 as-a1 accepts זווית חיצונית. Test. |
| 5 | fixed | Counter-example A [-1, 5.5] (AB ≈ 6.3, AC ≈ 9.7). |
| 6 | fixed | `work` on every val / gt row of ch3 (lessons, exam, master, variants) and ch4 exam/master value rows; the notebook prints it on its own row under the line (`after-b6-as-a1-notebook`). |
| 7 | fixed | ch3 exam 40/30 → 35/30 → 45/15; master 60/40 → 70/30 → 75/45 (each its own drawing, work, ask). |
| 8 | fixed | sa-c2 chip "∢ADB > ∢ABD"; five more true "wrong" chips found and replaced. |
| 9 | fixed | ch4 L1 plan: "סכום זוויות במשולש", "זוויות צמודות" join the pool; the lesson-2 converse no longer appears. Test. |
| 10 | partly | Hit test opens "איזו?" for two corners (unit test); retries drawn larger (box fill 1.45–1.8). Not re-tapped in the browser. |
| 11 | fixed | iso-shape: 4 memory questions (m-iso9-1…4). |
| 12 | fixed | Own sentence for a wrong apex. Test. |
| 13 | fixed | `wrongText` on a9-p2, c9-p2, sa-p2, as-p2, r-p2, v-p2. |
| 14 | fixed | Calc: when the keypad opens, the drawing is lifted under the top bar. Seen: whole drawing + "?" above the field (`after-c-U7-keypad-open-drawing`). |
| 15 | fixed | r-p2 / v-p2 counter-examples marked (∢A = 30°, lengths). |
| 16 | fixed | Folded stage: title · goal, goal muted, never repeated when the title already says it. |
| 17 | fixed | `ask` on every key row of the ch3 exam and master. |
| 18 | fixed | as-ex why reworded. |
| 19 | fixed | sa-a3 PR = 8 (51° vs 29°). |
| 20 | fixed | m-r30-4 "כן" first. |
| 21 | fixed | = 4 (drawing comes under the pin when a tap kind is chosen). |
| 22 | fixed | Banner: "כל שאלה **על צורה** מתחילה ב…". |

## Check 3 c (grade 9 ch.5, 6, 11)
| # | Status | How |
|---|---|---|
| B1 | fixed | No scroll while building; drawing placed under the pin on "צורה". Seen: A, E, C, F tapped with scrollY unchanged (225 → 225), chips "AECF מקבילית…" (`after-c-B1-shape-AECF`). |
| B2 | fixed | Calc answer box: a tap puts the caret at the end (a selected number stays selected). Seen: "122" → tap → caret 3 → ⌫⌫⌫ → "" → 58 (`after-c-B2-keypad-caret`). Scoped to the proofs box; `Keypad.jsx` untouched. |
| B3 | fixed | Chooser for near wedges / corners (test); i-a2 redrawn wide; ch11 master replaced (no bow-tie). |
| B4 | fixed | Stage titles through MathText (tag, fold, notebook). |
| B5 | fixed | New ch5 exam with variants 20/12 → 22/10 → 21/11. |
| M1 | fixed | planAccepts + `alsoPlans` (p-a1 Z route with ∢AEF tappable and AB, CD whole; s-a1 by-sides route works line by line — test). Seen: "מתחלפות שוות ← מקבילים" accepted with the sentence naming what it gives (`after-c-M1-plan-converse`). |
| M2 | fixed | m-pa-4 sentence replaced. |
| M3 | fixed | v-p2 kite with axis BD, ∢A = ∢C marked. |
| M4 | fixed | o-k1 6.25 sentence. |
| M5 | fixed | Shortcut writes the skipped givens (muted). Test. |
| U1 | fixed | `sufficesHead` / `notes` on shape cards (trapezoid: one condition + how-to notes). |
| U2 | fixed | New ch5 exam (heights → AE = FB, then a calc), new ch5 master (legs meet at E), new ch11 master (altitude to the hypotenuse). |
| U3 | fixed | `dir` per part; tags "סעיף א: משתמשים…", "סעיף ב: מוכיחים…" (`after-c-U3-exam-dir-tags`). |
| U4 | fixed | Rows got `why`; the automatic why never uses a card's question-phrased `plain` (test over every row). |
| U5 | fixed | Own sentence: "זה המשפט מכיתה ח׳ … כאן צריך את ההפוך". Test. |
| U6 | partly | Two sides → "= / ∥ / ⊥" chips (seen: AE ∥ CF built by tapping, `after-c-U6-parallel-chip`); whole sides tappable via `long` where the test found gaps. Chips replace the "להוסיף שורה" preview when the proof has ∥/⊥ lines (one more tap). |
| U7 | fixed | = b#14. |
| P1 | fixed | "נכון! המשפט: **…**." |
| P2 | fixed | Cloze choices fit the blank. |
| P3 | fixed | whys no longer start with the answer (5 more fixed). |
| P4 | fixed | Arrows move to a third of the side when a point or ticks sit at its middle; a third parallel pair gets three arrows. |
| P5 | partly | IA2 / IA5 / DA1 redrawn (wide or turned 180°); retries still turn by (k·67)° — not re-checked visually. |
| P6 | fixed | A small shape's area goes outside with a short leader. Not seen in the browser. |
| P7 | fixed | = b#16. |
| P8 | fixed | "הצלעות AD ו־BC". |
| P9 | fixed | m-area-4 "כן" first. |
| P10 | fixed | s-a3 lengths on the drawing. |

## Check 3 d (grade 9 ch.7–10 + course)
| # | Status | How |
|---|---|---|
| 1 | fixed | WA1 corner angles tappable; "נוגעים בציור בזווית אחת או בשתיים"; value chips "∢ABC = 45° / 90° / 60°". |
| 2 | fixed | `long:['AB']` every try. Seen: chips "KL = ½AB / AB = ½KL" (`after-d2-half-chips`). |
| 3 | fixed | `long` diagonals + angles at O; ⊥ chip. Seen: "AC ⊥ BD" written by tapping, right angle drawn at O (`after-d3-perp-line`). |
| 4 | fixed | Already level 3: "כבר שולטים ✓ — זה היה תרגול. רמה 3 נשארת שלכם.", no wait set (`after-d4-master-result`). Test. |
| 5 | fixed | Claim islands in table rows may wrap; not re-shot on ch.8 L1 Q2. |
| 6 | fixed | 110 / 70 sentences; part ב built from the angle, every try. |
| 7 | fixed | Notebook / strip print "האלכסונים במלבן שווים זה לזה וחוצים זה את זה." for a halves line (`reasonFull`); `work` chains added. Test. |
| 8 | fixed | Row "AC = BD · האלכסונים במקבילית" (work "AC = 2·AO = 2·DO = BD") in the ch7 example and master; `pgram-diags` extended + rule test; AC, BD whole-tappable. |
| 9 | fixed | `work` chains on the median rows ("CM = ½AB = DM"…). |
| 10 | fixed | Variants: ch7 exam 30/25/35, ch7 master 35/25/55, ch9 master 20/15/30. |
| 11 | fixed | Given half joins the halves' tick group. Test. |
| 12 | fixed | = fix-list 42. |
| 13 | fixed | `converseMix`: theorem ↔ converse sentence for reasons and the plan question. Test. |
| 14 | fixed | = c P1. |
| 15 | fixed | New tag `prove-use` ("קודם מוכיחים את הצורה, ואז משתמשים בה") on ch8 w-c2, ch9 v-a1. |
| 16 | fixed | Own sentences for a false value ("∢DAB לא 60°…") and a false shape. Test. |
| 17 | fixed | = c P4. |
| 18 | fixed | Ticks whose middle is a crossing move a fifth along (`after-d18-ticks-KL-CM`). |
| 19 | partly | A narrow angle's number capped nearer its corner (46 instead of 64); no leader. |
| 20 | fixed | NOT_RIGHT C [6.5, 3], note "CM קצר מ־5". |
| 21 | fixed | A wording that only repeats the name shows the plain words (`stripWords`). |
| 22 | fixed | "כדי להוכיח שמרובע הוא מלבן, מספיק אחד מאלה:" (triangle: "שמשולש הוא…"). |
| 23 | partly | ch10 master and ch8 L1 Q2 redrawn, ch7/ch9 cards mark the four halves; ch10 master still turned. |
| course #26 | fixed | "30°, 60°, 90°" is one maths island (a "," before a degree number joins it). Test. |

## fix-list
| # | Status | How |
|---|---|---|
| 32 | partly | Claim / step islands wrap at spaces in table rows; reason chip widths unchanged. |
| 35 | fixed | `bisector` / `median` / `midpoint` also prove "AD חוצה את ∢BAC", "AD תיכון…", "D אמצע BC" from the two halves known equal. Test. |
| 38 | partly | Not looked at beyond the wrap change. |
| 40 | fixed (folded, made honest) | Kept the folded rule (rect-diags gives AO = BO) but the notebook names both parts of the property and the rows carry the chain; the prove direction got the real AC = BD line. No new "halves" reason. |
| 41 | not added | The Ministry file has no "מקבילית עם שתי זוויות סמוכות שוות היא מלבן"; the route is I4 (סכום זוויות סמוכות במקבילית 180°) + J3 (מקבילית עם זווית ישרה). |
| 42 | fixed | = d#12. |
| 43 | fixed | Two right angles → "= 90°" in the preview. |
| 44 | fixed | "²" in the maths pattern. Test. |
| 45 / 18 | fixed | A number on a whole side picks the place along it farthest from every letter / point. |

## Found and fixed during the re-check
- My three-arrow change shadowed the React key in `Figure.jsx` (duplicate keys "1", "2" when a card with two parallel
  pairs opened in hint 2). Fixed before commit 8135192; re-run shows no warning.
- Long `work` lines in the claim cell squeezed the notebook's reason column to one word per line: work is now a row of
  its own across both columns.

## For Sulaiman to approve
Rule shortcuts: rect-diags for halves (printed "שווים וחוצים זה את זה"); AC = BD from equal halves by "האלכסונים
במקבילית"; median rows as chains "CM = ½AB = DM"; definitions used backwards (equal halves → bisector / median /
midpoint); extra lines by any chapter reason in לבד/exam. Unofficial wording: the new sentences in `mistakes.js` (apex,
false value / shape, theorem vs converse, parallel converse), plan feedback, level-3 practice result, per-part tags and
"prove-use", shape-card headers; the helpers' lists (wrongText sentences, iso-shape memory, counter-example notes, all
`work` lines, new ch5 exam/master and ch11 master texts, #6 sentences, cloze choices).

## Re-check first
1. Extra lines / goal shortcut in every exam (the notebook order with muted given lines).
2. "= / ∥ / ⊥" chips replacing the preview in ch.5–9 (one more tap than before).
3. The new ch.5 exam / master and ch.11 master end to end, including their variants.
4. Ticks: groups now merge only when proven — tick counts change during a proof.
