'use client';
/* /dev/geodrag: the drag step (batch B2) as a student sees it, one way of moving at a time, in the page frame of a topic.
   ?t=path | rounds | upright | lattice | none | circle | two . Samples (src/components/geo/geodrag-samples.js), not exercises of the site. */
import React, { useEffect, useState } from 'react';
import { initRuntime } from '@/lib/mp-runtime';
import TopBar from '@/components/TopBar';
import StepRun from '@/topics/statistics/more-run';
import { geoDrag, geoDrags } from '@/components/geo/GeoDrag';
import { SAMPLES } from '@/components/geo/geodrag-samples';
import { NW_CSS } from '@/topics/new/engine-css.js';

let n = 0;
const Sample = ({ k }) => <StepRun makeDeck={() => () => ({ key: `${k}${++n}` })} view={() => { const [title, p] = SAMPLES[k]; return { title, lesson: 'דוגמה של ערכת הציורים', steps: [p.rounds ? geoDrags(p) : geoDrag(p)] }; }} />;
export default function GeoDragLab() {
  const [t, setT] = useState(null);
  useEffect(() => { initRuntime(); const q = new URLSearchParams(window.location.search).get('t'); setT(SAMPLES[q] ? q : 'path'); document.documentElement.dataset.page = 'geodrag-lab'; document.documentElement.dataset.topic = 'sky'; }, []);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <TopBar title="גרירה על הציור" />
      <div id="root">
        <div className="content" style={{ padding: '12px 16px 40px' }}>
          <div className="sub-tabs" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', margin: '0 0 12px' }}>
            {Object.keys(SAMPLES).map((k) => <button key={k} type="button" className={`sub-tab${k === t ? ' active' : ''}`} style={{ minHeight: 44, padding: '8px 12px' }} onClick={() => setT(k)}>{SAMPLES[k][0]}</button>)}
          </div>
          {t && <Sample key={t} k={t} />}
        </div>
      </div>
    </>
  );
}
