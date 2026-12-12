import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeMix, checkFactored, checkMethod, nextKind, exprText, solution, METHODS } from './mix-factor.js';

// the topic's own generator, taken from Topic.jsx as it is
const src = readFileSync(new URL('./Topic.jsx', import.meta.url), 'utf8');
const cut = (name) => { const a = src.indexOf(`function ${name}(`); return src.slice(a, src.indexOf('\n}', a) + 2); };
const line = (name) => src.match(new RegExp(`^function ${name}\\(.*\\}$`, 'm'))[0];
const makeFactoring = new Function(`${line('gcd')}\n${line('pick')}\n${cut('makeFactoring')}\nreturn makeFactoring;`)();

const evalAt = (text, x) => Function('x', `return ${text.replace(/[⁦⁩]/g, '').replace(/−/g, '-').replace(/²/g, '**2').replace(/(\d)(?=[x(])/g, '$1*').replace(/x(?=\()/g, 'x*').replace(/\)(?=\()/g, ')*').replace(/(^|[^*\w)])-x\*\*2/g, '$1-(x**2)')}`)(x);

test('every level and kind: the shown expression equals the answer by value, and only the right answers pass', () => {
  for (const level of [1, 2, 3]) for (const { k } of METHODS) {
    const seen = new Set();
    for (let i = 0; i < 4000; i++) {
      const ex = makeMix(level, k, makeFactoring), J = JSON.stringify(ex);
      const shown = exprText(ex.c); seen.add(shown);
      for (const x of [-7, -1, 0, 2, 11]) assert.ok(evalAt(shown, x) === evalAt(ex.answer, x), J);
      assert.equal(checkFactored(ex.answer, ex).code, 'ok', J);
      assert.equal(checkFactored(ex.answer.replace(/²/g, '^2').replace(/−/g, '-').replace(/ /g, ''), ex).code, 'ok', J);
      assert.equal(checkFactored(shown, ex).code, 'open', J);
      assert.equal(checkFactored(`(${shown})`, ex).code, 'open', J);
      assert.equal(checkFactored(`1(${shown})`, ex).code, 'partial', J);
      const flipped = ex.answer.replace(/[+−]/, (c) => (c === '+' ? '−' : '+'));
      assert.equal(checkFactored(flipped, ex).code, 'value', J);
      assert.deepEqual(checkMethod(ex, k), { ok: true });
      assert.ok(solution(ex)[0].length > 5);
      for (const { k: o } of METHODS) if (o !== k) {
        const r = checkMethod(ex, o);
        assert.equal(r.ok, ex.kind === 'formula' && o === 'trinomial' && ex.type !== 'diff_sq' && ex.n === 1, J);
        assert.ok(r.ok ? r.note : r.why, J);
      }
      if (k === 'common' && ex.withX) {
        const [a, b] = ex.c;
        const s = (n) => (n < 0 ? `-${-n}` : `+${n}`);
        assert.equal(checkFactored(`x(${a}x${s(b)})`, ex).code, 'partial', J);
        assert.equal(checkFactored(`${ex.g}(${a / ex.g}x²${s(b / ex.g)}x)`, ex).code, 'partial', J);
      }
      if (k === 'trinomial') {   // a trinomial is never a formula, and never has a common factor
        const [, s, c] = ex.c; assert.notEqual(s * s, 4 * c, J); assert.notEqual(s, 0, J);
        assert.equal(checkFactored(`(x${ex.q < 0 ? '' : '+'}${ex.q})(x${ex.p < 0 ? '' : '+'}${ex.p})`, ex).code, 'ok', J);
      }
    }
    assert.ok(seen.size >= 10, `level ${level} ${k}: only ${seen.size} different expressions`);
    console.log(level, k, seen.size, [...seen].slice(0, 5).join(' | '));
  }
});

test('typed forms', () => {
  const ex = { kind: 'formula', type: 'sq_minus', n: 1, b: 5, c: [1, -10, 25] };
  for (const s of ['(x-5)²', '(x−5)^2', '(x-5)(x-5)', '(5-x)^2', '(-5+x)(x-5)', '(x-5)·(x-5)', '-(x-5)(5-x)']) assert.equal(checkFactored(s, ex).code, 'ok', s);
  for (const s of ['(x-5', 'x2', '(x-5)²²a', '()', '(x-5)(', '+', '(x--5)²', '*(x-5)²', '5y', '(x-5)^3']) assert.equal(checkFactored(s, ex).code, 'syntax', s);
  assert.equal(checkFactored('  ', ex).code, 'empty');
  assert.deepEqual(checkFactored('(x+5)(x-5)', ex), { code: 'value', opened: 'x² − 25' });
  assert.equal(checkFactored('x(x-10)+25', ex).code, 'open');
  const cf = { kind: 'common', c: [12, 8, 0], g: 4, withX: true };
  assert.equal(checkFactored('4x(3x+2)', cf).code, 'ok');
  assert.equal(checkFactored('(3x+2)4x', cf).code, 'ok');
  assert.equal(checkFactored('2x(6x+4)', cf).code, 'partial');
});

test('a round holds all three kinds and no kind comes twice in a row', () => {
  let bag = [], last = null; const n = {};
  for (let i = 0; i < 3000; i++) { const r = nextKind(bag, last); assert.notEqual(r.kind, last); last = r.kind; bag = r.bag; n[last] = (n[last] || 0) + 1; }
  assert.deepEqual(Object.values(n), [1000, 1000, 1000]);
});
