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
    { id: 'py-1-1-b', label: 'האם המשולש ישר-\u2060זווית?', Comp: lazyType(() => import('./types/IsRight.jsx')) },
    { id: 'py-1-1-d', label: 'מאזנים את הריבועים', Comp: lazyType(() => import('./types/BalanceSquares.jsx')) },
  ],
  2: [
    { id: 'py-2-1-c', label: 'קיצור דרך בפארק', Comp: lazyType(() => import('./types/ParkPath.jsx')) },
    { id: 'py-2-1-a', label: 'מרחק על רשת משבצות', Comp: lazyType(() => import('./types/GridDistance.jsx')) },
    { id: 'py-2-1-b', label: 'גובה ואז שטח', Comp: lazyType(() => import('./types/HeightArea.jsx')) },
    { id: 'py-2-1-e', label: 'שני משולשים בשרשרת', Comp: lazyType(() => import('./types/TwoTriangles.jsx')) },
    { id: 'py-2-1-f', label: 'מסך לפי האלכסון', Comp: lazyType(() => import('./types/ScreenSize.jsx')) },
  ],
};
