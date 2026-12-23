// node --test src/components/geo/steps-shown.test.mjs   (a shown answer writes no "ok" row in the students' numbers)
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { fillItemClass } from './steps-core.js';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
// the feedback classes mp-runtime counts as a right answer: [['fb', 'ok'], …, ['step-done'], …]
const block = read('../../lib/mp-runtime.js').match(/\bok:\s+((?:"[^"]*"[\s+]*)+)/)[1];
const OK = [...block.matchAll(/"([^"]*)"/g)].map((m) => m[1]).join('').split(',').map((s) => s.trim().split('.').filter(Boolean)).filter((x) => x.length);
const counts = (cls) => OK.some((need) => need.every((c) => cls.split(' ').includes(c)));

test("the list of FillStep: only a part the student found counts", () => {
  assert.ok(OK.some((x) => x.join() === 'step-done') && OK.some((x) => x.join() === 'step-card,done'), 'the selectors were read');
  assert.equal(counts(fillItemClass('done', false)), true);
  for (const now of [true, false]) for (const how of ['shown', undefined]) assert.equal(counts(fillItemClass(how, now)), false, `${how} ${now}`);
  assert.equal(fillItemClass('shown', false), 'gk-fill-it is-shown');
  assert.equal(fillItemClass(undefined, true), 'gk-fill-it is-now');
  assert.equal(fillItemClass(undefined, false), 'gk-fill-it');
});
test('steps.jsx: a step card is .done only when the student was right, and no feedback class stands beside a shown answer', () => {
  const src = read('./steps.jsx');
  assert.ok(src.includes("status === 'done' ? ' done' : ''") && src.includes("status === 'shown' ? ' gk-was-shown' : ''"));
  assert.ok(src.includes('className={fillItemClass(vals[x.id], x.id === now1)}'));
  assert.ok(!/step-done|feedback-ok|fb ok|std-banner|msg-success/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
});
