// "כותבים חישוב" (board #213): node --test src/topics/statistics/mean-calc.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkCalc, checkDivision, covers, ask1, ask2, TEXT } from './mean-calc.js';
import { makeDeck as guess, calc as guessCalc } from './guess-mean.js';
import { makeDeck as two, calc as twoCalc } from './two-class.js';
import { makeDeck as boss, calc as bossCalc } from './boss-pay.js';
import { makeDeck as level, calc1, calc3 } from './level-bars.js';
import { inMaths, lint, seeded } from '../../components/data/data-testkit.mjs';

const sum = (l) => l.reduce((s, v) => s + v, 0);
/** every spec with its numbers taken from the exercise itself, not from the spec */
const KINDS = {
  guess: { deck: guess, of: (it) => [guessCalc(it), [...it.list, it.x]], also: (it) => [`${it.n}·${it.m}+${it.x}`, `(${it.n}×${it.m})+${it.x}`] },
  boss: { deck: boss, of: (it) => [bossCalc(it), it.people.map((p) => p.pay)], also: () => [] },
  level1: { deck: level, of: (it) => [calc1(it), it.h], also: () => [] },
  level3: { deck: level, of: (it) => [calc3(it), [...it.h, it.five]], also: (it) => [`4*${it.m}+${it.five}`, `${sum(it.h)}+${it.five}`] },
};
const msgs = new Set();
const text = (r) => { const m = r.msg || r.note; assert.ok(m, JSON.stringify(r)); msgs.add(m.replace(/\d[\d,.]*/g, '#')); return m; };

for (const [name, k] of Object.entries(KINDS)) {
  test(`${name}: 1500 exercises, right ways, slips and their messages`, () => {
    const next = k.deck(seeded(21)), r = seeded(22);
    for (let t = 0; t < 1500; t++) {
      const it = next(), [spec, l] = k.of(it), S = sum(l), n = l.length, mean = S / n, plus = l.join('+');
      assert.ok(Number.isInteger(mean)); assert.equal(spec.n, n);
      const all = (src) => { const x = checkCalc(spec, src); assert.equal(x.value, String(mean), `${src} ${JSON.stringify(x)}`); assert.deepEqual(inMaths(`[[${x.lines.at(-1).replace(/,/g, '')}]]`), [S, n, mean]); };
      const mixed = l.slice().sort(() => r() - 0.5);
      [`(${plus}):${n}`, `(${mixed.join(' + ')}) / ${n}`, `(${plus})÷${n}=${mean}`, `(${plus}):${n}=${S}:${n}`, `${S}:${n}`, l.map((v) => `${v}/${n}`).join('+'), `((${l[0]}+${l[1]})+${l.slice(2).join('+')}):${n}`].forEach(all);
      k.also(it).forEach((s) => { all(`(${s}):${n}`); assert.ok(checkCalc(spec, s).sum); });
      for (const s of [plus, `${plus}=${S}`, String(S), `${plus}=`]) assert.ok(checkCalc(spec, s).sum, s);
      assert.equal(checkDivision(spec, `${S}:${n}`).value, String(mean)); assert.equal(checkDivision(spec, String(mean)).value, String(mean));

      const bad = (src, re, fn = checkCalc) => { const x = fn(spec, src); assert.ok(x.msg && !x.value && !x.sum, `${src} ${JSON.stringify(x)}`); const m = text(x); lint(m, { fb: true }); if (re) assert.match(m, re, src); return m; };
      bad(`${plus}:${n}`, /סוגריים/);
      bad(`(${plus}):${n + 1}`, /מחלקים במספר/); bad(`(${plus}):${n - 1}`, /מחלקים במספר/);
      bad(`${n}:(${plus})`, /ולא מחלקים בו/); bad(`${n}:${S}`, /ולא מחלקים בו/, checkDivision);
      bad(`${plus}=${S + 1}`, /לא שווה/); bad(`(${plus}):${n}=${mean + 1}`, /לא שווה/); bad(`${plus}=${S}:${n}`, /קודם רק את הסכום/);
      const i = Math.floor(r() * n), out = l.filter((_, j) => j !== i), m = bad(`(${out.join('+')}):${n}`);
      if (/חסר מספר אחד/.test(m)) assert.deepEqual(inMaths(m), [n, n - 1]); else if (/יותר מפעם אחת/.test(m)) assert.ok(l.filter((v) => v === inMaths(m)[0]).length > 1);
      else assert.match(m, /שכחתם/);
      const strange = 3 + S; bad(`${plus}+${strange}`, /לא מופיע/); bad(`${plus}+${l[i]}`, /יותר מדי/);
      if (n > 2) { const m2 = bad(out.slice(1).join('+')); if (/חסרים/.test(m2)) assert.deepEqual(inMaths(m2), [n, n - 2]); }
      bad(`${l[0] + 0.5}+${l[1] - 0.5}+${l.slice(2).join('+')}`, /לא לקוחים/);
      bad(`${S}:${n + 1}`, null, checkDivision); bad(`${S + 1}:${n}`, /מחלקים את הסכום/, checkDivision);
      for (const s of ['', '  ', '(', `(${plus}`, `${plus}+`, 'x+2', 'שלום', '5:0', String(mean), String(S + 1)]) { const x = checkCalc(spec, s); assert.ok(x.note && !x.msg, s); lint(text(x)); }
      assert.ok(!text(checkCalc(spec, String(mean))).includes(String(mean)));
      assert.ok(checkDivision(spec, String(n + S)).note);
      [ask1(spec), ask2(spec), spec.done || 'א'].forEach((x) => lint(x)); assert.ok(!inMaths(ask1(spec)).length);
    }
  });
}
test('two classes: weighted, each slip has its own message', () => {
  const next = two(seeded(31));
  for (let t = 0; t < 1500; t++) {
    const it = next(), spec = twoCalc(it), { n1, n2, m1, m2 } = it, S = n1 * m1 + n2 * m2, n = n1 + n2, mean = String(S / n);
    for (const s of [`(${n1}·${m1}+${n2}·${m2}):${n}`, `(${m2}*${n2}+${m1}*${n1})/(${n1}+${n2})`, `(${n1 * m1}+${n2 * m2}):${n}`, `${S}:${n}`]) assert.equal(checkCalc(spec, s).value, mean, s);
    assert.ok(checkCalc(spec, `${n1}×${m1}+${n2}×${m2}`).sum);
    const bad = (s, re) => { const x = checkCalc(spec, s); assert.ok(x.msg, `${s} ${JSON.stringify(x)}`); lint(text(x), { fb: true }); assert.match(x.msg, re, s); };
    bad(`(${m1}+${m2}):2`, /כופלים אותו/); bad(`(${m1}+${m2}):${n}`, /כופלים אותו/); bad(`(${n1}*${m1}):${n}`, /בלבד/); bad(`(${n2}*${m2}):${n}`, /בלבד/);
    bad(`(${n1}*${m1}+${n2}*${m2}):2`, /מספר הכיתות/); bad(`(${n1}*${m1}+${n2}*${m2}):${n1}`, /כיתה אחת/);
    if (n1 !== n2) bad(`(${n1}*${m2}+${n2}*${m1}):${n}`, /החלפתם/);
    bad(`${n1}*${m1}+${n2}*${m2}:${n}`, /סוגריים/); bad(`${n1}+${n2}`, /מספר התלמידים/);
    [ask1(spec), ask2(spec)].forEach((x) => lint(x));
  }
  Object.values(TEXT).forEach((x) => lint(x));
  console.log('different messages:', msgs.size);
});
test('covers', () => {
  assert.ok(covers([4, 7, 9], [2, 2, 7, 9])); assert.ok(!covers([3, 1, 7, 9], [2, 2, 7, 9])); assert.ok(!covers([2, 7, 9], [2, 2, 7, 9])); assert.ok(covers([20], [2, 2, 7, 9]));
});
