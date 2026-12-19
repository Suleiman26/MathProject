// qtypes ea-6-3-b "הגינה השתנתה": node --test src/topics/equations-advanced/garden-area.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, KINDS, WEIGHTS, why, wrong1, msg2, check2, solved2, lesson } from './garden-area.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const mathOf = (s) => [...String(s).matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1]);

test('2000 cards: the amount is the change of the SHOWN areas (the same for every x), kinds, shares, Sulaiman\'s card', () => {
  const cs = cards(51, 2000); const k = Object.fromEntries(KINDS.map((x) => [x, 0])); const ans = { up: 0, down: 0, same: 0 };
  for (const it of cs) {
    k[it.kind] += 1; ans[it.right] += 1;
    // the sides as the story prints them, the change as the student would compute it
    const [s1, s2] = mathOf(it.story[0]).filter((m) => /x [+-]|^x$/.test(m)).slice(0, 2);
    const before = it.d === 0 ? ['x', 'x'] : [s1, s2];
    const c = /במטר אחד/.test(it.story[1]) ? 1 : Number(mathOf(it.story[1])[0]);
    assert.equal(c, it.c);
    const lengthened = /הוארכה|האורך הוארך/.test(it.story[1]);
    const after = [`${before[0]} ${lengthened ? '+' : '-'} ${c}`, `${before[1]} ${lengthened ? '-' : '+'} ${c}`];
    const bound = Number(mathOf(it.story[0]).at(-1));
    const diffs = [1, 2, 3, 4, 5].map((t) => { const x = bound + t; assert.ok(fx(after[0])(x) > 0 && fx(after[1])(x) > 0 && fx(before[1])(x) > 0); return fx(after[0])(x) * fx(after[1])(x) - fx(before[0])(x) * fx(before[1])(x); });
    assert.ok(diffs.every((v) => v === diffs[0]), it.sig);
    assert.equal(Math.abs(diffs[0]), it.amount); assert.equal(it.right, diffs[0] > 0 ? 'up' : diffs[0] < 0 ? 'down' : 'same');
    assert.ok(it.amount <= 99);
    // the areas named in why / wrong / lesson are the card's own
    const [aB, aA] = mathOf(wrong1(it));
    for (const x of [bound + 1, bound + 4]) {
      assert.equal(fx(aB)(x), fx(before[0])(x) * fx(before[1])(x)); assert.equal(fx(aA)(x), fx(after[0])(x) * fx(after[1])(x));
    }
    for (const m of mathOf(lesson(it))) if (m.includes(' = ')) { const [l, r] = m.split(' = '); assert.ok([1, 3, 7].every((x) => fx(l)(x) === fx(r)(x)), m); }
    assert.doesNotMatch(why(it) + wrong1(it) + lesson(it) + it.story.join(' '), /\]\]\.|\+ -|undefined/);
    if (it.right !== 'same') assert.ok(!mathOf(why(it) + wrong1(it)).includes(String(it.amount)), `step 1 names the amount: ${it.sig}`);
  }
  const tot = WEIGHTS.reduce((a, b) => a + b, 0);
  KINDS.forEach((x, i) => assert.ok(Math.abs(k[x] / 2000 - WEIGHTS[i] / tot) < 0.03, `${x} ${k[x]}`));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.kind === 'SQ' && it.c === 3));
  console.log(`  ea-6-3-b answers: קטן ${(ans.down / 20).toFixed(1)}%, גדל ${(ans.up / 20).toFixed(1)}%, לא השתנה ${(ans.same / 20).toFixed(1)}%`);
});

test('shortcuts: only the rule (the difference between the sides) works', () => {
  const cs = cards(52, 6000);
  const best = (list) => { const c = { up: 0, down: 0, same: 0 }; list.forEach((it) => { c[it.right] += 1; }); const m = Math.max(...Object.values(c)); return [m / list.length, c]; };
  const shortened = cs.filter((it) => it.d > 0 && it.shortened);
  const [rs, cnt] = best(shortened);
  assert.ok(cnt.up > 0 && cnt.down > 0 && cnt.same > 0, JSON.stringify(cnt));
  assert.ok(rs <= 0.65, `long side shortened → best ${rs}`);
  const [rBlind] = best(cs); assert.ok(rBlind <= 0.6, `blind ${rBlind}`);
  const [rSq] = best(cs.filter((it) => it.d === 0)); const [rLen] = best(cs.filter((it) => it.kind === 'APART'));
  assert.equal(rSq, 1); assert.equal(rLen, 1); // the rule itself: the difference grows
  // "the change in the side → the change in the area" (typing c): right only when c = c² (SQ, c = 1)
  const cTyped = cs.filter((it) => it.right !== 'same' && it.c === it.amount).length / cs.filter((it) => it.right !== 'same').length;
  assert.equal(cTyped, 0);
  console.log(`  ea-6-3-b shortcuts: long side shortened → best ${(rs * 100).toFixed(1)}% ${JSON.stringify(cnt)}; blind ${(rBlind * 100).toFixed(1)}%; square → קטן 100% and long side lengthened → קטן 100% (the rule); typing c right ${(cTyped * 100).toFixed(1)}%`);
});

test('step 2 messages: each fires only on a wrong value and is true for its card; SWAP has no step 2 value', () => {
  const seen = new Set();
  for (const it of cards(53, 2000)) {
    if (it.right === 'same') { assert.equal(it.amount, 0); continue; }
    assert.ok(check2(it, [String(it.amount)]).ok[0]); assert.ok(check2(it, [`+${it.amount}`]).ok[0]);
    assert.match(solved2(it), new RegExp(`\\[\\[${it.amount}\\]\\]`));
    for (let v = -5; v <= 200; v++) {
      if (v === it.amount) continue;
      const t = msg2(it, v); assert.ok(clean(t)); assert.doesNotMatch(t, /\]\]\./);
      if (/השינוי בצלע/.test(t)) assert.equal(v, it.c);
      if (/בשטח החדש/.test(t)) { assert.equal(v, it.dn * it.dn); assert.ok(it.d > 0 && it.dn > 0); }
      if (/לא מחברים/.test(t)) assert.equal(v, it.d * it.d + it.dn * it.dn);
      seen.add(t.slice(0, 12));
    }
  }
  assert.ok(seen.size >= 6, [...seen].join(' | '));
});

test('Hebrew: no "1 מטרים" / "[[1]] מטרים" in any student text over 10,000 cards; c = 1 reads "במטר אחד"', () => {
  let ones = 0;
  for (const it of cards(54, 10000)) {
    const texts = [...it.story, why(it), wrong1(it), lesson(it)];
    if (it.right !== 'same') { texts.push(solved2(it)); for (let v = -2; v <= 120; v++) if (v !== it.amount) texts.push(msg2(it, v)); }
    for (const t of texts) assert.doesNotMatch(t, /\[\[1\]\] (מטרים|מ״ר)|(^|\s|-)1 (מטרים|מ״ר)/, t);
    if (it.c === 1) { ones += 1; assert.match(it.story[1], /במטר אחד/); }
  }
  assert.ok(ones > 300, String(ones));
});
