/* Samples for /dev/geodrag and geodrag.test.mjs: every way a point can move, as the types of B2, B5, R1 and R2 need them. Not exercises of the site. */
import { shoelace2, sqLen, angleDeg } from './geo-core.js';
import { liveAngles } from './interact-core.js';

const base = { points: { A: [5, 9], B: [0, 0], C: [12, 0] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], frame: [[0, -2.6], [12, 9]] };
const deg = (v) => `${Math.round(v)}°`;
const PATH = {
  fig: base, h: 240, pad: 24, figLabel: 'משולש ABC והנקודה D על הצלע BC', start: { D: [9, 0] }, move: { kind: 'path', pts: [[1, 0], [11, 0]], step: 0.5 }, grip: { D: [0, 30] }, steps: true,
  read: ({ D }) => [[{ name: 'BD', value: String(D[0]) }, { name: 'DC', value: String(12 - D[0]) }], [{ name: '∢ADB', value: deg(angleDeg([5, 9], D, [0, 0])) }]],
};
const MID = { label: 'אמצע הצלע', ask: 'גררו את [[D]] לאמצע הצלע [[BC]]', check: ({ D }) => D[0] === 6, answer: { D: [6, 0] }, msg: ({ D }) => `כאן [[BD = ${D[0]}]] ו-[[DC = ${12 - D[0]}]]`, solved: 'הנקודה [[D]] באמצע הצלע [[BC]]' };
const FOOT = { label: 'זווית ישרה', ask: 'גררו את [[D]] כך שהקטע [[AD]] מאונך לצלע [[BC]]', check: ({ D }) => D[0] === 5, answer: { D: [5, 0] }, msg: ({ D }) => `כאן [[∢ADB = ${deg(angleDeg([5, 9], D, [0, 0]))}]]`, solved: 'הקטע [[AD]] מאונך לצלע [[BC]]' };

const FRAME = [[0, 0], [9, 6]], BOX = [[0, 0], [9, 6]], A = [1, 1], B = [8, 1];
const triFig = ({ C }) => { const l = liveAngles([A, B, C]); return { points: { A, B, C }, frame: FRAME, grid: true, handles: ['C'], polys: [{ id: 't', pts: ['A', 'B', 'C'] }], angles: ['A', 'B', 'C'].filter((_, i) => l.right[i]).map((v) => { const [a, b] = ['A', 'B', 'C'].filter((x) => x !== v); return { v, a, b, right: true }; }) }; };
const LATTICE = {
  label: 'שווה שוקיים', ask: 'גררו את [[C]] כך ש-[[AC = BC]]', fig: triFig, h: 240, pad: 24, figLabel: 'משולש ABC על רשת נקודות', start: { C: [3, 5] }, move: { kind: 'lattice', box: BOX }, loose: true,
  accept: ({ C }) => Math.abs(shoelace2([A, B, C])) >= 6 && sqLen(A, C) >= 4 && sqLen(B, C) >= 4, answer: { C: [4, 5] },
};
const quad = ({ C, D }) => ({ points: { A: [0, 0], B: [6, 0], C, D }, frame: [[-1, 0], [8, 5]], handles: ['C', 'D'], polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }] });

export const SAMPLES = {
  path: ['על צלע', { ...PATH, ...MID }],
  rounds: ['שני מקומות', { ...PATH, rounds: [{ ...MID, label: '1. אמצע הצלע' }, { ...FOOT, label: '2. זווית ישרה' }] }],
  upright: ['על צלע עומדת', { label: 'אמצע הצלע', ask: 'גררו את [[D]] לאמצע הצלע [[AB]]', over: 'גררו את הנקודה [[D]] על הצלע [[AB]]', fig: { points: { A: [0, 8], B: [0, 0], C: [9, 0] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], frame: [[-3, 0], [9, 8]] }, h: 240, pad: 30, figLabel: 'משולש ABC והנקודה D על הצלע AB', start: { D: [0, 6] }, move: { kind: 'path', pts: [[0, 7], [0, 1]], step: 0.5 }, grip: { D: [-30, 0] }, steps: true, read: ({ D }) => [[{ name: 'AD', value: String(8 - D[1]) }, { name: 'DB', value: String(D[1]) }]], check: ({ D }) => D[1] === 4, answer: { D: [0, 4] }, msg: ({ D }) => `כאן [[AD = ${8 - D[1]}]] ו-[[DB = ${D[1]}]]`, solved: 'הנקודה [[D]] באמצע הצלע [[AB]]' }],
  lattice: ['על רשת', { ...LATTICE, label: 'זווית ישרה', ask: 'גררו את [[C]] כך שהזווית ליד [[A]] תהיה ישרה', check: ({ C }) => C[0] === 1, answer: { C: [1, 4] }, msg: 'הזווית ליד [[A]] לא ישרה', solved: 'הזווית ליד [[A]] ישרה' }],
  none: ['אין מקום כזה', { ...LATTICE, label: 'שוקיים שוות', check: ({ C }) => sqLen(A, C) === sqLen(B, C), answer: undefined, none: { text: 'אין נקודה כזאת על הרשת', right: true }, msg: 'שתי הצלעות לא שוות', solved: 'האמצע של [[AB]] נופל בין שתי עמודות של נקודות' }],
  circle: ['על מעגל', { label: 'נקודה על מעגל', ask: 'גררו את [[P]] אל הנקודה הגבוהה ביותר', fig: ({ P }) => ({ points: { O: [0, 0], P }, frame: [[-5, -5], [5, 5]], handles: ['P'], circles: [{ c: 'O', r: 5 }], segs: [{ a: 'O', b: 'P', kind: 'main' }] }), h: 240, pad: 26, loose: true, figLabel: 'מעגל', start: { P: [5, 0] }, move: { kind: 'circle', c: [0, 0], r: 5, stepDeg: 10 }, check: ({ P }) => P[0] === 0 && P[1] === 5, answer: { P: [0, 5] }, msg: 'יש נקודה גבוהה יותר', solved: 'הרדיוס [[OP]] עומד זקוף' }],
  two: ['שתי נקודות', { label: 'מלבן', ask: 'גררו את [[C]] ואת [[D]] כך שהמרובע יהיה מלבן', fig: quad, h: 240, pad: 30, loose: true, figLabel: 'מרובע ABCD', start: { C: [7, 3], D: [1, 4] }, move: { C: { kind: 'lattice', box: [[4, 2], [8, 5]] }, D: { kind: 'lattice', box: [[-1, 2], [2, 5]] } }, check: ({ C, D }) => C[0] === 6 && D[0] === 0 && C[1] === D[1], answer: { C: [6, 3], D: [0, 3] }, msg: 'יש זווית שאינה ישרה', solved: 'בכל קודקוד יש זווית ישרה' }],
};
