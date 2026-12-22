/* Shared by the quadrilaterals "measures" types (qtypes batch Q2: qd-1-3-g, 1-2-b, 2-2-b, 3-2-a, 4-2-a, 4-3-a). Pure: no React.
   Kit: ./qd-kit.js. Screen parts: ./measures-ui.jsx, src/styles/qt-qd-measures.css (prefix qdm-). */
import { sideId, angId } from './qd-kit.js';

export const CM = 'ס"מ', CM2 = 'סמ"ר';
export const cm = (v) => `[[${v}]]\u00a0${CM}`;
export const cm2 = (v) => `[[${v}]]\u00a0${CM2}`;
export const near = (a, b) => Math.abs(a - b) < 1e-6;
/** a number as the student reads it: 4.800000001 → 4.8 */
export const n1 = (v) => Number(v.toFixed(6));
/** A height that is laid out from the start and drawn only later (nothing moves when it comes): the states of its line, of its
    right-angle mark and of the dashed part of the side. from 'D', foot '_H', side 'BC'. Its number: veil hide '|D_H'. */
export const offHeight = (from, foot, side) => Object.fromEntries([sideId(from + foot), sideId(side[0] + foot), sideId(side[1] + foot), angId(`h:${foot}`)].map((id) => [id, 'qdm-off']));
