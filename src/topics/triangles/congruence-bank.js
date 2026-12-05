// Fixes board #126 (Sulaiman, 2026-12-04): chapter "4. חפיפה" asks only "which theorem?" questions,
// in two steps: 1) are the two triangles congruent?  2) if yes — by which congruence theorem?
// 60 questions: 40 congruent (8 for each of the 5 theorems this topic teaches) and 20 that are
// honestly NOT congruent; dealt in a mixed random order, each once before any repeats.
//
// Every triangle is BUILT from the data the question shows (sides / angles), so the picture and
// the numbers always agree, and both triangles of a pair are drawn at the same scale.
// The 60 questions are made by a seeded generator (the same 60 every time) and checked by
// congruence-bank.test.mjs (node --test src/topics/triangles/congruence-bank.test.mjs).

export const THEOREMS = ['צ.צ.צ', 'צ.ז.צ', 'ז.צ.ז', 'צ.צ.ז', 'ז.ז.צ'];

const rad = (d) => d * Math.PI / 180;
const deg = (r) => r * 180 / Math.PI;

// A triangle with vertices v0, v1, v2. Elements: sides s01, s12, s02; angles a0, a1, a2.
// Built from two sides at v0 and the angle between them; every theorem's data is turned into that.
export function triSAS(c, b, A) { // c = s01, b = s02, A = a0
  const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(rad(A)));
  const B = deg(Math.acos(Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c)))));
  return { s01: c, s12: a, s02: b, a0: A, a1: B, a2: 180 - A - B };
}
const triSSS = (s01, s12, s02) => triSAS(s01, s02, deg(Math.acos((s01 * s01 + s02 * s02 - s12 * s12) / (2 * s01 * s02))));
const triASA = (a0, s01, a1) => triSAS(s01, s01 * Math.sin(rad(a1)) / Math.sin(rad(180 - a0 - a1)), a0);
// two angles and the side opposite a0
const triAAS = (a0, a1, s12) => { const a2 = 180 - a0 - a1; return triSAS(s12 * Math.sin(rad(a2)) / Math.sin(rad(a0)), s12 * Math.sin(rad(a1)) / Math.sin(rad(a0)), a0); };
// two sides s01, s12 and the angle a0 (opposite s12); branch +1 / -1 picks one of the two answers
export function triSSA(s01, s12, a0, branch = 1) {
  const h = s01 * Math.sin(rad(a0));
  const r = Math.sqrt(s12 * s12 - h * h);
  return triSAS(s01, s01 * Math.cos(rad(a0)) + branch * r, a0);
}
export const triVerts = (t) => [
  { x: 0, y: 0 }, { x: t.s01, y: 0 }, { x: t.s02 * Math.cos(rad(t.a0)), y: -t.s02 * Math.sin(rad(t.a0)) },
];

// ---------- the seeded generator ----------
function makeRng(seed) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
const okShape = (t) => ['a0', 'a1', 'a2'].every((k) => t[k] >= 24 && t[k] <= 128)
  && Math.max(t.s01, t.s12, t.s02) / Math.min(t.s01, t.s12, t.s02) <= 3.2;
const LET1 = ['ABC', 'KLM', 'ABC', 'PQR', 'ABC'];
const LET2 = ['DEF', 'STU', 'DEF', 'XYZ', 'DEF'];

function build() {
  const rnd = makeRng(126);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const out = [];
  const used = new Set();
  const view = (i) => ({
    rot1: ri(0, 359), rot2: ri(0, 359), mirror2: rnd() < 0.5,
    L1: shuffle(LET1[i % 5].split('')).join(''), L2: shuffle(LET2[(i + 2) % 5].split('')).join(''),
  });
  // a given pair: element of triangle 1, element of triangle 2, how it is shown, its marks, the shown values
  const g = (el1, el2, mode, mark, t1, t2, v1, v2) => ({
    el1, el2, mode, mark,
    v1: mode === 'num' ? (v1 ?? Math.round(t1[el1])) : null,
    v2: mode === 'num' ? (v2 ?? Math.round(t2[el2])) : null,
  });
  const fresh = (key) => { if (used.has(key)) return false; used.add(key); return true; };

  // ----- 40 congruent: 8 per theorem -----
  const modesFor = (th) => th === 'צ.צ.צ' ? ['mark', 'mark', 'mark', 'mark', 'num', 'num', 'num', 'num']
    : ['mark', 'mark', 'mark', 'num', 'num', 'num', 'mixS', 'mixA'];
  for (const th of THEOREMS) {
    const modes = modesFor(th);
    for (let n = 0; n < 8; n++) {
      const m = modes[n];
      const sm = m === 'mixS' ? 'mark' : m === 'mixA' ? 'num' : m; // how sides are shown
      const am = m === 'mixS' ? 'num' : m === 'mixA' ? 'mark' : m; // how angles are shown
      let t, data, key;
      for (let tries = 0; tries < 5000; tries++) {
        if (th === 'צ.צ.צ') { data = [ri(4, 13), ri(4, 13), ri(4, 13)]; t = triSSS(...data); }
        else if (th === 'צ.ז.צ') { data = [ri(4, 13), ri(4, 13), ri(35, 115)]; t = triSAS(data[0], data[1], data[2]); }
        else if (th === 'ז.צ.ז') { data = [ri(30, 85), ri(4, 13), ri(30, 85)]; if (data[0] + data[2] > 150) continue; t = triASA(...data); }
        else if (th === 'ז.ז.צ') { data = [ri(30, 95), ri(30, 95), ri(4, 13)]; if (data[0] + data[1] > 150) continue; t = triAAS(...data); }
        else { data = [ri(4, 11), ri(5, 14), ri(30, 100)]; if (data[1] <= data[0]) continue; t = triSSA(data[0], data[1], data[2], 1); }
        if (!t || Object.values(t).some((x) => !Number.isFinite(x))) continue;
        if (th === 'צ.צ.צ' && new Set(data).size < 3) continue;
        if (!okShape(t)) continue;
        key = th + data.join(',');
        if (fresh(key)) break;
        t = null;
      }
      const T = (el, mode, mark) => g(el, el, mode, mark, t, t);
      let given;
      if (th === 'צ.צ.צ') given = [T('s01', sm, 1), T('s12', sm, 2), T('s02', sm, 3)];
      else if (th === 'צ.ז.צ') given = [T('s01', sm, 1), T('s02', sm, 2), T('a0', am, 1)];
      else if (th === 'ז.צ.ז') given = [T('a0', am, 1), T('s01', sm, 1), T('a1', am, 2)];
      else if (th === 'ז.ז.צ') given = [T('a0', am, 1), T('a1', am, 2), T('s12', sm, 1)];
      else given = [T('s01', sm, 1), T('s12', sm, 2), T('a0', am, 1)];
      out.push({ congruent: true, theorem: th, t1: t, t2: t, given, ...view(out.length) });
    }
  }

  // ----- 20 not congruent -----
  const no = (why, t1, t2, given) => out.push({ congruent: false, theorem: null, why, t1, t2, given, ...view(out.length) });
  // 5 × three equal angles only (same shape, different size)
  for (let n = 0; n < 5; n++) {
    let t1;
    for (;;) { const a0 = ri(35, 95), a1 = ri(30, 80); if (a0 + a1 > 150) continue; t1 = triASA(a0, ri(4, 7), a1); if (okShape(t1) && fresh('AAA' + a0 + ',' + a1)) break; }
    const k = [1.5, 1.6, 1.4, 1.75, 1.5][n];
    const t2 = triSAS(t1.s01 * k, t1.s02 * k, t1.a0);
    const mode = n < 3 ? 'mark' : 'num';
    const given = ['a0', 'a1', 'a2'].map((el, j) => g(el, el, mode, j + 1, t1, t2));
    if (mode === 'num') { const s = n === 3 ? [6, 9] : [8, 12]; const t1s = triSAS(s[0], t1.s02 * s[0] / t1.s01, t1.a0), t2s = triSAS(s[1], t1.s02 * s[1] / t1.s01, t1.a0); given.push(g('s01', 's01', 'num', 1, t1s, t2s, s[0], s[1])); no('AAA', t1s, t2s, given); continue; }
    no('AAA', t1, t2, given);
  }
  // 5 × two sides and the angle opposite the SHORTER one: the two possible triangles
  for (const [a0, s01, s12, mode] of [[30, 12, 7, 'mark'], [25, 11, 6, 'mark'], [35, 10, 7, 'mark'], [28, 13, 8, 'num'], [32, 9, 6, 'num']]) {
    const t1 = triSSA(s01, s12, a0, 1), t2 = triSSA(s01, s12, a0, -1);
    const pair = rnd() < 0.5 ? [t1, t2] : [t2, t1];
    no('SSA', pair[0], pair[1], [g('s01', 's01', mode, 1, pair[0], pair[1]), g('s12', 's12', mode, 2, pair[0], pair[1]), g('a0', 'a0', mode, 1, pair[0], pair[1])]);
  }
  // 6 × numbers show that one pair is NOT equal
  for (const [kind, A, B] of [
    ['angle', [7, 9, 50], [7, 9, 75]], ['angle', [6, 10, 95], [6, 10, 60]],
    ['side', [6, 8, 11], [6, 8, 9]], ['side', [9, 7, 5], [9, 7, 12]],
    ['asa', [55, 8, 70], [55, 11, 70]], ['asa', [40, 10, 65], [40, 7, 65]],
  ]) {
    let t1, t2, given;
    if (kind === 'angle') { t1 = triSAS(...A); t2 = triSAS(...B); given = [g('s01', 's01', 'num', 1, t1, t2), g('s02', 's02', 'num', 2, t1, t2), g('a0', 'a0', 'num', 1, t1, t2)]; }
    else if (kind === 'side') { t1 = triSSS(...A); t2 = triSSS(...B); given = [g('s01', 's01', 'num', 1, t1, t2), g('s12', 's12', 'num', 2, t1, t2), g('s02', 's02', 'num', 3, t1, t2)]; }
    else { t1 = triASA(...A); t2 = triASA(...B); given = [g('a0', 'a0', 'num', 1, t1, t2), g('s01', 's01', 'num', 1, t1, t2), g('a1', 'a1', 'num', 2, t1, t2)]; }
    no('DIFF', t1, t2, given);
  }
  // 2 × two equal angles and an equal side that is NOT the corresponding side
  for (const [a0, a1, s, mode] of [[50, 75, 7, 'mark'], [45, 80, 9, 'num']]) {
    const t1 = triAAS(a0, a1, s); // s is opposite a0 in triangle 1
    const k = s / t1.s02; // in triangle 2 the same length is opposite a1
    const t2 = triSAS(t1.s01 * k, t1.s02 * k, a0);
    no('NONCORR', t1, t2, [g('a0', 'a0', mode, 1, t1, t2), g('a1', 'a1', mode, 2, t1, t2), g('s12', 's02', mode, 1, t1, t2, s, s)]);
  }
  // 2 × only two pairs are equal (and the triangles really differ)
  { const t1 = triSAS(8, 6, 40), t2 = triSAS(8, 6, 95); no('TWO', t1, t2, [g('s01', 's01', 'mark', 1, t1, t2), g('s02', 's02', 'mark', 2, t1, t2)]); }
  { const t1 = triASA(45, 7, 80), t2 = triASA(45, 7, 40); no('TWO', t1, t2, [g('a0', 'a0', 'mark', 1, t1, t2), g('s01', 's01', 'mark', 1, t1, t2)]); }
  return out.map((q, id) => ({ id, ...q }));
}

export const CONG_BANK = build();

// why a pair is not congruent, said after the student answers "not congruent"
export const WHY_NOT = {
  AAA: 'שלוש זוויות שוות לא מספיקות: למשולשים אותה צורה, אבל גודל שונה.',
  SSA: 'שתי צלעות וזווית שמול הצלע הקטנה מביניהן — זה לא משפט חפיפה. כאן יש שני משולשים שונים עם אותם נתונים.',
  DIFF: 'המספרים מראים שזוג אחד לא שווה, ולכן המשולשים לא חופפים.',
  NONCORR: 'הצלעות המסומנות לא מתאימות זו לזו: באחד המשולשים הצלע מול זווית אחת, ובשני מול זווית אחרת.',
  TWO: 'רק שני זוגות שווים — זה לא מספיק לחפיפה, והמשולשים כאן שונים.',
};

// ---------- board #133: why NOT, said about THIS pair (with its letters and numbers) ----------
// Sulaiman (2026-12-05): "when a student picks 'congruent' and they are NOT, explain why they aren't
// and what may be the source of confusion". → { reason, confusion, hot }
//   reason    — what the drawing really shows (also shown after a correct "not congruent")
//   confusion — the theorem the student probably had in mind, and why it does not fit here
//   hot       — indexes of q.given to highlight in the drawing
// Math inside the Hebrew is written [[…]] (drawn left-to-right by the page).
const VI = { s01: [0, 1], s12: [1, 2], s02: [0, 2], a0: [0], a1: [1], a2: [2] };
const nameOf = (L, el) => el[0] === 's' ? VI[el].map((i) => L[i]).join('') : '∢' + L[VI[el][0]];
const eqPair = (q, p) => `[[${nameOf(q.L1, p.el1)} = ${nameOf(q.L2, p.el2)}]]`;
const withVal = (L, el, v) => `[[${nameOf(L, el)} = ${v}${el[0] === 'a' ? '°' : ''}]]`;
const joinHe = (xs) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ו-' + xs[xs.length - 1];

export function whyNot(q) {
  if (q.congruent) return null;
  const G = q.given;
  const T1 = `[[△${q.L1}]]`, T2 = `[[△${q.L2}]]`;
  const differs = (p) => p.mode === 'num' && p.v1 !== p.v2;
  const bad = G.map((p, i) => (differs(p) ? i : -1)).filter((i) => i >= 0);
  if (q.why === 'AAA') {
    const angles = G.filter((p) => p.el1[0] === 'a');
    if (bad.length) {
      const p = G[bad[0]];
      return {
        reason: `שלוש הזוויות שוות, אבל הצלעות לא: ${withVal(q.L1, p.el1, p.v1)} ו-${withVal(q.L2, p.el2, p.v2)}. למשולשים אותה צורה, אבל גודל שונה.`,
        confusion: 'שלוש זוויות שוות (ז.ז.ז) הן לא משפט חפיפה. אחד המשולשים הוא פשוט הגדלה של השני, ולכן צריך גם צלע שווה.',
        hot: bad,
      };
    }
    return {
      reason: `יש כאן רק זוויות שוות: ${joinHe(angles.map((p) => eqPair(q, p)))}. אין אף צלע שנתון שהיא שווה, ובאיור רואים שהמשולשים בגודל שונה.`,
      confusion: 'אולי חשבתם על ז.ז.צ? שלוש זוויות שוות (ז.ז.ז) הן לא משפט חפיפה: אותה צורה, אבל אחד המשולשים יכול להיות גדול יותר. בכל משפט חפיפה יש לפחות צלע אחת.',
      hot: [],
    };
  }
  if (q.why === 'SSA') {
    const [sLong, sShort, ang] = G; // s01 (the longer side), s12 (opposite the angle), a0
    const nums = sLong.mode === 'num';
    const shortTxt = nums ? `${withVal(q.L1, sShort.el1, sShort.v1)}, הקטנה מ-${withVal(q.L1, sLong.el1, sLong.v1)}` : `[[${nameOf(q.L1, sShort.el1)}]], הקטנה מבין שתי הצלעות`;
    return {
      reason: `נתונות שתי צלעות וזווית: ${eqPair(q, sLong)}, ${eqPair(q, sShort)} ו-${eqPair(q, ang)}. אבל הזווית [[${nameOf(q.L1, ang.el1)}]] נמצאת מול הצלע ${shortTxt}. עם נתונים כאלה אפשר לבנות שני משולשים שונים, כמו באיור.`,
      confusion: 'זה נראה כמו צ.צ.ז, אבל צ.צ.ז מתקיים רק כשהזווית נמצאת מול הצלע הגדולה מבין השתיים. וזה גם לא צ.ז.צ, כי הזווית לא נמצאת בין שתי הצלעות.',
      hot: [1, 2],
    };
  }
  if (q.why === 'DIFF') {
    const p = G[bad[0]];
    const same = G.filter((_, i) => i !== bad[0]);
    const isAngle = p.el1[0] === 'a';
    const allSides = G.every((x) => x.el1[0] === 's');
    const th = allSides ? 'צ.צ.צ' : isAngle ? 'צ.ז.צ' : 'ז.צ.ז';
    const head = allSides ? 'שתי צלעות שוות' : isAngle ? 'הצלעות שוות' : 'הזוויות שוות';
    const where = allSides ? 'הצלע השלישית' : isAngle ? 'הזווית שביניהן' : 'הצלע שביניהן';
    const sameTxt = joinHe(same.map((x) => eqPair(q, x)));
    return {
      reason: `${head}: ${sameTxt}. אבל ${where} לא: ${withVal(q.L1, p.el1, p.v1)} ו-${withVal(q.L2, p.el2, p.v2)}.`,
      confusion: `אולי חשבתם על ${th}, כי הנתונים נמצאים בדיוק במקומות של ${th}? אבל כדי לחפוף, כל שלושת הזוגות צריכים להיות שווים, וכאן זוג אחד שונה. תמיד משווים את המספרים של כל זוג.`,
      hot: bad,
    };
  }
  if (q.why === 'NONCORR') {
    const [a, b, side] = G; // a0 = a0, a1 = a1, side s12 (triangle 1) vs s02 (triangle 2)
    const opp1 = `∢${q.L1[0]}`, opp2 = `∢${q.L2[1]}`;
    return {
      reason: `שתי זוויות שוות: ${eqPair(q, a)} ו-${eqPair(q, b)}. גם הצלעות [[${nameOf(q.L1, side.el1)}]] ו-[[${nameOf(q.L2, side.el2)}]] שוות, אבל הן לא מתאימות: ב-${T1} הצלע נמצאת מול [[${opp1}]], וב-${T2} מול [[${opp2}]], זווית אחרת.`,
      confusion: `זה נראה כמו ז.ז.צ, אבל בז.ז.צ הצלע השווה צריכה להיות מול זוויות שוות בשני המשולשים. כאן [[${opp1}]] שווה ל-[[∢${q.L2[0]}]], ולא ל-[[${opp2}]].`,
      hot: [2],
    };
  }
  // TWO
  return {
    reason: `נתונים רק שני זוגות שווים: ${joinHe(G.map((p) => eqPair(q, p)))}. על הצלעות והזוויות האחרות לא נאמר כלום, ובאיור רואים שהן שונות.`,
    confusion: 'בכל משפט חפיפה יש שלושה זוגות שווים. עם שני זוגות בלבד אפשר לבנות משולשים שונים, כמו כאן.',
    hot: [],
  };
}

// ---------- drawing ----------
// both triangles turned (the second maybe mirrored), drawn at ONE common scale, each centred in its half
export function pairVerts(q, W = 400, H = 240, pad = 34) {
  const place = (t, rot, mirror) => {
    const r = rad(rot), cs = Math.cos(r), sn = Math.sin(r);
    return triVerts(t).map((p) => { const x = mirror ? -p.x : p.x; return { x: x * cs - p.y * sn, y: x * sn + p.y * cs }; });
  };
  const P = [place(q.t1, q.rot1, false), place(q.t2, q.rot2, q.mirror2)];
  const box = P.map((pts) => {
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
  });
  const cellW = W / 2 - 2 * pad, cellH = H - 2 * pad;
  const sc = Math.min(...box.map((b) => Math.min(cellW / (b.maxX - b.minX), cellH / (b.maxY - b.minY))));
  return P.map((pts, k) => {
    const b = box[k];
    const ox = k * W / 2 + (W / 2 - (b.maxX - b.minX) * sc) / 2, oy = (H - (b.maxY - b.minY) * sc) / 2;
    return pts.map((p) => ({ x: (p.x - b.minX) * sc + ox, y: (p.y - b.minY) * sc + oy }));
  });
}

// deal the 60 questions in a random order, each once, before any repeats
let bag = [];
export function nextCongQuestion() {
  if (!bag.length) {
    bag = CONG_BANK.map((_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  }
  return CONG_BANK[bag.pop()];
}
