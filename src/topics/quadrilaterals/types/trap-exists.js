/* qtype qd-5-8-c "האם הטרפז קיים?": two bases and a leg of an isosceles trapezoid. Half the difference of the bases, then: does the leg
   reach the short base? The drawing starts with the two bases only; the legs come at the end, in their real length. In a "yes" card the
   bases stand at the real height from the start; in a "no" card at a height taken from the "yes" cards, so the drawing gives nothing away. */
import { pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkNums, deck, settle, sideId, veil, fitH } from './qd-kit.js';
import { cm, near } from './measures.js';

export const TEXT = {
  title: 'האם הטרפז קיים?', label1: '1. חצי ההפרש בין הבסיסים', label2: '2. האם אפשר לבנות אותו?',
  ask: 'השוו את השוק לחצי ההפרש. מה נכון?',
  lesson: 'בטרפז שווה-שוקיים השוק תמיד ארוכה מחצי ההפרש בין הבסיסים',
};
export const H = 168;      // low: with the keypad open the drawing, the box and the message share the screen
export const OPTS = [['yL', 'כן: השוק ארוכה מחצי ההפרש'], ['yS', 'כן: השוק קצרה מחצי ההפרש'], ['nL', 'לא: השוק ארוכה מחצי ההפרש'], ['nS', 'לא: השוק קצרה מחצי ההפרש']];
/** a, b = the bases, d = half the difference, g = the leg */
export const YES = [], NO = [];
for (let a = 3; a <= 12; a++) for (let d = 3; d <= 10; d++) {
  const b = a + 2 * d; if (b > 26 || d < 0.16 * b) continue;
  for (let g = d + 1; g < 2 * d; g++) { const q = Math.sqrt(g * g - d * d) / b; if (q >= 0.2 && q <= 0.46) YES.push({ a, b, d, g, q }); }
  for (let g = Math.max(2, Math.ceil(d * 0.6)); g < d; g++) NO.push({ a, b, d, g });
}
/** half of the cards take the leg first, evenly, then the bases; the others any card of the list. With only the first way a long base says
    "no" (77%), with only the second a long leg says "yes" (82%); together each stays under two thirds */
export const LEGS = [...new Set(YES.map((x) => x.g))].filter((g) => NO.some((x) => x.g === g));
const of = (list) => LEGS.map((g) => list.filter((x) => x.g === g));
const POOL = { yes: of(YES), no: of(NO) }, deal = (r, yes) => (r() < 0.5 ? pick(r, pick(r, yes ? POOL.yes : POOL.no)) : pick(r, yes ? YES : NO));
export function figOf({ a, b, d, g }, q, yes) {
  const h = q * b, k = yes ? 1 : g / Math.hypot(d, h), low = -0.13 * b;      // k = how far along the way to D the leg reaches
  const tip = yes ? ['D', 'A'] : ['_P', '_Q'];
  return {
    points: { A: [d + a, h], D: [d, h], B: [b, 0], C: [0, 0], _H: [d, 0], _K: [d + a, 0], _S: [0, low], _T: [b, low], ...(yes ? {} : { _P: [d * k, h * k], _Q: [b - d * k, h * k] }) },
    polys: [], hide: ['_H', '_K', '_S', '_T', ...(yes ? [] : tip)], angles: [{ v: '_H', a: 'D', b: 'B', id: 'a:h1', right: true }, { v: '_K', a: 'A', b: 'C', id: 'a:h2', right: true }], allow: [],
    segs: [{ a: 'A', b: 'D', kind: 'main' }, { a: 'C', b: '_H', kind: 'main' }, { a: '_H', b: '_K', kind: 'main' }, { a: '_K', b: 'B', kind: 'main' },
      { a: 'D', b: '_H', kind: 'ext' }, { a: 'A', b: '_K', kind: 'ext' }, { a: '_S', b: '_T', kind: 'helper' },
      { a: 'C', b: tip[0], kind: 'main' }, { a: 'B', b: tip[1], kind: 'main' }],
    sides: [{ a: 'A', b: 'D', value: String(a) }, { a: '_S', b: '_T', value: String(b) }, { a: 'C', b: '_H', value: String(d) }, { a: 'B', b: '_K', value: String(d) },
      { a: 'C', b: tip[0], value: String(g) }, { a: 'B', b: tip[1], value: String(g) }],
    tip, yes,
  };
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', yes = kind === 'yes', one = () => (his ? { a: 4, b: 20, d: 8, g: 7, q: 0.33 } : yes ? deal(r, true) : { ...deal(r, false), q: deal(r, true).q });
  let x = one(), fig = settle([() => figOf(x, x.q, yes)], H);
  for (let t = 0; !fig && t < 100; t++) { x = one(); fig = settle([() => figOf(x, x.q, yes)], H); }
  const { a, b, d, g, q } = x, c = { key, kind, a, b, d, g, q, yes, fig, sig: `${a},${b},${g}` };
  c.h0 = fitH(fig, H);
  c.text = `רוצים לבנות טרפז שווה-שוקיים. הבסיסים הם ${cm(a)} ו-${cm(b)}, וכל שוק היא ${cm(g)}. האם יש טרפז כזה?`;
  c.figLabel = `שני בסיסים מקבילים, ${a} ו-${b}, הקצר מעל האמצע של הארוך`;
  const legs = [`C${fig.tip[0]}`, `B${fig.tip[1]}`], bar = (s) => `|${s}`;
  c.legs = legs.map(sideId);
  c.veil = (n) => ({ ...veil(n === 0 ? { ask: ['|C_H'], hide: ['|B_K'] } : { found: ['|C_H', '|B_K'] }), ...(n < 2 ? veil({ hide: legs.map(bar) }) : {}) });
  c.states = (n) => Object.fromEntries(c.legs.map((id) => [id, n < 2 ? 'qdm-off' : 'qdt-leg']));
  c.check1 = checkNums(c, 1, {
    answers: [d], names: [{ t: 'חצי', m: true }],
    msg: (i, v) => {
      if (near(v, 2 * d)) return 'זה כל ההפרש. הוא מתחלק שווה בשווה בין שני הצדדים';
      if (near(v, a + b) || near(v, (a + b) / 2)) return 'הפרש מוצאים בחיסור, לא בחיבור';
      if (near(v, b / 2)) return 'זה חצי מהבסיס הארוך. צריך חצי מההפרש';
      return 'מחסרים את הבסיס הקצר מהבסיס הארוך, ומחלקים ב-[[2]]';
    },
  });
  c.done1 = `[[(${b} - ${a}) : 2 = ${d}]] בכל צד`;
  c.opts = shuffle(r, OPTS).map(([k, text]) => ({ key: k, text }));
  c.right = yes ? 'yL' : 'nS';
  c.why = yes ? `[[${g} > ${d}]], ולכן השוקיים מגיעות אל הבסיס הקצר ונפגשות איתו` : `[[${g} < ${d}]], ולכן השוקיים לא מגיעות אל הבסיס הקצר`;
  c.wrong = (k) => {
    if ((k[1] === 'L') !== yes) return `השוו שוב: השוק [[${g}]], וחצי ההפרש [[${d}]]`;
    return yes ? 'שוק שארוכה מחצי ההפרש מגיעה אל הבסיס הקצר' : 'שוק שקצרה מחצי ההפרש לא מגיעה עד הבסיס הקצר';
  };
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['yes', 'no'], make: makeCard, prefix: 'tx' });
