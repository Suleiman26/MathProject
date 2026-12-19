/* "כמה צעדים ביניהן?" (qtypes lf-1-1-c), tab "תרגול נוסף" of chapter "1. קריאת נקודות" (no sub-units).
   Two points with the same y (or the same x): type the distance between them. Text only (a grid would make it a
   counting job). Pure logic, no React. Tests: node --test src/topics/linear-function/steps-apart.test.mjs
   Card: same y 50% / same x 50%; the shared coordinate in −6..6; the other two p ≠ q in −8..8, |p − q| 2..14.
   Sign buckets of p, q: opposite signs 45%, both negative 30%, both positive 15%, one of them 0 10% (a 0 is neither
   "same sign" nor "opposite"). Which point is bigger is random.
   Shortcuts (test): always |p| + |q| right in 55%, always ||p| − |q|| in 55%, max(|p|, |q|) in 10%. */
import { checkMixed, same } from '../statistics/num-check.js';
import { ri, pick, pt, minus } from './more-kit.js';

export const TEXT = {
  title: 'כמה צעדים ביניהן?',
  label: 'המרחק בין הנקודות',
};
const BUCKETS = [['opp', 45], ['neg', 30], ['pos', 15], ['zero', 10]];

function bucketOf(r) {
  let u = r() * 100;
  for (const [b, w] of BUCKETS) { if (u < w) return b; u -= w; }
  return 'opp';
}
export const signKind = (p, q) => (p === 0 || q === 0 ? 'zero' : p < 0 && q < 0 ? 'neg' : p > 0 && q > 0 ? 'pos' : 'opp');

export function make(r = Math.random) {
  const kind = r() < 0.5 ? 'sameY' : 'sameX';
  const bucket = bucketOf(r);
  for (;;) {
    let p, q;
    if (bucket === 'opp') { p = ri(r, 1, 8); q = -ri(r, 1, 8); }
    else if (bucket === 'neg') { p = -ri(r, 1, 8); q = -ri(r, 1, 8); }
    else if (bucket === 'pos') { p = ri(r, 1, 8); q = ri(r, 1, 8); }
    else { p = 0; q = pick(r, [-1, 1]) * ri(r, 2, 8); }
    const d = Math.abs(p - q);
    if (d < 2 || d > 14) continue;
    if (r() < 0.5) [p, q] = [q, p];
    const c = ri(r, -6, 6);
    const A = kind === 'sameY' ? { x: p, y: c } : { x: c, y: p };
    const B = kind === 'sameY' ? { x: q, y: c } : { x: c, y: q };
    return { kind, bucket, p, q, c, A, B, ans: d, sig: `${kind}${p},${q}` };
  }
}

const ax = (it) => (it.kind === 'sameY' ? 'x' : 'y');   // the axis we count along
const other = (it) => (it.kind === 'sameY' ? 'y' : 'x'); // the shared coordinate

export const question = (it) => `מה המרחק בין הנקודות [[${pt('A', it.A.x, it.A.y)}]] ו-[[${pt('B', it.B.x, it.B.y)}]]?`;
export const rows = () => [{ name: 'המרחק', unit: 'יחידות' }];

/** the message for a wrong distance v, in this order (first match wins) */
export function msgFor(it, v) {
  const { p, q, ans } = it;
  const k = signKind(p, q);
  if (same(v, -ans)) return 'מרחק הוא תמיד מספר חיובי: מחסרים את הקטן מהגדול';
  if (same(v, 0)) return `לשתי הנקודות אותו [[${other(it)}]], ולכן הפרש ה-[[${other(it)}]] הוא [[0]]. סופרים לאורך ציר ה-[[${ax(it)}]]`;
  if (k === 'opp' && same(v, Math.abs(Math.abs(p) - Math.abs(q)))) return 'הנקודות משני הצדדים של ה-[[0]]: סופרים עד [[0]] ומשם ממשיכים, כלומר מחברים';
  if ((k === 'neg' || k === 'pos') && same(v, Math.abs(p) + Math.abs(q))) return 'שתי הנקודות באותו צד של ה-[[0]]: לא מחברים, מחסרים את הקטן מהגדול';
  if (same(v, ans + 1)) return 'ספרתם נקודות ולא צעדים: מ-[[1]] עד [[3]] יש רק [[2]] צעדים';
  return `בדקו שוב: המרחק הוא ההפרש בין שיעורי ה-[[${ax(it)}]], הגדול פחות הקטן`;
}

export const check = (it, vals) => checkMixed([it.ans], vals, (i, v) => msgFor(it, v), ['המרחק']);

export function solvedLine(it) {
  const big = Math.max(it.p, it.q), small = Math.min(it.p, it.q);
  return `[[${minus(big, small)} = ${it.ans}]] יחידות`;
}
export const lesson = (it) => `כשלשתי נקודות יש אותו [[${other(it)}]], המרחק ביניהן הוא ההפרש בין שיעורי ה-[[${ax(it)}]]: הגדול פחות הקטן`;
