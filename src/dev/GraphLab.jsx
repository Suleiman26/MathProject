'use client';
/* /dev/graph: the shared graph step (src/components/graph) as a student sees it, one kind at a time, inside the page frame of
   a topic (top bar, StepRun card, stats runtime). ?t=three | corner | free | draw | path | line | pin | toggle | parabola | five. Local and preview links only. */
import React, { useEffect, useState } from 'react';
import { initRuntime } from '@/lib/mp-runtime';
import TopBar from '@/components/TopBar';
import { NW_CSS } from '@/topics/new/engine-css.js';
import { lazyType } from '@/components/geo/GeoHost';
import '@/styles/topic-fixes.css'; // as on a real topic page (its white outline on every svg text)
import '@/styles/qt-lf-host.css';

const IQ = ['inequalities', 'pink'], PP = ['parabola-practice', 'indigo'];

const KINDS = [
  { id: 'three', name: 'שלוש נקודות', Comp: lazyType(() => import('@/topics/linear-function/OtherSigns')) },
  { id: 'corner', name: 'קודקוד', Comp: lazyType(() => import('@/topics/linear-function/MissingCorner')) },
  { id: 'free', name: 'לפי תנאי', Comp: lazyType(() => import('@/topics/linear-function/ByCondition')) },
  { id: 'draw', name: 'ציור', Comp: lazyType(() => import('@/topics/linear-function/PointDrawing')) },
  { id: 'path', name: 'מסלול', Comp: lazyType(() => import('@/topics/linear-function/WhereLands')) },
  { id: 'line', name: 'ישר', Comp: lazyType(() => import('@/topics/linear-function/TwoConditions')) },
  { id: 'pin', name: 'ישר דרך נקודה', Comp: lazyType(() => import('@/topics/linear-function/PinSlope')) },
  { id: 'toggle', name: 'ישרה או הפוכה', page: IQ, Comp: lazyType(() => import('@/topics/inequalities/BuildParabola')) },
  { id: 'parabola', name: 'פרבולה', page: PP, Comp: lazyType(() => import('@/topics/parabola-practice/types/HiddenParabola')) },
  { id: 'five', name: 'חמש נקודות', page: PP, Comp: lazyType(() => import('@/topics/parabola-practice/types/FivePoints')) },
];

export default function GraphLab() {
  const [t, setT] = useState(null);
  useEffect(() => {
    initRuntime();
    const q = new URLSearchParams(window.location.search).get('t'); setT(KINDS.some((k) => k.id === q) ? q : 'three');
  }, []);
  const kind = KINDS.find((k) => k.id === t), [page, topic] = (kind && kind.page) || ['linear-function', 'teal'];
  useEffect(() => { document.documentElement.dataset.page = page; document.documentElement.dataset.topic = topic; }, [page, topic]);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <TopBar title="שלב הגרף" />
      <div id="root">
        <div className="content" style={{ paddingBlock: '12px 40px' }}>
          <div className="sub-tabs" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', margin: '0 0 12px' }}>
            {KINDS.map((k) => <button key={k.id} type="button" className={`sub-tab${k.id === t ? ' active' : ''}`} style={{ minHeight: 44, padding: '8px 12px' }} onClick={() => setT(k.id)}>{k.name}</button>)}
          </div>
          {kind && <kind.Comp key={kind.id} />}
        </div>
      </div>
    </>
  );
}
