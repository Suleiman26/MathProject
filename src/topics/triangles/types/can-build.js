/* qtype tri-1-1-d "אפשר או אי אפשר?": BC stands, A is dragged until the triangle has the angles of the goal, or "אי אפשר" is pressed. Once every angle is
   within TOL of the goal the triangle takes the exact angles by itself and stays (board #223), so what is built is always exact. Two goals on
   one drawing; for every goal that cannot be built: why. Pure, no React; the drag step: src/components/geo/GeoDrag.jsx. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { liveAngles } from '../../../components/geo/interact-core.js';
import { toScreen } from '../../../components/geo/geo-core.js';
import { SETS } from './right.js';
import { deg } from './iso.js';
import { arc, square } from './b5-kit.js';

export const NONE = 'אי אפשר', TOL = 2;
export const TEXT = {
  title: 'אפשר או אי אפשר?', labels: ['1. המטרה הראשונה', '2. המטרה השנייה'], why: 'למה אי אפשר?',
  close: 'גררו את הנקודה. כשתהיו קרובים מאוד לזוויות האלה, המשולש יסתדר בדיוק', held: 'המשולש הסתדר בדיוק. עכשיו לחצו על "בדיקה"',
  lesson: 'סכום הזוויות במשולש הוא [[180°]] בדיוק, ולכן לא כל שלוש זוויות אפשר לבנות, ובמשולש אין יותר מזווית קהה אחת',
};
/** the drawing: 1 unit = 8 px; BC = 160 px; A moves on a net of 4 px, so every goal has places in each order of its angles (can-build.test.mjs) */
export const PAD = 24, STAGE = 240, B = [5, 0], C = [25, 0], BOX = [[-1, 2], [31, 20]], NET = 0.5, GRIP = [0, -28];
export const FRAME = [[0, -0.75], [30, 23.25]];
export const anglesAt = (A) => liveAngles([A, B, C], { whole: false }).deg;

/* ── goals ── */
const fives = (sum) => { const out = []; for (let a = 180; a >= 30; a -= 5) for (let b = a; b >= 30; b -= 5) { const c = sum - a - b; if (c <= b && c >= 30) out.push([a, b, c]); } return out; };
export const CAN = fives(180);
/** 170 or 190: one angle of a triangle is 10° off, so the numbers look like all the others */
export const OFF = [...fives(170), ...fives(190)].filter((t) => t[0] <= 120);
export const WORDS = {
  one: { text: 'זווית קהה אחת', fits: (a) => a.filter((x) => x > 90).length === 1, ok: 'אפשר לבנות: אחרי זווית קהה אחת נשאר מקום לשתי זוויות חדות' },
  three: { text: 'שלוש זוויות חדות', fits: (a) => a.every((x) => x < 90), ok: 'אפשר לבנות: שלוש זוויות חדות יכולות להגיע יחד ל-[[180°]]' },
  right: { text: 'זווית ישרה ושתי זוויות חדות', fits: (a) => a.includes(90), ok: 'אפשר לבנות: אחרי זווית ישרה נשארות [[90°]] לשתי הזוויות האחרות' },
  two: { text: 'שתי זוויות קהות', no: true, pair: 'שתי זוויות קהות' },
  mix: { text: 'זווית ישרה וזווית קהה', no: true, pair: 'זווית ישרה וזווית קהה' },
};
/** the place of A at which B and C have exactly these angles */
const placeOf = (b, c) => { const R = Math.PI / 180, d = ((C[0] - B[0]) * Math.sin(c * R)) / Math.sin((b + c) * R); return [B[0] + d * Math.cos(b * R), d * Math.sin(b * R)]; };
/** the exact place for a goal of three numbers, when A is near it */
function homeOf(A, want) {
  const a = anglesAt(A); if (!near(a, want)) return null;
  const w = [...want].sort((x, y) => y - x), to = []; [0, 1, 2].sort((i, j) => a[j] - a[i]).forEach((i, k) => { to[i] = w[k]; });
  return placeOf(to[1], to[2]);
}
/** the nearest place with an exact right angle, when one of the angles is near 90° */
function homeRight(A) {
  const i = anglesAt(A).findIndex((v) => Math.abs(v - 90) <= TOL); if (i < 0) return null;
  if (i) return [i === 1 ? B[0] : C[0], A[1]];
  const m = [(B[0] + C[0]) / 2, 0], r = (C[0] - B[0]) / 2, d = Math.hypot(A[0] - m[0], A[1]); return [m[0] + ((A[0] - m[0]) * r) / d, (A[1] * r) / d];
}
const near = (got, want) => { const g = [...got].sort((x, y) => y - x), w = [...want].sort((x, y) => y - x); return g.every((x, i) => Math.abs(x - w[i]) <= TOL); };
/** the built angles are exactly the asked ones, in any order */
export const exact = (g, a) => [...a].sort((x, y) => x - y).join() === [...g.list].sort((x, y) => x - y).join();
const triple = (t) => `[[${t.map(deg).join(', ')}]]`;
/** kind: 'can' numbers that fit · 'word' words that fit · 'off' numbers with another sum · 'no' words that cannot be */
export function goalOf(r, kind) {
  if (kind === 'can' || kind === 'off') {
    const t = kind === 'can' ? pick(r, CAN) : (() => { const s = r() < 0.5 ? 170 : 190; return pick(r, OFF.filter((x) => x[0] + x[1] + x[2] === s)); })(), list = shuffle(r, t), sum = t[0] + t[1] + t[2];
    return { kind, id: t.join(), list, sum, can: kind === 'can', fits: (a) => near(a, t), done: (a) => exact({ list: t }, a), ...(kind === 'can' ? { home: (A) => homeOf(A, t) } : {}), ask: `בנו משולש שהזוויות שלו הן ${triple(list)}, או לחצו על "${NONE}"`, none: 'אפשר לבנות: הסכום הוא [[180°]] בדיוק', name: triple(list) };
  }
  const id = pick(r, kind === 'word' ? ['one', 'three', 'right'] : ['two', 'mix']), w = WORDS[id];
  const fits = w.no ? () => false : w.fits;
  return { kind, id, can: !w.no, fits, done: fits, ...(id === 'right' ? { home: homeRight } : {}), ask: `בנו משולש עם ${w.text}, או לחצו על "${NONE}"`, none: w.ok, name: w.text, pair: w.pair };
}
/** the choice "why" of a goal that cannot be built: the reason, its mirror image, and something true or false that is no reason */
export function whyOf(r, g, label) {
  if (g.kind === 'off') {
    const equal = new Set(g.list).size < 3;
    return {
      label, ask: `למה אי אפשר לבנות משולש עם הזוויות ${g.name}?`, right: 'sum', why: `הסכום של שלושתן הוא [[${deg(g.sum)}]], ולא [[180°]]`,
      opts: shuffle(r, [{ key: 'sum', text: `הסכום שלהן הוא [[${deg(g.sum)}]]` }, { key: 'mir', text: `הסכום שלהן הוא [[${deg(360 - g.sum)}]]` }, { key: 'eq', text: equal ? 'יש כאן שתי זוויות שוות' : 'אין כאן שתי זוויות שוות' }]),
      wrong: (k) => (k === 'mir' ? `הסכום של שלושתן הוא [[${deg(g.sum)}]]` : equal ? 'יש משולשים עם שתי זוויות שוות, למשל [[70°, 70°, 40°]], ולכן זו לא הסיבה' : 'יש משולשים שכל הזוויות שלהם שונות, למשל [[80°, 60°, 40°]], ולכן זו לא הסיבה'),
    };
  }
  const mix = g.id === 'mix';
  return {
    label, ask: `למה אי אפשר לבנות משולש עם ${g.name}?`, right: 'sum', why: `${mix ? '[[90°]] ועוד יותר מ-[[90°]]' : 'כל אחת מהן גדולה מ-[[90°]]'}, ולזווית השלישית לא נשאר מקום`,
    opts: shuffle(r, [{ key: 'sum', text: 'שתיהן יחד גדולות מ-[[180°]]' }, { key: 'mir', text: 'שתיהן יחד קטנות מ-[[180°]]' }, { key: 'eq', text: mix ? 'במשולש אין זווית ישרה' : 'במשולש אין זווית קהה' }]),
    wrong: (k) => (k === 'mir' ? 'זווית קהה גדולה מ-[[90°]], ולכן שתיהן יחד גדולות מ-[[180°]]' : mix ? 'יש משולשים עם זווית ישרה, למשל [[90°, 50°, 40°]], ולכן זו לא הסיבה' : 'יש משולשים עם זווית קהה, למשל [[100°, 50°, 30°]], ולכן זו לא הסיבה'),
  };
}

/** every place of A, and what stands there */
export const PLACES = []; for (let x = BOX[0][0]; x <= BOX[1][0]; x += NET) for (let y = BOX[0][1]; y <= BOX[1][1]; y += NET) PLACES.push({ at: [x, y], a: anglesAt([x, y]) });
/** a place that says "looked at, not there yet": far from both goals, nearly right in no angle, no equal angles */
const starts = (goals) => PLACES.filter(({ at: [x, y], a }) => Number.isInteger(x) && Number.isInteger(y) && x > 3 && x < 27 && y > 5 && y < 16 && a.every((v) => Math.abs(v - 90) > 4) && new Set(a).size === 3 && goals.every((g) => !g.fits(a) && !(g.list && g.list.every((v) => a.some((w) => Math.abs(v - w) <= 9)))));

export function makeCard(r, kinds, key) {
  const [k1, k2] = kinds.split('-'), l = shuffle(r, pick(r, SETS).split('')), [a, b, c] = l; let goals, from, shown;
  for (;;) {
    goals = [goalOf(r, k1), goalOf(r, k2)]; if (goals[0].id === goals[1].id) continue;
    if (goals[0].can && goals[0].list && goals[1].fits(goals[0].list)) continue;          // whoever built the first one would stand on the second one already
    from = starts(goals); if (!from.length) continue;
    // the place shown for a goal: exact, and the first one is not right for the second goal
    shown = goals.map((g, i) => { const ok = g.can ? PLACES.filter((p) => g.fits(p.a) && (i || !goals[1].fits(p.a)) && p.at[1] >= 4) : []; if (!ok.length) return null; const { at } = pick(r, ok); return (g.home && g.home(at)) || at; });
    if (goals.every((g, i) => !g.can || shown[i])) break;
  }
  const start = pick(r, from).at, say = (A) => anglesAt(A), names = [a, b, c].map((n) => `∢${n}`), two = [side(b, c)];
  const rounds = goals.map((g, i) => ({
    label: TEXT.labels[i], ask: g.ask, check: (at) => g.done(say(at[a])), ...(g.home ? { pull: (at) => { const p = g.home(at[a]); return p && { [a]: p }; }, heldHint: TEXT.held } : {}), msg: (at) => `אצלכם הזוויות הן ${triple(say(at[a]))}`,
    ...(g.can ? { answer: { [a]: shown[i] } } : { answer: { [a]: i && shown[0] ? shown[0] : start } }), none: { text: NONE, right: !g.can, msg: g.none },
    solved: (at, none) => (none ? 'אין משולש כזה' : `הזוויות: ${triple(say(at[a]))}`),
    hint: g.list ? TEXT.close : 'גררו את הנקודה, ואחר כך לחצו על "בדיקה"',
  }));
  const no = goals.filter((g) => !g.can);
  return {
    key, l, goals, start, sig: goals.map((g) => g.id).join('|'), names,
    drag: {
      start: { [a]: start }, move: { kind: 'lattice', box: BOX, step: NET }, grip: { [a]: GRIP }, h: STAGE, pad: PAD,
      fig: { points: { [b]: B, [c]: C }, hide: [b, c], segs: [{ a: b, b: c, kind: 'main' }], frame: FRAME }, figLabel: `משולש ${l.join('')}: הצלע ${b}${c} קבועה, הקודקוד ${a} זז`,
      over: `הצלע [[${two[0]}]] קבועה. גררו את הקודקוד [[${a}]]`, names: { [a]: `הקודקוד ${a}` },
      read: (at) => { const v = say(at[a]); return [names.map((name, i) => ({ name, value: deg(v[i]) }))]; },
      valueText: (at) => { const v = say(at[a]); return l.map((n, i) => `זווית ${n} ${v[i]} מעלות`).join(', '); },
      lines: (L, at) => { const s = paint(L, l, at[a]); return s.lines; },
      rounds,
    },
    whys: no.map((g, i) => whyOf(r, g, `${3 + i}. ${TEXT.why}`)),
  };
}
const side = (x, y) => [x, y].sort().join('');
/** what moves, in px */
export function paint(L, [, b, c], A) {
  const [P, Q, V] = [B, C, A].map((p) => toScreen(L, p)), a = anglesAt(A), at = (v, p, q, i) => (a[i] === 90 ? square(v, p, q) : arc(v, p, q));
  return {
    tri: [V, P, Q], lines: [[V, P], [V, Q]], marks: [at(V, P, Q, 0), at(P, V, Q, 1), at(Q, V, P, 2)],
    texts: [{ x: P[0], y: P[1] + 14, t: b, k: 'letter' }, { x: Q[0], y: Q[1] + 14, t: c, k: 'letter' }],
  };
}
/** 40% of all goals cannot be built, the first and the second goal by themselves; half of them, and a third of the others, are in words */
const FIRST = ['can', 'can', 'can', 'can', 'word', 'word', 'off', 'off', 'no', 'no'];
export const KINDS = FIRST.flatMap((x) => FIRST.map((y) => `${x}-${y}`));
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'cb');
