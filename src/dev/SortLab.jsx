'use client';
/* /dev/sort: the shared sorting step (src/components/sort) as a student sees it, one kind at a time, inside the page frame of
   a topic (top bar, StepRun card, stats runtime). ?t=2 | 3 | 4 | stack | art | order | row. Local and preview links only. */
import React, { useEffect, useState } from 'react';
import { initRuntime } from '@/lib/mp-runtime';
import TopBar from '@/components/TopBar';
import StepRun from '@/topics/statistics/more-run';
import { orderStep, sortStep } from '@/components/sort/SortStep';
import { NW_CSS } from '@/topics/new/engine-css.js';
import { lazyType } from '@/components/geo/GeoHost';

/* a sample of the 'row' layout (small cards by size, left to right): not an exercise of the site */
const ROW = [{ v: 3, r: 3 }, { v: -4, r: 0 }, { v: 0.5, r: 2 }, { v: -1, r: 1 }];
const rowSpec = {
  label: 'סידור לפי הגודל', ask: 'סדרו את המספרים מהקטן לגדול', ends: ['הקטן ביותר', 'הגדול ביותר'], layout: 'row',
  cards: ROW.map((c, i) => ({ id: `k${i}`, math: String(c.v), rank: c.r })),
  pair: (a, b) => `[[${b.v}]] קטן מ-[[${a.v}]], ולכן הוא בא לפניו`,
};
let n = 0;
function RowSample() {
  return <StepRun makeDeck={() => () => ({ key: `row${++n}` })} view={() => ({ title: 'מהקטן לגדול', steps: [orderStep(rowSpec)], lesson: 'על הציר, המספר הקטן יותר נמצא משמאל' })} />;
}
/* a sample of boxes with a drawing (`art`) and of text cards with maths in [[ ]]: not an exercise of the site */
const Ray = ({ right, full }) => (
  <svg viewBox="0 0 96 44" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 18H92" opacity=".35" />
    <path d={right ? 'M48 18H88M81 12l7 6-7 6' : 'M48 18H8M15 12l-7 6 7 6'} stroke="var(--a-600)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="48" cy="18" r="6" fill={full ? 'var(--a-600)' : '#fff'} stroke="var(--a-600)" strokeWidth="2.5" />
    <text x="48" y="41" textAnchor="middle" fill="currentColor" stroke="none" fontSize="14" fontWeight="700">2</text>
  </svg>
);
const artSpec = {
  label: 'מיון', ask: 'לאיזה ציור מתאים כל כרטיס?',
  boxes: [['lt', 0, 0, 'קטן מ-[[2]]'], ['gt', 1, 0, 'גדול מ-[[2]]'], ['le', 0, 1, 'לכל היותר [[2]]'], ['ge', 1, 1, 'לפחות [[2]]']].map(([id, right, full, title]) => ({ id, title, art: <Ray right={!!right} full={!!full} /> })),
  cards: [['x < 2', 'lt'], ['2 > x', 'lt'], ['לפחות [[2]]', 'ge'], ['x <= 2', 'le'], ['גדול מ-[[2]]', 'gt'], ['לכל היותר [[2]]', 'le']].map(([t, box], i) => ({ id: `k${i}`, box, ...(/[א-ת]/.test(t) ? { text: t } : { math: t }) })),
  why: () => 'הציבו מספר ובדקו אם הוא צבוע בציור',
};
function ArtSample() {
  return <StepRun makeDeck={() => () => ({ key: `art${++n}` })} view={() => ({ title: 'קופסאות עם ציור', steps: [sortStep(artSpec)], lesson: 'עיגול מלא: המספר עצמו מתאים' })} />;
}
/* a sample of the layout 'stack' with one-sentence text cards (each takes a whole row of the tray): not an exercise of the site */
const textSpec = {
  label: 'מיון', ask: 'לאיזו משוואה מתאים כל משפט?', layout: 'stack',
  boxes: [['p', '[[x + 5 = 12]]'], ['m', '[[x - 5 = 12]]'], ['t', '[[5x = 12]]']].map(([id, title]) => ({ id, title })),
  cards: [['מספר גדול ב-[[5]] הוא [[12]]', 'p'], ['הורידו מהמספר [[5]] ונשארו [[12]]', 'm'], ['חמש פעמים המספר הן [[12]]', 't'], ['סכום המספר ו-[[5]] הוא [[12]]', 'p']].map(([text, box], i) => ({ id: `k${i}`, box, text })),
  why: () => 'קראו שוב מה עושים למספר',
};
function TextSample() {
  return <StepRun makeDeck={() => () => ({ key: `text${++n}` })} view={() => ({ title: 'משפטים', steps: [sortStep(textSpec)], lesson: 'כל מילה היא פעולה' })} />;
}
const KINDS = [
  { id: '2', name: '2 קופסאות', topic: 'sky', Comp: lazyType(() => import('@/topics/circle/types/PerimeterArea')) },
  { id: '3', name: '3 קופסאות', topic: 'blue', Comp: lazyType(() => import('@/topics/linear-function/RiseFall')) },
  { id: '4', name: '4 קופסאות', topic: 'blue', Comp: lazyType(() => import('@/topics/linear-function/WhichQuadrant')) },
  { id: 'stack', name: 'תשובות', topic: 'violet', Comp: lazyType(() => import('@/topics/equations-advanced/MatchRoots')) },
  { id: 'art', name: 'ציורים', topic: 'sky', Comp: ArtSample },
  { id: 'text', name: 'משפטים', topic: 'sky', Comp: TextSample },
  { id: 'order', name: 'סדר', topic: 'violet', Comp: lazyType(() => import('@/topics/parabola-practice/types/NarrowWide')) },
  { id: 'row', name: 'סדר בשורה', topic: 'blue', Comp: RowSample },
];

export default function SortLab() {
  const [t, setT] = useState(null);
  useEffect(() => { initRuntime(); const q = new URLSearchParams(window.location.search).get('t'); setT(KINDS.some((k) => k.id === q) ? q : '3'); }, []);
  const kind = KINDS.find((k) => k.id === t);
  useEffect(() => { if (kind) { document.documentElement.dataset.page = 'sort-lab'; document.documentElement.dataset.topic = kind.topic; } }, [kind]);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <TopBar title="שלב המיון" />
      <div id="root">
        <div className="content" style={{ padding: '12px 16px 40px' }}>
          <div className="sub-tabs" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', margin: '0 0 12px' }}>
            {KINDS.map((k) => <button key={k.id} type="button" className={`sub-tab${k.id === t ? ' active' : ''}`} style={{ minHeight: 44, padding: '8px 12px' }} onClick={() => setT(k.id)}>{k.name}</button>)}
          </div>
          {kind && <kind.Comp key={kind.id} />}
        </div>
      </div>
    </>
  );
}
