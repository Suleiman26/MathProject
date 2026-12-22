// node --test src/topics/circle/types/corner-area.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, head, check1, check2, check3, msg1, msg2, msg3, solved1, solved2, solved3, left } from './corner-area.js';
import { seeded, near } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, PIS, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(61), 3000);
/** { n circles, r } read from the shown story only */
function fromHead(it) {
  const h = head(it), m = maths(h).map(Number), n = h.includes('שני מעגלים') ? 2 : 1;
  if (h.includes('הרדיוס')) return { n, r: m[0], given: m };
  if (n === 2) assert.equal(m[0], 2 * m[1]);
  return { n, r: m.at(-1) / 2, given: m };
}
test('right answers, from the shown text, with every usual π', () => {
  deckRules(makeDeck, seeded, 1);
  assert.equal(new Set(cards.map((c) => c.sig)).size, 40);
  for (const it of cards) {
    const { n, r } = fromHead(it), sq = n * 4 * r * r, c = n * r * r;
    assert.ok(passes(check1(it, [String(sq)]))); assert.ok(passes(check2(it, [String(c)]))); assert.ok(passes(check2(it, [`${c}π`])));
    for (const p of PIS) for (const f of [1, 2]) { const v = (sq - p * c).toFixed(f); assert.ok(passes(check3(it, [v])), `${it.sig} ${v}`); assert.ok(passes(check3(it, [v.replace('.', ',')]))); }
    assert.ok(sq - 3.14 * c < 250);
  }
  assert.equal(left(cards.find((it) => it.sig === 'ONES5')), '21.5');
  assert.equal(check3(cards[0], ['']).empty, true); assert.ok(check3(cards[0], ['abc']).note);
});
test('wrong ideas: never accepted, each gets a true message', () => {
  for (const it of cards) {
    const { n, r } = fromHead(it), s = 2 * r, sq = n * s * s, c = n * r * r;
    const bad = (chk, x, m) => { const q = chk(it, [String(Math.round(x * 100) / 100)]); assert.ok(!(q.ok && q.ok[0]), `${it.sig}: ${x} accepted`); if (m && q.msgs) assert.match(q.msgs[0], m, `${it.sig} ${x}`); };
    if (n * 2 * s + 2 * s !== sq) bad(check1, n * 2 * s + 2 * s, /ההיקף/);
    if (n === 2) { if (s * s !== 6 * s) bad(check1, s * s, /חצי מהמלבן/); bad(check2, r * r, /מעגל אחד/); }
    bad(check2, n * s * s, it.by === 'S' ? /חצי ממנה/ : /לא הקוטר/); bad(check2, s * s, n === 2 || it.by === 'S' ? /חצי ממנה|לא הקוטר/ : null);
    if (n * s !== c && n * s !== r * r && n * s !== s * s) bad(check2, n * s, /ההיקף/);
    bad(check3, 3.14 * c, /מחסרים אותו/); bad(check3, sq + 3.14 * c, /לא מחברים/); bad(check3, sq - c, /שכחתם/);
    bad(check3, (sq - c) * 3.14, /רק את השטח/); bad(check3, sq, /פחות/);
    const three = check3(it, [String(sq - 3 * c)]); assert.ok(!passes(three)); if (three.msgs) assert.match(three.msgs[0], /לא \[\[3\]\]/);
  }
});
test('texts', () => {
  lint(TEXT.lesson);
  for (const it of cards) {
    [head(it), solved1(it), solved2(it), solved3(it)].forEach((x) => { lint(x); noStop(x); });
    for (const v of [1, it.s, it.r, it.r ** 2, it.s ** 2, it.sq, 4 * it.s, 6 * it.s, 2 * it.s, it.sq - it.c, 3.14 * it.c, it.sq + 3.14 * it.c, it.sq - 3 * it.c, 3.14 * (it.sq - it.c)]) for (const [f, ok] of [[msg1, it.sq], [msg2, it.c], [msg3, null]]) if (v !== ok) lint(f(it, v), { fb: true });
    if (it.kind === 'TWO') assert.ok(!/והרדיוס הוא חצי ממנה/.test(msg2(it, it.s ** 2)) || /לצלע הקצרה/.test(msg2(it, it.s ** 2)));
  }
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'ONE'), 0.5); about(share(cards, (it) => it.by === 'R'), 0.5);
  const sqGiven = share(cards, (it) => passes(check1(it, [String(Number(maths(head(it)).at(-1)) ** 2)])));
  const sqGiven2 = share(cards, (it) => passes(check2(it, [String(Number(maths(head(it)).at(-1)) ** 2)])));
  console.log(`cir-6-1-b: the given number squared: step 1 ${sqGiven.toFixed(3)}, step 2 ${sqGiven2.toFixed(3)}`);
  assert.ok(sqGiven <= 0.55 && sqGiven2 <= 0.55); assert.ok(cards.every((it) => near(3.14 * it.c, it.c)));
});
