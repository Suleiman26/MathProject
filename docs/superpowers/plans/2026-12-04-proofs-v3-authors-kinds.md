## Two more lesson kinds (added 2026-12-04 with grade 8 ch.1; full schema at the top of `Lesson.jsx` and `Calc.jsx`)
(To be appended to `2026-12-04-proofs-v3-authors.md`.) The content test checks both.

- **Question-only lesson** (no proofs: "נתון וצ״ל", "איזה משפט מתאים?", "מוצאים צלע חסרה"):
  `{ id, n, name, kind:'pick', theorem?:null, introduces?:[], intro?:[{ title, text, fig?, marks? }], pick:[…] }`.
  `intro` = 1–3 calm explanation cards (text: `**bold**`, `\n` for a new paragraph; `marks` drawn on `fig`, a `val` mark
  writes its number). `pick` = 2+ questions, one at a time: Pick questions and/or calc questions (below). Steps shown:
  "הסבר · שאלות"; done when every question is answered. Memory questions still open it from lesson 2.
  A Pick question may add `marksAfter:[claims]`: drawn once answered ("mark the given on the drawing").
  A proof lesson may also have `intro` (shown before its example).
- **Calculation question** `{ kind:'num', id, fig, given, facts:[claims], marks?, ask:'חשבו את ∢ACD.', of?: ang('ACD') |
  seg('DE'), answer:120, unit:'°'|'', steps:[{ text, claim?, reason? }], look?, lookAsk?, tool?, wrong?:{ '60':'one
  sentence' } }`. The student types the number; hints: look → tool (opens the card) → "הראו לי" shows the steps one by
  one; the 3rd wrong number shows the way. Test: `answer` = the measure of `of` on the drawing (lengths: give
  `figure()` a `scale`), every fact / step claim true, every step reason exists, `wrong` keys are not the answer.
  Use it: in a proof lesson as `calc:[…]` (in משלימים after `pick`, before Q1) · in `alone:[…]` next to proofs (counts
  like a proof: clean = no "הראו לי") · in a question-only lesson's `pick` · as an exam / master part:
  `parts:[{ label:'א', goal, rows }, { label:'ב', kind:'num', ask, of, answer, unit, steps, given?:'נתון גם…', facts? }]`
  (2 parts; the part gets the exam's drawing and given; proof parts must be next to each other). Sample:
  `content/g9/demo.js` `DEMO_CALC`, seen at `/topics/proofs-9?demo=1` (3rd screen).
- A chapter with no exam writes `exam: null, master: null` (the course shows "הושלם" when its lessons are done).
- A chapter that writes memory questions for a card writes ≥ 4 for it; a card's memory lives in one chapter only.
- Example `whyRow` must be ≥ 1: line 1 is shown at the start, so "למה מותר?" on line 1 is never asked.
