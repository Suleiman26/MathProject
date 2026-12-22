'use client';
/* /dev/geotap: the kit parts of batch B1 as a student sees them, one at a time, in the page frame of a topic.
   ?t=side | two | angle | point | none | rounds | shown | multi | art4 | art3 . Samples, not exercises of the site. Local and preview links only. */
import React, { useEffect, useState } from 'react';
import { initRuntime } from '@/lib/mp-runtime';
import TopBar from '@/components/TopBar';
import StepRun from '@/topics/statistics/more-run';
import { geoTap, geoTaps } from '@/components/geo/GeoTap';
import { MultiStep } from '@/components/geo/steps';
import { sortStep } from '@/components/sort/SortStep';
import MiniFig from '@/components/geo/MiniFig';
import { MINI_QUADS } from '@/components/geo/geotap-samples';
import { NW_CSS } from '@/topics/new/engine-css.js';

const T = 't', tri = { points: { A: [0.9, 2.6], B: [0, 0], C: [4, 0] }, polys: [{ id: T, pts: ['A', 'B', 'C'] }], angles: [{ id: 'b', v: 'B', a: 'A', b: 'C', arcs: 1 }, { id: 'c', v: 'C', a: 'A', b: 'B', arcs: 1 }, { id: 'a', v: 'A', a: 'B', b: 'C', arcs: 1 }] };
const kite = { points: { A: [0, 1.9], B: [-1.6, 0], C: [0, -3], D: [1.6, 0] }, polys: [{ id: 'k', pts: ['A', 'B', 'C', 'D'] }] };
const S = (l) => l.map((x) => ({ id: `s:${[...x].sort().join('')}`, name: x }));
const say = ([id]) => `[[${id.slice(2)}]] היא לא הצלע שמול [[∢B]]`;
const side = { label: 'הצלע שמול', ask: 'לחצו על הצלע שנמצאת מול [[∢B]]', fig: tri, h: 200, figLabel: 'משולש ABC', targets: S(['AB', 'BC', 'AC']), right: 's:AC', msg: say, solved: 'הצלע [[AC]] נמצאת מול [[∢B]]' };
const BOX4 = [{ id: 'a', title: 'מקבילית' }, { id: 'b', title: 'מלבן' }, { id: 'c', title: 'מעוין' }, { id: 'd', title: 'טרפז' }];
const boxOf = (i) => ['a', 'a', 'b', 'c', 'd'][Math.floor(i / 3)];
const cards = (ix) => ix.map((i) => ({ id: `q${i}`, box: boxOf(i), art: <MiniFig fig={MINI_QUADS[i].fig} />, say: MINI_QUADS[i].say }));
const why = () => 'קראו את הסימנים שעל הצלעות ובזוויות';
const KINDS = {
  side: ['צלע אחת', [geoTap(side)]],
  two: ['שתי צלעות', [geoTap({ label: 'הצלעות הסמוכות', ask: 'סמנו שתי צלעות שנפגשות בקודקוד [[A]]', fig: kite, h: 288, figLabel: 'מרובע ABCD', targets: S(['AB', 'BC', 'CD', 'AD']), need: 2, right: ['s:AB', 's:AD'], msg: (ids) => `${ids.map((x) => `[[${x.slice(2)}]]`).join(' וגם ')} לא נפגשות בקודקוד [[A]]` })]],
  angle: ['זווית', [geoTap({ label: 'הזווית הגדולה', ask: 'לחצו על הזווית הגדולה ביותר במשולש', fig: tri, h: 240, figLabel: 'משולש ABC', targets: [{ id: 'a', name: '∢A' }, { id: 'b', name: '∢B' }, { id: 'c', name: '∢C' }], right: 'a', msg: 'יש במשולש זווית גדולה יותר' })]],
  point: ['קודקוד', [geoTap({ label: 'הקודקוד', ask: 'לחצו על הקודקוד שמול הצלע [[BC]]', fig: { ...tri, angles: [] }, h: 200, figLabel: 'משולש ABC', targets: ['A', 'B', 'C'].map((x) => ({ id: `p:${x}`, name: x })), right: 'p:A', msg: 'הקודקוד הזה נמצא על הצלע [[BC]]' })]],
  none: ['אין כזה', [geoTap({ ...side, label: 'צלע אנכית', ask: 'לחצו על צלע שמאונכת ל-[[BC]]', right: 'none', none: 'אין צלע כזאת', msg: ([id]) => `בין [[${id.slice(2)}]] ובין [[BC]] אין זווית ישרה`, solved: 'אף צלע לא מאונכת ל-[[BC]]' })]],
  rounds: ['כמה שאלות', [geoTaps({ fig: tri, h: 200, figLabel: 'משולש ABC', targets: S(['AB', 'BC', 'AC']), rounds: [{ ...side, label: '1. מול B' }, { ...side, label: '2. מול C', ask: 'ועכשיו לחצו על הצלע שמול [[∢C]]', right: 's:AB', msg: 'הצלע הזאת לא נמצאת מול [[∢C]]', solved: 'הצלע [[AB]] נמצאת מול [[∢C]]' }] })]],
  shown: ['הצגת התשובה', [geoTaps({ fig: kite, h: 288, figLabel: 'מרובע ABCD', targets: S(['AB', 'BC', 'CD', 'AD']), rounds: [['AB', 'CD'], ['BC', 'AD'], ['CD', 'AB']].map(([x, y], i) => ({ label: `${i + 1}. מול ${x}`, ask: `לחצו על הצלע שמול [[${x}]]`, right: S([y])[0].id, msg: ([id]) => `[[${id.slice(2)}]] היא לא הצלע שמול [[${x}]]`, solved: `הצלע [[${y}]] נמצאת מול [[${x}]]` })) })]],
  multi: ['כמה סימונים', [{ kind: 'own', Comp: MultiStep, props: { label: 'סימון', ask: 'אילו צלעות נפגשות בקודקוד [[A]]?', opts: ['AB', 'BC', 'AC'].map((x) => ({ key: x, text: `[[${x}]]` })), right: ['AB', 'AC'], msg: (p) => (p.includes('BC') ? 'הצלע [[BC]] לא עוברת בקודקוד [[A]]' : 'סימנתם רק חלק מהצלעות שעוברות בקודקוד [[A]]'), why: '[[A]] מופיע בשם של שתי הצלעות' } }]],
  art4: ['4 תיבות', [sortStep({ label: 'מיון', ask: 'איזה מרובע מצויר בכל כרטיס?', boxes: BOX4, cards: cards([1, 5, 7, 11, 13]), why })]],
  art3: ['3 תיבות', [sortStep({ label: 'מיון', ask: 'איזה מרובע מצויר בכל כרטיס?', boxes: BOX4.filter((b) => b.id !== 'b'), cards: cards([2, 4, 10, 12]), why })]],
};
let n = 0;
const Sample = ({ k }) => <StepRun makeDeck={() => () => ({ key: `${k}${++n}` })} view={() => ({ title: KINDS[k][0], lesson: 'דוגמה של ערכת הציורים', steps: KINDS[k][1] })} />;
export default function GeoTapLab() {
  const [t, setT] = useState(null);
  useEffect(() => { initRuntime(); const q = new URLSearchParams(window.location.search).get('t'); setT(KINDS[q] ? q : 'side'); document.documentElement.dataset.page = 'geotap-lab'; document.documentElement.dataset.topic = 'sky'; }, []);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <TopBar title="לחיצה על הציור" />
      <div id="root">
        <div className="content" style={{ padding: '12px 16px 40px' }}>
          <div className="sub-tabs" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', margin: '0 0 12px' }}>
            {Object.keys(KINDS).map((k) => <button key={k} type="button" className={`sub-tab${k === t ? ' active' : ''}`} style={{ minHeight: 44, padding: '8px 12px' }} onClick={() => setT(k)}>{KINDS[k][0]}</button>)}
          </div>
          {t && <Sample key={t} k={t} />}
        </div>
      </div>
    </>
  );
}
