'use client';
/* Tab "תרגול נוסף" of the linear-function topic (qtypes batch lf-1; plan design/qtypes-build/_night-build/
   plan-linear-function-1.md). Chip row: src/components/MoreTab.jsx. No `group` (none of these chapters has sub-units).
   LF_MORE: chapter → its extra types [{ id, label, Comp }] (id = the qtype id, so the link is
   ?ch=<chapter>&sub=תרגול נוסף&type=<id>). Every Comp loads only when its chip is opened (lazyType).
     1                 "1. קריאת נקודות"   (Topic.jsx Chapter1, through GeoHost: a row "תרגול · תרגול נוסף" above it)
     5                 "5. חישוב שיפוע"    (Topic.jsx Chapter3, through GeoHost)
     'functions-intro' "3. מבוא לפונקציות" (an engine chapter: NewChapter below adds the tab to the engine's `extra`)
   Topic.jsx imports NewChapter from here instead of ../new/Mount, so ch.3 needs no ORIGINAL change; ch.1 and ch.5
   are one display patch each (tools/display-patches.json).
   inNw: ch.1 / ch.5 are not engine chapters, so their types get the engine's nw-* styles (MOUNT_CSS: M math, .nw
   .card / .banner), as equation-solver's ChapterMore does. Ch.3 types render inside the engine and need no wrapper. */
import React from 'react';
import Mount from '../new/Mount';
import { MOUNT_CSS } from '../new/engine-css.js';
import { MorePanel, lazyType } from '@/components/geo/GeoHost';
import '@/styles/qt-lf-host.css';

const inNw = (C) => function InNw() {
  return (
    <div className="nw lf-more">
      <style dangerouslySetInnerHTML={{ __html: MOUNT_CSS }} />
      <C />
    </div>
  );
};

export const LF_MORE = {
  1: [
    { id: 'lf-1-1-c', label: 'כמה צעדים ביניהן?', Comp: inNw(lazyType(() => import('./StepsApart'))) },
  ],
  'functions-intro': [
    { id: 'lf-3-1-b', label: 'פונקציה או לא?', Comp: lazyType(() => import('./FnOrNot')) },
    { id: 'lf-3-1-h', label: 'מחירון: מה אומר כל מספר?', Comp: lazyType(() => import('./PriceRule')) },
  ],
  5: [
    { id: 'lf-5-1-a', label: 'אופקי ואנכי', Comp: inNw(lazyType(() => import('./FlatSteep'))) },
    { id: 'lf-5-1-c', label: 'מצאו את השיעור החסר', Comp: inNw(lazyType(() => import('./MissingCoord'))) },
    { id: 'lf-5-1-g', label: 'איזו רמפה תלולה יותר?', Comp: inNw(lazyType(() => import('./Ramps'))) },
  ],
};

/** the engine chapter (../new/Mount), plus a "תרגול נוסף" tab when LF_MORE has types for it */
export function NewChapter({ ch, extra = [] }) {
  const list = LF_MORE[ch.id];
  if (!list) return <Mount ch={ch} extra={extra} />;
  const tab = { id: 'more', name: 'תרגול נוסף', render: () => <MorePanel list={list} /> };
  return <Mount ch={ch} extra={[...extra, tab]} />;
}
