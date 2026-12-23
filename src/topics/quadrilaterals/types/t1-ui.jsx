'use client';
/* Screen parts of the "tap the drawing" types (qtypes batch T1). Logic: ./t1-kit.js and each type's own file. Styles: src/styles/qt-qd-t1.css (qdp-).
     Stage   the drawing of the number steps, in the very place where the tapped drawing (geoTap) stood
     Text    the exercise text over the drawing
     TapRun  the frame. cls "qdp-late" = the number step comes before the tap: the tapped drawing takes the place of the head's drawing */
import React from 'react';
import '@/styles/qt-qd-t1.css';
import GeoFig from '@/components/geo/GeoFig';
import { QdRun, Glued } from './qd-ui';

export const TapRun = ({ cls = '', ...p }) => <QdRun {...p} cls={`qdp ${cls}`} />;
export const Text = ({ text }) => <p className="srn-story qdk-story"><Glued text={text} /></p>;
export const Stage = (p) => <div className="gk-figstep-stage"><GeoFig {...p} /></div>;
