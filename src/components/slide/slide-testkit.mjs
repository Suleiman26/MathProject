/* The checks every slider type runs in its own test (qtypes slider plan 2026-12-21 + Fable review).
     checkSlide({ makeDeck, spec, n })   SET. spec(it) → { sliders, line?, pic(view), check, answer, solved, truth(v, msg),
       says, other }: pic = the plain data its picture is drawn from; truth recomputes the message from the card and the value v;
       says = the text of the right answer that no wrong message may hold (e.g. "k = 2"); other = the same card with another
       answer in it (same givens): while the step is open its picture and line must be the very same, so nothing can leak.
     checkLook({ makeDeck, spec, n })    LOOK. spec(it) → { sliders, shows(v), asks }: shows(v) = the facts printed at that place,
       asks = the answers; both [{ q, value }] with q = WHAT the number is ("y at x = 7"), so an equal number by chance is fine.
       needs = the asks that cannot be answered without the slider: at least one.
     noSubset(right, wrongs, samples)    a choice step about "for which numbers": no wrong option may be a true part of the right one
   They fail on: two right places, a start that is right, fewer than 10 places, a missing / untrue message, a leak, a picture that
   stands still, a maths piece over 18 characters, a message mp-runtime would not count. */
import assert from 'node:assert/strict';
import { lint as lintSort } from '../sort/sort-testkit.mjs';
import { positions, startOf, sameValue, controlOf, valuesOf, ticksOf } from './slide-core.js';
/** the shared text rules + no Hebrew letter whose dash touches a minus: "מה ש-−2x² נותן" (any letter, ש too) */
export function lint(text, o) { lintSort(text, o); assert.ok(!/[א-ת]-\[\[-/.test(String(text)), `a Hebrew dash touches a minus «${text}»`); }

const lintLine = (l) => (typeof l === 'string' ? lint(l) : lint(`[[${[l.a, l.hot, l.b].filter(Boolean).join(' ')}]]`));
export const bare = (s) => String(s).replace(/\[\[|\]\]/g, '');

function lintSliders(sliders) {
  assert.ok(sliders.length === 1 || sliders.length === 2);
  for (const s of sliders) {
    const c = controlOf(s), vs = valuesOf(s);
    assert.ok(s.label && vs.length > 1); assert.ok(vs.every((v, i) => !i || v > vs[i - 1]), 'small → large');
    vs.forEach((v) => assert.ok(sameValue(c.from(c.to(v)), v))); assert.ok(vs.some((v) => sameValue(v, s.start)));
    const t = ticksOf(s); assert.equal(t[0].v, c.min); assert.equal(t[t.length - 1].v, c.max);
  }
}

export function checkSlide({ makeDeck, spec, n = 3000 }) {
  const deal = makeDeck(); let least = Infinity;
  const seen = new Set();
  for (let t = 0; t < n; t++) {
    const it = deal(), s = spec(it), all = positions(s.sliders), start = startOf(s.sliders);
    seen.add(it.sig); lintSliders(s.sliders);
    assert.ok(all.length >= 10, `${all.length} places`); least = Math.min(least, all.length);
    assert.ok(!sameValue(start, s.answer), 'the start is right');
    const right = all.filter((v) => s.check(v).ok);
    assert.equal(right.length, 1, `${right.length} right places: ${it.sig}`); assert.ok(sameValue(right[0], s.answer));
    lint(s.solved);
    const o = spec(s.other), shot = (z, v, tested = null) => JSON.stringify([z.pic({ v, tested, over: false }), z.line ? z.line(v) : null]);
    const drawn = new Set();
    for (const v of all) {
      if (s.line) lintLine(s.line(v));
      drawn.add(shot(s, v));
      assert.equal(shot(s, v), shot(o, v), 'the open picture knows the answer');
      if (s.check(v).ok) continue;
      const { msg } = s.check(v); lint(msg, { fb: true });
      assert.ok(s.truth(v, msg), `untrue for ${JSON.stringify(v)}: ${msg}`);
      for (const w of [].concat(s.says)) assert.ok(!bare(msg).includes(w), `the message holds the answer: ${msg}`);
      if (t < 300) { assert.equal(shot(s, start, v), shot(o, start, v), 'the checked picture knows the answer'); s.pic({ v, tested: null, over: true }); }
    }
    assert.equal(drawn.size, all.length, 'the picture and the line stand still while the slider moves');
  }
  return { rounds: n, cards: seen.size, places: least, blind: +(1 / (least - 1)).toFixed(3) };
}

export function checkLook({ makeDeck, spec, n = 3000 }) {
  const deal = makeDeck(), seen = new Set();
  for (let t = 0; t < n; t++) {
    const it = deal(), s = spec(it); seen.add(it.sig); lintSliders(s.sliders);
    const facts = positions(s.sliders).flatMap((v) => s.shows(v));
    for (const a of s.asks) assert.ok(!facts.some((f) => f.q === a.q), `the slider prints the answer: ${a.q}`);
    assert.ok(s.needs.length >= 1 && s.needs.every((q) => s.asks.some((a) => a.q === q)), 'no question needs the slider');
  }
  return { rounds: n, cards: seen.size };
}

export function noSubset(right, wrongs, samples) {
  const R = samples.filter(right); assert.ok(R.length, 'the right option is empty');
  wrongs.forEach((w, i) => { const W = samples.filter(w); assert.ok(!W.length || W.some((v) => !right(v)), `wrong option ${i + 1} is also true (a part of the right one)`); });
}
