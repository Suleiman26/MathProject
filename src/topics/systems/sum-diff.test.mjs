/* node --test src/topics/systems/sum-diff.test.mjs
   "יחד ובהפרש בפסים" (qtypes sy-1-2-f): every exercise's numbers fit its story; every message is checked against
   the numbers it names; a right answer never gets a message; the traps never collide; the deck never repeats a story. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STORIES, makeItem, makeDeck, checkBar, checkRest, checkBoth, num, why } from './sum-diff.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const items = [];
for (let seed = 1; seed <= 300; seed++) { const r = seeded(seed); for (const st of STORIES) items.push(makeItem(st, r)); }

test('every exercise: the story is true, whole numbers ≥ 2, the difference piece ≥ 25% of the long bar', () => {
  for (const it of items) {
    const { s, D, b, S, R, st } = it;
    assert.ok(s >= 2 && D >= 2 && Number.isInteger(s) && Number.isInteger(D));
    assert.equal(b, s + D); assert.equal(S, s + b); assert.equal(R, 2 * s); assert.equal(b - s, D);
    assert.ok(S <= 200);
    assert.ok(D / b >= 0.25 - 1e-9, `${st.id} ${s} ${D}`);
    // all trap values differ from each other and from the answers
    const vals = [S + D, S, s, D, R, b];
    assert.equal(new Set(vals).size, vals.length, `${st.id} ${s} ${D}`);
    const text = st.text(S, D);
    assert.ok(text.includes(String(S)) && text.includes(String(D)));
    const ans = st.answer(s, b);
    assert.ok(ans.includes(String(s)) && ans.includes(String(b)));
    assert.ok(why(it).includes(String(R)) && why(it).includes(String(s)));
  }
});

test('step 1: only the long bar is right; the note is the story', () => {
  for (const st of STORIES) {
    const it = makeItem(st, seeded(3));
    assert.ok(checkBar(it, 'big').ok && !checkBar(it, 'big').err);
    assert.equal(checkBar(it, 'small').err, st.why1);
  }
});

const mathOf = (m) => [...m.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
const evalEq = (e) => { const [l, r] = e.split(' = '); if (r === undefined) return true; return Function(`return (${l.replace(/·/g, '*')})`)() === Number(r); };

test('step 2: every value 0–220, every message true, the right one silent', () => {
  for (const it of items.slice(0, 600)) {
    for (let v = 0; v <= 220; v++) {
      const r = checkRest(it, String(v));
      if (v === it.R) { assert.ok(r.ok && !r.err && !r.warn); continue; }
      assert.ok(r.err && !r.ok);
      for (const m of mathOf(r.err)) assert.ok(evalEq(m), m);
      if (r.err.startsWith('הוספתם')) assert.equal(v, it.S + it.D);
      if (r.err.startsWith('זה פס אחד')) assert.equal(v, it.s);
      if (r.err.includes('הוא חלק ההפרש שהוצאנו')) assert.equal(v, it.D);
      if (r.err.includes('הם שני הפסים יחד עם')) assert.equal(v, it.S);
      if (r.err.startsWith('בדקו')) assert.ok(r.err.endsWith(`ולא ${it.S}.`) && v + it.D !== it.S);
      assert.ok(!/\]\]\.\s*\[\[/.test(r.err));
    }
    assert.ok(checkRest(it, '').empty);
    assert.ok(checkRest(it, '3.5').warn && checkRest(it, '-4').warn);
  }
});

test('step 3: every pair, every message true, the right pair silent, swapped and halves caught', () => {
  for (const it of items.slice(0, 240)) {
    const { s, b, S, D, R } = it;
    for (let a = 0; a <= 90; a++) for (const c of [s, b, R, 0, 7, b + 1, S]) {
      const r = checkBoth(it, String(a), String(c));
      if (a === s && c === b) { assert.ok(r.ok && !r.err && !r.warn); continue; }
      assert.ok(r.err && !r.ok, `${a} ${c}`);
      for (const m of mathOf(r.err)) assert.ok(evalEq(m), m);
      if (r.at === 'small') {
        assert.notEqual(a, s);
        if (r.err.startsWith('החלפתם')) assert.ok(a === b && c === s);
        if (r.err.includes('כל פס הוא חצי')) assert.equal(a, R);
        if (r.err.includes('חצי מכל הסכום')) assert.equal(2 * a, S);
        if (r.err.includes('לא פס שלם')) assert.equal(a, D);
        if (r.err.startsWith('בדקו')) assert.ok(2 * a !== R);
        assert.equal(r.lock === 'big', c === b); // the other box turns green only when it is right
      } else {
        assert.equal(a, s); assert.equal(r.lock, 'small'); assert.notEqual(c, b);
        if (r.err.includes('יש בו גם')) assert.equal(c, s);
        if (r.err.startsWith('בדקו')) assert.ok(s + c !== S && r.err.endsWith(`ולא ${S}.`));
      }
    }
    assert.ok(checkBoth(it, '', '').empty);
    assert.equal(checkBoth(it, String(s), '').at, 'big');
    assert.ok(checkBoth(it, String(s), String(b), true).ok);
    assert.ok(checkBoth(it, '1', String(b), true).ok); // a locked small box is not checked again
    assert.ok(checkBoth(it, String(s), '1', false, true).ok); // the same for a locked big box
  }
});

test('anti-guessing: one number in both boxes never passes; the deck never repeats a story', () => {
  for (const it of items) for (const v of [it.s, it.b, it.R, it.S, it.D]) assert.ok(!checkBoth(it, String(v), String(v)).ok);
  for (let seed = 1; seed <= 30; seed++) {
    const d = makeDeck(seeded(seed)); let last = null; const seen = new Set(); const pos = new Set();
    for (let i = 0; i < 60; i++) { const it = d(); assert.notEqual(it.st.id, last); last = it.st.id; seen.add(it.st.id); pos.add(it.bigFirst); }
    assert.equal(seen.size, STORIES.length); assert.equal(pos.size, 2);
  }
  assert.equal(num(' 12 '), 12); assert.equal(num(''), null); assert.ok(Number.isNaN(num('1,5')));
});
