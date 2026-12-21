// qtypes ineq-1-1-d "מתי הסימן מתהפך?": node --test src/topics/inequalities/flip-order.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, CARDS, spec1, head, ask2, right2, check, check2, solved2, opText, run, TEXT } from './flip-order.js';
import { lint, drawings } from '../../components/line/line-testkit.mjs';
import { sat, cardsOf, near, pct, noRepeat } from './iq-testkit.mjs';

/** the operation read from the text */
const read = (t) => { const m = /^([+\-×÷]) \(?(-?\d+)\)?$/.exec(t), k = Number(m[2]); return { '+': (x) => x + k, '-': (x) => x - k, '×': (x) => x * k, '÷': (x) => x / k }[m[1]]; };
const VERB = { מוסיפים: '+', מחסרים: '-', כופלים: '×' };
const inner = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
const cs = cardsOf(makeDeck)(12, 4000);

test('step 1: every card × every pair of points: one right pair, the message names the missing number and is true', () => {
  const seen = new Set(), said = new Set(); noRepeat(cs);
  for (const it of cs) {
    if (seen.has(it.sig)) continue; seen.add(it.sig);
    const t = head(it), f = read(`${VERB[t.split(' ')[0]]} ${inner(t)[0]}`), want = [f(it.a) + 0, f(it.b) + 0], p = spec1(it);
    assert.deepEqual(it.to, want); want.forEach((v) => assert.ok(Number.isInteger(v) && Math.abs(v) <= 10));
    assert.ok(it.a && it.b && it.b - it.a >= 2 && Math.abs(want[0] - want[1]) >= 2); assert.notDeepEqual([...want].sort(), [it.a, it.b].sort());
    lint(t); lint(p.solved); assert.doesNotMatch(p.solved, /-\[\[-/); assert.equal(sat(`[[${it.to[0]} ${it.turned ? '>' : '<'} ${it.to[1]}]]`)(0), true); assert.equal(it.turned, want[0] > want[1]);
    let right = 0;
    for (const d of drawings(p).filter((q) => q.ends.length === 2)) {
      const r = check(it, d), vs = d.ends.map((e) => e.v);
      if (r.ok) { right += 1; assert.deepEqual([...vs].sort((x, y) => x - y), [...want].sort((x, y) => x - y)); continue; }
      const x = Number(inner(r.msg)[0]); assert.ok(x === it.a || x === it.b); assert.equal(r.mark.x, x); assert.ok(!vs.includes(f(x) + 0), r.msg);
      if (said.has(r.msg + it.sig)) continue; said.add(r.msg + it.sig); lint(r.msg, { fb: true });
      const go = f(x) - x, steps = /הולכים \[\[(\d+)\]\] צעדים (ימינה|שמאלה)/.exec(r.msg), far = /גדל פי \[\[(\d)\]\]/.exec(r.msg);
      if (steps) assert.equal(go, Number(steps[1]) * (steps[2] === 'ימינה' ? 1 : -1));
      if (far) assert.equal(Math.abs(f(x)), Math.abs(x) * Number(far[1]));
      if (/לא משתנה/.test(r.msg)) assert.equal(Math.abs(f(x)), Math.abs(x));
      if (/לצד השני/.test(r.msg)) assert.ok(f(x) * x < 0); if (/באותו צד/.test(r.msg)) assert.ok(f(x) * x > 0);
      const s = /הוא מספר (חיובי|שלילי)/.exec(r.msg); if (s) assert.equal(s[1] === 'חיובי', f(x) > 0);
      assert.ok(steps || far || Math.abs(x) === 1 || !inner(r.msg).slice(1).includes(String(f(x))), `the message gives the place: ${r.msg}`);
    }
    assert.equal(right, 1);
  }
  console.log(`  ineq-1-1-d: ${CARDS.length} cards, seen ${seen.size}`);
});

test('step 2: all the marks, true messages, the operation of step 1 never comes, shortcuts', () => {
  let minus = 0, neg = 0, n = 0; const count = {}, turned = cs.filter((it) => it.turned).length / cs.length; near(turned, 0.6, 0.02, 'turns');
  for (const it of cs) {
    const f = it.five.map((q) => read(inner(q.text)[0])), flip = it.five.filter((q, i) => f[i](it.a) > f[i](it.b)).map((q) => q.key), all = it.five.map((q) => q.key);
    assert.deepEqual(right2(it), flip); assert.ok(flip.length >= 1 && flip.length <= 3); assert.equal(new Set(it.five.map((q) => q.text)).size, 5);
    assert.ok(!it.five.some((q) => q.text === `[[${opText(it.o)}]]`), 'the operation of step 1');
    assert.ok(it.five.some((q) => q.op === '-') && it.five.some((q) => /×|÷/.test(q.op) && q.k > 0));
    count[flip.length] = (count[flip.length] || 0) + 1; n += 1;
    const same = (a) => a.join() === flip.join();
    if (same(all.filter((k) => it.five[k].text.includes('-')))) minus += 1;
    if (same(all.filter((k) => /×|÷/.test(it.five[k].op)))) neg += 1;
    lint(ask2(it)); assert.doesNotMatch(ask2(it), /-\[\[-/); lint(solved2(it));
    for (let m = 1; m < 32; m++) {
      const marked = all.filter((k) => m & (1 << k)), r = check2(it, marked);
      if (same(marked)) { assert.ok(r.ok); continue; }
      assert.ok(!r.ok); if (n < 600) { lint(r.msg, { fb: true }); assert.doesNotMatch(r.msg, /-\[\[-/); }
      if (r.bad !== null) { assert.ok(marked.includes(r.bad) && !flip.includes(r.bad)); assert.match(r.msg, /נשאר/); }
      else { assert.ok(marked.every((k) => flip.includes(k))); const [op, was, now] = inner(r.msg), g = read(op); assert.equal(was, `${it.a}, ${it.b}`); now.split(', ').forEach((v, i) => assert.ok(Math.abs(Number(v) - g([it.a, it.b][i])) < 1e-9)); assert.ok(flip.some((k) => it.five[k].text === `[[${op}]]` && !marked.includes(k))); }
    }
  }
  console.log(`  ineq-1-1-d: turn ${pct(turned)}; step 2: "every minus" ${pct(minus / n)}, "every × ÷" ${pct(neg / n)}, blind 1 in 31, right ones ${JSON.stringify(count)}`);
  assert.equal(minus, 0); assert.equal(neg, 0); [TEXT.lesson, TEXT.ask1].forEach((t) => lint(t)); assert.equal(run({ op: '×', k: -2 }, 3), -6);
});
