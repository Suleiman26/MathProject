# Proofs v3 — fix round 1 (2026-12-04)

Answers `ch2-check.md` (findings 1–40) and `fix-list.md` (items 1–14). Shots: `fix-shots/` (`before-*` = the checker's
shots, `after-*` = this round; logs `log-*.txt`). Tests: `model/fixes.test.mjs` (14 new tests) + stricter content checks.

**Counts:** findings 1–40 → 36 fixed, 2 partly, 2 not fixed. fix-list 1–14 → 14 fixed (15 is not for this round).

## BUG
| # | Status | How |
|---|---|---|
| 1 | fixed | `classifyClaim` gets the asked line as `target` and checks a vertex-order twin on it first (ProofBoard passes it in the chip modes). Test + shot `after-03`. |
| 2 | fixed | New `knownFor()`: a given fact that is also a proof line counts only once that line is written. `eligible()` and the reason check in לבד use it, so △ABC ≅ △DEF cannot come before its 3 "נתון" lines. The content test now checks every authored order the same way (all chapters, ch3 included, pass). Early true lines get "נכון, אבל עוד מוקדם: קודם כותבים את השורות שמהן זה נובע." |
| 3 | fixed | Content: L3 and L5 example rows 1↔2 swapped, `whyRow: 1` (L3 asks about the alternate angles, L5 about the altitude). Engine also handles `whyRow: 0` now (starts in the "why" phase). Shot `after-04`. |
| 4 | fixed | `aloneStart()`: לבד resumes at the first problem not in `seen`; `recordStep` counts a clean problem once (`cleanIds`; old saved states still work). |
| 5 | fixed | New forgiving hit test `model/hit.js` (one overlay over the drawing): every angle whose opening holds the tap at the nearest corner → nested ones (∢ACB in ∢DCB) open "איזו?", narrowest first. Test reaches every L8 angle; shot `after-10/11`. |
| 6 | fixed | `recordMaster` keeps `masterTries` + `masterHintAt`; after a hinted counting try the next counting try needs a later day (`masterWaits`, own wait screen), and every new try uses a new drawing (`variantOf`, k = tries). Result text now says "מחר… בציור חדש". |
| 7 | fixed | `escalates(kind)`: goal / order / already-written slips never open help or show a line. Tries count per line (reset when a line is written). Help opens for the line asked. Log: goal → order → false → no line shown, no sheet. |
| 8 | fixed | `openChapterOf()` opens `state.last.ch`; `continueTarget()` drives "ממשיכים". Shot `after-12`: "ממשיכים · שיעור 4". |
| 9 | fixed | The observer's rootMargin = the measured top block height; the pin sits just under the step dots (`top` = measured). Shot `after-09`. |

## MATH
| # | Status | How |
|---|---|---|
| 10 | fixed | "שווות" → "שוות" in `reasons.js` (plain) and `problem.js` (auto why). Ministry A5 wording itself was already right. |
| 11 | fixed | m-hl-3: D [8, 2.2], E [13.4, 0] → DE = AB = √34 exactly, marked; legs differ (2.2/5.4 vs 3/5). |
| 12 | fixed | m-asa-3 marks all three angle pairs. m-sss-3 now marks two pairs (AB = DE, BC = EF) with a really different third side. |
| 13 | fixed | Master part ב line is `AB = AC`. |
| 14 | fixed | `vertical` card moved to the group "זוויות". |
| 15 | fixed | w-p4, m-sas-3 (and m-asa-3, m-sss-3, m-hl-3): "…ולכן הנתונים לא מספיקים: יש משולשים שונים עם אותם סימונים, כמו בציור." |

## UNCLEAR
| # | Status | How |
|---|---|---|
| 16 | fixed | "איזה משפט?" = one row of short chips (2×2 when names are long); the plain line comes in the feedback after a pick. Drawing fully above the question (shot `after-05`). |
| 17 | fixed | Hint 2 and the auto-help show `HelpStrip` under the table: name + full wording + small drawing + "לכרטיס המלא" (sheet only on that tap). Same in Calc. Shot `after-08`. |
| 18 | partly | Thumb height measured → rows/strips scroll with `scroll-margin-bottom` = thumb height; re-scroll on feedback; example "למה מותר?" = 2 short chips. Checked: L1/L3 active row not hidden (log `hidden:false`). Not done: a sticky small drawing; on very tall thumbs (L1 Q2: feedback + 3 chips) the page scrolls instead. |
| 19 | partly | Overlay hit test: angles R 46 (also just outside the opening), sides 16 units each side, corners nearest point/letter within 30 units. Not done: the drawing is not enlarged on phones (screen budget). Not tried on a real iPhone. |
| 20 | fixed | `classifyReason` names the mix-up: parallel-lines reasons without parallels ("…כאן השוויון בא מהחפיפה"), side vs angle ("זו צלע, לא זווית…"), cp-* before any congruence. |
| 21 | fixed | New exam: D on AC, E on AB, ∢BEC = ∢CDB = 90°, BD = CE → א △BEC ≅ △CDB (ניצב ויתר, overlapping), ב ∢ABC = ∢ACB. Content-tested; shot `after-13`. |
| 22 | fixed | Level 2 needs level 1 (`badgeOf`); a clean exam before the lessons waits; `settleLevel` gives level 2 (l2At) when the last lesson is done. Exam result/locked texts follow. |
| 23 | fixed | Theorems sheet: "משפטים", "נובע מהמשפט" first (log of `after-14`). |
| 24 | fixed | "בחנו את עצמכם": one of each kind first ("מספיק או לא?" first), different cards, shuffled by day. Not run in the browser. |
| 25 | fixed | `orderHint` names a corner that moved ("L מתאים ל־N", log); "false" without marks says "בדקו שוב מה כתוב בנתון"; Pick's wrong text depends on marks/drawing. |
| 26 | fixed | `memoryCards()`: only cards of finished lessons, first 1 day after `doneAt`; then the 1/4/14 schedule. |
| 27 | fixed | לבד / exam / master show one empty "next line" row only. |
| 28 | fixed | Toolbox = book icon + the word "המשפטים" (lesson bar and course). |

## POLISH
| # | Status | How / why not |
|---|---|---|
| 29 | not fixed | Picking the shortest piece would make the whole side (AB = AC, very common in L8 and ch4) reachable only near the split point. The chooser stays when a piece and the whole line are under the finger. |
| 30 | fixed (kept) | Six taps kept (the order is the skill); corners are easier (nearest corner or letter). |
| 31 | fixed | A question without a drawing keeps its answers under it (`is-nofig`). Not screenshot-checked. |
| 32 | fixed | The open card drops "במילים פשוטות" (the entry header already shows it). Shot `after-17`. |
| 33 | fixed | Lesson title up to 2 lines. |
| 34 | fixed | `MathText`: a one-letter prefix with maqaf (ו־ ל־ ב־ ש־…) and punctuation right after a maths island stay with it (`pv3-nw`). |
| 35 | fixed | ∥ drawn as two upright bars (shot `after-04`). |
| 36 | partly | "קדקוד" → "קודקוד" in the common-angle card. "זוויות קדקודיות" kept: it is the official A4 wording ([ת]); ministry file note 8 suggests "קודקודיות" site-wide — Sulaiman to decide. |
| 37 | fixed | All `:hover` inside `@media (hover:hover)`. |
| 38 | fixed | Review strip links 40px; the strip stays on `?demo=1`. Not screenshot-checked. |
| 39 | fixed | The top block is solid with a short fade under it. |
| 40 | fixed | Hint 2 on a "נתון" line lights the fact's words in the given card (when the text matches) and the card border. Not screenshot-checked. |

## fix-list.md
| # | Status | How |
|---|---|---|
| 1 | fixed | = finding 3. |
| 2 | fixed | `planChoicesOf()` + `theorem` field (`THEOREM_OF` reads it; falls back to the first congruence). Pool = the chapter's key theorems met so far (topped up to 3 with its next ones, then its own angle/parallel cards), + the congruence theorems when the answer is one. The pool never depends on the answer (test). Exam pill lists `keyTheorems(chapter)`. ch3 L2 now asks "זווית חיצונית / זוויות צמודות / סכום זוויות". Content test: `theorem` must exist and be a line's reason. |
| 3 | fixed | `text(shape('isosceles', p, apex))` = "△ABC שווה שוקיים (הראש A)"; content test rejects chips with the same text. |
| 4 | fixed | Theorem + converse(s) shown as one pair block ("הפוך" tag; side by side ≥700px). |
| 5 | fixed | = finding 34. |
| 6 | fixed | Ticks of a side that has points on it go on a thin line beside the whole side. Non-equality lines are tappable: one side → "AD חוצה/תיכון/גובה…", "M אמצע KL"; three corners → the 3 isosceles options (only when the proof has such a line; all kinds offered). Shot `after-16`. |
| 7, 8 | fixed | Solid top block; why-question as 2 chips + scroll above the thumb (shot `after-02`). |
| 9 | fixed | Pill without theorems: "הנימוקים של הפרק" + the chapter's reasons (shot `after-15`). |
| 10 | fixed | = item 6 (given-restating lines tappable). |
| 11 | fixed | Desktop grid: 13 auto rows + one flexible row → no gaps (shot `after-19`). |
| 12 | fixed | verified on ch2/ch4 screens. |
| 13 | fixed | "−" (U+2212) inside maths islands. |
| 14 | fixed | Card drawings (sheet + help strip) draw `val` numbers. Not screenshot-checked. |

## Not done / for the authors
- Chapter 4 problems have no `theorem` field yet → no "איזה משפט?" there (unchanged behaviour).
- Not tested on a real iPhone; WebKit 375×812 + Chromium 1280×800 only. `next build` not run (lead runs it).
