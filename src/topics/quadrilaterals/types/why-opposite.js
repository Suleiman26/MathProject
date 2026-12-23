/* qtype qd-3-1-f "למה נגדיות שוות?": from an angle of a rhombus to the opposite one in two taps, through the four angles around a corner beside it.
   By turns the way is "corresponding, then alternate" or "alternate, then corresponding": both equal angles at the corner are right in half of
   the cards, so the eye alone does not find the right one. Pure, no React. */
import { pick, shuffle } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { deck, QUAD } from './qd-kit.js';
import { roomIn, turned, withSectors } from './t1-kit.js';

export const TEXT = {
  title: 'למה נגדיות שוות?', labels: ['1. זווית ליד קודקוד סמוך', '2. זווית במעוין'],
  hint: 'לחצו על אחת הזוויות הצבועות, ואחר כך על "בדיקה"', empty: 'קודם לחצו על אחת הזוויות הצבועות',
  lesson: 'שתי זוויות נגדיות במעוין שוות לאותה זווית שמחוץ למעוין, ולכן הן שוות זו לזו',
};
export const H = 256, PAD = 26, OUT = 0.5;
/** without 85, 90, 95 (they look alike) and not sharper than 60 (every sector has room for a finger, FINGER px) */
export const ANGLES = [60, 65, 70, 75, 80, 100, 105, 110], FINGER = 44;
const R = Math.PI / 180, TURNS = Array.from({ length: 24 }, (_, i) => i * 15);
/** S = the given corner, N = the one beside it (its sides go on past it, to E and F), O = opposite S, M = the last one */
const corners = (S, N) => { const O = QUAD[(QUAD.indexOf(S) + 2) % 4]; return { S, N, O, M: QUAD.find((x) => ![S, N, O].includes(x)) }; };
const at = (deg, { S, N, M, O }, flip, turn) => {
  const m = [Math.cos(deg * R), Math.sin(deg * R)];
  return turned({ [S]: [0, 0], [N]: [1, 0], [M]: m, [O]: [1 + m[0], m[1]], E: [1 + OUT, 0], F: [1 - m[0] * OUT, -m[1] * OUT] }, turn, flip);
};
/** the scale (px per side) of a turn, without a layout */
const scale = (P) => { const v = Object.values(P), w = [0, 1].map((k) => Math.max(...v.map((p) => p[k])) - Math.min(...v.map((p) => p[k]))); return Math.min((288 - 2 * PAD) / w[0], (H - 2 * PAD) / w[1]); };
const IN = 0.49;                                            // a sector's radius, in sides: two neighbours never touch
/** the sectors: c = corresponding to ∢S, a = alternate, i = the corner's own angle, v = the one across it; S, M, O = the other corners.
    route 'c': first c, then the alternate one · 'a': first a, then the corresponding one. step 0 | 1: which pair of parallels has the arrows */
export function figOf(deg, q, route, flip, turn, step) {
  const { S, N, M, O } = q, points = at(deg, q, flip, turn), one = [[S, M], [N, O]], two = [[S, N], [M, O]], par = step ? two : one;
  const side = (p, w) => ({ a: p, b: w, ticks: 1, ...(par.some((x) => x[0] === p && x[1] === w) ? { par: 1 } : {}) });
  const base = {
    points, segs: [...[...one, ...two].map(([a, b]) => ({ a, b, kind: 'main' })), { a: N, b: 'E', kind: 'ext' }, { a: N, b: 'F', kind: 'ext' }],
    sides: [...one, ...two].map(([a, b]) => side(a, b)), regions: [{ id: 'body', pts: [S, N, O, M] }],
    angles: [{ id: 'given', v: S, a: N, b: M, value: `${deg}°` }],
  };
  const px = IN * layout(base, { H, pad: PAD }).s;
  return withSectors(base, [['c', ['E', N, O]], ['a', [S, N, 'F']], ['i', [S, N, O]], ['v', ['E', N, 'F']], ['S', [N, S, M]], ['M', [S, M, O]], ['O', [N, O, M]]], px, H, PAD);
}
/** ∢ABC: the corner in the middle, the other two letters in the order of the alphabet */
export const nameOf = (a, v, b) => `∢${a < b ? a : b}${v}${a < b ? b : a}`;
const room = (s, deg) => roomIn(IN * s, Math.min(deg, 180 - deg));
const turnsOf = (deg, q, flip) => TURNS.filter((t) => room(scale(at(deg, q, flip, t)), deg) >= FINGER);
export const KINDS = QUAD.flatMap((S, i) => [1, 3].flatMap((k) => ['c', 'a'].map((r) => `${S}${QUAD[(i + k) % 4]}${r}`)));

export function makeCard(r, kind, key) {
  const his = kind === 'his', q = corners(...(his ? 'AB' : kind)), route = his ? 'c' : kind[2], { S, N, M, O } = q;
  let deg, flip, turn, figs;
  for (let t = 0; t < 30; t++) {
    deg = his ? 70 : pick(r, ANGLES); flip = r() < 0.5; turn = pick(r, turnsOf(deg, q, flip));
    figs = [0, 1].map((k) => figOf(deg, q, route, flip, turn, k));
    if (figs.every((f) => !layout(f, { H, pad: PAD }).errors.length)) break;
  }
  const names = { c: nameOf('E', N, O), a: nameOf(S, N, 'F'), i: nameOf(S, N, O), v: nameOf('E', N, 'F') };
  const other = route === 'c' ? 'a' : 'c', X = names[route], WORD = { c: 'מתאימות', a: 'מתחלפות' };
  const one = { c: `איזו זווית ליד [[${N}]] מתאימה ל-[[∢${S}]]? לחצו עליה`, a: `איזו זווית ליד [[${N}]] מתחלפת עם [[∢${S}]]? לחצו עליה` }[route];
  const two = { c: `איזו זווית במעוין מתחלפת עם [[${X}]]? לחצו עליה`, a: `איזו זווית במעוין מתאימה ל-[[${X}]]? לחצו עליה` }[route];
  const tint = (ids, more) => ({ body: 'qdp-body', ...Object.fromEntries(ids.map((x) => [x, 'qdp-tap'])), ...more });
  return {
    key, kind, deg, q, route, flip, turn, names, h: H, pad: PAD, room: room(layout(figs[0], { H, pad: PAD }).s, deg),
    text: `במעוין [[ABCD]] נתון [[∢${S} = ${deg}°]], ואת הצלעות [[${S}${N}]] ו-[[${O}${N}]] המשכנו בקו מקווקו. איך רואים מזה מה גודל [[∢${O}]]?`,
    figLabel: `מעוין ABCD, הזווית ${S} היא ${deg} מעלות. הצלעות ${S}${N} ו-${O}${N} ממשיכות מעבר ל-${N}, אל E ואל F`,
    rounds: [
      {
        label: TEXT.labels[0], ask: one, fig: figs[0], targets: shuffle(r, ['c', 'a', 'i', 'v']).map((id) => ({ id, name: names[id] })), right: route, states: tint(['c', 'a', 'i', 'v']),
        msg: ([id]) => (id === other
          ? `[[${names[other]}]] שווה ל-[[∢${S}]], אבל הן זוויות ${WORD[other]}, לא ${WORD[route]}`
          : `[[${names[id]}]] לא שווה ל-[[∢${S}]]: יחד הן [[180°]]`),
        solved: `[[${X} = ∢${S}]], זוויות ${WORD[route]}`,
      },
      {
        label: TEXT.labels[1], ask: two, fig: figs[1], targets: QUAD.map((n) => ({ id: n === N ? 'i' : ['S', 'M', 'O'].find((k) => q[k] === n), name: `∢${n}` })), right: 'O', states: tint(['S', 'M', 'O', 'i'], { [route]: 'qdp-from' }),
        msg: ([id]) => (id === 'S'
          ? `מ-[[∢${S}]] יצאנו: היא ו-[[${X}]] זוויות ${WORD[route]}, לא ${WORD[other]}`
          : `[[∢${id === 'i' ? N : M}]] לא שווה ל-[[${X}]]: יחד הן [[180°]]`),
        solved: `[[∢${O} = ${X}]], זוויות ${WORD[other]}, ולכן [[∢${O} = ∢${S} = ${deg}°]]`,
      },
    ],
    sig: `${S}${N}${route}${deg}`,
  };
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: KINDS, make: makeCard, prefix: 'wo' });
