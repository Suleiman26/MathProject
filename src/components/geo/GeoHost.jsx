'use client';
/* The geometry "תרגול נוסף" tab wiring (qtypes geometry plan v2 §5, K0a). ONLY ADDS, and stays INVISIBLE until a
   chapter has its first type: with an empty / missing list every piece here renders exactly what was there before.
     GeoHost   for chapters with no sub-row of their own (triangles ch. 1, 2, 4 and the equilateral part; quadrilaterals
               ch. 0; both Pythagoras chapters): <GeoHost key=… Base={Comp} baseProps={…} list={…}/>.
               Empty list → <Base/> alone. Otherwise a row "תרגול · תרגול נוסף" above it. "תרגול" carries `gk-on`,
               NEVER `active`, so mp-runtime chapterOf() (the FIRST .sub-tab*.active) names every existing exercise
               exactly as before; "תרגול נוסף" is a real `sub-tab-btn active` ("chapter › תרגול נוסף › type").
     MoreBtn   one "תרגול נוסף" button at the end of an existing sub-row (null while its list is empty).
     MorePanel the tab itself: the shared MoreTab chip row (src/components/MoreTab.jsx, unchanged) over the chosen type;
               the chosen type is kept per list while the student leaves the tab. Outside any .content (next to a
               chapter row) it is its own .content; inside a card (quadrilaterals SubChapters) the type's own cards
               lie flat in it (CSS), so a 288 stage still fits at 320px.
     lazyType  each list entry's Comp: () => <Suspense fallback={<skeleton/>}><Lazy/></Suspense> around
               React.lazy(() => import('./types/X.jsx')), so a topic's first load never carries its types or the kit's
               interactive parts (MoreTab unchanged; the chip row never flashes to a fallback).
   Deep link ?ch=<chapter>&sub=תרגול נוסף&type=<id> works as everywhere (TopicView clicks the button by its text).
   Styles: src/styles/qt-geo-kit.css (gk-host*, gk-skel). */
import React, { Suspense, useLayoutEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import MoreTab from '@/components/MoreTab';

export const MORE_LABEL = 'תרגול נוסף';
export const BASE_LABEL = 'תרגול';
const has = (list) => Array.isArray(list) && list.length > 0;
const lastPick = new WeakMap();

export function MorePanel({ list }) {
  const [active, setActive] = useState(() => lastPick.get(list) || list[0].id);
  const [own, setOwn] = useState(false);   // no .content around it (a chapter row's sibling): it is its own .content
  const el = useRef(null);
  useLayoutEffect(() => { const p = el.current && el.current.parentElement; if (p && !p.closest('.content')) setOwn(true); }, []);
  const pick = (id) => { lastPick.set(list, id); setActive(id); };
  return <div ref={el} className={`gk-more${own ? ' content' : ''}`}><MoreTab types={list} active={active} onPick={pick} /></div>;
}

export function MoreBtn({ list, on, pick, cls = 'sub-tab-btn' }) {
  if (!has(list)) return null;
  return <button type="button" className={`${cls} gk-more-btn ${on ? 'active' : ''}`} onClick={pick}>{MORE_LABEL}</button>;
}

export function GeoHost({ Base, baseProps, list, start }) {     // start='more': opens on the new tab (dev sheet)
  const [more, setMore] = useState(start === 'more');
  if (!has(list)) return <Base {...baseProps} />;
  return (
    <>
      <div className="content gk-host">
        <div className="sub-tabs gk-host-row" role="tablist" aria-label="סוג התרגול">
          <button type="button" role="tab" aria-selected={!more} className={`sub-tab-btn gk-host-btn${more ? '' : ' gk-on'}`} onClick={() => setMore(false)}>{BASE_LABEL}</button>
          <button type="button" role="tab" aria-selected={more} className={`sub-tab-btn gk-host-btn${more ? ' active' : ''}`} onClick={() => setMore(true)}>{MORE_LABEL}</button>
        </div>
      </div>
      {more ? <div className="content gk-host-panel"><MorePanel list={list} /></div> : <Base {...baseProps} />}
    </>
  );
}

export function Skeleton() {
  return (
    <div className="card gk-skel" aria-busy="true" aria-label="טוען">
      <span className="gk-skel-line" /><span className="gk-skel-stage" /><span className="gk-skel-line is-short" />
    </div>
  );
}

/** a list entry's Comp that loads its type only when it is opened */
export function lazyType(load) {
  const Lazy = React.lazy(load);
  function LazyType(props) { return <Suspense fallback={<Skeleton />}><Lazy {...props} /></Suspense>; }
  return LazyType;
}

export default GeoHost;
