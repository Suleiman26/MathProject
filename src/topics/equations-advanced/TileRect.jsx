'use client';
/* "מלבן מאריחים" (qtypes ea-2-1-d): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים", group "לפני הסוגריים" (list
   ./more.jsx, MORE2; link …&type=ea-2-1-d). Step 1 = the shared slider step (src/components/slide/SlideStep.jsx): the tiles
   lie loose until "בדיקה", then they move into the rows the student chose, right or wrong. Step 2: the sides.
   Frame: ../statistics/more-run.jsx. Logic + places: ./tile-rect.js. Styles: src/styles/qt-ea-2-1-d.css (ear-). */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import '@/styles/qt-ea-2-1-d.css';
import StepRun from '../statistics/more-run';
import { slideStep } from '@/components/slide/SlideStep';
import { Glued } from '../statistics/more-ui';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { makeDeck, TEXT, MAX_ROWS, W, H, S, U, layout, check1, solved1, parts, answers, check2, solved2, lesson } from './tile-rect';

const NAMES = ['א', 'ב', 'ג'];
/** "2x", "x + 3" as SVG text: x in italics */
const T = ({ s, ...p }) => <text {...p} textAnchor="middle" dominantBaseline="central">{s.split(/(x)/).map((c, i) => (c === 'x' ? <tspan key={i} fontStyle="italic">x</tspan> : c))}</text>;

/** the found rectangle again, small, above the boxes: only while the keypad covers the lower half of a short screen (css) */
function RectAgain({ it }) {
  const { k, tiles, box } = layout(it, it.g), s = Math.min(27, 66 / it.g, 220 / (it.p + it.q * (U / S))), z = s / (S * k); // s = one square on the screen, px
  return (
    <svg className="ear-again" aria-hidden="true" viewBox={`${box.x - 3} ${box.y - 3} ${box.w + 6} ${box.h + 6}`} width={(box.w + 6) * z} height={(box.h + 6) * z}>
      {tiles.map((t, i) => <g key={i} className={`ear-tile${t.sq ? ' is-sq' : ''}`} style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${k})` }}><rect x="1" y="1" width={(t.sq ? S : U) - 2} height={S - 2} rx="4" /></g>)}
      <rect className="ear-box" x={box.x - 1.5} y={box.y - 1.5} width={box.w + 3} height={box.h + 3} rx="5" />
    </svg>
  );
}

/** rows: null = loose; look: 'ok' | 'bad'; sides = both lengths are found, so they are written */
export function TilePic({ it, rows, look, sides }) {
  const { k, tiles, holes, box } = layout(it, rows);
  const lab = k > 0.62, el = useRef(null);
  useEffect(() => { // a check moved the tiles: on a short screen the page had gone down to the message, so the picture comes back
    if (!rows) return undefined;
    const t = setTimeout(() => { const d = el.current ? el.current.getBoundingClientRect().top - 62 : 0; if (d < 0) window.scrollBy({ top: d, behavior: 'instant' }); }, look === 'ok' ? 320 : 220);
    return () => clearTimeout(t);
  }, [rows, look]);
  return (
    <svg ref={el} className={`ear${look ? ` is-${look}` : ''}`} viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={`${it.A} אריחי x בריבוע ו-${it.B} אריחי x${rows ? `, מסודרים ב-${rows} שורות` : ''}`}>
      {holes.map((h, i) => <rect key={`h${rows}-${i}`} className="ear-hole" x={h.x + 1.5} y={h.y + 1.5} width={(h.sq ? S : U) * k - 3} height={S * k - 3} rx="3" />)}
      {tiles.map((t, i) => (
        <g key={i} className={`ear-tile${t.sq ? ' is-sq' : ''}`} style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${k})`, transitionDelay: `${i * 18}ms` }}>
          <rect x="1" y="1" width={(t.sq ? S : U) - 2} height={S - 2} rx="4" />
          {lab && <text x={(t.sq ? S : U) / 2} y={S / 2 + 1} textAnchor="middle" dominantBaseline="central"><tspan fontStyle="italic">x</tspan>{t.sq && <tspan dy="-5" fontSize="9">2</tspan>}</text>}
        </g>
      ))}
      {look === 'ok' && box && <rect className="ear-box" x={box.x - 2} y={box.y - 2} width={box.w + 4} height={box.h + 4} rx="6" />}
      {sides && box && (
        <g className="ear-side">
          <T s={it.top} x={box.x + box.w / 2} y={box.y - 15} />
          <T s={it.side} x={box.x - 17} y={box.y + box.h / 2} />
        </g>
      )}
    </svg>
  );
}

export default function TileRect() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb ear-run"
      view={(it, st) => ({
        title: TEXT.title,
        head: <><Eq eq={it.expr} /><p className="qea-hint ear-key"><Glued text={TEXT.tiles} /></p></>,
        steps: [
          slideStep({
            label: TEXT.label1, ask: st[0] ? null : TEXT.ask1, sliders: [{ label: TEXT.slider, min: 1, max: MAX_ROWS, start: 1 }], answer: it.g,
            stage: ({ tested, over }) => <TilePic it={it} rows={over ? it.g : tested} look={over ? 'ok' : tested ? 'bad' : ''} sides={!!st[1]} />,
            check: (v) => check1(it, v), solved: solved1(it),
          }),
          { kind: 'num', label: TEXT.label2, rows: answers(it).map((_, i) => ({ name: NAMES[i] })), check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <><RectAgain it={it} /><SlotIntro line={TEXT.line2} lead={`${it.expr} =`} parts={parts(it)} /></> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
