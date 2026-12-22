'use client';
/* Tab "תרגול נוסף" of the intersection topic (qtypes batch ix-1; plan design/qtypes-build/_night-build/
   plan-intersection-1.md). Chip row: src/components/MoreTab.jsx. No `group` (chapters 1–2 have no sub-units, chapter 3
   has one group). Every Comp loads only when its chip is opened (lazyType).
     IX_MORE[1], [2]  "1. ישר–ישר", "2. ישר–פרבולה": his whole page stays under "תרגול" (the default) and GeoHost draws
                      the row "תרגול · תרגול נוסף" above it. inNw: they are not engine chapters, so their types get the
                      engine's nw-* styles (MOUNT_CSS), as in linear-function/more.jsx.
     IX_EXTRA3        "3. פרבולה–פרבולה" (an engine chapter): one more tab in the engine's own row (its `extra`).
   Links: ?ch=<chapter>&sub=תרגול נוסף&type=<id>. Topic.jsx: one display patch in App (tools/display-patches.json). */
import React from 'react';
import { MOUNT_CSS } from '../new/engine-css.js';
import { MorePanel, lazyType, MORE_LABEL } from '@/components/geo/GeoHost';
import '@/styles/qt-ix-host.css';

const inNw = (C) => function InNw() {
  return (
    <div className="nw">
      <style dangerouslySetInnerHTML={{ __html: MOUNT_CSS }} />
      <C />
    </div>
  );
};

export const IX_MORE = {
  1: [
    { id: 'ix-1-1-g', label: 'מתי הישרים לא נפגשים?', Comp: inNw(lazyType(() => import('./NoMeet'))) },
    { id: 'ix-1-1-b', label: 'שתי חבילות גלישה', Comp: inNw(lazyType(() => import('./TwoPlans'))) },
    { id: 'ix-1-1-c', label: 'נקודה עם שברים', Comp: inNw(lazyType(() => import('./FracPoint'))) },
    { id: 'ix-1-1-d', label: 'מנחשים ובודקים', Comp: inNw(lazyType(() => import('./GuessCheck'))) },
  ],
  2: [
    { id: 'ix-2-1-a', label: 'כמה נקודות משותפות?', Comp: inNw(lazyType(() => import('./HowManyCommon'))) },
    { id: 'ix-2-1-c', label: 'נקודה שנעלמה', Comp: inNw(lazyType(() => import('./VanishedPoint'))) },
    { id: 'ix-2-1-d', label: 'ישר דרך שתי נקודות', Comp: inNw(lazyType(() => import('./LineOnCurve'))) },
    { id: 'ix-2-1-e', label: 'ישר אופקי', Comp: inNw(lazyType(() => import('./HorizontalLine'))) },
  ],
  3: [
    { id: 'ix-3-2-a', label: 'מי מעל מי?', Comp: lazyType(() => import('./WhoAbove')) },
    { id: 'ix-3-2-e', label: 'אפס, אחת או שתיים', Comp: lazyType(() => import('./ZeroOneTwo')) },
    { id: 'ix-3-2-d', label: 'פרבולה שזזה', Comp: lazyType(() => import('./MeetingParabolas')) },
  ],
};

export const IX_EXTRA3 = [{ id: 'more', name: MORE_LABEL, render: () => <MorePanel list={IX_MORE[3]} /> }];
