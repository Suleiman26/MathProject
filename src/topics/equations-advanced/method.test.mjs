// MethodStep's rule table (qtypes ea-6-5-b, ./MethodStep.jsx): node --test src/topics/equations-advanced/method.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED, make, WAYS, verdict, bestWays } from './short-way.js';
import { seeded } from './more-kit.js';

const row = (it) => WAYS.map(({ key }) => { const v = verdict(it, key); return v.best ? 'best' : v.also ? 'also' : 'no'; }).join(' ');
test('kind → root, factoring, expanding: best / also works (a note) / does not work (an error)', () => {
  const r = seeded(9);
  for (let i = 0; i < 300; i++) {
    assert.equal(row(make(r, 'ROOT')), 'best also also'); assert.equal(row(make(r, 'FACTOR')), 'no best also'); assert.equal(row(make(r, 'EXPAND')), 'no no best');
  }
  assert.equal(row(FIXED[0]('a')), 'best also also'); assert.equal(row(FIXED[1]('b')), 'no best best'); assert.deepEqual(bestWays(FIXED[1]('b')), ['factor', 'expand']);
  for (const w of ['factor', 'expand']) assert.match(verdict(FIXED[1]('b'), w).best, /קצר כאן באותה מידה/); // either tap says the other is as short
});
