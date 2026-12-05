// Fixes board #125 (Sulaiman, 2026-12-04): chapter "2. סוגי משולשים" — 50 different
// classification questions, rotated triangles, numbers that really fit the drawing.
//
// Every entry is ONE real triangle:
//   a    — its angles at vertex 0, 1, 2 (whole degrees, sum 180)
//   s    — its sides [v0v1, v1v2, v0v2]; whole numbers, null = not given
//          (only the hypotenuse of an isosceles right triangle, which is never a whole number)
//   hide — which angle is shown as "?" (the student finds it from the 180° sum); -1 = none
//   rot  — how far the drawing is turned (degrees)
//   L    — the letters of vertex 0, 1, 2
// The drawing is built from the three sides (from the angles when a side is missing), so the
// picture is exact; the angles are the true angles rounded to whole degrees (error < 0.5°).
// Right triangles are Pythagorean triples (3-4-5, 5-12-13, ...) or isosceles right (45-45-90).
// Made by a seeded generator, then checked by types-bank.test.mjs
// (run: node --test src/topics/triangles/types-bank.test.mjs).
// Mix: 5 equilateral, 9 isosceles acute, 5 isosceles right, 8 isosceles obtuse,
//      8 scalene acute, 8 scalene right, 7 scalene obtuse.
export const TYPE_BANK = [
  {a:[60,60,60],s:[12,12,12],hide:-1,rot:90,L:"ABC"},
  {a:[56,102,22],s:[5,11,13],hide:0,rot:220,L:"FED"},
  {a:[31,118,31],s:[7,7,12],hide:-1,rot:151,L:"LMK"},
  {a:[50,80,50],s:[7,7,9],hide:-1,rot:125,L:"PQR"},
  {a:[69,69,42],s:[5,7,7],hide:2,rot:36,L:"BAC"},
  {a:[45,45,90],s:[null,10,10],hide:-1,rot:289,L:"ZXY"},
  {a:[41,33,106],s:[16,11,9],hide:-1,rot:122,L:"SUT"},
  {a:[90,44,46],s:[21,29,20],hide:2,rot:30,L:"BCA"},
  {a:[53,53,74],s:[6,5,5],hide:-1,rot:115,L:"ACB"},
  {a:[56,75,49],s:[11,12,14],hide:-1,rot:195,L:"FDE"},
  {a:[111,43,26],s:[7,15,11],hide:1,rot:89,L:"LKM"},
  {a:[37,53,90],s:[15,9,12],hide:-1,rot:218,L:"PQR"},
  {a:[54,80,46],s:[8,9,11],hide:-1,rot:198,L:"ABC"},
  {a:[84,30,66],s:[11,12,6],hide:1,rot:108,L:"XZY"},
  {a:[26,26,128],s:[27,15,15],hide:-1,rot:290,L:"TUS"},
  {a:[64,64,52],s:[14,16,16],hide:-1,rot:21,L:"ABC"},
  {a:[45,45,90],s:[null,5,5],hide:1,rot:116,L:"CAB"},
  {a:[24,78,78],s:[12,5,12],hide:-1,rot:191,L:"DFE"},
  {a:[32,67,81],s:[15,8,14],hide:-1,rot:199,L:"MKL"},
  {a:[32,74,74],s:[11,6,11],hide:1,rot:64,L:"QPR"},
  {a:[40,40,100],s:[23,15,15],hide:-1,rot:301,L:"ACB"},
  {a:[45,45,90],s:[null,13,13],hide:-1,rot:235,L:"YZX"},
  {a:[104,36,40],s:[10,15,9],hide:2,rot:281,L:"STU"},
  {a:[74,90,16],s:[7,24,25],hide:-1,rot:327,L:"BCA"},
  {a:[23,67,90],s:[13,5,12],hide:-1,rot:202,L:"ABC"},
  {a:[39,39,102],s:[14,9,9],hide:2,rot:37,L:"DEF"},
  {a:[37,37,106],s:[8,5,5],hide:-1,rot:207,L:"MLK"},
  {a:[130,25,25],s:[16,29,16],hide:-1,rot:303,L:"QPR"},
  {a:[41,80,59],s:[13,10,15],hide:1,rot:81,L:"CAB"},
  {a:[53,37,90],s:[5,4,3],hide:-1,rot:32,L:"XYZ"},
  {a:[90,58,32],s:[28,53,45],hide:-1,rot:90,L:"STU"},
  {a:[45,45,90],s:[null,6,6],hide:0,rot:186,L:"BAC"},
  {a:[60,60,60],s:[7,7,7],hide:-1,rot:86,L:"CAB"},
  {a:[70,55,55],s:[14,16,14],hide:-1,rot:102,L:"EDF"},
  {a:[45,45,90],s:[null,8,8],hide:1,rot:77,L:"KML"},
  {a:[65,37,78],s:[13,12,8],hide:-1,rot:268,L:"PQR"},
  {a:[36,81,63],s:[9,6,10],hide:-1,rot:23,L:"CBA"},
  {a:[67,90,23],s:[10,24,26],hide:1,rot:336,L:"YXZ"},
  {a:[60,60,60],s:[6,6,6],hide:-1,rot:45,L:"SUT"},
  {a:[29,29,122],s:[28,16,16],hide:-1,rot:104,L:"CAB"},
  {a:[110,35,35],s:[11,18,11],hide:1,rot:56,L:"ACB"},
  {a:[65,50,65],s:[13,13,11],hide:-1,rot:81,L:"DEF"},
  {a:[68,44,68],s:[16,16,12],hide:-1,rot:50,L:"MLK"},
  {a:[60,60,60],s:[9,9,9],hide:1,rot:271,L:"QRP"},
  {a:[60,60,60],s:[4,4,4],hide:-1,rot:93,L:"BAC"},
  {a:[36,78,66],s:[14,9,15],hide:-1,rot:13,L:"ZYX"},
  {a:[44,116,20],s:[5,10,13],hide:1,rot:138,L:"STU"},
  {a:[28,90,62],s:[15,8,17],hide:-1,rot:306,L:"BAC"},
  {a:[22,120,38],s:[10,6,14],hide:-1,rot:102,L:"CBA"},
  {a:[34,106,40],s:[8,7,12],hide:2,rot:75,L:"FDE"},
];

const rad = (d) => d * Math.PI / 180;

// the true (unrounded) angles of an entry, from its sides when all three are given
export function trueAngles(q) {
  const [c, a, b] = q.s; // v0v1 (opposite v2), v1v2 (opposite v0), v0v2 (opposite v1)
  if (c == null || a == null || b == null) return q.a.slice();
  const A = Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180 / Math.PI;
  const B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180 / Math.PI;
  return [A, B, 180 - A - B];
}

// vertices for the drawing: v1 at the origin, v2 along the x axis, v0 from the angle at v1,
// then turned by q.rot and scaled to fit a W×H box (with room for the labels)
export function typeVerts(q, W = 340, H = 280) {
  const [A0, A1, A2] = trueAngles(q).map(rad);
  const base = 100;
  const v1 = { x: 0, y: 0 }, v2 = { x: base, y: 0 };
  const side01 = base * Math.sin(A2) / Math.sin(A0);
  const v0 = { x: side01 * Math.cos(A1), y: -side01 * Math.sin(A1) };
  const r = rad(q.rot || 0), cs = Math.cos(r), sn = Math.sin(r);
  const pts = [v0, v1, v2].map((p) => ({ x: p.x * cs - p.y * sn, y: p.x * sn + p.y * cs }));
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const pad = 46;
  const sc = Math.min((W - 2 * pad) / (maxX - minX || 1), (H - 2 * pad) / (maxY - minY || 1));
  const ox = (W - (maxX - minX) * sc) / 2, oy = (H - (maxY - minY) * sc) / 2;
  return pts.map((p) => ({ x: (p.x - minX) * sc + ox, y: (p.y - minY) * sc + oy }));
}

// deal the 50 questions in a random order, each once, before any repeats
let bag = [];
export function nextTypeQuestion() {
  if (!bag.length) {
    bag = TYPE_BANK.map((_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  }
  const i = bag.pop();
  return { id: i, ...TYPE_BANK[i] };
}
