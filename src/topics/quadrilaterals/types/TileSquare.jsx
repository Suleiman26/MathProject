'use client';
/* qtype qd-1-1-e "ריבוע מאריחים" (chapter "ריבוע"). Logic: ./tile-square.js. Step 1: the shared slider step (src/components/slide); step 2: numbers.
   Styles: qdp-tile… in src/styles/qt-qd-pieces.css. */
import React from 'react';
import '@/styles/qt-qd-pieces.css';
import { onceStep } from '@/components/slide/OnceSlide';
import { QdRun, Done, Glued } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { TEXT, W, H1, pic1, pic2, size2, makeDeck } from './tile-square';

const r1 = (n) => Math.round(n * 10) / 10;
function Rows({ it, view }) {
  const p = pic1(it, view), a = r1(p.u - 1.5);
  return (
    <svg className={`qdp-tiles${p.ok ? ' is-ok' : ''}`} viewBox={`0 0 ${W} ${H1}`} role="img" aria-label={`${it.n} אריחים, ${view.v} בכל שורה`} data-mp-keep="">
      {p.at.map(([x, y], i) => <rect key={i} className="qdp-tile" x={r1(x + 0.75)} y={r1(y + 0.75)} width={a} height={a} rx="1.5" />)}
    </svg>
  );
}
function Heap({ it, over }) {
  const { u, H } = size2(it);
  return (
    <svg className="qdp-tiles" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={over ? `ריבוע של ${it.m} על ${it.m}, ועוד ${it.k} אריחים בחוץ` : `${it.n2} אריחים`} data-mp-keep="">
      {pic2(it, over).map((t, i) => <rect key={i} className={`qdp-tile qdp-glide${t.out ? ' is-out' : ''}`} style={{ transform: `translate(${r1(t.at[0] + 0.75)}px, ${r1(t.at[1] + 0.75)}px)` }} width={u - 1.5} height={u - 1.5} rx="1.5" />)}
    </svg>
  );
}
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: null,
  steps: [
    onceStep({ label: TEXT.label1, ask: it.ask1, sliders: it.sliders, stage: (v) => <Rows it={it} view={v} />, check: it.checkS, answer: it.s, solved: it.solved1 }),
    { kind: 'num', label: TEXT.label2, intro: <><Tip text={it.ask2} /><Heap it={it} over={!!st[1]} /></>, rows: [heb('צלע הריבוע', '', 'צלע הריבוע, באריחים'), heb('נשארים בחוץ', '', 'כמה אריחים נשארים בחוץ')], check: it.check2, solved: <Done text={it.done2} /> },
  ],
});
export default function TileSquare() { return <QdRun makeDeck={makeDeck} view={view} />; }
