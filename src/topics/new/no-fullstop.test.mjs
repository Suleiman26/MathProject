// Rule (2026-12-18): a student-visible string never ENDS with a full stop right after math, "… [[2^-1 = ½]]."
// In RTL the full stop lands on the math's left and touches it, so it reads ".2" (a decimal).
// Scans src/**/*.js(x) except Topic.jsx (Sulaiman's code) and test files. Run: node --test src/topics/new/no-fullstop.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const SRC = join(ROOT, 'src');

// Strings that keep "]]." on purpose: more text is glued after them (`${head} …`, msg += …, .join(' ')),
// so there the full stop ends a sentence in the middle of the message. File → how many may stay.
const KEEP = {
  'src/topics/equation-solver/factor.js': 1,                       // `${head} לפני הסוגריים…`
  'src/topics/equation-solver/words.js': 1,                        // a hint; hints are joined with ' '
  'src/topics/new/chapters/geometry/exterior-angle.js': 2,         // `${f.intro} נתון…`, `${f.cont} …`
  'src/topics/powers-roots/back-check.js': 1,                      // `${miss} …`
  'src/topics/powers-roots/between-roots.js': 4,                   // msg += …
  'src/topics/powers-roots/can-add.js': 4,                         // WHY[..](c) + tail(n)
  'src/topics/powers-roots/coef-roots.js': 3,                      // msg += …
  'src/topics/powers-roots/exact-roots.js': 4,                     // withHint: `${msg} ${HINT}`
  'src/topics/powers-roots/factor-grid.js': 1,                     // msg += …
  'src/topics/powers-roots/hidden-base.js': 1,                     // a code comment
  'src/topics/powers-roots/into-root.js': 3,                       // msg += …
  'src/topics/powers-roots/minus-where.js': 2,                     // out.join(' ')
  'src/topics/powers-roots/missing-exp.js': 5,                     // msg += bareTail / ruleTail
  'src/topics/powers-roots/power-forms.js': 1,                     // `${head} …`
  'src/topics/powers-roots/root-out.js': 2,                        // msg += …
  'src/topics/powers-roots/simplest-root.js': 2,                   // msg += …
  'src/topics/powers-roots/story-power.js': 1,                     // s += …
  'src/topics/systems/find-multipliers.js': 2,                     // `${main} אפשר גם…`
};

function* files(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* files(p);
    else if (/\.jsx?$/.test(e.name) && e.name !== 'Topic.jsx' && !/test/i.test(e.name)) yield p;
  }
}

test('no string ends with a full stop right after [[math]]', () => {
  const bad = [];
  for (const p of files(SRC)) {
    const rel = relative(ROOT, p).split('\\').join('/');
    const lines = readFileSync(p, 'utf8').split('\n');
    const hits = [];
    lines.forEach((l, i) => { for (const m of l.matchAll(/\]\]\.(?=['"`])/g)) hits.push(`${rel}:${i + 1}: …${l.slice(Math.max(0, m.index - 40), m.index + 4)}`); });
    if (hits.length > (KEEP[rel] || 0)) bad.push(...hits);
  }
  assert.deepEqual(bad, [], `Remove the full stop after the math at the end of these strings ("[[…]]." → "[[…]]"):\n${bad.join('\n')}`);
});
