/* "השלימו את העץ" (qtypes st-4-1-b), tab "תרגול נוסף" of chapter "4. הסתברות: מאורע משלים ודו-שלבי" (no groups).
   A bag of a balls of colour A and b of colour B; two draws, without replacement (3 cards in 4) or with it.
   The tree has 6 branches: 'A', 'B' (first draw) and 'AA', 'AB', 'BA', 'BB' (second draw, after the first).
   Step 1: three missing branches (at least one of each draw), typed as fractions, checked exactly (2/6 = 1/3).
   Step 2: the probability of one path (the product of its two branches).
   Pure logic, no React. Tests: node --test src/topics/statistics/tree-fill.test.mjs */
import { checkMixed, sameQ } from './num-check.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${v}]]`;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const PAIRS = [
  { A: 'ירוק', B: 'צהוב', As: 'ירוקים', Bs: 'צהובים', ca: 'green', cb: 'yellow' },
  { A: 'אדום', B: 'כחול', As: 'אדומים', Bs: 'כחולים', ca: 'red', cb: 'blue' },
  { A: 'לבן', B: 'שחור', As: 'לבנים', Bs: 'שחורים', ca: 'white', cb: 'black' },
  { A: 'כחול', B: 'צהוב', As: 'כחולים', Bs: 'צהובים', ca: 'blue', cb: 'yellow' },
];
export const BRANCHES = ['A', 'B', 'AA', 'AB', 'BA', 'BB'];
export const PATHS = ['AA', 'AB', 'BA', 'BB'];
export const LETTERS = ['א', 'ב', 'ג'];

/** a branch's probability as [numerator, denominator] (not reduced, as the tree shows it) */
export function branch(it, id) {
  const { a, b, back } = it;
  const n = a + b;
  if (id === 'A') return [a, n];
  if (id === 'B') return [b, n];
  const first = id[0], second = id[1];
  const left = back ? n : n - 1;
  const la = back || first === 'B' ? a : a - 1;
  const lb = back || first === 'A' ? b : b - 1;
  return [second === 'A' ? la : lb, left];
}
/** a path's probability, reduced: [n, d] */
export function pathP(it, p) {
  const [x1, y1] = branch(it, p[0]), [x2, y2] = branch(it, p);
  const n = x1 * x2, d = y1 * y2, g = gcd(n, d) || 1;
  return [n / g, d / g];
}

/** one card: { key, pair, a, b, back, miss: [3 branch ids, in tree order], path } */
export function make(r = Math.random, key = 't1') {
  for (let t = 0; t < 5000; t++) {
    const a = ri(r, 2, 6), b = ri(r, 2, 5);
    if (a + b > 9 || a === b) continue;
    const back = r() < 0.25;
    const miss = [];
    while (miss.length < 3) { const id = pick(r, BRANCHES); if (!miss.includes(id)) miss.push(id); }
    if (!miss.some((id) => id.length === 1) || !miss.some((id) => id.length === 2)) continue;
    miss.sort((x, y) => BRANCHES.indexOf(x) - BRANCHES.indexOf(y));
    return { key, pair: pick(r, PAIRS), a, b, back, miss, path: pick(r, PATHS) };
  }
  throw new Error('no card');
}
export function makeDeck(r = Math.random) {
  let k = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `t${k + 1}`); if (!last || it.pair !== last.pair) break; }
    last = it; k += 1;
    return it;
  };
}

const col = (it, c) => (c === 'A' ? it.pair.A : it.pair.B);
/** a branch's name: "צהוב ראשון", "צהוב אחרי ירוק" */
export const nameOf = (it, id) => (id.length === 1 ? `${col(it, id)} ראשון` : `${col(it, id[1])} אחרי ${col(it, id[0])}`);
export const TEXT = { title: 'השלימו את העץ', label1: 'הענפים החסרים', label2: 'ההסתברות של מסלול' };
export function story(it) {
  const { a, b, pair, back } = it;
  const how = back ? 'מוציאים כדור, **מחזירים** אותו לשקית, ומוציאים שוב כדור.' : 'מוציאים כדור, **לא מחזירים** אותו לשקית, ומוציאים עוד כדור.';
  return `בשקית ${N(a)} כדורים ${pair.As} ו-${N(b)} כדורים ${pair.Bs}. ${how} בעץ חסרים שלושה ענפים.`;
}
export const rows1 = (it) => it.miss.map((id, i) => ({ name: `${LETTERS[i]}. ${nameOf(it, id)}`, frac: true }));

function msg1(it, id, f) {
  const n = it.a + it.b;
  if (id.length === 1) return `${nameOf(it, id)}: בהוצאה הראשונה יש בשקית ${N(n)} כדורים. כמה מהם ${id === 'A' ? it.pair.As : it.pair.Bs}?`;
  const [, y] = branch(it, id);
  const sib = id[0] + (id[1] === 'A' ? 'B' : 'A');
  const [sx] = branch(it, sib);
  if (!it.back) {
    const plain = branch({ ...it, back: true }, id);
    if (sameQ(f, plain[0], plain[1])) return `${nameOf(it, id)}: את הכדור הראשון לא החזירו, ולכן בהוצאה השנייה יש בשקית רק ${N(n - 1)} כדורים`;
  }
  if (sameQ(f, sx, y)) return `${nameOf(it, id)}: זה הענף השני שיוצא מאותה נקודה. שני הענפים מסתכמים ב-${N(1)}`;
  if (it.back) return `${nameOf(it, id)}: הכדור הראשון חזר לשקית, ולכן בהוצאה השנייה השקית כמו בהתחלה`;
  return `${nameOf(it, id)}: אחרי שהוציאו ${col(it, id[0])}, כמה כדורים נשארו בשקית, וכמה מהם ${id[1] === 'A' ? it.pair.As : it.pair.Bs}?`;
}
export const check1 = (it, vals) => checkMixed(it.miss.map((id) => branch(it, id)), vals, (i, f) => msg1(it, it.miss[i], f), it.miss.map((id, i) => `ענף ${LETTERS[i]}`));

const pathName = (it, p) => (p[0] === p[1] ? `שני כדורים ${p[0] === 'A' ? it.pair.As : it.pair.Bs}` : `קודם ${col(it, p[0])} ואחר כך ${col(it, p[1])}`);
export const ask2 = (it) => `מה ההסתברות להוציא ${pathName(it, it.path)}? המסלול מסומן בעץ.`;
export const rows2 = (it) => [{ name: pathName(it, it.path), frac: true }];
function msg2(it, f) {
  const p = it.path;
  const [x1, y1] = branch(it, p[0]), [x2, y2] = branch(it, p);
  if (sameQ(f, x1 * y2 + x2 * y1, y1 * y2)) return `חיברתם את שני הענפים. במסלול כופלים את ההסתברויות שלאורכו`;
  if (sameQ(f, x1, y1) || sameQ(f, x2, y2)) return 'זו ההסתברות של ענף אחד. במסלול יש שני ענפים, וכופלים ביניהם';
  if (!it.back) {
    const w = branch({ ...it, back: true }, p);
    if (sameQ(f, x1 * w[0], y1 * w[1])) return `לא החזירו את הכדור הראשון: הענף השני הוא ${N(`{${x2}|${y2}}`)}`;
  }
  return `כפלו את שני הענפים שלאורך המסלול: ${N(`{${x1}|${y1}} · {${x2}|${y2}}`)}`;
}
export const check2 = (it, vals) => checkMixed([pathP(it, it.path)], vals, (i, f) => msg2(it, f), ['ההסתברות']);

const frT = ([n, d]) => `{${n}|${d}}`;
export function solved1(it) {
  return it.miss.map((id, i) => {
    const [n, d] = branch(it, id), g = gcd(n, d);
    return `${LETTERS[i]}. ${nameOf(it, id)}: ${N(g > 1 ? `${frT([n, d])} = ${frT([n / g, d / g])}` : frT([n, d]))}`;
  });
}
export function solved2(it) {
  const p = it.path, b1 = branch(it, p[0]), b2 = branch(it, p), res = pathP(it, p);
  const raw = [b1[0] * b2[0], b1[1] * b2[1]];
  const mid = raw[0] === res[0] && raw[1] === res[1] ? '' : ` = ${frT(raw)}`;
  return `${N(`${frT(b1)} · ${frT(b2)}${mid} = ${frT(res)}`)}`;
}
export const lesson = `שני הענפים שיוצאים מאותה נקודה מסתכמים ב-${N(1)}, וההסתברות של מסלול היא מכפלת הענפים שלאורכו.`;
