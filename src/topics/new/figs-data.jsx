'use client';
/* Drawings of the data pack for the "חדש" module (board #84). Each entry: type → component
   that receives { fig }. Import INK / MUTED / LINE / col from './figs-kit' for colours.
     { type:'balls', balls:['red','blue',…] }                       coloured balls + a legend
     { type:'spinner', sectors:[{ color, label? }, …] }             a wheel of equal sectors
     { type:'tree', branches:[{ color? | label, p, kids:[{ color? | label, p }] }] }
        a two-stage probability tree; p = [numerator, denominator] or a short string ('?')
     { type:'pics', kind:'shirt'|'car'|'balloon'|'shape', items:['red'|'circle',…] }   a picture of a
        population (board #105): one small drawing per member, in a mixed order. Colour kinds
        (shirt, car, balloon) take colour names and get a legend; 'shape' takes circle, square,
        triangle, star (one colour) and needs none
   Colour names: red, blue, green, yellow, violet. Every ball / sector also carries the first
   Hebrew letter of its colour, so the drawing does not depend on colour vision. */
import React from 'react';
import { INK, col } from './figs-kit';
import { CoinSim } from './figs-coin';  // { type:'coinSim' } an interactive coin-flip lab (board #96)

const NAMES = { red: ['אדום', 'א'], blue: ['כחול', 'כ'], green: ['ירוק', 'י'], yellow: ['צהוב', 'צ'], violet: ['סגול', 'ס'] };
const onInk = (c) => (c === 'yellow' ? INK : '#fff');
const letter = (c) => (NAMES[c] ? NAMES[c][1] : '');
const uniq = (xs) => xs.filter((c, i) => c && NAMES[c] && xs.indexOf(c) === i);

function Ball({ x, y, r = 13, color, label }) {
  const t = label != null ? label : letter(color);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={col(color)} stroke="#fff" strokeWidth="1.5" />
      {t !== '' && <text x={x} y={y + (r >= 12 ? 4.5 : 4)} textAnchor="middle" fontSize={r >= 12 ? 13 : 11} fontWeight="700" fill={onInk(color)}>{t}</text>}
    </g>
  );
}

/* letter → colour name; items run right-to-left, all text is centred (safe in RTL) */
function Legend({ colors, y, W }) {
  const slot = Math.min(80, (W - 16) / colors.length), total = slot * colors.length;
  return colors.map((c, i) => {
    const cx = W / 2 + total / 2 - slot * (i + 0.5);
    return (
      <g key={c}>
        <Ball x={cx + 24} y={y} r={9} color={c} />
        <text x={cx - 8} y={y + 4} textAnchor="middle" fontSize="12" fill={INK}>{NAMES[c][0]}</text>
      </g>
    );
  });
}

function Balls({ fig }) {
  const balls = fig.balls, per = 8, rows = Math.ceil(balls.length / per);
  const W = 340, gap = 38, top = 20;
  const legendY = top + (rows - 1) * gap + 36;
  const H = legendY + 16;
  return (
    <svg className="nw-fig nw-balls" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={fig.alt || 'כדורים צבעוניים'}>
      {balls.map((c, i) => {
        const r = Math.floor(i / per), k = i % per, cnt = Math.min(per, balls.length - r * per);
        return <Ball key={i} x={W / 2 - ((cnt - 1) * gap) / 2 + k * gap} y={top + r * gap} color={c} />;
      })}
      <Legend colors={uniq(balls)} y={legendY} W={W} />
    </svg>
  );
}

function Spinner({ fig }) {
  const S = fig.sectors, n = S.length;
  const W = 340, cx = 170, cy = 126, r = 96;
  const ang = (i) => ((-90 - 180 / n + (i * 360) / n) * Math.PI) / 180;
  const P = (a, rad) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  const colors = uniq(S.map((s) => s.color));
  const H = 232 + (colors.length ? 30 : 0);
  return (
    <svg className="nw-fig nw-spinner" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={fig.alt || 'גלגל מזל'}>
      {S.map((s, i) => {
        const [x0, y0] = P(ang(i), r), [x1, y1] = P(ang(i + 1), r);
        const [tx, ty] = P((ang(i) + ang(i + 1)) / 2, r * 0.64);
        const t = s.label != null ? s.label : letter(s.color);
        return (
          <g key={i}>
            <path d={`M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`} fill={col(s.color)} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
            {t !== '' && <text x={tx} y={ty + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={onInk(s.color)}>{t}</text>}
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="6" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <path d={`M${cx - 9} 8 L${cx + 9} 8 L${cx} ${cy - r + 4} Z`} fill={INK} />
      {colors.length > 0 && <Legend colors={colors} y={248} W={W} />}
    </svg>
  );
}

/* a probability next to its branch: never on the line */
function Prob({ p, x, y }) {
  if (Array.isArray(p)) {
    return (
      <g fill={INK} fontSize="12" fontWeight="700" textAnchor="middle">
        <text x={x} y={y - 3}>{p[0]}</text>
        <line x1={x - 8} x2={x + 8} y1={y + 1} y2={y + 1} stroke={INK} strokeWidth="1.3" />
        <text x={x} y={y + 13}>{p[1]}</text>
      </g>
    );
  }
  return <text x={x} y={y + 4} textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{p}</text>;
}
function Branch({ from, to, p }) {
  const [x1, y1] = from, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const slope = Math.abs((x2 - x1) / (y2 - y1)), side = x2 < x1 ? -1 : 1;
  const hw = Array.isArray(p) ? 9 : 4 + 3.5 * String(p == null ? '' : p).length;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      {p != null && <Prob p={p} x={mx + side * (slope * 14 + hw + 5)} y={my} />}
    </g>
  );
}
function Node({ n, y }) {
  if (n.color) return <Ball x={n.x} y={y} color={n.color} label={n.label} />;
  return <text x={n.x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{n.label}</text>;
}

function Tree({ fig }) {
  const W = 340, y0 = 14, y1 = 92, y2 = 184;
  const leaves = fig.branches.reduce((s, b) => s + ((b.kids || []).length || 1), 0);
  let k = 0;
  const leafX = () => 20 + ((k++ + 0.5) * 300) / leaves;
  const lay = fig.branches.map((b) => {
    const kids = (b.kids || []).map((c) => ({ ...c, x: leafX() }));
    const x = kids.length ? kids.reduce((s, c) => s + c.x, 0) / kids.length : leafX();
    return { ...b, x, kids };
  });
  const deep = lay.some((b) => b.kids.length);
  const H = (deep ? y2 : y1) + 24;
  return (
    <svg className="nw-fig nw-tree" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={fig.alt || 'דיאגרמת עץ'}>
      <circle cx={W / 2} cy={y0} r="3.5" fill={INK} />
      {lay.map((b, i) => (
        <g key={i}>
          <Branch from={[W / 2, y0 + 4]} to={[b.x, y1 - 16]} p={b.p} />
          <Node n={b} y={y1} />
          {b.kids.map((c, j) => (
            <g key={j}>
              <Branch from={[b.x, y1 + 16]} to={[c.x, y2 - 16]} p={c.p} />
              <Node n={c} y={y2} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ── a picture of a population (board #105): shirts, cars, balloons or stickers ── */
const EDGE = 'rgb(28 27 25 / .28)';
function Thing({ kind, item, x, y }) {
  // every drawing fits a 40 × 40 box whose top-left corner is (x, y)
  const c = col(kind === 'shape' ? 'a' : item), t = kind === 'shape' ? '' : letter(item);
  // the colour's first letter on a small white badge (readable at phone size, and without colour vision)
  const tag = (ty) => t !== '' && (
    <g>
      <circle cx={x + 20} cy={y + ty - 4} r="7.5" fill="#fff" stroke={EDGE} strokeWidth=".8" />
      <text x={x + 20} y={y + ty} textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>{t}</text>
    </g>
  );
  const g = (d) => <g transform={`translate(${x} ${y})`}>{d}</g>;
  if (kind === 'shirt') return (
    <g>
      {g(<path d="M13 4 Q20 10 27 4 L36 9 L39 18 L32 20 L31 37 L9 37 L8 20 L1 18 L4 9 Z" fill={c} stroke={EDGE} strokeWidth="1" strokeLinejoin="round" />)}
      {tag(26)}
    </g>
  );
  if (kind === 'car') return (
    <g>
      {g(<>
        <path d="M9 18 L13 9 Q14 7 16 7 L25 7 Q27 7 28 9 L32 18 Z" fill={c} stroke={EDGE} strokeWidth="1" strokeLinejoin="round" />
        <path d="M14.5 17 L17 10.5 L23 10.5 L23 17 Z M25 17 L25 10.5 Q26.5 10.5 27 11.5 L29.5 17 Z" fill="#fff" fillOpacity=".75" />
        <rect x="2" y="17" width="36" height="13" rx="5" fill={c} stroke={EDGE} strokeWidth="1" />
        <circle cx="11" cy="31" r="4.6" fill={INK} /><circle cx="29" cy="31" r="4.6" fill={INK} />
        <circle cx="11" cy="31" r="1.7" fill="#fff" /><circle cx="29" cy="31" r="1.7" fill="#fff" />
      </>)}
      {tag(26)}
    </g>
  );
  if (kind === 'balloon') return (
    <g>
      {g(<>
        <path d="M20 29 Q17 33 21 36 Q24 38.5 20 40" fill="none" stroke={EDGE} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M18 28.5 L22 28.5 L20 26 Z" fill={c} />
        <ellipse cx="20" cy="15" rx="12" ry="13.5" fill={c} stroke={EDGE} strokeWidth="1" />
        <ellipse cx="15" cy="9.5" rx="3" ry="4.2" fill="#fff" fillOpacity=".35" />
      </>)}
      {tag(20)}
    </g>
  );
  // stickers: the shape is the category
  const sh = {
    circle: <circle cx="20" cy="20" r="15.5" />,
    square: <rect x="5.5" y="5.5" width="29" height="29" rx="3" />,
    triangle: <path d="M20 3.5 L37 34.5 L3 34.5 Z" strokeLinejoin="round" />,
    star: <path d="M20 2.5 L24.6 14.2 L37.2 14.9 L27.4 22.8 L30.7 35 L20 28.1 L9.3 35 L12.6 22.8 L2.8 14.9 L15.4 14.2 Z" strokeLinejoin="round" />,
  }[item];
  return g(<g fill={c} stroke={EDGE} strokeWidth="1">{sh}</g>);
}
function Pics({ fig }) {
  const items = fig.items, per = 6, rows = Math.ceil(items.length / per);
  const W = 340, slot = 52, rowH = 54, top = 8;
  const colors = fig.kind === 'shape' ? [] : uniq(items);
  const legendY = top + rows * rowH + 14;
  const H = colors.length ? legendY + 16 : top + rows * rowH;
  return (
    <svg className="nw-fig nw-pics" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={fig.alt || 'תמונה של קבוצה'}>
      {items.map((it, i) => {
        // right to left, like Hebrew reading; the last row is centred
        const r = Math.floor(i / per), k = i % per, cnt = Math.min(per, items.length - r * per);
        const x = W / 2 + ((cnt - 1) * slot) / 2 - k * slot - 20;
        return <Thing key={i} kind={fig.kind} item={it} x={x} y={top + r * rowH} />;
      })}
      {colors.map((c, i) => {
        // the legend: the same white letter badge as on the drawings, then the colour's name
        const slot = Math.min(80, (W - 16) / colors.length), cx = W / 2 + (slot * colors.length) / 2 - slot * (i + 0.5);
        return (
          <g key={c}>
            <circle cx={cx + 24} cy={legendY} r="10" fill={col(c)} stroke={EDGE} strokeWidth=".8" />
            <circle cx={cx + 24} cy={legendY} r="6.8" fill="#fff" />
            <text x={cx + 24} y={legendY + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>{letter(c)}</text>
            <text x={cx - 8} y={legendY + 4} textAnchor="middle" fontSize="12" fill={INK}>{NAMES[c][0]}</text>
          </g>
        );
      })}
    </svg>
  );
}

const FIGS = { balls: Balls, spinner: Spinner, tree: Tree, coinSim: CoinSim, pics: Pics };
export default FIGS;
