// node --test src/topics/circle/types/ribbon.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, STORY, head, check1, check2, msg1, msg2, solved1, solved2, total } from './ribbon.js';
import { seeded, near } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, PIS, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(32), 4000);
/** [diameter, extra with its sign], read from the shown story only */
function fromHead(it) {
  const h = head(it), n = maths(h).map(Number), d = h.includes('בקוטר') ? n[0] : 2 * n[0];
  return h.includes('פתח') ? [d, -(h.includes('מטר אחד') ? 1 : n[1])] : [d, n[1]];
}
test('right answers, from the shown text, with every usual π', () => {
  deckRules(makeDeck, seeded, 1);
  for (const it of cards) {
    const [d, k] = fromHead(it);
    for (const p of PIS) for (const f of [1, 2]) { assert.ok(passes(check1(it, [(p * d).toFixed(f)]))); assert.ok(passes(check2(it, [(p * d + k).toFixed(f)]))); }
  }
  const f = cards.find((it) => it.sig === 'CAKED26|5'); assert.equal(total(f), '86.64');
});
test('wrong ideas: never accepted (any π), each gets a true message', () => {
  for (const it of cards) {
    const [d, k] = fromHead(it);
    for (const p of [3, ...PIS]) {
      const v = (x) => Number((p * x).toFixed(2));
      const ideas1 = [[v(2 * d), it.by === 'D' && /לא כופלים שוב/], [v(d / 2), it.by === 'R' && /שכחתם/], [v((d / 2) ** 2), /השטח/], [Number((p * d + k).toFixed(2)), /התוספת|בלי הפתח/]];
      for (const [x, m] of ideas1) {
        if (p === 3 && near(x, d)) continue;
        const r = check1(it, [String(x)]);
        assert.ok(!(r.ok && r.ok[0]), `${it.sig}: ${x} accepted in step 1`);
        if (p !== 3 && m && r.msgs) assert.match(r.msgs[0], m, `${it.sig} ${x}`);
      }
      const ideas2 = p === 3 ? [] : [[v(d), /עכשיו/], [Number((p * d - k).toFixed(2)), /לא מחסרים|מחסרים אותו/]];
      for (const [x, m] of ideas2) { const r = check2(it, [String(x)]); assert.deepEqual(r.ok, [false], `${it.sig} ${x}`); assert.match(r.msgs[0], m); }
    }
    const three = check1(it, [String(3 * d)]); assert.deepEqual(three.ok, [false], it.sig); assert.match(three.msgs[0], /לא \[\[3\]\]/);
    assert.match(msg1(it, d), /3\.14/);
  }
});
test('texts', () => {
  lint(TEXT.lesson);
  for (const it of cards) {
    [head(it), solved1(it), solved2(it)].forEach((s) => { lint(s); });
    noStop(head(it));
    for (const x of [2 * it.d, it.d / 2, (it.d / 2) ** 2, it.d]) for (const s of [msg1(it, 3.14 * x), msg2(it, 3.14 * x)]) { lint(s, { fb: true }); noStop(s); }
    for (const v of [3.14 * it.d + it.k, 3.14 * it.d - it.k, 3 * it.d, it.d, 1]) for (const s of [msg1(it, v), msg2(it, v)]) { lint(s, { fb: true }); noStop(s); }
    assert.ok(STORY[it.kind]);
  }
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'CAKE'), 0.5); about(share(cards, (it) => it.kind === 'CLOTH'), 1 / 6); about(share(cards, (it) => it.kind === 'BED'), 1 / 3);
  assert.ok(cards.every((it) => it.kind !== 'BED' || it.d !== 8));
  const asIs = share(cards, (it) => passes(check1(it, [String(3.14 * Number(maths(head(it))[0]))])));
  const add = share(cards, (it) => passes(check2(it, [String(3.14 * it.d + it.e)])));
  console.log(`cir-3-1-g: π × the given number ${asIs.toFixed(3)}, always add ${add.toFixed(3)} (the reading)`);
  assert.ok(asIs <= 0.55);
});
