/* "אותו מרחק" (qtypes ea-6-4-f "אותו מרחק לשני הצדדים"), chapter "6 — הכל יחד", group "ריבועים" (plan-numline.md NL2 + Fable review).
   (x + 1)^2 − 9 = 0: step 1 the two solutions on the line; step 2 the middle between them and the distance from it to each one;
   step 3 the way back: two other points on the line, which equation has them as its solutions (4 choices: the sign in the brackets ×
   the distance or its square).
   Middle ±1…±5, distance 2…6, solutions in −8…8 (38 pairs). 3 of 5 cards "… − 9 = 0", 2 of 5 "… = 9". First card: his.
   Pure logic, no React. Tests: ./same-dist.test.mjs */
import { pick, bag, deckOf, shuffle, subMsg, sqStr, noStop, plus } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';
import { num } from '../new/core.js';
import { points } from '../../components/line/line-core.js';

export const TEXT = {
  title: 'אותו מרחק', labels: ['1. שני הפתרונות', '2. האמצע והמרחק', '3. בחזרה למשוואה'], ask1: 'פתרו, וסמנו על הציר את שני הפתרונות',
  ask2: 'איזה מספר נמצא בדיוק באמצע בין שני הפתרונות, ומה המרחק ממנו?', ask3: 'אלה שני הפתרונות של משוואה אחרת. איזו משוואה?',
  lesson: 'שני הפתרונות נמצאים באותו מרחק מהאמצע: האמצע הוא המספר שמאפס את הסוגריים, והמרחק הוא השורש של המספר שבלי [[x]]',
};
export const PAIRS = [];
for (let m = -5; m <= 5; m++) for (let k = 2; k <= 6; k++) if (m && Math.abs(m) + k <= 8) PAIRS.push([m, k]);
/** (x − m)^2 against D, in the card's own way of writing */
export const eqText = (minus, m, D) => (minus ? `${sqStr(-m)} - ${D} = 0` : `${sqStr(-m)} = ${D}`);
export const left = (minus, m, D, x) => (x - m) ** 2 - (minus ? D : 0);
export const want = (minus, D) => (minus ? 0 : D);
export function build(key, kind, [m, k], [m2, k2], order = [0, 1, 2, 3]) {
  const minus = kind === 'ZERO', all = [[m2, k2 * k2], [-m2, k2 * k2], [m2, k2], [-m2, k2]];
  return {
    key, kind, minus, m, k, m2, k2, text: eqText(minus, m, k * k), roots: [m - k, m + k], roots2: [m2 - k2, m2 + k2],
    opts: order.map((i) => ({ key: `o${i}`, m: all[i][0], D: all[i][1], text: `[[${eqText(minus, ...all[i])}]]` })), sig: `${kind}|${m}|${k}`,
  };
}
export function make(r = Math.random, kind = 'ZERO', key = 'd1') {
  const a = pick(r, PAIRS), b = pick(r, PAIRS.filter(([m, k]) => Math.abs(m) !== Math.abs(a[0]) && k !== a[1]));
  return build(key, kind, a, b, shuffle(r, [0, 1, 2, 3]));
}
export const FIRST = build('first', 'ZERO', [-1, 3], [2, 4], [1, 2, 0, 3]);
/** the first card is his own numbers; it does not come back */
export function makeDeck(r = Math.random) {
  const again = (q, kind, key) => { let it = make(q, kind, key); while (it.sig === FIRST.sig) it = make(q, kind, key); return it; };
  const deck = deckOf(r, bag(r, ['ZERO', 'NUM'], [3, 2]), again, 'd');
  let n = 0;
  return () => { n += 1; return n === 1 ? FIRST : deck(); };
}

export function check1(it, val) {
  const D = it.k * it.k, off = val.ends.find((e) => !it.roots.includes(e.v));
  return off ? { msg: subMsg(off.v, left(it.minus, it.m, D, off.v), want(it.minus, D)), mark: { x: off.v } } : { ok: true };
}
export const LINE = { min: -8, max: 8, ends: 2, dots: 'full', parts: 'none' };
export const spec1 = (it) => ({ ...LINE, label: TEXT.labels[0], ask: TEXT.ask1, need: 2, nudge: true, answer: points(...it.roots), check: (v) => check1(it, v), solved: `הפתרונות: [[x = ${num(it.roots[0])}]] וגם [[x = ${num(it.roots[1])}]]` });

export const rows2 = [{ name: 'האמצע' }, { name: 'המרחק מהאמצע לכל פתרון' }];
export function msg2(it, i, v) {
  if (i === 0) return `[[${num(v)}]] לא באמצע: הוא קרוב יותר לאחד הפתרונות`;
  if (v < 0) return 'מרחק הוא אף פעם לא שלילי';
  if (v === 2 * it.k) return 'זה המרחק בין שני הפתרונות, לא מהאמצע';
  if (v === it.k * it.k) return `[[${num(v)}]] הוא המרחק בריבוע`;
  return 'ספרו את הצעדים על הציר, מהאמצע עד אחד הפתרונות';
}
export const check2 = (it, vals) => noStop(checkBoxes([it.m, it.k], plus(vals), (i, v) => msg2(it, i, v), ['אמצע', 'מרחק']));
export const solved2 = (it) => `האמצע הוא [[${num(it.m)}]], והמרחק ממנו לכל פתרון הוא [[${it.k}]]`;

const opt = (it, k) => it.opts.find((o) => o.key === k);
export function wrong3(it, said) {
  const o = opt(it, said), x = it.roots2.find((v) => left(it.minus, o.m, o.D, v) !== want(it.minus, o.D));
  return subMsg(x, left(it.minus, o.m, o.D, x), want(it.minus, o.D));
}
export const step3 = (it) => ({ label: TEXT.labels[2], ask: TEXT.ask3, opts: it.opts.map(({ key, text }) => ({ key, text })), right: 'o0', wrong: (said) => wrong3(it, said), why: `האמצע הוא [[${num(it.m2)}]], המרחק הוא [[${it.k2}]], ובריבוע [[${it.k2 * it.k2}]]` });
