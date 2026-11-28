'use client';
/* A picture of a population (fig type 'pics', boards #105 and #110):
     { type:'pics', kind, items:[category, …], alt? }
   One small drawing per member, in a mixed order, 6 per row (right to left, the last row centred).
   The kinds and their categories are listed in ./pic-kinds.js. Every drawing fits a 40 × 40 box.
   Colour kinds carry the colour's first letter on a white badge and get a legend, so the picture
   does not depend on colour vision; kinds told apart by shape need neither. */
import React from 'react';
import { INK, col } from './figs-kit';
import { PIC_KINDS, picName, picLetter } from './pic-kinds';

const EDGE = 'rgb(28 27 25 / .28)';
const DARK = 'rgb(0 0 0 / .16)';                   // a shade over the item's own colour (a roof, a spine)
const WHITE = 'rgb(255 255 255 / .85)';
const S = { stroke: EDGE, strokeWidth: 1, strokeLinejoin: 'round' };

/* where the letter badge sits on each kind: [x, y] of its centre, and its radius */
const BADGE = {
  shirt: [20, 22], cap: [18, 21], car: [20, 22], balloon: [20, 15.5], umbrella: [20, 12.5], mug: [16.5, 21.5],
  book: [19, 19], pencil: [19, 20, 7], kite: [20, 15.5], gift: [20, 26], house: [20, 25.5], fish: [18, 20, 7],
  flower: [20, 15], icecream: [20, 13.5, 7],
};

/* one drawing per colour kind: c = the CSS colour */
const COLOR_ITEMS = {
  shirt: (c) => <path d="M13 4 Q20 10 27 4 L36 9 L39 18 L32 20 L31 37 L9 37 L8 20 L1 18 L4 9 Z" fill={c} {...S} />,
  cap: (c) => (
    <>
      <path d="M30 26 Q36 25 39.5 29 Q38 31 30 31 Z" fill={c} {...S} />
      <path d="M2 30 Q2 9 18 9 Q32 9 33 30 Z" fill={c} {...S} />
      <path d="M2 30 L33 30" stroke={DARK} strokeWidth="2.5" />
      <circle cx="18" cy="9" r="2" fill={c} {...S} />
    </>
  ),
  car: (c) => (
    <>
      <path d="M9 18 L13 9 Q14 7 16 7 L25 7 Q27 7 28 9 L32 18 Z" fill={c} {...S} />
      <path d="M14.5 17 L17 10.5 L23 10.5 L23 17 Z M25 17 L25 10.5 Q26.5 10.5 27 11.5 L29.5 17 Z" fill="#fff" fillOpacity=".75" />
      <rect x="2" y="17" width="36" height="13" rx="5" fill={c} {...S} />
      <circle cx="11" cy="31" r="4.6" fill={INK} /><circle cx="29" cy="31" r="4.6" fill={INK} />
      <circle cx="11" cy="31" r="1.7" fill="#fff" /><circle cx="29" cy="31" r="1.7" fill="#fff" />
    </>
  ),
  balloon: (c) => (
    <>
      <path d="M20 29 Q17 33 21 36 Q24 38.5 20 40" fill="none" stroke={EDGE} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M18 28.5 L22 28.5 L20 26 Z" fill={c} />
      <ellipse cx="20" cy="15" rx="12" ry="13.5" fill={c} {...S} />
      <ellipse cx="14.5" cy="8.5" rx="2.6" ry="3.8" fill="#fff" fillOpacity=".35" />
    </>
  ),
  umbrella: (c) => (
    <>
      <path d="M20 20 L20 34 Q20 38.5 16 38 Q13.5 37.5 13.5 35" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M2 21 Q4 3 20 3 Q36 3 38 21 Q34 17.5 29 21 Q24.5 17.5 20 21 Q15.5 17.5 11 21 Q6 17.5 2 21 Z" fill={c} {...S} />
      <path d="M20 3 L20 1" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  mug: (c) => (
    <>
      <path d="M28 14 Q37 14 37 21.5 Q37 29 28 29" fill="none" stroke={c} strokeWidth="4.5" />
      <path d="M28 14 Q37 14 37 21.5 Q37 29 28 29" fill="none" stroke={EDGE} strokeWidth="1" />
      <path d="M4 9 L29 9 L29 33 Q29 37 25 37 L8 37 Q4 37 4 33 Z" fill={c} {...S} />
      <path d="M4 9 L29 9" stroke={DARK} strokeWidth="2.5" />
    </>
  ),
  book: (c) => (
    <>
      <rect x="9" y="5" width="25" height="32" rx="2" fill="#fff" {...S} />
      <rect x="6" y="3" width="25" height="32" rx="2.5" fill={c} {...S} />
      <rect x="6" y="3" width="4.5" height="32" rx="1.5" fill={DARK} />
      <path d="M31 8 L33 9 M31 14 L33 15 M31 20 L33 21 M31 26 L33 27" stroke={EDGE} strokeWidth="1" />
    </>
  ),
  pencil: (c) => (
    <>
      <rect x="0.5" y="11.5" width="5" height="17" rx="2" fill="#f9a8d4" {...S} />
      <rect x="5" y="11.5" width="4" height="17" fill="#cbd5e1" {...S} />
      <rect x="9" y="11.5" width="20" height="17" fill={c} {...S} />
      <path d="M29 11.5 L39.5 20 L29 28.5 Z" fill="#f3d3a6" {...S} />
      <path d="M35.2 16.5 L39.5 20 L35.2 23.5 Z" fill={c} />
    </>
  ),
  kite: (c) => (
    <>
      <path d="M20 31 Q16 34 21 36 Q26 38 22 40" fill="none" stroke={EDGE} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M17.5 34.2 L21 33.2 L19.7 36.6 Z M20 37.8 L23.6 37.4 L21.6 40 Z" fill={c} />
      <path d="M20 1 L34 15 L20 31 L6 15 Z" fill={c} {...S} />
      <path d="M20 1 L20 31 M6 15 L34 15" stroke={WHITE} strokeWidth="1.2" />
    </>
  ),
  gift: (c) => (
    <>
      <rect x="5" y="16" width="30" height="21" rx="2" fill={c} {...S} />
      <rect x="3" y="11" width="34" height="7" rx="2" fill={c} {...S} />
      <rect x="3" y="11" width="34" height="7" rx="2" fill={DARK} />
      <rect x="17.5" y="11" width="5" height="26" fill={WHITE} />
      <path d="M20 11 Q11 2 9 7 Q8 11 20 11 Q32 11 31 7 Q29 2 20 11 Z" fill="#fff" {...S} />
    </>
  ),
  house: (c) => (
    <>
      <rect x="6" y="18" width="28" height="20" fill={c} {...S} />
      <path d="M2 20 L20 3 L38 20 Z" fill={c} {...S} />
      <path d="M2 20 L20 3 L38 20 Z" fill={DARK} />
      <rect x="27" y="6" width="5" height="9" fill={c} {...S} />
      <rect x="28" y="28" width="4" height="10" fill="#fff" fillOpacity=".9" />
      <rect x="8" y="27" width="5" height="5" fill="#fff" fillOpacity=".9" />
    </>
  ),
  fish: (c) => (
    <>
      <path d="M29 20 L39 11 L37 20 L39 29 Z" fill={c} {...S} />
      <path d="M14 11.5 Q18 6 24 11 Z M15 28.5 Q19 33 23 29 Z" fill={c} {...S} />
      <ellipse cx="17.5" cy="20" rx="14" ry="9.5" fill={c} {...S} />
      <circle cx="7.2" cy="18" r="2.2" fill="#fff" /><circle cx="6.8" cy="18" r="1.1" fill={INK} />
    </>
  ),
  flower: (c) => (
    <>
      <path d="M20 23 L20 40" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M20 34 Q27 27 32 31 Q27 37 20 34 Z" fill="#16a34a" />
      {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={20 + 8.6 * Math.sin((a * Math.PI) / 180)} cy={15 - 8.6 * Math.cos((a * Math.PI) / 180)} r="6.6" fill={c} {...S} />)}
    </>
  ),
};

/* one drawing per category, for the kinds told apart by shape */
const SHAPE_ITEMS = {
  shape: {
    circle: <circle cx="20" cy="20" r="15.5" fill={col('a')} {...S} />,
    square: <rect x="5.5" y="5.5" width="29" height="29" rx="3" fill={col('a')} {...S} />,
    triangle: <path d="M20 3.5 L37 34.5 L3 34.5 Z" fill={col('a')} {...S} />,
    star: <path d="M20 2.5 L24.6 14.2 L37.2 14.9 L27.4 22.8 L30.7 35 L20 28.1 L9.3 35 L12.6 22.8 L2.8 14.9 L15.4 14.2 Z" fill={col('a')} {...S} />,
  },
  fruit: {
    apple: (
      <>
        <path d="M20 10 Q19 5 22 2" fill="none" stroke="#7c4a2d" strokeWidth="2" strokeLinecap="round" />
        <path d="M21 8 Q27 2 32 6 Q27 11 21 8 Z" fill="#16a34a" />
        <path d="M20 11 Q13 6 7.5 11 Q3 17 5.5 26 Q9 37 15 37 Q18 37 20 35.5 Q22 37 25 37 Q31 37 34.5 26 Q37 17 32.5 11 Q27 6 20 11 Z" fill="#dc2626" {...S} />
        <ellipse cx="12.5" cy="16" rx="2.4" ry="4" fill="#fff" fillOpacity=".35" />
      </>
    ),
    banana: (
      <>
        <path d="M6 8 Q4 31 31 33 Q36 33 37 30 Q20 30 13 9 Q11 4 6 8 Z" fill="#facc15" {...S} />
        <path d="M6 8 L5.5 5" stroke="#7c4a2d" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M36 31 L38 31" stroke="#7c4a2d" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M10 14 Q12 26 27 30.5" fill="none" stroke="rgb(161 98 7 / .45)" strokeWidth="1.2" />
      </>
    ),
    grapes: (
      <>
        <path d="M20 9 Q20 4 23 2" fill="none" stroke="#7c4a2d" strokeWidth="2" strokeLinecap="round" />
        <path d="M21 6 Q29 1 33 6 Q27 10 21 6 Z" fill="#16a34a" />
        {[[10.5, 13.5], [20, 13.5], [29.5, 13.5], [15.2, 22], [24.8, 22], [20, 30.5]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5.2" fill="#7c3aed" {...S} />)}
      </>
    ),
    watermelon: (
      <>
        <path d="M2 13 A18 18 0 0 0 38 13 Z" fill="#16a34a" {...S} />
        <path d="M5.5 13 A14.5 14.5 0 0 0 34.5 13 Z" fill="#f87171" />
        <path d="M5.5 13 A14.5 14.5 0 0 0 34.5 13" fill="none" stroke="#bbf7d0" strokeWidth="1.6" />
        {[[13, 18], [20, 22], [27, 18], [16.5, 25], [23.5, 25]].map(([x, y]) => <ellipse key={x + '-' + y} cx={x} cy={y} rx="1.2" ry="2" fill={INK} />)}
      </>
    ),
  },
  weather: {
    sunny: (
      <>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const s = Math.sin((a * Math.PI) / 180), k = Math.cos((a * Math.PI) / 180);
          return <path key={a} d={`M${20 + 12 * s} ${20 - 12 * k} L${20 + 17.5 * s} ${20 - 17.5 * k}`} stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />;
        })}
        <circle cx="20" cy="20" r="9" fill="#fbbf24" {...S} />
      </>
    ),
    cloudy: <path d="M9 31 Q2 31 2 25 Q2 19 9 19 Q10 10 19 10 Q26 10 29 16 Q38 16 38 24 Q38 31 30 31 Z" fill="#94a3b8" {...S} />,
    rainy: (
      <>
        <path d="M9 24 Q2 24 2 18 Q2 12 9 12 Q10 3 19 3 Q26 3 29 9 Q38 9 38 17 Q38 24 30 24 Z" fill="#94a3b8" {...S} />
        <path d="M12 28 L10 34 M20 28 L18 34 M28 28 L26 34 M16 33 L14.5 38 M24 33 L22.5 38" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
    stormy: (
      <>
        <path d="M9 24 Q2 24 2 18 Q2 12 9 12 Q10 3 19 3 Q26 3 29 9 Q38 9 38 17 Q38 24 30 24 Z" fill="#475569" {...S} />
        <path d="M21 22 L14 31 L19.5 31 L16 40 L27 27.5 L21.5 27.5 L25 22 Z" fill="#facc15" {...S} />
      </>
    ),
  },
  ball: {
    soccer: (
      <>
        <circle cx="20" cy="20" r="16" fill="#fff" stroke={INK} strokeWidth="1.3" />
        <path d="M20 13.5 L26.2 18 L23.8 25.3 L16.2 25.3 L13.8 18 Z" fill={INK} />
        <path d="M20 13.5 L20 4.5 M26.2 18 L34.8 15.2 M23.8 25.3 L29 32.8 M16.2 25.3 L11 32.8 M13.8 18 L5.2 15.2" stroke={INK} strokeWidth="1.3" />
        <path d="M15.5 4.8 L20 4 L24.5 4.8 L20 6.8 Z M34 11 L36 15 L35.4 19.5 L33.5 15.8 Z M6 11 L4 15 L4.6 19.5 L6.5 15.8 Z M26 34.5 L30 32 L32 29.5 L28.5 31.2 Z M14 34.5 L10 32 L8 29.5 L11.5 31.2 Z" fill={INK} />
      </>
    ),
    basket: (
      <>
        <circle cx="20" cy="20" r="16" fill="#ea580c" stroke={INK} strokeWidth="1.2" />
        <path d="M20 4 L20 36 M4 20 L36 20 M9 8.5 Q16 20 9 31.5 M31 8.5 Q24 20 31 31.5" fill="none" stroke={INK} strokeWidth="1.3" />
      </>
    ),
    tennis: (
      <>
        <circle cx="20" cy="20" r="12.5" fill="#d9f99d" stroke="#65a30d" strokeWidth="1.2" />
        <circle cx="20" cy="20" r="12.5" fill="#bef264" />
        <path d="M10 11 Q17 20 10 29 M30 11 Q23 20 30 29" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="20" cy="20" r="12.5" fill="none" stroke="#65a30d" strokeWidth="1.2" />
      </>
    ),
    rugby: (
      <g transform="rotate(-35 20 20)">
        <ellipse cx="20" cy="20" rx="18" ry="11" fill="#92400e" stroke={INK} strokeWidth="1.1" />
        <path d="M12 20 L28 20 M15 17.5 L15 22.5 M18.3 17.5 L18.3 22.5 M21.7 17.5 L21.7 22.5 M25 17.5 L25 22.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M5 15 Q3 20 5 25 M35 15 Q37 20 35 25" fill="none" stroke="#fff" strokeWidth="1.3" />
      </g>
    ),
  },
  face: {
    happy: (
      <>
        <circle cx="20" cy="20" r="16.5" fill="#facc15" {...S} />
        <circle cx="14" cy="16" r="2.1" fill={INK} /><circle cx="26" cy="16" r="2.1" fill={INK} />
        <path d="M11.5 23 Q20 32 28.5 23" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
    sad: (
      <>
        <circle cx="20" cy="20" r="16.5" fill="#facc15" {...S} />
        <circle cx="14" cy="16" r="2.1" fill={INK} /><circle cx="26" cy="16" r="2.1" fill={INK} />
        <path d="M12.5 29.5 Q20 22 27.5 29.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M13 19.5 Q12 23 13.5 24 Q15 23 13 19.5 Z" fill="#60a5fa" />
      </>
    ),
    wow: (
      <>
        <circle cx="20" cy="20" r="16.5" fill="#facc15" {...S} />
        <circle cx="14" cy="15" r="3" fill="#fff" stroke={INK} strokeWidth="1.2" /><circle cx="26" cy="15" r="3" fill="#fff" stroke={INK} strokeWidth="1.2" />
        <circle cx="14" cy="15" r="1.3" fill={INK} /><circle cx="26" cy="15" r="1.3" fill={INK} />
        <ellipse cx="20" cy="27" rx="3.6" ry="4.6" fill={INK} />
      </>
    ),
    angry: (
      <>
        <circle cx="20" cy="20" r="16.5" fill="#fb923c" {...S} />
        <path d="M9.5 11.5 L17 15 M30.5 11.5 L23 15" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="14" cy="18" r="2.1" fill={INK} /><circle cx="26" cy="18" r="2.1" fill={INK} />
        <path d="M13 29 Q20 25 27 29" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  suit: {
    heart: <path d="M20 35 Q4 24 4 14 Q4 6 11.5 6 Q17 6 20 12 Q23 6 28.5 6 Q36 6 36 14 Q36 24 20 35 Z" fill="#dc2626" {...S} />,
    diamond: <path d="M20 3 Q27 12 35 20 Q27 28 20 37 Q13 28 5 20 Q13 12 20 3 Z" fill="#dc2626" {...S} />,
    club: (
      <g fill={INK}>
        <circle cx="20" cy="11" r="7" /><circle cx="11.5" cy="22" r="7" /><circle cx="28.5" cy="22" r="7" />
        <path d="M18.5 18 L21.5 18 L23 33 Q26 36 28 37 L12 37 Q14 36 17 33 Z" />
      </g>
    ),
    spade: (
      <g fill={INK}>
        <path d="M20 3 Q36 15 36 23 Q36 30 29 30 Q24 30 21.5 26 L23 33 Q26 36 28 37 L12 37 Q14 36 17 33 L18.5 26 Q16 30 11 30 Q4 30 4 23 Q4 15 20 3 Z" />
      </g>
    ),
  },
};

/* ice cream: the flavour is the colour of the scoop (and its letter on the badge) */
function IceCream({ fill }) {
  return (
    <>
      <path d="M11 19 L29 19 L20 39.5 Z" fill="#e8b878" {...S} />
      <path d="M13.5 22 L25.5 31 M26.5 22 L14.5 31 M17 22 L24 27 M23 22 L16 27" stroke="rgb(146 64 14 / .35)" strokeWidth="1" />
      <path d="M8.5 19 Q7 6.5 20 4 Q33 6.5 31.5 19 Q30 23 27 20.5 Q24.5 24.5 21.5 21 Q18 24.5 15.5 21 Q12.5 24 8.5 19 Z" fill={fill} {...S} />
    </>
  );
}

function Badge({ kind, item, x, y }) {
  const t = picLetter(kind, item), b = BADGE[kind];
  if (!t || !b) return null;
  const [bx, by, r = 7.5] = b;
  return (
    <g>
      <circle cx={x + bx} cy={y + by} r={r} fill="#fff" stroke={EDGE} strokeWidth=".8" />
      <text x={x + bx} y={y + by + 4} textAnchor="middle" fontSize={r < 7.5 ? 10.5 : 11} fontWeight="700" fill={INK}>{t}</text>
    </g>
  );
}

export function PicItem({ kind, item, x = 0, y = 0 }) {
  const k = PIC_KINDS[kind];
  let body = null;
  if (k && k.colors) body = COLOR_ITEMS[kind] && COLOR_ITEMS[kind](col(item));
  else if (kind === 'icecream') body = <IceCream fill={k.cats[item].fill} />;
  else body = SHAPE_ITEMS[kind] && SHAPE_ITEMS[kind][item];
  return (
    <g>
      <g transform={`translate(${x} ${y})`}>{body}</g>
      <Badge kind={kind} item={item} x={x} y={y} />
    </g>
  );
}

/* the legend: the same white letter badge as on the drawings, then the category's name */
function Legend({ kind, cats, y, W }) {
  const slot = Math.min(84, (W - 16) / cats.length);
  return cats.map((c, i) => {
    const cx = W / 2 + (slot * cats.length) / 2 - slot * (i + 0.5);
    const fill = PIC_KINDS[kind].colors ? col(c) : PIC_KINDS[kind].cats[c].fill;
    return (
      <g key={c}>
        <circle cx={cx + 24} cy={y} r="10" fill={fill} stroke={EDGE} strokeWidth=".8" />
        <circle cx={cx + 24} cy={y} r="6.8" fill="#fff" />
        <text x={cx + 24} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>{picLetter(kind, c)}</text>
        <text x={cx - 8} y={y + 4} textAnchor="middle" fontSize="12" fill={INK}>{picName(kind, c)}</text>
      </g>
    );
  });
}

export function Pics({ fig }) {
  const items = fig.items, per = 6, rows = Math.ceil(items.length / per);
  const W = 340, slot = 52, rowH = 54, top = 8;
  const cats = items.filter((c, i) => items.indexOf(c) === i && picLetter(fig.kind, c));
  const legendY = top + rows * rowH + 14;
  const H = cats.length ? legendY + 16 : top + rows * rowH;
  return (
    <svg className="nw-fig nw-pics" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={fig.alt || 'תמונה של קבוצה'}>
      {items.map((it, i) => {
        // right to left, like Hebrew reading; the last row is centred
        const r = Math.floor(i / per), k = i % per, cnt = Math.min(per, items.length - r * per);
        const x = W / 2 + ((cnt - 1) * slot) / 2 - k * slot - 20;
        return <PicItem key={i} kind={fig.kind} item={it} x={x} y={top + r * rowH} />;
      })}
      {cats.length > 0 && <Legend kind={fig.kind} cats={cats} y={legendY} W={W} />}
    </svg>
  );
}
