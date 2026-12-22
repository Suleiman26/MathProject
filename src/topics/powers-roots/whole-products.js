/* "מכפלות שלמות" (qtypes pr-4-3-f), tab "תרגול נוסף" of chapter "4. שורשים", group "ג. פעולות עם שורשים".
   Template □ · □ and seven root tiles: two families of three (the same root after simplifying: √2, √8, √18) and one
   that fits nobody. A product is whole only inside a family, so there are 6 pairs; the student finds 4.
   Numbers 2–50 that are not squares, results ≤ 30, and "one number divides the other" is right for at most half of the
   pairs it points at. Right = the product of the two numbers is a perfect square (whole numbers, exact).
   Pure logic, no React. Screen: ./WholeProducts.jsx. Tests: node --test src/topics/powers-roots/whole-products.test.mjs */
import { T } from './tile-template-core.js';
import { anyOrder, deckOf } from '../../components/tiles/tile-step-core.js';

export const isSquare = (n) => { const r = Math.round(Math.sqrt(n)); return r * r === n; };
/** what stays under the root after simplifying √n */
export function kernel(n) { let k = n; for (let d = 7; d > 1; d--) while (k % (d * d) === 0) k /= d * d; return k; }

const trio = (a) => {
  const out = [];
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) out.push([a[i], a[j], a[k]]);
  return out.filter(([, y, z]) => y * z <= 900); // the largest result of the family is ≤ 30
};
/** of the pairs where one number divides the other: how many, and how many of them are right */
export function divides(ns) {
  let all = 0, ok = 0;
  for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) if (ns[j] % ns[i] === 0) { all += 1; if (isSquare(ns[i] * ns[j])) ok += 1; }
  return { all, ok };
}
let trays = null;
/** every tray: { ns (sorted), fams: [[…], […]], odd } */
export function allTrays() {
  if (trays) return trays;
  const by = new Map();
  for (let n = 2; n <= 50; n++) { if (isSquare(n)) continue; const k = kernel(n); by.set(k, [...(by.get(k) || []), n]); }
  const ks = [...by.keys()].filter((k) => by.get(k).length >= 3).sort((a, b) => a - b);
  trays = [];
  for (let a = 0; a < ks.length; a++) for (let b = a + 1; b < ks.length; b++) {
    for (const f of trio(by.get(ks[a]))) for (const g of trio(by.get(ks[b]))) {
      for (const [k, list] of by) {
        if (k === ks[a] || k === ks[b]) continue;
        for (const odd of list) {
          const ns = [...f, ...g, odd].sort((x, y) => x - y);
          const d = divides(ns);
          if (d.ok * 2 <= d.all) trays.push({ ns, fams: [f, g], odd });
        }
      }
    }
  }
  return trays;
}

const TOKENS = [T.slot(0, false, 'השורש הראשון'), T.tx('·'), T.slot(1, false, 'השורש השני')];
const root = (n) => `√${n}`;
const N = (s) => `[[${s}]]`;

export function make(r = Math.random) {
  const all = allTrays();
  const { ns, fams, odd } = all[Math.floor(r() * all.length)];
  return { sig: ns.join(), ns, fams, odd, need: 4, slots: 2, tokens: TOKENS, tiles: ns.map((n) => ({ v: n, n, math: root(n), say: `שורש ${n}`, w: 2 })) };
}
export const makeDeck = (r = Math.random) => deckOf([0], make, r);

export const rules = {
  right: (ts) => isSquare(ts[0].n * ts[1].n),
  same: anyOrder,
  dup: 'את הזוג הזה כבר מצאתם. הסדר לא משנה.',
  hit: (ts) => `נכון: ${N(`${ts[0].n} · ${ts[1].n} = ${ts[0].n * ts[1].n}`)}, וזה ריבוע של ${N(Math.round(Math.sqrt(ts[0].n * ts[1].n)))}`,
  miss: (ts) => { const p = ts[0].n * ts[1].n; return `${N(`√${ts[0].n} · √${ts[1].n} = √${p}`)}, ו-${N(p)} אינו ריבוע של מספר שלם.`; },
  way: (ts) => `√${ts[0].n}·√${ts[1].n} = ${Math.round(Math.sqrt(ts[0].n * ts[1].n))}`,
};

export const TEXT = { title: 'מכפלות שלמות' };
export const stepText = () => ({
  label: 'זוגות שהמכפלה שלהם שלמה',
  ask: 'בחרו שני אריחים שהמכפלה שלהם היא מספר שלם. מצאו ארבעה זוגות (יש יותר).',
  wayN: (n) => `זוג ${n}`,
  show: 'הצגת הזוגות',
  more: 'אפשר גם:',
  tray: 'האריחים',
});
const famLine = (f) => `כפולות של ${N(root(kernel(f[0])))}: ${f.map((n) => N(root(n))).join(', ')}`;
/** the two families, a line each (shown in the step once it is over; too many roots for the counted banner) */
export const families = (it) => it.fams.map(famLine);
export const lesson = () => 'בכל שורה השורשים הם כפולות של אותו שורש, ולכן כל שניים מאותה שורה נותנים מספר שלם.';
