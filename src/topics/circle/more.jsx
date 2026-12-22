'use client';
/* Tab "תרגול נוסף" of the circle topic (qtypes circle, design/qtypes-build/_night-build/plan-circle-1.md, -2.md).
   Three one-line display patches in Topic.jsx (tools/display-patches.json):
     CIRC_MORE[<chapter name, with its number>] → GeoHost row "תרגול · תרגול נוסף" above that chapter (App);
       an empty / missing list renders the chapter exactly as before.
     CIRC_MORE.rad → a 4th button at the end of chapter 2's own row (Ch6). Never add a key '2. רדיאנים' (a second row).
   Entry: { id, label, Comp: lazyType(() => import('./types/X.jsx')) }. Types: ./types/ (StepRun specs, kit circ-kit.js
   + circ-ui.jsx). A new type of batch 2 = its two files + one line here. */
import '@/styles/qt-circ-more.css';   // here, not only in the lazy types: it also spaces the row itself
import { lazyType } from '@/components/geo/GeoHost';

export const CIRC_MORE = {
  '1. היכרות': [
    { id: 'cir-1-1-a', label: 'נכון או לא נכון', Comp: lazyType(() => import('./types/PartsTF.jsx')) },
    { id: 'cir-1-1-e', label: 'מסמנים מיתרים', Comp: lazyType(() => import('./types/MarkChords.jsx')) },
    { id: 'cir-1-1-f', label: 'איזה חלק מתואר?', Comp: lazyType(() => import('./types/PartWords.jsx')) },
  ],
  rad: [
    { id: 'cir-2-1-a', label: 'מחוגי השעון', Comp: lazyType(() => import('./types/Clock.jsx')) },
    { id: 'cir-2-1-g', label: 'יותר מסיבוב', Comp: lazyType(() => import('./types/MoreTurns.jsx')) },
    { id: 'cir-2-1-e', label: 'מחלקים את המעגל', Comp: lazyType(() => import('./types/CutCircle.jsx')) },
    { id: 'cir-2-1-d', label: 'בונים זווית', Comp: lazyType(() => import('./types/BuildAngle.jsx')) },
  ],
  '3. היקף': [
    { id: 'cir-3-1-c', label: 'נתון קוטר', Comp: lazyType(() => import('./types/DiamCirc.jsx')) },
    { id: 'cir-3-1-g', label: 'סרט סביב עוגה', Comp: lazyType(() => import('./types/Ribbon.jsx')) },
    { id: 'cir-3-1-b', label: 'הרדיוס גדל', Comp: lazyType(() => import('./types/GrowR.jsx')) },
    { id: 'cir-3-1-f', label: 'איפה הגלגל נוחת?', Comp: lazyType(() => import('./types/WheelLands.jsx')) },
  ],
  '4. שטח': [
    { id: 'cir-4-1-a', label: 'פיצה או שתיים?', Comp: lazyType(() => import('./types/Pizza.jsx')) },
    { id: 'cir-4-1-b', label: 'איפה הטעות?', Comp: lazyType(() => import('./types/AreaError.jsx')) },
    { id: 'cir-4-1-f', label: 'מה מחשבים?', Comp: lazyType(() => import('./types/PerimeterArea.jsx')) },
    { id: 'cir-4-1-c', label: 'ריבועי רדיוס', Comp: lazyType(() => import('./types/RadiusSq.jsx')) },
    { id: 'cir-4-1-e', label: 'גזרות ושטחים', Comp: lazyType(() => import('./types/SectorMatch.jsx')) },
  ],
  '5. קשת': [
    { id: 'cir-5-1-g', label: 'איזה חלק?', Comp: lazyType(() => import('./types/ArcPart.jsx')) },
    { id: 'cir-5-1-a', label: 'מטוטלת', Comp: lazyType(() => import('./types/Pendulum.jsx')) },
    { id: 'cir-5-1-d', label: 'קשת במידה מדויקת', Comp: lazyType(() => import('./types/ArcExact.jsx')) },
    { id: 'cir-5-1-e', label: 'מה שייך להיקף?', Comp: lazyType(() => import('./types/BorderLines.jsx')) },
    { id: 'cir-5-1-b', label: 'מסגרת עם קשת', Comp: lazyType(() => import('./types/ArchFrame.jsx')) },
  ],
  '6. הכל יחד': [
    { id: 'cir-6-1-c', label: 'כמה סיבובים?', Comp: lazyType(() => import('./types/WheelTurns.jsx')) },
    { id: 'cir-6-1-a', label: 'מיתר ומרחק', Comp: lazyType(() => import('./types/ChordDist.jsx')) },
    { id: 'cir-6-1-b', label: 'ריבוע ומעגל', Comp: lazyType(() => import('./types/CornerArea.jsx')) },
    { id: 'cir-6-1-e', label: 'חוט אחד, שתי צורות', Comp: lazyType(() => import('./types/OneString.jsx')) },
  ],
};
