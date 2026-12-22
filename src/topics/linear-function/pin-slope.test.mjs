/* qtypes lf-8-1-d: node --test src/topics/linear-function/pin-slope.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, FIXED, TEXT, head, step1, intro2, check2, msg2, solved2, intro3, check3, msg3, solved3 } from './pin-slope.js';
import { checkLine } from '../../components/graph/graph-testkit.mjs';
import { seeded, good, deckOk, pct } from './lf3-testkit.mjs';

const val = (s) => { const k = /^(-?)\{(\d+)\|(\d+)\}$/.exec(s); return k ? ((k[1] ? -1 : 1) * k[2]) / k[3] : Number(s); };
/** what the head says: the point and the slope */
const read = (it) => { const h = head(it), p = /P\((-?\d+), (-?\d+)\)/.exec(h); return { x: Number(p[1]), y: Number(p[2]), m: val(/\[\[([^\]P]+)\]\]$/.exec(h)[1]) }; };

test('step 1: one more point gives the slope; messages true for the student\'s line', () => {
  const out = checkLine({
    makeDeck: () => deck(seeded(41)),
    spec: (it) => {
      const { m } = read(it);
      return {
        p: step1(it), right: (l) => l.dx !== 0 && Math.abs(l.m - m) < 1e-9,
        truth: (t, l) => {
          if (/אנכי/.test(t)) return !l.dx; if (/אופקי/.test(t)) return !l.dy;
          if (/(עולה|יורד) משמאל/.test(t)) return /שבדקתם עולה/.test(t) === l.m > 0 && l.m * m < 0;
          const own = val(/הוא \[\[(.+?)\]\]/.exec(t)[1]); return Math.abs(own - l.m) < 1e-9 && own !== m && (/הפכתם/.test(t) ? Math.abs(own * m - 1) < 1e-9 : Math.abs(own * m - 1) > 1e-9);
        },
      };
    },
  });
  console.log('lf-8-1-d step 1', JSON.stringify(out)); assert.ok(out.cards > 80); assert.ok(out.bestLine < 6);
});
test('steps 2 and 3: b from the text; traps; no shortcut', () => {
  const N = 5000, d = deck(seeded(42)), bs = {}, b2 = {}, ms = {};
  for (let t = 0; t < N; t++) {
    const it = d(), { x, y, m } = read(it), m2 = Number(/שהשיפוע שלו \[\[(-?\d+)\]\]/.exec(intro3(it))[1]);
    assert.ok(check2(it, [String(y - m * x)]).ok[0]); assert.ok(check3(it, [String(y - m2 * x)]).ok[0]); assert.notEqual(m2, m); assert.ok(x && y);
    ms[it.ms] = (ms[it.ms] || 0) + 1; bs[it.b] = (bs[it.b] || 0) + 1; b2[it.b2] = (b2[it.b2] || 0) + 1;
    for (const v of [y, -it.b / m, -it.b, 9, 0]) if (Math.abs(v - it.b) > 1e-9) { const s = msg2(it, v); good(s); if (/ה-\[\[y\]\] של \[\[P/.test(s)) assert.equal(v, y); }
    for (const v of [y, it.b, y + m2 * x, 0]) if (v !== it.b2) good(msg3(it, v));
    good(head(it), step1(it).ask, step1(it).solved, intro2(it), solved2(it), intro3(it), solved3(it));
  }
  const best = (o) => pct(Math.max(...Object.values(o)), N).toFixed(1);
  console.log('lf-8-1-d slopes', JSON.stringify(ms), 'best b %', best(bs), 'best b2 %', best(b2));
  assert.ok(best(bs) < 20 && best(b2) < 12); assert.ok(Object.values(ms).every((v) => v / N > 0.04));
  good(Object.values(TEXT)); deckOk(deck, FIXED, seeded);
});
