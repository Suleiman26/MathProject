/* qtype tri-4-1-e "הצלע שמתנדנדת" (chapter "חפיפה"): ∢A, AB and BC are given. BC turns around B; where C meets the ray from A a triangle closes.
   How many triangles close (two / one / none), and what that says about a congruence by two sides and an angle.
   No React. Screen: ./SwingSide.jsx. Test: ./swing-side.test.mjs

   The turn t of the arm BC, in degrees: 0 = to the left, 90 = straight down, 180 = to the right. A at the origin, the ray to the right, B above it.
   C is on the line of the ray at t = hit and at 180 − hit (sin hit = height / BC). Such a place closes the triangle only when C is on the ray itself:
   behind A the angle there is 180° − ∢A.
   The slider has places, not degrees: every 5°, and exactly the places on the line. A place that is not one of them is at least OFF px from the
   line, so the eye sees that it is not. Places where the arm would lie on AB or on a number are left out. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { W, arc, boxOf, text, wedgeText } from '../../../components/slide/live-pic.js';
import { segBoxDist } from '../../../components/geo/geo-core.js';

const RAD = Math.PI / 180, sin = (d) => Math.sin(d * RAD), cos = (d) => Math.cos(d * RAD), CM = 'ס"מ';
export const OFF = 6;
export const TEXT = {
  title: 'הצלע שמתנדנדת', slider: 'המקום של BC', label1: '1. סוגרים משולש', label2: '2. עוד משולש?', label3: '3. חפיפה', label3b: '2. אורך אחר',
  none1: 'לא נסגר משולש', none2: 'אין עוד משולש', ask2: 'יש עוד מקום שבו נסגר משולש?', move: 'הזיזו קודם את המחוון', again: 'את המשולש הזה כבר מצאתם',
  ask3: 'שני תלמידים בנו משולש עם שלושת הנתונים. המשולשים שלהם בטוח חופפים?',
  lesson: {
    two: 'זווית מול הצלע הקטנה מבין השתיים לא מספיקה לחפיפה',
    one: 'זווית מול הצלע הגדולה מבין השתיים מספיקה לחפיפה: צ.צ.ז',
    none: 'צלע קצרה מדי לא סוגרת משולש, וצלע ארוכה מ-[[AB]] סוגרת משולש אחד בלבד',
  },
};
/** [AB, BC, ∢A] (no 50° with two triangles: the number of ∢A has no room in the narrow one); 10-6 and 9-6 close twice at 30° and never at 50°, so the angle decides too; none: also three other lengths of BC: shorter still, one that closes two triangles, one that closes one */
export const SETS = {
  two: [[8, 5, 30], [10, 6, 30], [12, 7, 30], [9, 6, 30], [6, 4, 35], [9, 6, 35], [10, 7, 35], [7, 5, 40], [8, 6, 40], [10, 7, 40], [12, 9, 40], [9, 7, 45], [10, 8, 45], [7, 5, 35], [11, 7, 35], [11, 8, 40]],
  one: [[6, 8, 40], [5, 7, 40], [6, 9, 40], [8, 10, 40], [5, 7, 50], [6, 8, 50], [7, 9, 50], [5, 7, 45], [6, 8, 35], [8, 10, 50], [7, 10, 40], [5, 8, 50]],
  none: [[8, 3, 30, [2, 6, 10]], [10, 4, 30, [3, 7, 12]], [12, 5, 30, [4, 8, 14]], [10, 5, 40, [3, 8, 12]], [8, 4, 40, [3, 6, 11]], [12, 6, 40, [5, 9, 15]], [10, 5, 45, [4, 8, 13]], [9, 5, 50, [3, 8, 11]], [10, 6, 50, [4, 9, 13]], [9, 6, 50, [4, 8, 12]]],
};

/** where the arm can stand and how it is drawn, from the three numbers alone */
const cache = {};
export const geometry = (set) => (cache[set.slice(0, 3).join()] ||= measure(set));
function measure([c, a, A]) {
  const h = c * sin(A), bx = c * cos(A), left = Math.min(0, bx - a), right = bx + a;
  const s = Math.min(22, 246 / (right - left), 150 / Math.max(a, h)), ox = 144 - ((left + right) / 2) * s, base = Math.round(24 + h * s), H = Math.round(base + Math.max(0, a - h) * s + 27);
  const px = (x, y) => [ox + x * s, base - y * s], P = px(0, 0), B = px(bx, h), end = [282, base], R = a * s;
  const tip = (t) => px(bx - a * cos(t), h - a * sin(t));
  const hit = h < a ? Math.asin(h / a) / RAD : null, line = hit === null ? [] : [hit, 180 - hit], long = a > c;
  const frame = [{ a: P, b: end, k: 'helper' }, { a: P, b: [Math.max(6, Math.min(P[0] - 26, px(left, 0)[0] - 8)), base], k: 'ext' }, { a: P, b: B, k: 'main' }];
  const marks = [arc(P, B, end)], corner = [text(P[0] + (long ? 1 : -3), base + 14, 'A', 'letter'), text(B[0], B[1] - 13, 'B', 'letter'), wedgeText(P, B, end, `${A}°`)];
  /* the number of AB: outside the angle, as near to A as keeps it clear of the turning arm. An arm longer than AB sweeps both sides: there it stands on the side the arm is not on */
  /* no triangle closes: at the end the whole way of C is drawn, and the number moves towards A until that way does not touch it */
  const swept = (b) => { const d = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => Math.hypot(x - B[0], y - B[1])); return hit === null && Math.min(...d) < R + 3 && Math.max(...d) > R - 3; };
  const wedge = boxOf(corner[2]), ab = (side) => {
    const f0 = long ? (side < 0 ? 0.5 : 0.68) : Math.min(0.5, Math.max(0.3, 0.92 - a / c)), n = [sin(A) * side, cos(A) * side];
    for (const f of [...Array.from({ length: hit === null ? 8 : 1 }, (_, i) => f0 - 0.02 * i), ...Array.from({ length: 30 }, (_, i) => f0 + 0.02 * (i + 1))].filter((x) => x < 0.9)) for (let d = 9; d < 24; d += 0.5) {
      const q = text(P[0] + (B[0] - P[0]) * f + n[0] * d, P[1] + (B[1] - P[1]) * f + n[1] * d, c), b = boxOf(q);
      if (segBoxDist(P, B, b) < 3.4) continue;
      if (swept(b)) break;
      if (b[0] - 3 >= wedge[2] || wedge[0] - 3 >= b[2] || b[1] - 2 >= wedge[3] || wedge[1] - 2 >= b[3]) return q;
      break;
    }
    return null;
  };
  const out = ab(-1), inn = ab(1), sideOf = (t) => (long && t < A ? 0 : 1);
  /* the arm's number: k of the way from B, beside it on the side o (1 | -1; between them while it glides); the letter C: dx, dy from C */
  const half = (([x, y, z, w]) => [(z - x) / 2, (w - y) / 2])(boxOf(text(0, 0, a)));
  const own = (t, { k, o }) => { const C = tip(t), d = [(C[0] - B[0]) / R, (C[1] - B[1]) / R], w = (half[0] * Math.abs(d[1]) + half[1] * Math.abs(d[0]) + 3.4) * o; return text(B[0] + d[0] * k * R - d[1] * w, B[1] + d[1] * k * R + d[0] * w, a); };
  const letter = (t, { dx, dy }) => { const C = tip(t); return text(C[0] + dx, C[1] + dy, 'C', 'letter'); };
  const found = (list) => list.map((t, i) => ({ q: tip(t), name: list.length > 1 ? `C${'₁₂'[i]}` : 'C' }));
  /* the way of C at the end of the exercise, from a little before the first place on the line to a little after the last */
  const wayFrom = (k) => { const p = [k, 180 - k].map((x) => tip(x).map((n) => n.toFixed(1))); return { d: `M${p[0]}A${R.toFixed(1)} ${R.toFixed(1)} 0 0 0 ${p[1]}`, segs: Array.from({ length: 40 }, (_, i) => [k + ((180 - 2 * k) * i) / 40, k + ((180 - 2 * k) * (i + 1)) / 40].map(tip)) }; };
  const ways = (line.length ? [7, 6, 5, 4, 3, 2, 1].map((e) => line[0] - e) : [2]).map(wayFrom), way = ways.find((w) => w.segs.every(([x, y]) => [corner[2], out].every((t) => segBoxDist(x, y, boxOf(t)) >= 2.6))) || ways[ways.length - 1];
  /* a found place keeps its letter: under the line, moved outwards until that way does not touch it */
  const under = (list) => found(list).map(({ q, name }) => { let t; for (let d = 0; d < 20; d += 1) { t = text(q[0] + (q[0] < B[0] ? -d : d), base + 14, name, 'letter', { ok: true }); const b = boxOf(t); if (way.segs.every(([x, y]) => segBoxDist(x, y, b) >= 2.6)) break; } return t; });
  const sides = (list) => found(list).flatMap(({ q }) => [{ a: B, b: q, k: 'main', ok: true }, { a: P, b: q, k: 'main', ok: true }]);
  const busy = (t, list) => list.some((x) => Math.hypot(tip(x)[0] - tip(t)[0], tip(x)[1] - tip(t)[1]) < 24);
  /** at = the places of the texts that move ({ k, o, dx, dy, ab }); no `at` = the exercise is over: no arm, and the thin line C went along */
  const scene = (t, at, list) => {
    const F = found(list), lines = [...frame, ...sides(list)], g = at ? at.ab : 1, num = text(inn.x + (out.x - inn.x) * g, inn.y + (out.y - inn.y) * g, c), texts = [...corner, num, ...under(list)], path = [];
    if (at) { lines.push({ a: B, b: tip(t), k: 'ask' }); texts.push(own(t, at)); if (!busy(t, list)) texts.push(letter(t, at)); } else path.push({ k: 'thin', ...way });
    return { h: H, fills: F.map(({ q }) => ({ pts: [P, B, q], ok: true })), lines, marks: [...marks, ...path], texts };
  };
  /* where the moving texts stand at a place: clear of everything, as near as can be to where they stood one place before;
     the arm's number rather on the side away from AB, so it is not read as AB's */
  const table = (spots, list) => {
    const near = under(list), seg = [...frame, ...sides(list)].map((l) => [l.a, l.b]).concat(marks[0].segs);
    let last = { k: 0.5, o: -1, dx: 0, dy: 15 };
    return spots.map((t) => {
      const g = sideOf(t), arm = [B, tip(t)], all = [...corner, g ? out : inn, ...near];
      if (all.some((x) => segBoxDist(arm[0], arm[1], boxOf(x)) < 2.6)) return null;      // no place where the arm would lie on a letter or a number
      const clear = (q, more = []) => {
        const b = boxOf(q);
        return b[0] > 2 && b[1] > 2 && b[2] < W - 2 && b[3] < H - 2 && segBoxDist(arm[0], arm[1], b) >= 2.6 && seg.every((l) => segBoxDist(l[0], l[1], b) >= 2.6)
          && [...all, ...more].every((x) => { const e = boxOf(x); return b[0] - 2 >= e[2] || e[0] - 2 >= b[2] || b[1] - 1 >= e[3] || e[1] - 1 >= b[3]; });
      };
      const d = base - tip(t)[1], u = [(arm[1][0] - B[0]) / R, (arm[1][1] - B[1]) / R];
      const spot = [[0, 15], [0, d + 14], [u[0] * 14, u[1] * 14], [13, 2], [-13, 2], [12, -8], [-12, -8]].map(([dx, dy]) => ({ dx, dy })).sort((x, y) => Math.hypot(x.dx - last.dx, x.dy - last.dy) - Math.hypot(y.dx - last.dx, y.dy - last.dy));
      const letters = busy(t, list) ? [last] : spot.filter((x) => Math.hypot(x.dx, x.dy) < 26 && clear(letter(t, x)));
      const off = (x) => Math.abs(x.k - last.k) + (x.o === (t < A ? 1 : -1) ? 0 : 0.6) + 0.3 * Math.abs(x.k - 0.5), nums = [0.5, 0.42, 0.58, 0.66, 0.34, 0.74, 0.8].flatMap((k) => [{ k, o: 1 }, { k, o: -1 }]).sort((x, y) => off(x) - off(y));
      let l, n; for (l of letters) { n = nums.find((x) => clear(own(t, x), busy(t, list) ? [] : [letter(t, l)])); if (n) break; }
      if (!n) return null;
      last = { k: n.k, o: n.o, dx: l.dx, dy: l.dy };
      return { ...last, ab: g };
    });
  };
  const onRay = line.filter((t) => bx - a * cos(t) > 0);
  const all = [...Array.from({ length: 35 }, (_, i) => 5 + 5 * i).filter((t) => Math.abs(tip(t)[1] - base) >= OFF && Math.abs(t - A) >= 7), ...line].sort((x, y) => x - y);
  const ok = [[], ...onRay.map((t) => [t])].map((list) => table(all, list)), spots = all.filter((t, i) => ok.every((l) => l[i]));
  return { c, a, A, h, bx, s, H, base, P, B, tip, line, onRay, spots, scene, table, px };
}

const PLAN = ['two', 'two', 'one', 'one', 'none'];
export function makeCard(r, kind, key) {
  const set = pick(r, SETS[kind]), g = geometry(set), { c, a, A } = g;
  /* a few places less at both ends, so a triangle does not close at the same number of the slider again and again; never so many that it closes at the end itself */
  const cut = ri(r, 0, Math.min(3, g.spots.indexOf(g.line[0] ?? g.spots[4]) - 1)), spots = g.spots.slice(cut, g.spots.length - ri(r, 0, 3)), n = spots.length;
  const closed = g.onRay.map((t) => spots.indexOf(t)), online = g.line.map((t) => spots.indexOf(t));
  /* the start: away from every place on the line, as often on each side of the first closing place */
  const free = spots.map((_, i) => i).filter((i) => i > 0 && i < n - 1 && online.every((x) => Math.abs(x - i) >= 3));
  const mid = closed.length ? closed[0] : n / 2, sides = shuffle(r, [free.filter((i) => i < mid), free.filter((i) => i > mid)]), start = pick(r, sides[0].length ? sides[0] : sides[1]);
  const tables = {}, tableOf = (list) => (tables[list.join()] ||= g.table(spots, list.map((i) => spots[i])));
  /** the picture with the arm at v (a place, or between two while it glides) */
  const draw = (v, { found = [], over = false } = {}) => {
    const list = found.map((k) => spots[k]).sort((x, y) => x - y);
    if (over) return g.scene(90, null, list);
    const i = Math.min(n - 1, Math.floor(v)), f = v - i, T = tableOf(found), p = T[i], q = f ? T[i + 1] : p, mix = (x, y) => x + (y - x) * f;
    return g.scene(mix(spots[i], f ? spots[i + 1] : spots[i]), { k: mix(p.k, q.k), o: mix(p.o, q.o), dx: mix(p.dx, q.dx), dy: mix(p.dy, q.dy), ab: mix(p.ab, q.ab) }, list);
  };
  /** what is wrong with place i, true for what is drawn */
  const say = (i) => {
    const t = spots[i], q = g.tip(t);
    if (online.includes(i)) return `כאן [[C]] על ההמשך שמאחורי [[A]], והזווית ליד [[A]] היא [[${180 - A}°]] ולא [[${A}°]]`;
    if (q[0] < g.P[0]) return `במקום [[${i + 1}]] הנקודה [[C]] נמצאת מאחורי [[A]], ולא על הקרן`;
    return q[1] < g.base ? `במקום [[${i + 1}]] הנקודה [[C]] מעל הקרן, והמשולש פתוח` : `במקום [[${i + 1}]] הנקודה [[C]] כבר מתחת לקרן, והמשולש לא נסגר`;
  };
  /** x = { v, none, moved }; found = the places already found */
  const check = (x, found) => {
    const left = closed.filter((i) => !found.includes(i));
    if (x.none) return left.length ? { msg: found.length ? 'יש עוד מקום שבו [[C]] נוגעת בקרן' : 'יש מקום שבו [[C]] נוגעת בקרן. סובבו את [[BC]] לאט מקצה לקצה' } : { ok: true };
    if (!x.moved) return { empty: true, note: TEXT.move };
    if (found.includes(x.v)) return { empty: true, note: TEXT.again };
    return left.includes(x.v) ? { ok: true } : { msg: say(x.v) };
  };
  const short = a < c, faces = `[[∢A]] נמצאת מול [[BC]], הצלע ${short ? 'הקטנה' : 'הגדולה'} מבין השתיים`, count = kind === 'two' ? 'לכן נסגרו שני משולשים שונים' : 'לכן נסגר רק משולש אחד';
  let last;
  if (kind === 'none') {
    const [less, both, long] = set[3], ask = pick(r, ['one', 'both']);
    last = {
      label: TEXT.label3b, asked: ask, ask: ask === 'one' ? 'באיזה אורך של [[BC]] ייסגר בדיוק משולש אחד?' : 'באיזה אורך של [[BC]] ייסגרו שני משולשים שונים?', right: String(ask === 'one' ? long : both),
      opts: [less, both, long].map((x) => ({ key: String(x), text: `[[${x}]] ${CM}` })),
      why: ask === 'one' ? '[[BC]] ארוכה מ-[[AB]], ולכן היא נוגעת בקרן במקום אחד בלבד' : '[[BC]] מספיק ארוכה כדי להגיע אל הקרן, אבל קצרה מ-[[AB]], ולכן היא נוגעת בקרן בשני מקומות',
      wrong: (k) => (+k === less ? `האורך [[${less}]] קטן מ-[[${a}]], וגם [[${a}]] לא הספיק כדי להגיע אל הקרן` : +k === both ? '[[BC]] מגיעה אל הקרן אבל קצרה מ-[[AB]], ולכן נסגרים שני משולשים' : '[[BC]] ארוכה מ-[[AB]], ולכן נסגר רק משולש אחד'),
    };
  } else {
    last = {
      label: TEXT.label3, ask: TEXT.ask3, wide: true, right: kind === 'two' ? 'no' : 'ssa',
      opts: [{ key: 'ssa', text: 'כן, לפי צ.צ.ז' }, { key: 'sas', text: 'כן, לפי צ.ז.צ' }, { key: 'no', text: 'לא, הזווית מול הצלע הקטנה' }],
      why: `${faces}. ${count}`, wrong: (k) => (k === 'sas' ? '[[∢A]] לא כלואה בין [[AB]] ל-[[BC]]' : faces),
    };
  }
  return {
    key, kind, c, a, A, n, start, closed, online, draw, say, check, last, lesson: TEXT.lesson[kind],
    text: `במשולש [[ABC]] נתונות הזווית [[∢A = ${A}°]] והצלעות [[AB = ${c}]] ${CM} ו-[[BC = ${a}]] ${CM}. סובבו את [[BC]] סביב [[B]] ובדקו: באיזה מקום [[C]] נוגעת בקרן שיוצאת מ-[[A]], ונסגר משולש?`,
    solved1: kind === 'none' ? 'הצלע [[BC]] קצרה מדי, ולא מגיעה אל הקרן' : 'כאן [[C]] על הקרן',
    solved2: kind === 'two' ? 'נסגרו שני משולשים' : 'נסגר רק משולש אחד',
    answer1: { v: closed.length ? closed[0] : start, none: !closed.length, moved: true },
    /** step 2 after "place" was found: the other one, or none */
    answer2: (place) => { const o = closed.find((i) => i !== place); return { v: o ?? place, none: o === undefined, moved: true }; },
    figLabel: (v) => `זווית A, הצלע AB, והצלע BC במקום ${Math.round(v) + 1} מתוך ${n}: ${online.includes(Math.round(v)) ? 'C על הישר' : g.tip(spots[Math.round(v)])[1] < g.base ? 'C מעל הישר' : 'C מתחת לישר'}`,
    sig: `${kind}${c}-${a}-${A}-${cut}-${start}${last.asked || ''}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, PLAN), makeCard, 'sw');
