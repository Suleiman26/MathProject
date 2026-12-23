/* qtype qd-4-1-f "מקבילית משני משולשים": a triangle with its three angles and a marked side, and a copy of it. The copy is turned half a turn
   and put on the marked side → a parallelogram; then its acute and its obtuse angle. Pure. Screen: ./TwoCopies.jsx.
   All three sides give a parallelogram, so the copy snaps to all three; only the marked one is the task. */
import { pick } from '../../equations-advanced/more-kit.js';
import { checkNums, deck, sumLine } from './qd-kit.js';
import { mistake } from './story-kit.js';
import { slotOf, boundPose } from './pieces-kit.js';
import { layout } from '../../../components/geo/geo-core.js';

export const TEXT = {
  title: 'מקבילית משני משולשים', label1: '1. מצמידים את העותק', label2: '2. זוויות המקבילית', turn: 'חצי סיבוב',
  text: 'מצמידים עותק של המשולש לצלע המסומנת, ומתקבלת מקבילית. מה הזוויות שלה?',
  ask1: 'סובבו את העותק חצי סיבוב, והצמידו אותו לצלע המסומנת', hint: 'גוררים את העותק, או לוחצים על צלע של המשולש',
  still: 'קודם סובבו את העותק והצמידו אותו', loose: 'העותק עוד לא צמוד לצלע שלמה של המשולש',
  flat: 'העותק עוד לא הסתובב חצי סיבוב', other: 'יצאה מקבילית, אבל הצמדתם לצלע אחרת', solved: 'התקבלה מקבילית',
  lesson: 'מקבילית בנויה משני משולשים זהים, ולכן הזוויות הנגדיות שלה שוות',
};
export const H = 240, PAD = 12;
/** how many arcs mark the corners [left, right, top], in the triangle and in its copy: one on top, where a low triangle has the least room */
export const ARCS = [2, 3, 1];
const tan = (d) => Math.tan((d * Math.PI) / 180);
/** the triangles (angles 40-85 by 5, all different) */
export const TRI = [];
for (let a = 40; a <= 85; a += 5) for (let b = a + 5; b <= 85; b += 5) { const c = 180 - a - b; if (c > b && c <= 85) TRI.push([a, b, c]); }
/** [angle at the left, at the right, on top], the marked side = opposite which of them (0, 1, 2). Never opposite 85: that parallelogram
    has angles of 85 and 95 and looks like a rectangle. The largest angle is on top, so the drawing stays low. */
export const LIST = TRI.flatMap(([a, b, c]) => [0, 1, 2].filter((k) => [a, b, c][k] < 85).map((k) => ({ t: [a, b, c], k })));
/** base 1, from the angles */
export function shape([p, q]) {
  const h = (tan(p) * tan(q)) / (tan(p) + tan(q)), a = h / tan(p), P = [0, 0], Q = [1, 0], R = [a, h], tri = [P, Q, R];
  // the copy on the side opposite corner i = the triangle turned about the middle of that side
  const slots = [0, 1, 2].map((i) => { const u = tri[(i + 1) % 3], v = tri[(i + 2) % 3]; return { id: String(i), pts: tri.map((x) => [u[0] + v[0] - x[0], u[1] + v[1] - x[1]]) }; });
  // the copy waits in the free corner under the triangle, a little away from it
  const g = 0.05, s = a <= 0.5 ? [-a - g, -h - g] : [1 - a + g, -h - g];
  return { tri, slots, home: tri.map((x) => [x[0] + s[0], x[1] + s[1]]), frame: [[a - 1 - g, -h - g], [a + 1 + g, h]] };
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', [t0, k0] = his ? [[50, 60, 70], 1] : (({ t, k }) => [t, k])(pick(r, LIST.filter((x) => x.k === Number(kind))));
  const flip = !his && r() < 0.5, t = flip ? [t0[1], t0[0], t0[2]] : t0, k = flip && k0 < 2 ? 1 - k0 : k0;
  const s = shape(t), small = t[k], parts = [t[(k + 1) % 3], t[(k + 2) % 3]].sort((x, y) => x - y), big = parts[0] + parts[1], [A, B, C] = s.tri, side = [['_B', '_C'], ['_C', '_A'], ['_A', '_B']][k];
  const c = { key, kind, t, k, small, big, parts, ...s, side, sig: `${t0}|${k0}` };
  const ang = (v, a, b, i) => ({ v, a, b, id: `a:${i}`, arcs: ARCS[i], value: `${t[i]}°` });
  c.fig = {
    points: { _A: A, _B: B, _C: C }, hide: ['_A', '_B', '_C'], frame: s.frame, polys: [{ id: 't', pts: ['_A', '_B', '_C'] }], segs: [], sides: [],
    angles: [ang('_A', '_C', '_B', 0), ang('_B', '_A', '_C', 1), ang('_C', '_B', '_A', 2)],
  };
  c.label = `משולש עם זוויות ${t[0]}, ${t[1]} ו-${t[2]} מעלות, ולידו עותק שלו`;
  c.home0 = { d: [0, 0], turn: 0 };
  const mid = (P) => P.reduce((m, x) => [m[0] + x[0] / 3, m[1] + x[1] / 3], [0, 0]), c0 = mid(s.home);
  c.to = (i) => { const m = mid(s.slots[i].pts); return { turn: 180, d: [m[0] - c0[0], m[1] - c0[1]] }; };
  c.turned = (pose) => boundPose(layout(c.fig, { H, pad: PAD }), s.home, pose);
  c.on = (pose) => slotOf(s.home, pose, s.slots);
  c.check1 = (pose) => {
    const on = c.on(pose);
    if (on === String(k)) return { ok: true };
    if (on !== null) return { msg: TEXT.other };
    if (!pose.turn) return pose.d[0] || pose.d[1] ? { msg: TEXT.flat } : { empty: true, note: TEXT.still };
    return { empty: true, note: TEXT.loose };
  };
  c.keyOf = (pose) => (pose.turn ? c.on(pose) || 'loose' : 'flat');
  c.check2 = checkNums(c, 2, {
    answers: [small, big], names: ['זווית החדה', 'זווית הקהה'],
    msg: (i, v) => {
      if (v <= 0 || v >= 180) return 'כל זווית במקבילית גדולה מ-[[0°]] וקטנה מ-[[180°]]';
      const one = 'בקודקוד הזה נפגשות שתי זוויות: מחברים אותן';
      if (i === 0) {
        if (v >= 90) return 'זווית חדה קטנה מ-[[90°]]';
        return mistake(v, parts.map((x) => [x, `ליד הזווית [[${x}°]] של המשולש עומדת גם זווית של העותק`]), 'חפשו קודקוד של המקבילית שיש בו רק זווית אחת');
      }
      return mistake(v, [...parts.map((x) => [x, one]), ...parts.map((x) => [x + small, 'חיברתם שתי זוויות של המשולש, אבל לא אלה שנפגשות בקודקוד של המקבילית'])], v <= 90 ? 'זווית קהה גדולה מ-[[90°]]' : one);
    },
  });
  c.intro = `זוויות המשולש: [[${t[0]}°]] ו-[[${t[1]}°]] ו-[[${t[2]}°]]`;     // with the keypad open the drawing is out of sight
  c.done2 = `הזווית [[${small}°]] נשארת לבד בקודקוד שלה. [[${parts[0]} + ${parts[1]} = ${big}]], והזוויות הנגדיות שוות`;
  c.line = sumLine([small, big, small, big]);
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['0', '1', '2'], make: makeCard, prefix: 'tc' });
