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

// No exceptions (2026-12-18): where text is joined after a piece that ends with math (`${head} …`, msg += …,
// .join(' ')), the piece ends WITHOUT the full stop; the joined part starts the next sentence.
const KEEP = {};

function* files(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* files(p);
    else if (/\.jsx?$/.test(e.name) && e.name !== 'Topic.jsx' && !/test/i.test(e.name)) yield p;
  }
}

test('no string ends (or breaks a line) with a full stop right after [[math]]', () => {
  const bad = [];
  for (const p of files(SRC)) {
    const rel = relative(ROOT, p).split('\\').join('/');
    const lines = readFileSync(p, 'utf8').split('\n');
    const hits = [];
    // "[[…]]." at a string's end, before an optional tail "[[…]].${…}", or before a line break "[[…]].\n"
    lines.forEach((l, i) => { for (const m of l.matchAll(/\]\]\.(?=['"`]|\$\{|\\n)/g)) hits.push(`${rel}:${i + 1}: …${l.slice(Math.max(0, m.index - 40), m.index + 4)}`); });
    if (hits.length > (KEEP[rel] || 0)) bad.push(...hits);
  }
  assert.deepEqual(bad, [], `Remove the full stop after the math at the end of these strings ("[[…]]." → "[[…]]"):\n${bad.join('\n')}`);
});
