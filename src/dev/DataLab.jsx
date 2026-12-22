'use client';
/* /dev/data: the shared data step (src/components/data) as a student sees it, one kind at a time, inside the page frame of a topic
   (top bar, StepRun card, stats runtime). ?t=bars | grow | rule | cubes | dots. Local and preview links only. */
import React, { useEffect, useState } from 'react';
import { initRuntime } from '@/lib/mp-runtime';
import TopBar from '@/components/TopBar';
import { NW_CSS } from '@/topics/new/engine-css.js';
import { lazyType } from '@/components/geo/GeoHost';

const KINDS = [
  { id: 'bars', name: 'בונים', Comp: lazyType(() => import('@/topics/statistics/RaiseBars')) },
  { id: 'grow', name: 'מוסיפים', Comp: lazyType(() => import('@/topics/statistics/MovingPercents')) },
  { id: 'rule', name: 'לפי כלל', Comp: lazyType(() => import('@/topics/linear-function/GrowingBars')) },
  { id: 'cubes', name: 'קוביות', Comp: lazyType(() => import('@/topics/statistics/LevelBars')) },
  { id: 'dots', name: 'נקודות', Comp: lazyType(() => import('@/topics/statistics/StretchDots')) },
];

export default function DataLab() {
  const [t, setT] = useState(null);
  useEffect(() => {
    initRuntime();
    document.documentElement.dataset.page = 'statistics'; document.documentElement.dataset.topic = 'orange';
    const q = new URLSearchParams(window.location.search).get('t'); setT(KINDS.some((k) => k.id === q) ? q : 'bars');
  }, []);
  const kind = KINDS.find((k) => k.id === t);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <TopBar title="שלב הנתונים" />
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
