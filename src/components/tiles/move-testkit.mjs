/* Test helpers for the types built on MoveStep (not shipped to the site). */
import assert from 'node:assert/strict';
import { movesOf, piecesOf, tapsOf, endOf, tryKey } from './move-core.js';
import { lintMath, lintText } from './tile-step-testkit.mjs';

/** walks EVERY order of right moves of one card. Checks: always the same end; the finish is right only there; a wrong
    move changes nothing and its message passes the lint; `seeErr(msg, state, ids | 'finish')` proves it is true.
    Returns { states, ends, wrong } */
export function walk(rules, it, seeErr = () => {}, seeView = () => {}) {
  const first = rules.start(it), seen = new Map([[JSON.stringify(first), first]]), ends = new Set(), todo = [first];
  let wrong = 0;
  assert.ok(rules.early || !rules.done(first, it), 'nothing to do on this card'); // with a finish button "nothing to do" is a question too
  while (todo.length) {
    const s = todo.pop(), before = JSON.stringify(s), v = rules.view(s, it);
    const ids = piecesOf(v).map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, `two pieces with one id: ${ids}`);
    piecesOf(v).forEach((p) => { lintMath(p.math); if (p.tap) assert.ok(p.say && !/[\^√]/.test(p.say)); });
    seeView(v, s);
    const isEnd = rules.done(s, it);
    if (isEnd) ends.add(JSON.stringify(rules.fin(s, it)));
    else if (rules.early) { const m = rules.early(s, it); lintText(m); seeErr(m, s, 'finish'); }
    let right = 0;
    if (isEnd && !rules.early) continue; // it ended by itself: no more taps
    for (const m of movesOf(rules, s, it)) {
      const r = rules.move(s, m, it);
      assert.equal(JSON.stringify(s), before, 'a move changed the old state');
      assert.ok(!!r.state !== !!r.err, 'either a new state or a message');
      if (rules.picks === 2) assert.equal(!!rules.move(s, [m[1], m[0]], it).state, !!r.state, 'the order of the two taps');
      if (r.err) { wrong += 1; lintText(r.err); seeErr(r.err, s, m); continue; }
      right += 1;
      const k = JSON.stringify(r.state);
      if (!seen.has(k)) { seen.set(k, r.state); todo.push(r.state); }
    }
    assert.equal(right > 0, !isEnd, `done(${isEnd}) and ${right} right moves: ${before}`);
  }
  assert.equal(ends.size, 1, `different ends: ${[...ends]}`);
  assert.equal(JSON.stringify(rules.fin(endOf(rules, first, it), it)), [...ends][0]);
  return { states: seen.size, end: JSON.parse([...ends][0]), wrong };
}
/** a student who presses anything at random (finish button included), never the same wrong set of pieces twice on one
    state: wrong tries before the end, counted with the tool's own tryKey */
export function blindRun(rules, it, r, max = 400) {
  let s = rules.start(it), off = new Set();
  const seen = new Set();
  const miss = (ids, msg) => { off.add(ids.join()); seen.add(tryKey(s, ids, msg)); };
  for (let k = 0; k < max; k++) {
    const all = movesOf(rules, s, it).filter((m) => !off.has(m.join()));
    if (rules.early && !off.has('')) all.push([]);           // [] = the finish button
    const m = all[Math.floor(r() * all.length)];
    if (!m.length) { if (rules.done(s, it)) return seen.size; miss(m, rules.early(s, it)); continue; }
    const x = rules.move(s, m, it);
    if (x.err) { miss(m, x.err); continue; }
    s = x.state; off = new Set();
    if (!rules.early && rules.done(s, it)) return seen.size;
  }
  return seen.size;
}
export { tapsOf };
