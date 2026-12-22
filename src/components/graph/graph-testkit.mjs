/* The checks every graph type runs in its own test (qtypes graph plan 2026-12-21 + Fable review).
     checkGraph({ makeDeck, spec, n })   spec(it) → { p, right, truth, says }
       p      the props given to graphStep · right(pts) → bool, RECOMPUTED from the text the student reads
       truth(msg, q, i) → bool: is the message true for the student's point q (the i-th)? · says = texts no message may hold
       For every different card: every crossing of the window (one point) or every crossing in every place + 60 random sets (more points):
       the check and `right` agree, the ✕ stands on a point that is really wrong, the message is true, the "one more" line counts right.
     Also: the window is at most 11 × 10 units, every answer point is ≥ 1 unit inside it and is not a given point, `own` and `after` stay inside,
     no number or letter is lost or touches a line, a point or another text, and the middle of the picture is hardly ever right.
     picture(win, items, pts, name, any) the drawing check alone (still pictures); any = the student's own random lines: nothing is lost, and
       only there a number with no free place may stand across a line (`over` in ./graph-core.js texts()) */
import assert from 'node:assert/strict';
import { lint } from '../sort/sort-testkit.mjs';
import { DOT, frame, inside, pieces, placed, same, texts, missing, checkOrder, lineFrom, markOn, need as needOf, onLine, ownOf, sameLine, lineOf, noPara, paraAt, paraOf, samePara } from './graph-core.js';
export { lint };

const away = ([l, t, r, b], [x, y]) => Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b));
export function picture(win, items, pts = [], name = '', any = false, still, rail) {
  const f = frame(win), shapes = items.filter((s) => s.kind !== 'point'), dots = items.filter((s) => s.kind === 'point');
  const all = [...dots.map((d) => d.at), ...pts], marks = shapes.filter((s) => s.tone === 'bad').map((s) => markOn(f, s, all, still, rail)).filter(Boolean);
  const T = texts(f, { shapes, dots: all, named: dots.filter((d) => d.name), marks, still, rail });
  if (still) {                                                  // one place for every number: none moved, none under a point; curves pass behind their halo
    const T0 = texts(f, { still, rail }); assert.deepEqual(T.nums, T0.nums, `a number moved or hides: ${name}`); assert.deepEqual(T.hidden, []);
  }
  assert.deepEqual(T.lost, [], `no free place: ${name}`);
  assert.ok(any || !T.nums.some((t) => t.over), `a number across a line: ${name}`);
  const boxes = [...T.nums, ...T.letters].map((t) => t.box), clear = [...T.nums, ...T.letters].filter((t) => !t.over).map((t) => t.box);
  for (const s of shapes) for (const run of pieces(s, win)) for (let i = 1; i < run.length; i++) for (let k = 0; k <= 24; k++) {
    const q = [0, 1].map((a) => run[i - 1][a] + ((run[i][a] - run[i - 1][a]) * k) / 24);
    assert.ok(inside(win, q, -1e-9), `outside the window: ${name}`);
    if (!still) for (const b of clear) assert.ok(away(b, [f.X(q[0]), f.Y(q[1])]) >= 2.5, `a text on a line: ${name}`);
  }
  for (const q of marks) for (const b of boxes) assert.ok(away(b, q) >= DOT + 1, `a text under the ✕ of the line: ${name}`);
  for (const b of boxes) {
    for (const d of all) assert.ok(away(b, [f.X(d[0]), f.Y(d[1])]) >= DOT + (still ? 0.9 : 1), `a text on a point: ${name}`);
    for (const c of boxes) assert.ok(b === c || b[0] >= c[2] || c[0] >= b[2] || b[1] >= c[3] || c[1] >= b[3], `two texts touch: ${name}`);
    assert.ok(b[0] > 0 && b[1] > 0 && b[2] < 288 && b[3] < f.H, `a text outside: ${name}`);
  }
}

export function checkGraph({ makeDeck, spec, n = 3000 }) {
  const deal = makeDeck(), seen = new Set(), hits = new Map();
  let middle = 0, msgs = 0, seed = 7; const rnd = (k) => { seed = (seed * 1664525 + 1013904223) >>> 0; return Math.floor((seed / 4294967296) * k); };
  for (let t = 0; t < n; t++) {
    const it = deal(), { p, right, truth, says = [] } = spec(it), { win, order, given = [], answer } = p, need = needOf(p), [[x0, x1], [y0, y1]] = win;
    const single = (q) => (need === 1 ? !!p.check([q]).ok : answer.some((a) => same(a, q)));
    const spots = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) spots.push([x, y]);
    const fits = spots.filter(single); fits.forEach((q) => hits.set(q.join(), (hits.get(q.join()) || 0) + 1));
    if (single([(x0 + x1) / 2, (y0 + y1) / 2])) middle++;
    if (seen.has(it.sig)) continue;
    seen.add(it.sig);
    assert.ok(Math.min(x1 - x0, y1 - y0) >= 4 && Math.max(x1 - x0, y1 - y0) <= 11 && Math.min(x1 - x0, y1 - y0) <= 10, 'the window');
    const fixed = given.filter((g) => g.kind === 'point').map((g) => g.at);
    assert.equal(answer.length, need); assert.equal(new Set(answer.map(String)).size, need); assert.ok(right(answer) && p.check(answer).ok, `the answer: ${it.sig}`);
    for (const a of answer) { assert.ok(inside(win, a, 1), `an answer on the edge: ${it.sig}`); assert.ok(!fixed.some((g) => same(g, a)), 'an answer on a given point'); }
    assert.ok(missing([], need) && (need === 1 || missing(answer.slice(1), need)));
    lint(p.ask); lint(p.label);
    const end = typeof p.solved === 'function' ? [p.solved(answer, false), p.solved(answer, true)] : [p.solved]; end.forEach((s) => s && lint(s));
    picture(win, given, [], it.sig, false, p.still); picture(win, [...given, ...ownOf(p, answer)], answer, it.sig, false, p.still); if (p.after) picture(win, [...given, ...p.after(answer)], answer, it.sig, false, p.still);
    const free = spots.filter((q) => !fixed.some((g) => same(g, q))), tries = [];
    if (need === 1) free.forEach((q) => tries.push([q]));
    else {
      const step = seen.size > 150 ? 1 + (seen.size % 7) : 1;
      for (let i = 0; i < need; i++) for (let k = step - 1; k < free.length; k += step) if (!answer.some((a) => same(a, free[k]))) tries.push(answer.map((a, j) => (j === i ? free[k] : a)));
      for (let r = 0; r < 60; r++) { const s = []; while (s.length < need) { const q = free[rnd(free.length)]; if (!s.some((x) => same(x, q))) s.push(q); } tries.push(s); }
      if (!order) tries.push(answer.slice().reverse()); else tries.push([...answer.slice(1), answer[0]]);
    }
    for (const pts of tries) {
      const r = p.check(pts); assert.equal(!!r.ok, !!right(pts), `${it.sig}: ${JSON.stringify(pts)}`);
      if (r.ok) continue;
      msgs++;
      assert.ok(same(r.bad.p, pts[r.bad.i])); lint(r.msg, { fb: true });
      const wrong = order ? checkOrder(pts, answer, () => '') : null, off = need === 1 ? 1 : pts.filter((q, i) => (order ? !same(q, answer[i]) : !single(q))).length;
      if (need > 1) { assert.equal(r.more || 0, off - 1); assert.ok(order ? r.bad.i === wrong.bad.i : pts.findIndex((q) => !single(q)) === r.bad.i, 'the ✕ is not on the first wrong point'); }
      assert.ok(truth(r.msg, r.bad.p, r.bad.i), `not true for ${r.bad.p} in ${it.sig}: ${r.msg}`);
      for (const w of says) assert.ok(!r.msg.includes(w), `the message holds the answer: ${r.msg}`);
    }
    for (let r = 0; r < 12; r++) { const s = []; while (s.length < need) { const q = free[rnd(free.length)]; if (!s.some((x) => same(x, q))) s.push(q); } if (p.own || p.line) { picture(win, [...given, ...ownOf(p, s)], s, `own line of ${s.join(' ')} in ${it.sig}`, true, p.still); ownOf(p, [s[0], null, ...s.slice(2)]); } }
  }
  const best = Math.max(...hits.values()) / n;
  assert.ok(middle / n < 0.1, 'the middle of the picture is right too often');
  return { cards: seen.size, messages: msgs, bestConstant: +(best * 100).toFixed(1) };
}

/* `line` mode judged as a whole (badLine).   checkLine({ makeDeck, spec, n })   spec(it) → { p, right(line), truth(msg, line), says }
     right / truth are RECOMPUTED from the text the student reads; line = lineOf his points. For every different card: every pair of crossings
     that gives the right line passes, all other lines (every pair for 40 cards, 400 random pairs for the rest; with `pin` every crossing) fail
     with a true message that holds none of `says`; at least 2 crossings of the right line are ≥ 1 unit inside besides the pin's; pictures as in checkGraph,
     the red line with its ✕ too. → { cards, messages, bestLine: how often the most common right line is right, % } */
export function checkLine({ makeDeck, spec, n = 3000, all = 40 }) {
  const deal = makeDeck(), seen = new Set(), hits = new Map();
  let msgs = 0, over = 0, drawn = 0, seed = 5; const rnd = (k) => { seed = (seed * 1664525 + 1013904223) >>> 0; return Math.floor((seed / 4294967296) * k); };
  for (let t = 0; t < n; t++) {
    const it = deal(), { p, right, truth, says = [] } = spec(it), { win, pin, given = [], answer } = p, [[x0, x1], [y0, y1]] = win, k = needOf(p);
    const L = lineFrom(answer, pin), id = `${L.dy / L.dx} ${L.b}`; hits.set(id, (hits.get(id) || 0) + 1);
    if (seen.has(it.sig)) continue;
    seen.add(it.sig);
    assert.ok(Math.max(x1 - x0, y1 - y0) <= 11 && Math.min(x1 - x0, y1 - y0) <= 10, 'the window');
    const fixed = given.filter((g) => g.kind === 'point').map((g) => g.at), free = [];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (!fixed.some((g) => same(g, [x, y]))) free.push([x, y]);
    assert.equal(answer.length, k); assert.ok(answer.every((a) => inside(win, a, 1) && free.some((q) => same(q, a))), `the answer: ${it.sig}`);
    if (pin) assert.ok(fixed.some((g) => same(g, pin)) && inside(win, pin, 1), 'the given point');
    const good = free.filter((q) => onLine(L, q)); assert.ok(good.filter((q) => inside(win, q, 1)).length >= k, `too few crossings on ${it.sig}`);
    lint(p.ask); lint(p.label); [false, true].forEach((s) => p.solved && lint(typeof p.solved === 'function' ? p.solved(answer, s) : p.solved));
    picture(win, given, [], it.sig, false, p.still); picture(win, [...given, ...ownOf(p, answer)], answer, it.sig, false, p.still); if (p.after) picture(win, [...given, ...p.after(answer)], answer, it.sig, false, p.still);
    let tries = [];
    if (pin) tries = free.map((q) => [q]);
    else if (seen.size <= all) free.forEach((a, i) => free.slice(i + 1).forEach((b) => tries.push([a, b])));
    else for (let i = 0; i < 400; i++) { const a = free[rnd(free.length)], b = free[rnd(free.length)]; if (!same(a, b)) tries.push([a, b]); }
    if (!pin) good.forEach((a) => good.forEach((b) => same(a, b) || tries.push([a, b])));
    tries.forEach((v, i) => {
      const l = pin ? lineOf(pin, v[0]) : lineOf(...v), r = p.check(v, l), ok = sameLine(l, L);
      assert.equal(!!right(l), ok, `the text does not fix one line: ${it.sig}`); assert.equal(!!r.ok, ok, `${it.sig}: ${JSON.stringify(v)}`);
      if (ok) return;
      msgs++; assert.ok(r.bad.line); lint(r.msg, { fb: true }); assert.ok(truth(r.msg, l), `not true for ${v.join(' ')} in ${it.sig}: ${r.msg}`);
      for (const w of says) assert.ok(!r.msg.includes(w), `the message holds the answer: ${r.msg}`);
      if (i % 29 === 0) { const red = [...given, { ...l, tone: 'bad' }], name = `red ${v.join(' ')} in ${it.sig}`; picture(win, red, v, name, true, p.still); drawn++; if (texts(frame(win), { still: p.still, shapes: red.filter((s) => s.kind !== 'point'), dots: [...fixed, ...v] }).nums.some((q) => q.over)) over++; }
    });
  }
  return { cards: seen.size, messages: msgs, bestLine: +((100 * Math.max(...hits.values())) / n).toFixed(1), over: `${over} of ${drawn}` };
}

/* `parabola` mode judged as a whole.   checkPara({ makeDeck, spec, n })   spec(it) → { p, fits(f) , right(f), truth(msg, f), says }
     f = the parabola (paraOf) of his two points; fits = agrees with all the student knows, right = is the one parabola meant, both RECOMPUTED from the texts.
     right → ok · fits but not right → a note, no try · does not fit → badLine with a true message. Every pair of crossings that gives the right parabola, and
     900 random pairs a card. The pictures too: his own parabola grey and red, never outside the frame, its ✕ on no number (his point right beside "−10" hides that whole number: not looked at). */
export function checkPara({ makeDeck, spec, n = 400 }) {
  const deal = makeDeck(), seen = new Set(), out = { cards: 0, messages: 0, notes: 0 };
  let seed = 5; const rnd = (k) => { seed = (seed * 1664525 + 1013904223) >>> 0; return Math.floor((seed / 4294967296) * k); };
  for (let t = 0; t < n; t++) {
    const it = deal(), { p, fits, right, truth, says = [], id = it.sig } = spec(it), { win, given = [], answer } = p, [[x0, x1], [y0, y1]] = win, free = [];
    if (seen.has(id)) continue; seen.add(id); out.cards++;
    assert.ok(Math.max(x1 - x0, y1 - y0) <= 11 && Math.min(x1 - x0, y1 - y0) <= 10, 'the window'); lint(p.ask); lint(p.label);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) free.push([x, y]);
    assert.ok(answer.length === 2 && !noPara(answer) && answer.every((a) => inside(win, a, 1)), `the answer: ${id}`); assert.ok(noPara([]) && noPara([answer[0]]) && noPara([answer[0], [answer[0][0], y1]]) && noPara([answer[0], [x0, answer[0][1]]]));
    const good = paraOf(...answer); assert.ok(right(good) && fits(good)); assert.ok(!right(paraOf(answer[0], [answer[1][0], 2 * answer[0][1] - answer[1][1]])));
    picture(win, given, [], id, false, p.still); picture(win, [...given, ...ownOf(p, answer)], answer, id, false, p.still); if (p.after) picture(win, [...given, ...p.after(answer)], answer, id, false, p.still);
    const tries = free.filter((q) => q[0] !== good.h && paraAt(good, q[0])[0] === q[1] * good.dd).map((q) => [answer[0], q]); assert.ok(tries.length >= 2);
    for (let i = 0; i < 900; i++) { const v = [i % 3 ? free[rnd(free.length)] : answer[0], free[rnd(free.length)]]; if (!noPara(v)) tries.push(v); }
    tries.forEach((v, i) => {
      const f = paraOf(...v), r = p.check(v, f), ok = samePara(f, good); assert.equal(!!right(f), ok);
      assert.equal(!!r.ok, ok, `${id}: ${JSON.stringify(v)}`); if (ok) return;
      if (fits(f)) { out.notes++; assert.ok(r.empty && r.note && !r.bad); lint(r.note); return; }
      out.messages++; assert.ok(r.bad.line && !r.empty); lint(r.msg, { fb: true }); assert.ok(truth(r.msg, f), `not true for ${v.join(' ')} in ${id}: ${r.msg}`);
      for (const w of says) assert.ok(!r.msg.includes(w), `the message holds the answer: ${r.msg}`);
      if (i % 9 === 0 && !texts(frame(win), { dots: v, still: p.still }).hidden.length) picture(win, [...given, { ...f, tone: 'bad' }], v, `red ${v.join(' ')} in ${id}`, true, p.still);
    });
  }
  return out;
}
