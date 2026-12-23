/* qtype tri-3-11-c "משולשים צמודים": two, three or four equal equilateral triangles in a row make a quadrilateral → its four angles (typed in the
   drawing) → its perimeter. Changed from his card (two triangles only): with two the four angles are always the same. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { layout, snugH } from '../../../components/geo/geo-core.js';
import { deg } from './iso.js';
import { side } from './right.js';

export const CM = 'ס"מ';
export const TEXT = {
  title: 'משולשים צמודים', label1: '1. ארבע הזוויות', label2: '2. ההיקף',
  hint: 'אפשר ללחוץ על סימן שאלה אחר בציור ולהתחיל ממנו',
  lesson: 'בכל זווית של הצורה סופרים כמה זוויות של [[60°]] נפגשות שם. בהיקף סופרים רק את הצלעות שמסביב',
};
export const COUNT = { 2: 'שני', 3: 'שלושה', 4: 'ארבעה' };
const SETS = ['ABCD', 'KLMN', 'PQRS', 'DEFG'], UP = Math.sqrt(3) / 2, r9 = (v) => Math.round(v * 1e9) / 1e9;
export const KINDS = [2, 3, 4];
/** one row, laid down: corners in order, [x, y], and the points in the middle of the long sides */
const ROW = {
  2: { pts: [[0, 0], [1, 0], [1.5, UP], [0.5, UP]], mid: [], cuts: [[1, 3]], n: [1, 2, 1, 2] },
  3: { pts: [[0, 0], [2, 0], [1.5, UP], [0.5, UP]], mid: [[1, 0]], cuts: [['0', 3], ['0', 2]], n: [1, 1, 2, 2] },
  4: { pts: [[0, 0], [2, 0], [2.5, UP], [0.5, UP]], mid: [[1, 0], [1.5, UP]], cuts: [['0', 3], ['0', '1'], ['1', 1]], n: [1, 2, 1, 2] },
};
/** the rows of two may also stand on another side; the longer ones only lie down (or a little turned), so the drawing is large on a phone */
const TURNS = { 2: [0, 60, -60, 90, 180], 3: [0, 180, 15, -15], 4: [0, 180, 12, -12] };

export function makeCard(r, k, key) {
  const R = ROW[k], turn = pick(r, TURNS[k]), flip = r() < 0.5, set = pick(r, SETS), from = ri(r, 0, 3), back = r() < 0.5, s = ri(r, 3, 12), P = (k + 2) * s;
  const c = Math.cos(turn * Math.PI / 180), z = Math.sin(turn * Math.PI / 180), put = ([x, y]) => { const u = flip ? -x : x; return [r9(u * c - y * z), r9(u * z + y * c)]; };
  const l = [0, 1, 2, 3].map((i) => set[(((back ? -i : i) + from) % 4 + 4) % 4]), at = (i) => (typeof i === 'string' ? `_${i}` : l[i]);
  const points = Object.fromEntries([...R.pts.map((p, i) => [l[i], put(p)]), ...R.mid.map((p, i) => [`_${i}`, put(p)])]);
  const mids = { 3: { '0-1': '_0' }, 4: { '0-1': '_0', '2-3': '_1' } }[k] || {}, edges = [0, 1, 2, 3].flatMap((i) => { const j = (i + 1) % 4, m = mids[`${i}-${j}`]; return m ? [[l[i], m], [m, l[j]]] : [[l[i], l[j]]]; });
  const val = (n) => ({ value: deg(60 * n) });
  const fig = {
    points, hide: Object.keys(points).filter((n) => n[0] === '_'), polys: [{ id: 'q', pts: l }], segs: R.cuts.map(([a, b]) => ({ a: at(a), b: at(b), kind: 'helper' })),
    sides: [...edges, ...R.cuts.map(([a, b]) => [at(a), at(b)])].map(([a, b]) => ({ a, b, ticks: 1 })),
    // the angle of a corner where two triangles meet: ONE arc over the line that splits it (wide), so its number is read as the whole angle
    angles: l.map((v, i) => { const a = l[(i + 3) % 4], b = l[(i + 1) % 4]; return { id: `a:${v}`, v, a, b, ...(R.n[i] === 2 ? { wide: true } : {}), ...val(R.n[i]) }; }),
  };
  const first = edges.findIndex(([a, b]) => a === l[0] || b === l[0]), len = edges[(first + ri(r, 0, edges.length - 1)) % edges.length];
  const fig2 = { ...fig, sides: fig.sides.map((x) => (x.a === len[0] && x.b === len[1] ? { ...x, value: String(s) } : x)), angles: [] };
  const names = [...set], start = ri(r, 0, 3), order = [0, 1, 2, 3].map((i) => names[(start + i) % 4]);
  const parts = order.map((v) => {
    const n = R.n[l.indexOf(v)];
    return { id: `a:${v}`, name: `∢${v}`, answer: 60 * n, unit: '°', n, msg: (x) => {
      if (x <= 0) return 'גודל של זווית גדול מ-[[0°]]';
      if (n === 2 && x === 60) return `ליד [[${v}]] נפגשים שני משולשים, ו-[[60°]] היא זווית של משולש אחד`;
      if (n === 2 && x === 180) return `ליד [[${v}]] נפגשים פחות משלושה משולשים`;
      if (n === 1 && x === 120) return `ליד [[${v}]] יש רק משולש אחד`;
      return `כל זוויות המשולש שווה הצלעות שוות. כמה משולשים נפגשים ליד [[${v}]]?`;
    } };
  });
  const msgP = (v) => {
    if (v <= 0) return 'אורך הוא מספר גדול מ-[[0]]';
    if (v === s) return `[[${s}]] הוא האורך של צלע אחת של משולש`;
    if (v === 3 * k * s) return k === 2 ? 'ספרתם את הצלעות של שני המשולשים. הצלע המשותפת נמצאת בתוך הצורה' : 'ספרתם את הצלעות של כל המשולשים. הצלעות המשותפות נמצאות בתוך הצורה';
    if (v === (2 * k + 1) * s) return k === 2 ? 'הצלע המשותפת נמצאת בתוך הצורה, והיא לא חלק מההיקף' : 'הצלעות המשותפות נמצאות בתוך הצורה, והן לא חלק מההיקף';
    if (k > 2 && v === 4 * s) return 'לא כל ארבע הצלעות של המרובע שוות. יש צלע שבנויה משתי צלעות של משולשים';
    if (v === k * s) return 'ספרתם צלע אחת לכל משולש. ספרו את כל הצלעות שמסביב לצורה';
    return 'ספרו כמה צלעות של משולשים יש מסביב לצורה, בלי הקווים שבתוכה';
  };
  return {
    key, kind: k, k, s, P, l, fig, fig2, parts, len: side(...len), turn, flip,
    text: `${COUNT[k]} משולשים שווי צלעות, כולם זהים, צמודים זה לזה ויוצרים מרובע אחד. מה הגודל של כל זווית במרובע [[${set}]]?`,
    text2: `אורך הצלע של כל משולש הוא [[${s}]] ${CM}`, ask2: `מה ההיקף של המרובע [[${set}]]?`,
    check: (vals) => checkBoxes([P], vals, (i, v) => msgP(v), ['היקף']),
    solved: `ההיקף: [[${k + 2} * ${s} = ${P}]] ${CM}`,
    figLabel: `${COUNT[k]} משולשים שווי צלעות צמודים, ויחד הם המרובע ${set}`, figLabel2: `אותה צורה. אורך צלע של משולש: ${s} סנטימטרים`,
    sig: `${k}${turn}${flip}${set}${from}${back}${s}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), (q, kind, key) => { for (let t = 0; ; t++) { const c = makeCard(q, kind, key); if (t > 30 || [c.fig, c.fig2].every((f) => !layout(f, { H: snugH(f) }).errors.length)) return c; } }, 'jt');
