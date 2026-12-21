'use client';
/* /dev/line: the shared number line step (src/components/line) as a student sees it, one kind at a time, inside the page frame of
   a topic (top bar, StepRun card, stats runtime). ?t=say | parts | andor | flip. Also the two types that are still OFF in the
   topic (parts, andor: they wait for Sulaiman's yes on "או"). Local and preview links only. */
import React, { useEffect, useState } from 'react';
import { initRuntime } from '@/lib/mp-runtime';
import TopBar from '@/components/TopBar';
import { NW_CSS } from '@/topics/new/engine-css.js';
import { lazyType } from '@/components/geo/GeoHost';

const KINDS = [
  { id: 'say', name: 'קצה אחד', Comp: lazyType(() => import('@/topics/inequalities/SayOnLine')) },
  { id: 'parts', name: 'שני קצוות', Comp: lazyType(() => import('@/topics/inequalities/TwoParts')) },
  { id: 'andor', name: 'שני שלבים', Comp: lazyType(() => import('@/topics/inequalities/AndOr')) },
  { id: 'flip', name: 'נקודות', Comp: lazyType(() => import('@/topics/inequalities/FlipOrder')) },
];

export default function LineLab() {
  const [t, setT] = useState(null);
  useEffect(() => {
    initRuntime();
    document.documentElement.dataset.page = 'inequalities'; document.documentElement.dataset.topic = 'pink';
    const q = new URLSearchParams(window.location.search).get('t'); setT(KINDS.some((k) => k.id === q) ? q : 'say');
  }, []);
  const kind = KINDS.find((k) => k.id === t);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <TopBar title="שלב ציר המספרים" />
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
