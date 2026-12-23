/* qtype qd-6-1-d "מושכים את הזנב": a kite whose corner B slides along the axis. ∢T is fixed and written, the slider is ∢B. First ∢R has to
   be a given size (so ∢B is worked out: 360 minus ∢T, minus twice ∢R), then all four sides have to be equal (∢B = ∢T).
   ∢R is never live: only a checked place tells it. */
import { pick } from '../../equations-advanced/more-kit.js';
import { deck } from './qd-kit.js';
import { startFar, span } from '../../../components/slide/slide-range.js';
import { ring, text, arc, ticks, wedgeText } from '../../../components/slide/live-pic.js';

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
/** the finished table: R = the ∢R of step 1, B = its answer (the answer of step 2 is T itself), list = the slider's ranges [from, to] in
    which every number stands free at every place. Built and proved by buildPool() in kite-tail.test.mjs: drawing every scene takes
    seconds, so it never runs on the page. */
export const POOL = [
  { T: 60, R: 105, B: 90, list: [[55,100],[55,105]] },
  { T: 65, R: 95, B: 105, list: [[60,110]] },
  { T: 65, R: 100, B: 95, list: [[50,100],[55,100],[55,105],[55,110],[60,105],[60,110]] },
  { T: 65, R: 105, B: 85, list: [[50,95],[50,100],[55,100],[55,105]] },
  { T: 70, R: 95, B: 100, list: [[55,105],[60,105],[60,110],[60,115],[65,110],[65,115]] },
  { T: 70, R: 100, B: 90, list: [[50,100],[50,105],[55,100],[55,105],[60,105],[60,110]] },
  { T: 75, R: 85, B: 115, list: [[70,120]] },
  { T: 75, R: 115, B: 55, list: [[45,95]] },
  { T: 80, R: 85, B: 110, list: [[65,115],[70,115],[70,120],[75,120],[75,125]] },
  { T: 80, R: 110, B: 60, list: [[45,95],[45,100],[50,95],[50,100]] },
  { T: 80, R: 115, B: 50, list: [[45,95]] },
  { T: 85, R: 75, B: 125, list: [[80,130]] },
  { T: 85, R: 80, B: 115, list: [[65,125],[70,120],[70,125],[75,120],[75,125],[80,125],[80,130]] },
  { T: 85, R: 105, B: 65, list: [[45,95],[45,100],[50,95],[50,100],[50,105],[55,100],[55,105]] },
  { T: 85, R: 110, B: 55, list: [[45,95],[45,100],[50,95],[50,100]] },
  { T: 90, R: 75, B: 120, list: [[70,130],[75,125],[75,130],[80,125],[80,130],[80,135],[80,140],[80,145]] },
  { T: 90, R: 80, B: 110, list: [[70,120],[70,125],[70,130],[75,120],[75,125],[75,130],[80,125],[80,130]] },
  { T: 90, R: 100, B: 70, list: [[50,100],[50,105],[55,100],[55,105],[55,110],[60,105],[60,110]] },
  { T: 90, R: 105, B: 60, list: [[45,95],[45,100],[50,95],[50,100],[50,105],[55,100],[55,105]] },
  { T: 90, R: 110, B: 50, list: [[45,95]] },
  { T: 95, R: 75, B: 115, list: [[75,125],[75,130],[75,135],[75,140],[80,125],[80,130],[80,135],[80,140]] },
  { T: 95, R: 100, B: 65, list: [[50,100],[50,105],[50,110],[55,100],[55,105],[55,110],[60,105],[60,110]] },
  { T: 95, R: 105, B: 55, list: [[50,100]] },
  { T: 100, R: 95, B: 70, list: [[50,110],[55,105],[55,110],[55,115],[60,105],[60,110],[60,115],[60,120],[65,110],[65,115]] },
  { T: 105, R: 95, B: 65, list: [[55,115],[60,110]] },
  { T: 110, R: 80, B: 90, list: [[65,125],[65,130],[70,120],[70,125],[70,130],[70,135],[75,120],[75,125],[75,130],[75,135],[80,125],[80,130]] },
  { T: 110, R: 85, B: 80, list: [[55,120],[60,120],[65,115],[65,120],[65,125],[65,130],[70,115],[70,120],[70,125],[70,130],[70,135],[75,120],[75,125]] },
  { T: 115, R: 75, B: 95, list: [[70,130],[70,135],[70,140],[70,145],[75,125],[75,130],[75,135],[75,140],[80,125],[80,130],[80,135],[80,140]] },
  { T: 115, R: 80, B: 85, list: [[60,125],[65,125],[65,130],[65,135],[70,120],[70,125],[70,130],[70,135],[70,140],[70,145],[75,120],[75,125],[75,130],[75,135],[75,140],[80,125],[80,130]] },
  { T: 115, R: 85, B: 75, list: [[60,125],[65,125],[65,130],[65,135],[70,120]] },
  { T: 120, R: 75, B: 90, list: [[65,130],[65,135],[65,140],[70,130],[70,135],[70,140],[70,145],[75,125],[75,130],[75,135],[75,140],[75,145],[80,125],[80,130],[80,135],[80,140],[80,145]] },
  { T: 125, R: 75, B: 85, list: [[65,135],[65,140],[65,145],[70,135],[70,140],[70,145],[75,135],[75,140],[75,145],[80,130]] },
  { T: 125, R: 80, B: 75, list: [[65,135],[65,140],[65,145]] },
  { T: 130, R: 75, B: 80, list: [[65,140],[70,140],[70,145]] },
];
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
    solved: `[[2 * ${R} + ${T} = ${2 * R + T}]], ולכן [[∢B]] היא [[360 - ${2 * R + T} = ${B}]]`,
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
