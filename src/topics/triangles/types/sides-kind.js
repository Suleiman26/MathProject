/* qtype tri-2-1-h "צלעות עם נעלם": the three sides are expressions in x, the perimeter is given → the equation, x, the three sides, and
   the kind of the triangle by its sides. No drawing before the end: an exact one would show the kind. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { SETS } from './right.js';
import { sidesOf, triFig, turnsOf } from './a2-kit.js';
import { boxes, cm, fromExpr, lin, pickOf } from './a4-kit.js';

export const TEXT = {
  title: 'צלעות עם נעלם', label2: '2. מציבים בביטויים', label3: '3. סוג המשולש', ask3: 'איזה משולש זה לפי הצלעות?',
  lesson: 'סכום שלושת הביטויים הוא ההיקף. אחרי שמוצאים את [[x]] מציבים אותו בכל ביטוי ומשווים בין הצלעות',
};
/** the names say themselves that three equal sides are not "two equal sides": right with every definition */
export const NAMES = { none: 'שונה צלעות', two: 'שווה שוקיים, אבל לא שווה צלעות', all: 'שווה צלעות' };
export const KINDS = ['none', 'two', 'all'];
const DEG = 180 / Math.PI;
/** sides [KL, KM, LM] → the angles at K, L, M */
export function anglesOf([kl, km, lm]) {
  const at = (p, q, o) => Math.acos((p * p + q * q - o * o) / (2 * p * q)) * DEG;
  return [at(kl, km, lm), at(kl, lm, km), at(km, lm, kl)];
}
/** a triangle with air (two sides together at least 2 more than the third), not thin, never right-looking; different sides look different */
export function okSides(s) {
  const [a, b, c] = [...s].sort((p, q) => p - q);
  if (a + b < c + 2) return false;
  const far = (p, q) => p === q || (q - p) / q >= 0.08;
  return far(a, b) && far(b, c) && far(a, c) && anglesOf(s).every((v) => v >= 24 && (v < 84 || v > 96));
}
const same = (p, q) => p[0] === q[0] && p[1] === q[1];
/** three expressions [k, c]; two equal expressions: in a quarter of the "two" and of the "all" cards, never when no sides are equal */
function numbers(r, kind) {
  const twin = kind !== 'none' && r() < 0.25;
  for (;;) {
    const x = ri(r, 3, 9), E = [0, 1, 2].map(() => [pick(r, [1, 1, 2, 2, 3]), ri(r, -7, 9)]);
    if (kind !== 'none') E[1] = twin ? [...E[0]] : [E[1][0], E[0][0] * x + E[0][1] - E[1][0] * x];
    if (kind === 'all') E[2][1] = E[0][0] * x + E[0][1] - E[2][0] * x;
    if (E.some(([, c]) => c < -9 || c > 12)) continue;
    const pairs = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => same(E[i], E[j])).length;
    if (pairs !== (twin ? 1 : 0)) continue;
    const s = E.map(([k, c]) => k * x + c), size = new Set(s).size;
    if (s.some((v) => v < 3 || v > 24) || size !== { none: 3, two: 2, all: 1 }[kind] || s.includes(x) || !okSides(s)) continue;
    if (E.reduce((t, e) => t + e[1], 0) === 0) continue;
    const o = shuffle(r, [0, 1, 2]);
    return { x, E: o.map((i) => E[i]), s: o.map((i) => s[i]) };
  }
}
export const PART = { less: 'במשוואה הזאת חסרה צלע אחת. בהיקף מחברים את שלוש הצלעות', more: 'במשוואה הזאת אחת הצלעות נספרה פעמיים. בהיקף כל צלע מופיעה פעם אחת' };
export const COUNT = {
  x: 'בדקו כמה פעמים [[x]] מופיע בשלוש הצלעות יחד. [[x]] לבד נחשב פעם אחת',
  c: 'בדקו שוב את המספרים בלי [[x]] בשלוש הצלעות, וגם את הסימן שלפני כל מספר',
};
export function makeCard(r, kind, key) {
  const names = pick(r, SETS).split(''), S = sidesOf(names), { x, E, s } = numbers(r, kind);
  const K = E.reduce((t, e) => t + e[0], 0), C = E.reduce((t, e) => t + e[1], 0), P = s.reduce((t, v) => t + v, 0);
  // the wrong part: one side left out, or counted twice. Table: x's right / wrong × numbers right / wrong
  const can = (w) => [0, 1, 2].filter((j) => E[j][1] !== 0 && ![0, P].includes(C + (w === 'less' ? -1 : 1) * E[j][1])), first = r() < 0.5 ? 'less' : 'more';
  const way = can(first).length ? first : first === 'less' ? 'more' : 'less', sg = way === 'less' ? -1 : 1, i = pick(r, can(way));
  const K2 = K + sg * E[i][0], C2 = C + sg * E[i][1], right = `${lin(K, C)} = ${P}`;
  const three = s.join(' + ');
  const uneq = Object.values(s.reduce((m, v, j) => ({ ...m, [v]: [...(m[v] || []), S[j]] }), {})).find((l) => l.length === 2) || [];
  const eqLine = kind === 'two' ? `[[${uneq.join(' = ')} = ${s[S.indexOf(uneq[0])]}]]` : '';
  const say = {
    none: `אורכי הצלעות הם [[${s.join(', ')}]]: אין שתי צלעות שוות`,
    two: `רק שתי צלעות שוות: ${eqLine}`,
    all: `שלוש הצלעות שוות: כל אחת ${cm(s[0])}`,
  }[kind];
  const angs = Object.fromEntries(names.map((n, j) => [n, anglesOf(s)[j]]));
  const fig = triFig({ names, angs, turn: pick(r, turnsOf(names, angs)), equal: kind === 'all' ? S : uneq, lens: Object.fromEntries(S.map((n, j) => [n, s[j]])) });
  return {
    key, kind, names, S, x, E, s, P, way, fig, sig: `${names.join('')}${E.join(';')}/${x}`, equation: right,
    text: `היקף המשולש [[${names.join('')}]] הוא ${cm(P)}. מה אורכי הצלעות, ואיזה משולש זה?`,
    tiles: (st) => S.map((n, j) => ({ name: n, text: st ? String(s[j]) : lin(...E[j]), how: st === 'done' ? 'found' : st ? 'shown' : '' })),
    tilesLabel: (st) => S.map((n, j) => `${n}: ${st ? s[j] : lin(...E[j])}`).join(', '),
    ask: 'איזו משוואה מתאימה להיקף?',
    pick: pickOf(r, right, { [`${lin(K2, C2)} = ${P}`]: PART[way], [`${lin(K2, C)} = ${P}`]: COUNT.x, [`${lin(K, C2)} = ${P}`]: COUNT.c }),
    rows: S.map((n, j) => ({ s: `[[${n} = ${lin(...E[j])}]]`, say: `אורך הצלע ${n}` })),
    check: (vals) => boxes(s, vals, (j, v) => fromExpr(v, x, ...E[j]) || `עם [[x = ${x}]] הביטוי [[${lin(...E[j])}]] לא שווה [[${Math.round(v * 100) / 100}]]`, S.map((n) => `צלע [[${n}]]`)),
    solved: `אורכי הצלעות: [[${s.join(', ')}]]`, line: `${three} = ${P}`,
    three: {
      label: TEXT.label3, ask: TEXT.ask3, right: kind, opts: KINDS.map((k) => ({ key: k, text: NAMES[k] })), why: say,
      wrong: () => `השוו בין שלושת האורכים. ${say}`,
    },
    figLabel: `המשולש ${names.join('')} עם אורכי הצלעות ${S.map((n, j) => `${n} ${s[j]}`).join(', ')}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, [3, 3, 2]), makeCard, 'sk');
