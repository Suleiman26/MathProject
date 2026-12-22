'use client';
/* The picture of a slider step on the plane of the shared graph tool (../graph/GraphPad.jsx, `still`: the axis numbers keep one side and
   never move), so slider types and graph types have one look (qtypes slider batch 3: pp-1-1-d, pp-1-1-f, ix-2-1-e, ix-3-2-d, lf-5-1-f).
   p = plain data, so ./slide-testkit.mjs can compare it: { win, look?, still?, items, keys?, alt }
     items  the shapes and points of GraphPad + { kind: 'para', a, h, k } = the parabola a(x − h)² + k, as far as the window goes
            tone: 'given' · 'base' (given, dashed) · 'tested' (the student's last checked one, grey) · 'live' (follows the open slider)
                  · 'ok' (right) · 'past' (a point: a place the slider has passed) · 'help' (a thin dashed line)
     keys   [{ tone, text }]: what each line is, UNDER the plane; its row is always there, so nothing moves when a key comes
   Styles: src/styles/qt-slide-pad.css (prefix qsp-) */
import React from 'react';
import '@/styles/qt-slide-pad.css';
import GraphPad from '../graph/GraphPad';
import { Glued } from '../../topics/statistics/more-ui';
import { curve } from '../../topics/parabola-practice/types/graph-kit.js';

const hebrew = (t) => (/[א-ת]/.test(t) ? 'rtl' : undefined);

export default function SlidePad({ p }) {
  const items = p.items.map((s) => (s.kind === 'para' ? curve(s, p.win, s.tone) : s));
  return (
    <figure className="qgp-box is-still qsp">
      <GraphPad win={p.win} look={p.look || 'mini'} still={p.still || 'left'} items={items} label={p.alt} />
      {p.keys && (
        <figcaption className="qgp-line qsp-keys">
          {p.keys.map((k) => <span key={k.tone + k.text} className="qsp-key" dir={hebrew(k.text)}><i className={`qsp-dash is-${k.tone}`} aria-hidden="true" /><span><Glued text={k.text} /></span></span>)}
        </figcaption>
      )}
    </figure>
  );
}
