'use client';
/* Tab "תרגול נוסף" of the Pythagoras chapters (qtypes geometry plan v2 §5; kit: src/components/geo/). Wired in K0a and
   INVISIBLE until a list has its first type: an empty list renders exactly the chapter as it was.
   Only the LEAD edits this file (at merge); a builder hands over the entry line.
   Entry: { id, label, group?, Comp: lazyType(() => import('./types/X.jsx')) }  (lazyType from '@/components/geo/GeoHost')
   1 → GeoHost row "תרגול · תרגול נוסף" around Chapter1 (PyIntro stays above it); 2 → around Chapter2. */
import '@/styles/qt-py-host.css';
import { lazyType } from '@/components/geo/GeoHost';

export const PY_MORE = {
  1: [
    { id: 'py-1-1-f', label: 'הסולם והחלון', Comp: lazyType(() => import('./types/LadderWindow.jsx')) },
  ],
  2: [
    { id: 'py-2-1-c', label: 'קיצור דרך בפארק', Comp: lazyType(() => import('./types/ParkPath.jsx')) },
  ],
};
