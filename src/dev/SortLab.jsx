'use client';
/* /dev/sort: the shared sorting step (src/components/sort) as a student sees it, one kind at a time, inside the page frame of
   a topic (top bar, StepRun card, stats runtime). ?t=2 | 3 | 4 | order | row. Local and preview links only. */
import React, { useEffect, useState } from 'react';
import { initRuntime } from '@/lib/mp-runtime';
import TopBar from '@/components/TopBar';
import StepRun from '@/topics/statistics/more-run';
import { orderStep } from '@/components/sort/SortStep';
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
const KINDS = [
  { id: '2', name: '2 קופסאות', topic: 'sky', Comp: lazyType(() => import('@/topics/circle/types/PerimeterArea')) },
  { id: '3', name: '3 קופסאות', topic: 'blue', Comp: lazyType(() => import('@/topics/linear-function/RiseFall')) },
  { id: '4', name: '4 קופסאות', topic: 'blue', Comp: lazyType(() => import('@/topics/linear-function/WhichQuadrant')) },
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
