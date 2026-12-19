/* ExprStep reading: node --test src/components/expr-step/expr-read.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readExpr, same, constDiff, niceValue } from './expr-read.js';

const ok = (s, e) => { const r = readExpr(s); assert.ok(r.ast, `${s}: ${JSON.stringify(r)}`); assert.ok(same(r.ast, e), `${s} = ${e}`); };

test('every equivalent form of 3x − 2 is read and equal; "y =", "f(x) =" and a leading "+" dropped (Fable MUST)', () => {
  for (const s of ['3x-2', '-2+3x', '3·x−2', 'x*3-2', '3X-2', 'x+x+x-2', '3x+-2', 'y=3x-2', 'y = 3x - 2', 'Y=3x-2',
    'f(x)=3x-2', 'f(x) = 3x-2', 'F(X)=3x-2', '+3x-2', 'y=+3x-2', '‏3x-2', '(3x-2)']) ok(s, '3x - 2');
  ok('3(x+2)', '3x + 6'); ok('(x+2)*3', '3(x + 2)'); ok('2-x', '-x + 2');
});

test('what cannot be read is a note, not a try', () => {
  for (const s of ['x3-2', '(x+2)3', '3x-2,0', 'y=', '3x-2=', 'x/0', '3/(2-2)', '3x+', 'abc', '3x²']) {
    const r = readExpr(s);
    assert.ok(!r.ast && r.note, `${s}: ${JSON.stringify(r)}`);
  }
  assert.ok(readExpr('').empty); assert.ok(readExpr('   ').empty);
});

test('constDiff and niceValue', () => {
  assert.ok(constDiff('3x + 5', '3x - 2'));
  assert.ok(!constDiff('3x - 2', '3x - 2'));
  assert.ok(!constDiff('2x', '3x'));
  assert.equal(niceValue('x/3', 4), null, 'never 1.333…');
  assert.equal(niceValue('1/(x-4)', 4), null);
  assert.equal(niceValue('x/4', 2), '0.5');
  assert.equal(niceValue('3x - 2', 4), '10');
  assert.equal(niceValue('-x', 0), '0');
});
