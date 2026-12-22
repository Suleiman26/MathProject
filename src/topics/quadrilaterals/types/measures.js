/* Shared by the quadrilaterals "measures" types (qtypes batch Q2: qd-1-3-g, 1-2-b, 2-2-b, 3-2-a, 4-2-a, 4-3-a). Pure: no React.
   Kit: ./qd-kit.js. Screen parts: ./measures-ui.jsx, src/styles/qt-qd-measures.css (prefix qdm-). */

export const CM = 'ס"מ', CM2 = 'סמ"ר';
export const cm = (v) => `[[${v}]]\u00a0${CM}`;
export const cm2 = (v) => `[[${v}]]\u00a0${CM2}`;
export const near = (a, b) => Math.abs(a - b) < 1e-6;
/** a number as the student reads it: 4.800000001 → 4.8 */
export const n1 = (v) => Number(v.toFixed(6));
/** a height that reads at a glance / that comes with a later step: now in the geometry kit (heightClear takes the drawn height h) */
export { heightClear, offHeight } from '../../../components/geo/height.js';
