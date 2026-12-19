/* qtypes lf-3-1-g "כלל ממילים": node --test src/topics/linear-function/word-rule.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, rule, KINDS, story, intro1, check1, msg1, solved1, check2, solved2, MSG1, TEXT } from './word-rule.js';
import { same } from '../../components/expr-step/expr-read.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null|1\.333/.test(s) && (s.match(/\[\[/g) || []).length <= 5 && s.length <= 170;

/** 500 cards of one template */
function cards(kind, seed) {
  const r = seeded(seed), out = [];
  while (out.length < 500) { const it = make(r); if (it.kind === kind) out.push(it); }
  return out;
}

test('cards: the answer is the words; negative x₀ only on R3, R4, R6 (Fable MUST); R5 number in 7..20', () => {
  for (const [n, kind] of KINDS.entries()) {
    let neg = 0;
    for (const it of cards(kind, 100 + n)) {
      const f = rule(kind, it.a, it.b, it.c).f;
      assert.equal(it.y0, f(it.x0));
      assert.ok(it.a !== it.b && it.a >= 2 && it.a <= 6 && it.b >= 1 && it.b <= 9);
      if (kind === 'R5') assert.ok(it.c >= 7 && it.c <= 20);
      if (it.x0 < 0) { neg++; assert.ok(['R3', 'R4', 'R6'].includes(kind)); } else assert.ok(it.x0 >= 2 && it.x0 <= 9);
      // the answer text is the rule (checked at 5 points)
      for (const x of [-3, 0, 1, 2, 7]) assert.ok(Math.abs(f(x) - Function('x', `return ${it.ans.replace(/(\d)\(/g, '$1*(').replace(/(\d)x/g, '$1*x')}`)(x)) < 1e-9);
      assert.ok(small(story(it)), story(it));
    }
    if (['R3', 'R4', 'R6'].includes(kind)) assert.ok(neg > 80 && neg < 170, `${kind} neg ${neg}`);
  }
});

test('step 1: slips ≠ answer, every rule fires, no line shows the rule\'s shape', () => {
  const fired = new Set();
  for (const [n, kind] of KINDS.entries()) {
    for (const it of cards(kind, 200 + n)) {
      assert.deepEqual(check1(it, [String(it.y0)]).ok, [true]);
      for (const [v, key] of it.s1) {
        assert.notEqual(v, it.y0);
        const line = check1(it, [String(v)]).msgs[0];
        assert.equal(line, msg1(it, v));
        fired.add(key);
        if (key !== 'opp') assert.equal(line, MSG1[key]);
      }
      const other = check1(it, [String(it.y0 + 1000)]).msgs[0];
      assert.equal(other, MSG1.other);
      for (const t of [intro1(it), solved1(it), ...it.s1.map(([v]) => msg1(it, v))]) {
        assert.doesNotMatch(t, /·|\*|x/, t);
        assert.ok(small(t));
      }
    }
  }
  assert.deepEqual([...fired].sort(), ['more', 'opp', 'order', 'pm', 'rev']);
});

test('step 2: equivalent forms right, every slip ≠ answer and fires its line, by-value lines true and safe', () => {
  const fired = new Set();
  for (const [n, kind] of KINDS.entries()) {
    for (const it of cards(kind, 300 + n)) {
      const { a, b, c } = it;
      const forms = {
        R1: [`${b}+${a}x`, `${a}*x+${b}`, `y=${a}x+${b}`, `f(x)=${b}+x*${a}`],
        R2: [`-${b}+${a}x`, `${a}·x−${b}`, `+${a}x-${b}`],
        R3: [`${a}x+${a * b}`, `(x+${b})*${a}`, `${a}(${b}+x)`],
        R4: [`${a}x-${a * b}`, `(x-${b})${a}`.replace(/\)(\d)/, ')*$1'), `-${a * b}+${a}x`],
        R5: [`-${a}x+${c}`, `${c}-x*${a}`],
        R6: [`${b}-x`, `-1x+${b}`, `y=-(x-${b})`],
      }[kind];
      for (const s of forms) assert.deepEqual(check2(it, s), { ok: true }, `${kind} ${s} vs ${it.ans}`);
      for (const [e, key] of it.s2) {
        assert.ok(!same(e, it.ans), `${e} = ${it.ans}`);
        const res = check2(it, e);
        assert.equal(res.ok, false);
        assert.equal(res.why, key, `${kind} ${e}`);
        assert.ok(small(res.msg), res.msg);
        fired.add(`${kind}:${key}`);
      }
      assert.equal(check2(it, '5').why, 'noX');
      assert.equal(check2(it, `${it.ans} + 1000`).why, 'num');
      assert.ok(check2(it, 'x3').note); assert.ok(check2(it, '').empty);
      // by value: the typed rule's value at x₀ (a number with ≤ 2 decimals), else a plain line
      const v = check2(it, 'x*x*x+1');
      if (v.why === 'value') assert.ok(v.msg.includes(`[[${it.x0 ** 3 + 1}]]`) && v.msg.includes(`[[${it.y0}]]`));
      const third = check2(it, 'x/3+100');
      assert.ok(small(third.msg), third.msg);
      // right at x₀ only: names another x, never a right value there
      const k = it.y0 - 7 * it.x0;
      const lin = check2(it, `7x + ${k}`.replace('+ -', '- '));
      if (lin.why === 'other') {
        // only x₀ and the x to try (0..3) are in the line: no value of the right rule
        assert.match(lin.msg, new RegExp(`^הכלל שלכם מתאים ל-\\[\\[${it.x0}\\]\\], אבל לא לכל מספר: בדקו אותו עם \\[\\[[0-3]\\]\\]$`));
      }
      assert.ok(['other', 'num', 'value', 'generic'].includes(lin.why) || it.s2.some(([, key]) => key === lin.why), lin.why);
      assert.ok(solved2(it).startsWith('[[y = '));
    }
  }
  console.log(`step-2 slips fired: ${[...fired].sort().join(' ')}`);
  assert.ok(fired.size >= 20);
  assert.doesNotMatch(TEXT.lesson + TEXT.ask2, /\]\]\.$/);
});
