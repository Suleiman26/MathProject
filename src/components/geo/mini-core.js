/* The small figure of a card (./MiniFig.jsx), pure: the kit's own layout on a 144 × 96 field, shown at 96 × 64. */
import { layout } from './geo-core.js';
export const MINI = { W: 144, H: 96, pad: 9 };
const bare = (fig) => ({ ...fig, hide: Object.keys(fig.points), points: Object.fromEntries(Object.entries(fig.points)) });
export const miniLayout = (fig) => layout(bare(fig), MINI);
/** what cannot be read at this size: texts, sides under 24px on the card, marks that touch each other or a corner */
export function miniErrors(fig) {
  const out = [], L = miniLayout(fig), k = 96 / MINI.W;
  for (const s of [...(fig.sides || []), ...(fig.angles || [])]) if (s.value || s.expr || s.ask) out.push('a number or a "?" on a small figure');
  for (const g of L.lines) { const d = Math.hypot(g.a[0] - g.b[0], g.a[1] - g.b[1]) * k; if (d < 20) out.push(`${g.id} is ${d.toFixed(0)}px long`); }
  const mk = [...L.marks.ticks.map((t) => [(t.x1 + t.x2) / 2, (t.y1 + t.y2) / 2, t.id]), ...L.marks.chevrons.map((c) => { const n = c.d.match(/-?[\d.]+/g).map(Number); return [n[2], n[3], c.id]; })];
  for (const g of L.lines) for (const p of [g.a, g.b]) for (const m of mk) if (Math.hypot(m[0] - p[0], m[1] - p[1]) * k < 7) out.push(`a mark of ${m[2]} sits on a corner`);
  for (let i = 0; i < mk.length; i++) for (let j = i + 1; j < mk.length; j++) if (mk[i][2] !== mk[j][2] && Math.hypot(mk[i][0] - mk[j][0], mk[i][1] - mk[j][1]) * k < 9) out.push(`marks of ${mk[i][2]} and ${mk[j][2]} touch`);
  return out;
}
