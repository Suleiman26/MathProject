/* qtype tri-1-1-f "שלישיות שנסגרות למשולש": eight angles on tiles; find three different triples that make a triangle (sum 180°), one of them
   with a right angle. Every triple found is drawn exactly. TileStep (src/components/tiles); the memory of what was found lives here
   (remember), because the step's own `near` does not get it. Pure, no React. */
import { bagOf, pick as pickTiles, waysOf } from '../../../components/tiles/tile-step-core.js';
import { T } from '../../powers-roots/tile-template-core.js';

export const TEXT = {
  title: 'שלישיות שנסגרות למשולש', label: 'בונים שלישייה',
  ask: 'בחרו שלוש זוויות שמתאימות למשולש אחד. מצאו [[3]] שלישיות שונות, ולפחות אחת מהן של משולש ישר זווית',
  lesson: 'סכום הזוויות במשולש הוא [[180°]], ולכן שתי זוויות קובעות את השלישית',
  near: 'הסכום הוא [[180°]], אבל עוד חסר משולש ישר זווית',
  shown: 'למעלה יש שלוש שלישיות מתאימות',
  dup: 'את השלישייה הזאת כבר מצאתם. הסדר לא משנה',
};
export const step = { label: TEXT.label, ask: '', wayN: (n) => `משולש ${n}`, show: 'הצגת התשובה', more: 'אפשר גם:', tray: 'הזוויות' };
export const NEED = 3;

/** 20° … 120° in fives; 85° and 95° are left out: their drawing looks like a right angle */
export const VALUES = Array.from({ length: 21 }, (_, i) => 20 + 5 * i).filter((v) => v !== 85 && v !== 95);
const sin = (a) => Math.sin(a * Math.PI / 180), far = (a, b) => Math.abs(sin(a) - sin(b)) / Math.max(sin(a), sin(b)) >= 0.08;
/** the drawing of these angles does not look isosceles (a right angle is marked, so its long side may be close to a leg) */
export const looksRight = (t) => { const o = t.filter((x) => x !== 90); return o.length === 2 ? far(o[0], o[1]) : far(t[0], t[1]) && far(t[0], t[2]) && far(t[1], t[2]); };
export function triplesOf(set) {
  const out = [];
  for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) for (let k = j + 1; k < set.length; k++) if (set[i] + set[j] + set[k] === 180) out.push([set[i], set[j], set[k]]);
  return out;
}
/** every tray: 90° and seven more, 4–6 triples, 1–2 of them right-angled, all of them clear in a drawing */
let pool = null;
export function trays() {
  if (pool) return pool;
  pool = [];
  const V = VALUES.filter((v) => v !== 90);
  const grow = (i, a) => {
    if (a.length === 7) {
      const s = [...a, 90].sort((x, y) => x - y), w = triplesOf(s), n = w.filter((t) => t.includes(90)).length;
      if (w.length >= 4 && w.length <= 6 && (n === 1 || n === 2) && w.every(looksRight)) pool.push(s);
      return;
    }
    for (let k = i; k < V.length; k++) grow(k + 1, [...a, V[k]]);
  };
  grow(0, []);
  return pool;
}
const TOKENS = [T.slot(0, false, 'זווית ראשונה'), T.slot(1, false, 'זווית שנייה'), T.slot(2, false, 'זווית שלישית')];
const card = (set) => ({ sig: set.join(), set, need: NEED, slots: 3, tokens: TOKENS, tiles: set.map((v) => ({ v, math: `${v}°`, say: `${v} מעלות`, w: 2 })) });
export function makeDeck(r = Math.random) { const next = bagOf(trays(), r); let n = 0; return () => ({ ...card(next()), key: `ct${++n}` }); }

const sum = (ts) => ts.reduce((a, t) => a + t.v, 0), sorted = (ts) => ts.map((t) => t.v).sort((a, b) => a - b);
export const rules = {
  right: (ts) => sum(ts) === 180,
  same: (ids) => [...ids].sort((a, b) => a - b).join(','),
  dup: TEXT.dup,
  hit: (ts) => (ts.some((t) => t.v === 90) ? 'נכון, וזה משולש ישר זווית' : 'נכון, הסכום הוא [[180°]]'),
  miss: (ts) => `הסכום של השלישייה הזאת הוא [[${sum(ts)}°]] ולא [[180°]]`,
  way: (ts) => sorted(ts).map((v) => `${v}°`).join(', '),
};
/** the rules of ONE exercise on the screen: they know which triples were found. onFound(list) after each new one; end('done' | 'shown') → the
    triples that stand in the three places ([20, 60, 100] each), the student's own first; one with a right angle is always among them */
export function remember(it, onFound = () => {}) {
  let got = [], keep = null;
  const key = (t) => t.join();
  return {
    rules: {
      ...rules,
      near: (ts) => {
        const t = sorted(ts);
        if (keep) return keep.some((x) => key(x) === key(t)) ? null : TEXT.near;
        return got.length === NEED - 1 && !got.some((x) => x.includes(90)) && !t.includes(90) && !got.some((x) => key(x) === key(t)) ? TEXT.near : null;
      },
      hit: (ts) => { got = [...got, sorted(ts)]; onFound(got); return rules.hit(ts); },
    },
    end(how) {
      if (how === 'done') return got;
      const rest = waysOf(it, rules).map((w) => sorted(pickTiles(it, w.ids))).filter((t) => !got.some((x) => key(x) === key(t)));
      if (!got.some((t) => t.includes(90))) rest.sort((a, b) => Number(b.includes(90)) - Number(a.includes(90)));
      keep = [...got, ...rest.slice(0, NEED - got.length)];
      return keep;
    },
  };
}
/** the exact triangle of three angles, the longest side at the bottom; flip = mirrored */
export function figOf(t, flip = false) {
  const s = [...t].sort((a, b) => a - b), [p, q] = flip ? [s[1], s[0]] : s, cot = (a) => 1 / Math.tan(a * Math.PI / 180), h = 1 / (cot(p) + cot(q));
  return {
    points: { A: [0, 0], B: [1, 0], C: [h * cot(p), h] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [],
    angles: s[2] === 90 ? [{ v: 'C', a: 'A', b: 'B', right: true }] : [],
  };
}
