// node --test src/topics/circle/types/arch-frame.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, head, check1, check2, check3, msg1, msg2, msg3, solved1, solved2, solved3, total } from './arch-frame.js';
import { seeded, near } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, PIS, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(51), 3000);
/** { arch, d, o } read from the shown story only */
function fromHead(it) {
  const h = head(it), [a, b] = maths(h).map(Number);
  return h.includes('הצלע העליונה') ? { arch: true, d: a, o: b } : { arch: false, d: Math.min(a, b), o: Math.max(a, b) };
}
test('right answers, from the shown text, with every usual π', () => {
  deckRules(makeDeck, seeded, 1);
  assert.ok(new Set(cards.map((c) => c.sig)).size > 150);
  for (const it of cards) {
    const { arch, d, o } = fromHead(it), k = arch ? d + 2 * o : 2 * o, c = arch ? d / 2 : d;
    assert.ok(d !== o && d % 2 === 0);
    assert.ok(passes(check1(it, [String(k)]))); assert.ok(passes(check2(it, [String(c)])));
    for (const p of PIS) for (const f of [1, 2]) assert.ok(passes(check3(it, [(k + p * c).toFixed(f)])));
  }
  assert.equal(total(cards.find((it) => it.sig === 'ARCH10|6')), '37.7');
});
test('wrong ideas: never accepted, each gets a true message', () => {
  for (const it of cards) {
    const { arch, d, o } = fromHead(it), k = arch ? d + 2 * o : 2 * o, c = arch ? d / 2 : d;
    const bad = (chk, x, m) => { const q = chk(it, [String(Math.round(x * 100) / 100)]); assert.ok(!(q.ok && q.ok[0]), `${it.sig}: ${x} accepted`); if (m && q.msgs) assert.match(q.msgs[0], m, `${it.sig} ${x}`); };
    bad(check1, 2 * (d + o), arch ? /הצלע העליונה/ : /הצלעות הקצרות/);
    if (d * o !== k && d * o !== 2 * (d + o)) bad(check1, d * o, arch && (d * o === d + o || d * o === 2 * d + o || d * o === 2 * o) ? null : /השטח|הצלעות הקצרות/);
    // 10π on his card is the whole circle AND half of a circle of radius 10: the message must fit both
    if (arch) { bad(check2, d, /^הקשת היא חצי מההיקף של מעגל שלם/); bad(check2, 2 * d, /חצי ממנו/); } else { bad(check2, d / 2, /מעגל שלם/); bad(check2, 2 * d, /חצי ממנה/); }
    if (o !== c && o !== d && o !== 2 * d && o !== d / 2) bad(check2, o, /הקוטר הוא/);
    bad(check3, 3.14 * c, /רק האורך/); if (!near(k, c)) bad(check3, k, /רק הצלעות הישרות/); bad(check3, k + c, near(k + c, c) ? null : /שכחתם/);
    const full = 2 * (d + o) + 3.14 * c; bad(check3, full, near(full, k + c) ? null : /לא חלק/);
  }
});
test('texts', () => {
  lint(TEXT.lesson);
  for (const it of cards) {
    const { d, o, k, c } = it;
    [head(it), solved1(it), solved2(it), solved3(it)].forEach((x) => { lint(x); noStop(x); });
    for (const v of [1, d, o, 2 * d, 2 * o, d + o, 2 * d + o, 2 * o + d, d * o, 2 * d + 2 * o, d / 2, d * d / 4, k, k + c, k + 3 * c, 3.14 * c, 3.14 * (k + c), 2 * d + 2 * o + 3.14 * c]) for (const f of [msg1, msg2, msg3]) lint(f(it, v), { fb: true });
    if (it.kind === 'STADIUM') assert.ok(o > d);
  }
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'ARCH'), 0.5);
  const one = (f) => share(cards, (it) => passes(check1(it, [String(f(it))])));
  const three = one((it) => it.d + 2 * it.o), two = one((it) => 2 * it.o), half = share(cards, (it) => passes(check2(it, [String(it.d / 2)])));
  console.log(`cir-5-1-b: always three sides ${three.toFixed(3)}, always two ${two.toFixed(3)}, always half a circle ${half.toFixed(3)}`);
  for (const x of [three, two, half]) assert.ok(x <= 0.55);
});
