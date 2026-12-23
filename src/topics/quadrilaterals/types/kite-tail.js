/* qtype qd-6-1-d "מושכים את הזנב": a kite whose corner B slides along the axis. ∢T is fixed and written, the slider is ∢B. First ∢R has to
   be a given size (so ∢B is worked out: 360 minus ∢T, minus twice ∢R), then all four sides have to be equal (∢B = ∢T).
   ∢R is never live: only a checked place tells it. */
import { pick } from '../../equations-advanced/more-kit.js';
import { deck } from './qd-kit.js';
import { apart, startFar, span } from '../../../components/slide/slide-range.js';
import { ring, text, arc, ticks, wedgeText, sceneErrors } from '../../../components/slide/live-pic.js';

export const TEXT = {
  title: 'מושכים את הזנב', label1: '1. זוויות הצד', label2: '2. ארבע צלעות שוות', slider: 'הזווית B',
  lesson: 'זוויות הצד שוות בכל מצב. כשכל הצלעות שוות מתקבל מעוין, ואז גם [[∢T = ∢B]]',
};
const cot = (d) => 1 / Math.tan((d * Math.PI) / 180), side = (T, B) => (360 - T - B) / 2;
const TOP = 27, LOW = 27, HIGH = 186, WIDE = 116;
/** T and the two side corners never move; the scale is that of the longest tail in the range */
export function picOf({ T, a }) {
  const up = cot(T / 2), u = Math.min(HIGH / (up + cot(a / 2)), WIDE), H = Math.round(TOP + (up + cot(a / 2)) * u + LOW), mid = TOP + up * u;
  const pT = [144, TOP], pR = [144 + u, mid], pL = [144 - u, mid];
  return ({ v, at = v, over = false, ok = false, side: s = null, goal = 1 }) => {
    const pB = [144, mid + cot(at / 2) * u], pts = [pT, pR, pB, pL], rh = over && goal === 2 && ok;
    const t = [text(144, TOP - 15, 'T', 'letter'), text(pR[0] + 14, mid, 'R', 'letter'), text(144, pB[1] + 15, 'B', 'letter'), text(pL[0] - 14, mid, 'L', 'letter'),
      wedgeText(pT, pR, pL, `${T}°`), wedgeText(pB, pL, pR, `${v}°`)];
    if (s) t.push(wedgeText(pR, pT, pB, s, 'value', { from: 23, more: { ok } }));
    return {
      h: H, fills: [{ pts, ok: ok && over }], lines: ring(pts, 'main', { ok: ok && over }), texts: t,
      marks: [ticks(pT, pR, 1), ticks(pT, pL, 1), ticks(pR, pB, rh ? 1 : 2), ticks(pL, pB, rh ? 1 : 2), arc(pT, pR, pL), arc(pB, pL, pR), arc(pR, pT, pB, 15)],
    };
  };
}
/** every number is free of the others at every place, ∢R of a checked place too */
const reads = (T, a, vals) => { const draw = picOf({ T, a }); return vals.every((v) => !sceneErrors(draw({ v, side: `${side(T, v)}°` }), 8).length); };
/** [T, B1 (the answer of step 1), from, to]; the answer of step 2 is T itself */
export const POOL = [];
for (let T = 50; T <= 130; T += 5) for (let R = 75; R <= 135; R += 5) {
  const B = 360 - T - 2 * R; if (R === 90 || R === T || R === B || Math.abs(B - T) < 15) continue;
  const list = [];
  for (let a = 35; a <= 80; a += 5) for (let b = 95; b <= 145; b += 5) {
    const v = span(a, b, 5); if (v.length < 10 || !v.includes(B) || !v.includes(T) || !apart(v, B, 0.1) || !apart(v, T, 0.1)) continue;
    if (cot(T / 2) + cot(a / 2) <= 3.75 && reads(T, a, v)) list.push([a, b]);
  }
  if (list.length) POOL.push({ T, R, B, list });
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', x = his ? { T: 80, R: 110, B: 60, list: POOL.find((p) => p.T === 80 && p.R === 110).list } : pick(r, POOL), [a, b] = his ? x.list[0] : pick(r, x.list), { T, R, B } = x, vals = span(a, b, 5);
  const c = { key, kind, T, R, B, a, b, vals, start: his ? 90 : startFar(r, vals, [B, T], 2), sig: `${T},${R}` };
  c.text = `בדלתון [[TRBL]] זווית הראש [[∢T]] היא [[${T}°]] והיא לא משתנה. הקודקוד [[B]] זז. כמה מעלות צריכה להיות [[∢B]] כדי שהזווית [[∢R]] תהיה [[${R}°]]?`;
  c.ask2 = 'ועכשיו: באיזו זווית [[∢B]] כל ארבע הצלעות שוות?';
  c.draw = picOf(c);
  c.figLabel = (v) => `דלתון TRBL. זווית T ${T} מעלות, זווית B ${v} מעלות. הצלעות TR ו-TL שוות, והצלעות RB ו-BL שוות`;
  const set = { label: TEXT.slider, min: a, max: b, step: 5, fmt: (v) => `${v}°` };
  c.slide1 = {
    label: TEXT.label1, sliders: [{ ...set, start: c.start }], answer: B,
    check: (v) => (v === B ? { ok: true } : { msg: `כש-[[∢B]] היא [[${v}°]], הזווית [[∢R]] היא [[${side(T, v)}°]]` }),
    solved: `[[360 - ${T + B} = ${2 * R}]], ולכן [[∢R = ∢L = ${R}°]]`,
  };
  c.slide2 = {
    label: TEXT.label2, sliders: [{ ...set, start: B }], answer: T,
    check: (v) => (v === T ? { ok: true } : { msg: `כש-[[∢B]] היא [[${v}°]], הצלעות [[RB]] ו-[[LB]] ${v < T ? 'ארוכות' : 'קצרות'} מהצלעות [[TR]] ו-[[TL]]` }),
    solved: `כל הצלעות שוות: מתקבל מעוין, ו-[[∢T = ∢B = ${T}°]]`,
  };
  /** what the picture gets for the state of the two steps: now = { v, tested, over } of the step on the screen */
  c.see = (now, goal) => {
    const good = now.v === (goal === 1 ? B : T), shown = now.over || (goal === 1 ? now.tested === now.v : now.v === B);
    return { ...now, goal, ok: now.over && good, side: shown ? `${side(T, now.v)}°` : null };
  };
  return c;
}
export const sideOf = side;
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['card'], make: makeCard, prefix: 'kt' });
