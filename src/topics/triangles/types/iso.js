/* Shared by the "תרגול נוסף" types of the isosceles chapters (tri-3-*): ONE exact isosceles triangle ABC, AB = AC, apex A,
   base BC, drawn from its base angle (whole degrees). Pure, no React. The figure kit: src/components/geo/geo-core.js. */

/** base angles that may be drawn: never an apex that looks like 90° (84–96), never legs that look like the base (within 8%) */
export const looksHonest = (base) => {
  const apex = 180 - 2 * base, q = 2 * Math.cos(base * Math.PI / 180);
  return (apex < 84 || apex > 96) && Math.abs(1 - q) / Math.max(1, q) >= 0.08;
};
export const BASES = Array.from({ length: 36 }, (_, i) => 35 + i).filter(looksHonest);   // 35..70

/** opts: base (degrees) · altitude: AM with M in the middle of BC · angles / sides: more marks (geo-core specs) */
export function isoFig({ base, altitude = false, angles = [], sides = [] }) {
  const h = Math.tan(base * Math.PI / 180);
  const legs = [{ a: 'A', b: 'B', ticks: 1 }, { a: 'A', b: 'C', ticks: 1 }];
  for (const s of sides) { const g = legs.find((x) => x.a === s.a && x.b === s.b); if (g) Object.assign(g, s); else legs.push(s); }
  return {
    points: { A: [0, h], B: [-1, 0], C: [1, 0], ...(altitude ? { M: [0, 0] } : {}) },
    polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
    segs: altitude ? [{ a: 'A', b: 'M', kind: 'helper' }] : [],
    sides: legs, angles,
  };
}
export const deg = (v) => `${v}°`;
/** a typed value that can be no angle of a triangle */
export const notAngle = (v) => (v <= 0 || v >= 180 ? 'כל זווית במשולש גדולה מ-[[0°]] וקטנה מ-[[180°]]' : null);
