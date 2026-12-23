/* qtype tri-3-10-f "איזה גובה חוצה?": six small isosceles triangles, each with an altitude: to the base (it bisects it) or to a leg (it does not).
   Tick all that surely bisect; then one of them large: half of the base ↔ the whole base. Both kinds come from the SAME triangles and turns, the
   base is never the side at the bottom, nothing is equilateral or close to it. Pure, no React. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { layout, snugH } from '../../../components/geo/geo-core.js';
import { miniLayout } from '../../../components/geo/mini-core.js';
import { distPointSeg } from '../../new/chapters/geometry/geo.js';
import { looksHonest } from './iso.js';
import { triFig, turnsOf } from './a2-kit.js';
import { side, sideId } from './right.js';

const CM = 'ס"מ';
export const TEXT = {
  title: 'איזה גובה חוצה?', label1: '1. הגבהים שחוצים צלע', label2: '2. אורך בבסיס',
  ask: 'בכל משולש שווה שוקיים מצויר גובה. באילו משולשים הגובה חוצה בוודאות את הצלע שהוא יורד אליה? סמנו את כולם',
  why: 'במשולשים שסומנו הגובה יורד לבסיס, ולכן הוא גם תיכון',
  lesson: 'במשולש שווה שוקיים הגובה לבסיס חוצה את הבסיס. לפני שמחלקים בשתיים בודקים לאיזו צלע הגובה יורד',
  legs: 'באחד המשולשים שסימנתם הגובה יורד לשוק, לא לבסיס',
  legsMany: 'בכמה מהמשולשים שסימנתם הגובה יורד לשוק, לא לבסיס',
  miss: 'חסר משולש: חפשו עוד גובה שיורד לבסיס',
  missMany: 'חסרים משולשים: חפשו עוד גבהים שיורדים לבסיס',
};
const tan = (a) => Math.tan(a * Math.PI / 180), cos = (a) => Math.cos(a * Math.PI / 180);
/** base angles whose triangle may carry either altitude: acute, honest (iso.js), the foot on the leg clearly not in its middle, and the two parts of
    either altitude do not look isosceles */
export const okBase = (b) => { const a = 180 - 2 * b; return a >= 28 && looksHonest(b) && a < 84 && Math.abs(cos(a) - 0.5) >= 0.12 && [a, b].every((x) => Math.abs(tan(x) - 1) >= 0.12); };
export const BASES = Array.from({ length: 40 }, (_, i) => 40 + i).filter(okBase);

/** l = [apex, base corner, base corner, foot] · to: 'base' | 'leg' (from the first base corner to the opposite leg) · bisected: the two halves of the base get
    their equal marks · more: more sides */
export function figure({ l, b, to, turn, bisected = false, more = [] }) {
  const [A, B, C, F] = l, f = triFig({ names: [A, B, C], angs: { [A]: 180 - 2 * b, [B]: b, [C]: b }, turn, equal: [side(A, B), side(A, C)] });
  const P = f.points, k = cos(180 - 2 * b), mid = to === 'base', from = mid ? A : B, [p, q, t] = mid ? [B, C, 0.5] : [A, C, k];
  return {
    ...f, points: { ...P, [F]: [P[p][0] + (P[q][0] - P[p][0]) * t, P[p][1] + (P[q][1] - P[p][1]) * t] },
    segs: [{ a: from, b: F, kind: 'helper' }], sides: [...f.sides, ...(bisected && mid ? [{ a: B, b: F, ticks: 2 }, { a: F, b: C, ticks: 2 }] : []), ...more],
    angles: [{ v: F, a: from, b: !mid && k < 0.5 ? p : q, right: true }],   // the square on the side of the foot without the equal mark
  };
}
const L4 = ['A', 'B', 'C', '_M'], angs = (l, b) => ({ [l[0]]: 180 - 2 * b, [l[1]]: b, [l[2]]: b });
export const turns = (b) => turnsOf(L4.slice(0, 3), angs(L4, b), 'BC');
/** on the small drawing the equal mark of a leg is far from the altitude, its foot and its square, and the marks of the two halves (after the check) do not touch it */
export function small(p) {
  const L = miniLayout(figure({ ...p, l: L4, bisected: true })), F = L.pts._M;
  const alt = L.lines.find((g) => g.kind === 'helper');
  return L.marks.ticks.every((t) => (t.id.includes('_M') || distPointSeg([(t.x1 + t.x2) / 2, (t.y1 + t.y2) / 2], alt.a, alt.b) >= 9) && Math.hypot((t.x1 + t.x2) / 2 - F[0], (t.y1 + t.y2) / 2 - F[1]) >= (t.id.includes('_M') ? 16 : 14));
}
/** every small triangle: { b, to, turn }; `both`: a triangle and turn that can carry either altitude */
export const SHAPES = BASES.flatMap((b) => turns(b).map((turn) => ({ b, turn }))).filter((s) => ['base', 'leg'].every((to) => small({ ...s, to })));

const DRAWN = BASES.filter((b) => SHAPES.some((s) => s.b === b));

const NAMES = [['A', 'B', 'C', 'M'], ['K', 'L', 'M', 'N'], ['D', 'E', 'F', 'H'], ['P', 'Q', 'R', 'S']];
const clean = (fig) => !layout(fig, { H: snugH(fig) }).errors.length;
export const KINDS = ['2half', '3whole', '4half', '2whole', '3half', '4whole'];   // how many bisect · what is given in step 2

export function makeCard(r, kind, key) {
  const n = Number(kind[0]), given = kind.slice(1);
  let list, big, fig, l, B, h;
  do {
    const used = shuffle(r, DRAWN).slice(0, 6), to = shuffle(r, Array.from({ length: 6 }, (_, i) => (i < n ? 'base' : 'leg')));
    list = used.map((b, i) => ({ key: `f${i + 1}`, to: to[i], ...pick(r, SHAPES.filter((s) => s.b === b)) }));
    big = pick(r, list.filter((x) => x.to === 'base'));
    l = pick(r, NAMES); B = r() < 0.5 ? l[1] : l[2]; h = ri(r, 3, 15);
    fig = figure({ ...big, l, more: [{ a: B, b: l[3], ...(given === 'half' ? { value: String(h) } : { ask: String(h) }) }] });
  } while (!clean(fig));
  const right = list.filter((x) => x.to === 'base').map((x) => x.key);
  const [A, b1, c1, F] = l, half = side(B, F), base = side(b1, c1), ans = given === 'half' ? 2 * h : h, w = 2 * h;
  const both = `[[${side(b1, F)} = ${side(F, c1)}]]`, mid = `הגובה לבסיס מגיע לאמצע הבסיס, ולכן ${both}`;
  const m = (v) => {
    if (v <= 0) return 'אורך הוא מספר גדול מ-[[0]]';
    if (given === 'half') return v === h ? `[[${h}]] הוא האורך של [[${half}]], שהוא רק חצי מהבסיס` : v < h ? `[[${half}]] הוא כבר חצי מהבסיס, והבסיס כולו ארוך ממנו` : mid;
    return v === w ? `[[${w}]] הוא אורך הבסיס כולו, ו-[[${half}]] הוא רק חלק ממנו` : v > w ? `[[${half}]] הוא חלק מהבסיס, ולכן הוא קצר מ-[[${w}]]` : mid;
  };
  return {
    key, kind, list, right, big, l, h, given, fig, ans, partId: sideId(B, F),
    msg: (picked) => { const k = picked.filter((x) => !right.includes(x)).length; return k > 1 ? TEXT.legsMany : k ? TEXT.legs : right.filter((x) => !picked.includes(x)).length > 1 ? TEXT.missMany : TEXT.miss; },
    text: `אחד המשולשים מהציור הקודם: [[${side(A, F)}]] הוא הגובה לבסיס [[${base}]], ונתון [[${given === 'half' ? half : base} = ${given === 'half' ? h : w}]] (בס"מ). מה האורך של [[${given === 'half' ? base : half}]]?`,
    rows: [{ name: `אורך ${given === 'half' ? base : half}`, unit: CM }], check: (vals) => checkBoxes([ans], vals, (i, v) => m(v), ['אורך']),
    solved: given === 'half' ? `[[${base} = 2 * ${h} = ${w}]] ${CM}` : `[[${half} = ${w} : 2 = ${h}]] ${CM}`,
    figLabel: `משולש שווה שוקיים ${A}${b1}${c1} והגובה ${A}${F} לבסיס ${b1}${c1}`,
    sig: `${kind}|${h}|${list.map((x) => `${x.b}${x.to[0]}${Math.round(x.turn)}`).join()}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'wh');
export const mini = (x, bisected) => figure({ ...x, l: L4, bisected });
