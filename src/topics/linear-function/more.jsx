'use client';
/* Tab "תרגול נוסף" of the linear-function topic (qtypes batch lf-1; plan design/qtypes-build/_night-build/
   plan-linear-function-1.md). Chip row: src/components/MoreTab.jsx. No `group` (none of these chapters has sub-units).
   LF_MORE: chapter → its extra types [{ id, label, Comp }] (id = the qtype id, so the link is
   ?ch=<chapter>&sub=תרגול נוסף&type=<id>). Every Comp loads only when its chip is opened (lazyType).
     1                 "1. קריאת נקודות"   (Topic.jsx Chapter1, through GeoHost: a row "תרגול · תרגול נוסף" above it)
     2                 "2. סימון נקודות"   (Topic.jsx Chapter2, through GeoHost; graph batch G1: the shared graph step, src/components/graph)
     5                 "5. חישוב שיפוע"    (Topic.jsx Chapter3, through GeoHost)
     6                 "6. משוואת y=mx+b"  (Topic.jsx ChapterLineEq: LF_TAB6 adds a 4th button "תרגול נוסף" to its own
                                            LINE_TABS row; empty list → no button; batch lf-2)
     7                 "7. סידור וזיהוי"   (Topic.jsx ChapterRearrangeIdEq, through GeoHost; batch lf-3)
     8                 "8. ישר מ-m ונקודה" (Topic.jsx Chapter5, through GeoHost; batch lf-3)
     9                 "9. ישר מ-2 נקודות" (Topic.jsx Chapter6, through GeoHost; batch lf-2)
     'functions-intro' "3. מבוא לפונקציות" (an engine chapter: NewChapter below adds the tab to the engine's `extra`)
   Topic.jsx imports NewChapter from here instead of ../new/Mount, so ch.3 needs no ORIGINAL change; ch.1, ch.2 and ch.5
   are one display patch each, ch.6 / ch.7 / ch.8 / ch.9 one more each (tools/display-patches.json).
   No `group` in ch.6: all its types are unit "תרגול" (add groups to all of them when "משוואה וגרף" types arrive).
   inNw: ch.1 / ch.2 / ch.5 – ch.9 are not engine chapters, so their types get the engine's nw-* styles (MOUNT_CSS: M math, .nw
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
    { id: 'lf-1-1-d', label: 'באיזה רביע?', Comp: inNw(lazyType(() => import('./WhichQuadrant'))) },
    { id: 'lf-1-1-f', label: 'לאן תגיע הנקודה?', Comp: inNw(lazyType(() => import('./WhereLands'))) },
  ],
  2: [
    { id: 'lf-2-1-f', label: 'סימנים אחרים', Comp: inNw(lazyType(() => import('./OtherSigns'))) },
    { id: 'lf-2-1-c', label: 'מצאו את הקודקוד החסר', Comp: inNw(lazyType(() => import('./MissingCorner'))) },
    { id: 'lf-2-1-b', label: 'נקודה לפי תנאי', Comp: inNw(lazyType(() => import('./ByCondition'))) },
    { id: 'lf-2-1-e', label: 'ציור בנקודות', Comp: inNw(lazyType(() => import('./PointDrawing'))) },
    { id: 'lf-2-1-a', label: 'נקודות מטבלה', Comp: inNw(lazyType(() => import('./TablePoints'))) },
  ],
  'functions-intro': [
    { id: 'lf-3-1-b', label: 'פונקציה או לא?', Comp: lazyType(() => import('./FnOrNot')) },
    { id: 'lf-3-1-h', label: 'מחירון: מה אומר כל מספר?', Comp: lazyType(() => import('./PriceRule')) },
    { id: 'lf-3-1-g', label: 'כלל ממילים', Comp: lazyType(() => import('./WordRule')) },
    { id: 'lf-3-1-e', label: 'עמודות שגדלות', Comp: lazyType(() => import('./GrowingBars')) },
  ],
  5: [
    { id: 'lf-5-1-a', label: 'אופקי ואנכי', Comp: inNw(lazyType(() => import('./FlatSteep'))) },
    { id: 'lf-5-1-c', label: 'מצאו את השיעור החסר', Comp: inNw(lazyType(() => import('./MissingCoord'))) },
    { id: 'lf-5-1-g', label: 'איזו רמפה תלולה יותר?', Comp: inNw(lazyType(() => import('./Ramps'))) },
    { id: 'lf-5-1-e', label: 'מהקטן לגדול', Comp: inNw(lazyType(() => import('./SlopeOrder'))) },
    { id: 'lf-5-1-f', label: 'מדרגות שוות', Comp: inNw(lazyType(() => import('./EqualStairs'))) },
  ],
  6: [
    { id: 'lf-6-2-b', label: 'הנקודה על הישר?', Comp: inNw(lazyType(() => import('./PointOnLine'))) },
    { id: 'lf-6-2-c', label: 'חיתוך עם ציר x', Comp: inNw(lazyType(() => import('./XCross'))) },
    { id: 'lf-6-2-g', label: 'מי תלול יותר?', Comp: inNw(lazyType(() => import('./Steeper'))) },
    { id: 'lf-6-3-g', label: 'קוראים בלי משוואה', Comp: inNw(lazyType(() => import('./ReadGraph'))) },
    { id: 'lf-6-3-a', label: 'איזו משוואה לישר?', Comp: inNw(lazyType(() => import('./GraphToEq'))) },
    { id: 'lf-6-2-e', label: 'עולה, יורד או אופקי', Comp: inNw(lazyType(() => import('./RiseFall'))) },
    { id: 'lf-6-3-d', label: 'ישר לפי שני תנאים', Comp: inNw(lazyType(() => import('./TwoConditions'))) },
  ],
  7: [
    { id: 'lf-7-1-c', label: 'אותו ישר בתחפושת', Comp: inNw(lazyType(() => import('./SameLine'))) },
    { id: 'lf-7-1-a', label: 'שיפוע שהוא שבר', Comp: inNw(lazyType(() => import('./FracSlope'))) },
    { id: 'lf-7-1-d', label: 'הישר לא זז', Comp: inNw(lazyType(() => import('./StillLine'))) },
    { id: 'lf-7-1-e', label: 'ממיינים לפי שיפוע', Comp: inNw(lazyType(() => import('./BySlope'))) },
  ],
  8: [
    { id: 'lf-8-1-b', label: 'מקביל דרך נקודה', Comp: inNw(lazyType(() => import('./Parallel'))) },
    { id: 'lf-8-1-e', label: 'צועדים אל הציר', Comp: inNw(lazyType(() => import('./WalkToAxis'))) },
    { id: 'lf-8-1-d', label: 'נקודה ושיפוע', Comp: inNw(lazyType(() => import('./PinSlope'))) },
  ],
  9: [
    { id: 'lf-9-1-b', label: 'על ישר אחד?', Comp: inNw(lazyType(() => import('./Collinear'))) },
    { id: 'lf-9-1-g', label: 'המשיכו את הישר', Comp: inNw(lazyType(() => import('./ExtendLine'))) },
    { id: 'lf-9-1-f', label: 'זוג אחר', Comp: inNw(lazyType(() => import('./OtherPair'))) },
  ],
};

/* chapter 6's own sub-row (Topic.jsx LINE_TABS) gets a 4th button only when its list has a type */
function Ch6More() { return <MorePanel list={LF_MORE[6]} />; }
export const LF_TAB6 = LF_MORE[6].length ? [{ k: 'more', t: 'תרגול נוסף', comp: Ch6More }] : [];

/** the engine chapter (../new/Mount), plus a "תרגול נוסף" tab when LF_MORE has types for it */
export function NewChapter({ ch, extra = [] }) {
  const list = LF_MORE[ch.id];
  if (!list) return <Mount ch={ch} extra={extra} />;
  const tab = { id: 'more', name: 'תרגול נוסף', render: () => <MorePanel list={list} /> };
  return <Mount ch={ch} extra={[...extra, tab]} />;
}
