'use client';
/* qtype tri-1-1-f "שלישיות שנסגרות למשולש" (chapter 1): three places for the triangles found (each one drawn exactly), under them the tiles
   (TileStep; its own row of ways is hidden, the drawings take its place). Logic: ./close-triples.js. Styles: src/styles/qt-tri-b4.css */
import React, { useRef, useState } from 'react';
import '@/styles/qt-tri-b4.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { M } from '../../new/rich';
import TileStep from '@/components/tiles/TileStep';
import MiniFig from '@/components/geo/MiniFig';
import { TEXT, NEED, step, makeDeck, remember, figOf } from './close-triples';

const FIGS = {};   // one object per drawing: MiniFig keeps its layout
const fig = (t, flip) => { const k = `${t}${flip}`; return FIGS[k] || (FIGS[k] = figOf(t, flip)); };
function Triples({ it, onEnd }) {
  const [list, setList] = useState([]), [mine, setMine] = useState(NEED), game = useRef(null);
  if (!game.current) game.current = remember(it, setList);
  const end = (how) => { if (how === 'shown') setMine(list.length); setList(game.current.end(how)); onEnd(how); };
  return (
    <>
      <ol className="tb4-tris" aria-label="המשולשים שמצאתם">
        {Array.from({ length: NEED }, (_, i) => (
          <li key={i} className={list[i] ? (i < mine ? 'is-found' : 'is-shown') : ''}>
            {list[i] ? <><MiniFig fig={fig(list[i], i % 2 === 1)} /><span className="tb4-angs"><M s={list[i].map((v) => `${v}°`).join(', ')} /></span></> : <span className="tb4-no">{step.wayN(i + 1)}</span>}
          </li>
        ))}
      </ol>
      <TileStep it={it} rules={game.current.rules} text={step} foot={mine < NEED ? [TEXT.shown] : null} onEnd={end} />
    </>
  );
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: <p className="srn-story tb4-story"><Glued text={TEXT.ask} /></p>,
  steps: [{ kind: 'own', Comp: Triples, props: { it } }],
});
export default function CloseTriples() { return <StepRun makeDeck={makeDeck} view={view} cls="tb4 tb4-close" />; }
