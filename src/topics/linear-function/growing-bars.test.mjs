// qtypes lf-3-1-e "עמודות שגדלות": node --test src/topics/linear-function/growing-bars.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, step1, check2, check3, ask3, solved2, solved3, TEXT, CARDS } from './growing-bars.js';
import { checkData, inMaths, lint, seeded } from '../../components/data/data-testkit.mjs';

/** the rule, recomputed from the three given columns */
const rule = (it) => { const g = step1(it).cols.map((c) => c.v), a = g[2] - g[1]; assert.equal(g[3] - g[2], a); assert.ok(g[0] === undefined && g[4] === undefined); return [a, g[1] - a]; };
test('step 1: the two columns, true messages from the student’s own step', () => {
  checkData({
    makeDeck, spec: step1, right: (it, l) => { const [a, b] = rule(it); return l.every((v, x) => v === a * x + b); },
    truth(msg, l, it, marks) {
      const [x0, x1, d] = inMaths(msg), step = l[x1] - l[x0]; assert.equal(x1, x0 + 1); const [a] = rule(it);
      assert.notEqual(step, a); assert.ok(marks.includes(x0 === 3 ? 4 : 0));
      if (/לא משתנה, /.test(msg)) assert.equal(step, 0); else { assert.equal(/ גדל /.test(msg), step > 0); assert.equal(d, Math.abs(step)); }
    },
  });
});
test('steps 2 and 3: the rule and a far value, true messages', () => {
  assert.equal(CARDS.up.length, 18); assert.equal(CARDS.down.length, 36);
  const next = makeDeck(seeded(3)), N = 4000; let up = 0, neg = 0; const seen = new Set();
  for (let t = 0; t < N; t++) {
    const it = next(), [a, b] = rule(it), X = inMaths(ask3(it))[0], y = a * X + b; if (a > 0) up += 1; if (y < 0) neg += 1; assert.notEqual(a, b);
    assert.ok(check2(it, [String(a), String(b)]).ok.every(Boolean)); assert.ok(check3(it, [String(y)]).ok[0]); assert.ok(check3(it, [String(y).replace('-', '−')]).ok[0]);
    for (const [p, q] of [[b, a], [-a, b], [a, a + b], [9, 30], [-a, -b], [a + 1, b]]) {
      const r = check2(it, [String(p), String(q)]); if (r.ok.every(Boolean)) continue;
      r.msgs.forEach((m) => { lint(m, { fb: true }); seen.add(m); if (/^החלפתם/.test(m)) assert.ok(p === b && q === a); if (/שלילי$/.test(m)) assert.ok(p === -a && a < 0); if (/חיובי$/.test(m)) assert.ok(p === -a && a > 0); if (/^זה הגובה של העמודה \[\[x = 1/.test(m)) assert.equal(q, a + b); });
    }
    for (const v of [a * X, (a + b) * X, -y, -a * X + b, X, 1]) {
      if (v === y) continue; const m = check3(it, [String(v)]).msgs[0]; lint(m, { fb: true }); seen.add(m.replace(/\d+/g, '#')); assert.ok(!inMaths(m).includes(y));
      if (/רק המכפלה/.test(m)) assert.equal(v, a * X); if (/רק את קצב/.test(m)) assert.equal(v, (a + b) * X); if (/הסימן/.test(m)) assert.equal(v, -y); if (/המכפלה (שלילית|חיובית)/.test(m)) { assert.equal(v, -a * X + b); assert.equal(/שלילית$/.test(m), a < 0); }
    }
    [ask3(it), solved2(it), solved3(it)].forEach((x) => lint(x)); const s = solved2(it).replace(/\[\[|\]\]/g, ''); assert.equal(new Function('x', `let y; ${s.replace(/(\d)x/, '$1*x')}; return y`)(X), y); const z = inMaths(solved3(it)); assert.equal(z[z.length - 1], y);
  }
  assert.ok(Math.abs(up / N - 0.5) < 0.01); console.log('negative far value', (neg / N).toFixed(2), 'lines', seen.size); Object.values(TEXT).flat().forEach((x) => lint(x));
});
