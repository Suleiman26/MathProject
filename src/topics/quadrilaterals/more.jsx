'use client';
/* Tab "תרגול נוסף" of the quadrilaterals chapters (qtypes geometry plan v2 §5; kit: src/components/geo/). Wired in K0a
   and INVISIBLE until a list has its first type: an empty list renders exactly the chapter as it was.
   Only the LEAD edits this file (at merge); a builder hands over the entry line.
   Entry: { id, label, group?, Comp: lazyType(() => import('./types/X.jsx')) }  (lazyType from '@/components/geo/GeoHost')
   Where each list shows (Topic.jsx display patches):
     'מהו מרובע'                         → GeoHost row "תרגול · תרגול נוסף" around Ch0Intro
     'ריבוע' 'מלבן' 'מעוין' 'מקבילית' 'דלתון' → a button after "סיכום נוסחאות" in that shape's SubChapters
                                          (key = its poster name; groups e.g. "זוויות המעוין" / "מידות המעוין")
     'טרפז'                              → a 4th button after כללי / שווה שוקיים / ישר זווית (Ch5Trapezoid;
                                          groups "זוויות בטרפז" / "מידות הטרפז") */
import '@/styles/qt-qd-host.css';
import { lazyType } from '@/components/geo/GeoHost';

export const QD_MORE = {
  'מהו מרובע': [
    { id: 'qd-0-1-g', label: 'מרובע משני משולשים', Comp: lazyType(() => import('./types/TwoTriangles.jsx')) },
    { id: 'qd-0-1-a', label: 'זוויות כביטויים', Comp: lazyType(() => import('./types/AngleExprs.jsx')) },
    { id: 'qd-0-1-d', label: 'מרובע לפי הזמנה', Comp: lazyType(() => import('./types/QuadByOrder.jsx')) },
  ],
  'ריבוע': [
    { id: 'qd-1-3-g', label: 'מהיקף לשטח ובחזרה', Comp: lazyType(() => import('./types/PerimeterArea.jsx')) },
    { id: 'qd-1-2-b', label: 'ריבועים בשורה', Comp: lazyType(() => import('./types/SquaresRow.jsx')) },
    { id: 'qd-1-1-b', label: 'ריצוף חדר', Comp: lazyType(() => import('./types/RoomTiles.jsx')) },
    { id: 'qd-1-1-e', label: 'ריבוע מאריחים', Comp: lazyType(() => import('./types/TileSquare.jsx')) },
  ],
  'מלבן': [
    { id: 'qd-2-2-b', label: 'אותו שטח, היקף אחר', Comp: lazyType(() => import('./types/SameArea.jsx')) },
    { id: 'qd-2-2-c', label: 'צלעות כביטויים', Comp: lazyType(() => import('./types/SideExprs.jsx')) },
    { id: 'qd-2-1-e', label: 'מלבן לפי שני תנאים', Comp: lazyType(() => import('./types/TwoConditions.jsx')) },
    { id: 'qd-2-1-a', label: 'חדר בצורת ר׳', Comp: lazyType(() => import('./types/LRoom.jsx')) },
    { id: 'qd-2-1-f', label: 'שטח או היקף?', Comp: lazyType(() => import('./types/AreaOrPerimeter.jsx')) },
    { id: 'qd-2-1-d', label: 'חוט באורך קבוע', Comp: lazyType(() => import('./types/FixedString.jsx')) },
  ],
  'מעוין': [
    { id: 'qd-3-1-c', label: 'המשולש שבתוך המעוין', Comp: lazyType(() => import('./types/RhombInside.jsx')) },
    { id: 'qd-3-2-a', label: 'שטח בשתי דרכים', Comp: lazyType(() => import('./types/TwoWays.jsx')) },
    { id: 'qd-3-4-g', label: 'מהשטח לאלכסון', Comp: lazyType(() => import('./types/AreaToDiagonal.jsx')) },
    { id: 'qd-3-2-b', label: 'חלון בצורת מעוין', Comp: lazyType(() => import('./types/RhombWindow.jsx')) },
    { id: 'qd-3-1-f', label: 'למה נגדיות שוות?', Comp: lazyType(() => import('./types/WhyOpposite.jsx')) },
    { id: 'qd-3-2-f', label: 'מה צריך בשביל זה?', Comp: lazyType(() => import('./types/NeededNumbers.jsx')) },
    { id: 'qd-3-1-e', label: 'מעוין או לא?', Comp: lazyType(() => import('./types/RhombusOrNot.jsx')) },
    { id: 'qd-3-2-d', label: 'המלבן שסביב המעוין', Comp: lazyType(() => import('./types/AroundRhombus.jsx')) },
  ],
  'מקבילית': [
    { id: 'qd-4-1-g', label: 'מהמשך הצלע', Comp: lazyType(() => import('./types/PastSide.jsx')) },
    { id: 'qd-4-1-d', label: 'הקודקוד הרביעי', Comp: lazyType(() => import('./types/FourthCorner.jsx')) },
    { id: 'qd-4-3-a', label: 'צלע מתוך ההיקף', Comp: lazyType(() => import('./types/OtherSide.jsx')) },
    { id: 'qd-4-2-a', label: 'שני גבהים', Comp: lazyType(() => import('./types/TwoHeights.jsx')) },
    { id: 'qd-4-1-e', label: 'ריצוף של מקביליות', Comp: lazyType(() => import('./types/TilingPoint.jsx')) },
    { id: 'qd-4-2-f', label: 'הגובה של איזו צלע?', Comp: lazyType(() => import('./types/WhoseHeight.jsx')) },
    { id: 'qd-4-2-b', label: 'מצאו את הטעות', Comp: lazyType(() => import('./types/WrongHeight.jsx')) },
    { id: 'qd-4-1-f', label: 'מקבילית משני משולשים', Comp: lazyType(() => import('./types/TwoCopies.jsx')) },
    { id: 'qd-4-2-d', label: 'חותכים ומעבירים', Comp: lazyType(() => import('./types/CutAndMove.jsx')) },
    { id: 'qd-4-2-e', label: 'מושכים את הצלע העליונה', Comp: lazyType(() => import('./types/TopSide.jsx')) },
  ],
  'טרפז': [
    { id: 'qd-5-1-a', label: 'רק שתי זוויות', Comp: lazyType(() => import('./types/TwoAngles.jsx')) },
    { id: 'qd-5-1-g', label: 'זוויות ליד שוק כביטויים', Comp: lazyType(() => import('./types/LegExprs.jsx')) },
    { id: 'qd-5-5-c', label: 'שלושה משולשים שווי-צלעות', Comp: lazyType(() => import('./types/ThreeEq.jsx')) },
    { id: 'qd-5-2-c', label: 'אלכסון חותך לשני משולשים', Comp: lazyType(() => import('./types/DiagonalCut.jsx')) },
    { id: 'qd-5-2-b', label: 'בונים טרפז בשטח נתון', Comp: lazyType(() => import('./types/BuildTrap.jsx')) },
    { id: 'qd-5-8-c', label: 'האם הטרפז קיים?', Comp: lazyType(() => import('./types/TrapExists.jsx')) },
    { id: 'qd-5-2-f', label: 'מגרש ליד הכביש', Comp: lazyType(() => import('./types/PlotByRoad.jsx')) },
    { id: 'qd-5-1-f', label: 'איזה טרפז זה?', Comp: lazyType(() => import('./types/WhichTrapezoid.jsx')) },
    { id: 'qd-5-1-d', label: 'המשולש שמעל הטרפז', Comp: lazyType(() => import('./types/Roof.jsx')) },
    { id: 'qd-5-1-e', label: 'מזיזים את הבסיס העליון', Comp: lazyType(() => import('./types/TopBase.jsx')) },
  ],
  'דלתון': [
    { id: 'qd-6-1-a', label: 'זווית הראש והזווית שמולה', Comp: lazyType(() => import('./types/KiteHead.jsx')) },
    { id: 'qd-6-1-h', label: 'דלתון משני משולשים', Comp: lazyType(() => import('./types/KiteTriangles.jsx')) },
    { id: 'qd-6-1-g', label: 'זוויות הדלתון כביטויים', Comp: lazyType(() => import('./types/KiteExprs.jsx')) },
    { id: 'qd-6-1-e', label: 'משקפים חצי דלתון', Comp: lazyType(() => import('./types/MirrorKite.jsx')) },
    { id: 'qd-6-2-c', label: 'למי מתאימה הנוסחה?', Comp: lazyType(() => import('./types/WhichFit.jsx')) },
    { id: 'qd-6-2-a', label: 'עפיפון מנייר', Comp: lazyType(() => import('./types/PaperKite.jsx')) },
    { id: 'qd-6-4-c', label: 'פתרון עם טעות', Comp: lazyType(() => import('./types/WrongDiagonal.jsx')) },
    { id: 'qd-6-2-e', label: 'דלתון בשטח מוזמן', Comp: lazyType(() => import('./types/OrderedKite.jsx')) },
    { id: 'qd-6-2-f', label: 'מי אני?', Comp: lazyType(() => import('./types/WhoAmI.jsx')) },
    { id: 'qd-6-1-d', label: 'מושכים את הזנב', Comp: lazyType(() => import('./types/KiteTail.jsx')) },
  ],
};
