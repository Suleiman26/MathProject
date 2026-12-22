/* The checks every data-step type runs in its own test (qtypes plan-data-grid.md + Fable review).
     checkData({ makeDeck, spec, right, truth, says, n })   spec(it) → the props given to dataStep; right(it, list) → is this list
       right, RECOMPUTED from the texts the student reads; truth(msg, list, it) = is the message true for that list;
       says(it) = texts no message and no open text may hold.
   Per card: the start is not right and gives a note · the answer fits, stands ≥ 2 under the top of the axis and passes · every other
   list tried (each free column over the whole axis with the others right, and random lists) fails, with a true message ·
   the four hands reach the same list. */
import assert from 'node:assert/strict';
import { lint } from '../sort/sort-testkit.mjs';
import { startOf, setAt, tapAt, missing, setDot, sameList } from './data-core.js';
import { seeded } from '../../topics/equations-advanced/more-kit.js';
export { lint, seeded };

export const nums = (s) => (String(s).replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number);
/** the numbers of the maths pieces of a text, in order */
export const inMaths = (s) => [...String(s).matchAll(/\[\[(.*?)\]\]/g)].flatMap((m) => nums(m[1]));

export function checkData({ makeDeck, spec, right, truth, says = () => [], n = 2500, tries = 12 }) {
  const deal = makeDeck(seeded(3)), r = seeded(8), linted = new Set(); let last = null, wrong = 0;
  for (let t = 0; t < n; t++) {
    const it = deal(), p = spec(it), dots = p.look === 'dots', start = dots ? p.dots : startOf(p.cols);
    assert.notEqual(it.sig, last, 'the same card twice'); last = it.sig;
    const min = p.min || 0, free = start.map((_, i) => i).filter((i) => dots || p.cols[i].free);
    assert.ok(!right(it, start)); assert.ok(right(it, p.answer), it.sig); assert.ok(p.check(p.answer).ok);
    if (!dots) {
      assert.equal(missing(p.cols, start), 'start'); assert.equal(missing(p.cols, p.answer), null); lint(p.notes.start);
      p.cols.forEach((c, i) => { if (!c.free) assert.equal(p.answer[i], c.v); else { assert.ok(p.answer[i] + 2 <= p.max && p.answer[i] >= 1 + (c.lo || 0), `${it.sig}: at the end of the axis`); lint(p.notes.empty(i)); } });
    }
    const open = [p.ask, p.label, ...(dots ? [] : [p.notes.start, ...free.map((i) => p.notes.empty(i))])];
    open.forEach((x) => { lint(x); says(it).forEach((s) => assert.ok(!x.includes(s), `the answer stands in «${x}»`)); });
    const put = (l, i, v) => (dots ? setDot(l, i, v, min, p.max) : setAt(p.cols, l, i, v, p.max));
    const lists = [];
    for (const i of free) for (let v = min; v <= p.max; v++) lists.push(put(p.answer, i, v));
    for (let k = 0; k < tries; k++) { let l = start; for (const i of free) l = put(l, i, min + Math.floor(r() * (p.max - min + 1))); lists.push(l); }
    for (const l of lists) {
      if (sameList(l, start) || (!dots && missing(p.cols, l) !== null)) continue;
      const g = p.check(l); assert.equal(!!g.ok, right(it, l), `${it.sig}: ${l}`);
      if (g.ok) continue;
      wrong += 1; if (!linted.has(g.msg)) { linted.add(g.msg); lint(g.msg, { fb: true }); lint(`כבר בדקתם את זה. ${g.msg}`, { fb: true }); }
      truth(g.msg, l, it, g.marks || []);
      says(it).forEach((s) => assert.ok(!g.msg.includes(s), `the message holds the answer: ${g.msg}`));
    }
    // the hands: one jump, steps of one, a tap
    for (const i of free) {
      const v = p.answer[i]; let l = start; for (let k = 0; k < 60 && l[i] !== v; k++) l = put(l, i, l[i] + (v > l[i] ? 1 : -1));
      assert.ok(sameList(l, put(start, i, v)) || dots); if (!dots) { assert.ok(sameList(tapAt(p.cols, start, i, v + 0.3, p.max, i), l)); assert.ok(sameList(put(start, i, v - 0.4), l)); }
    }
    const s = typeof p.solved === 'function' ? [p.solved(p.answer, true), p.solved(p.answer, false)] : [p.solved]; s.forEach((x) => lint(x));
  }
  return { wrong, messages: linted.size, list: [...linted] };
}
