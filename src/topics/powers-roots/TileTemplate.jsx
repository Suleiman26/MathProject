'use client';
/* Shared tool "number tiles into a template" (qtypes batch pr-tiles: pr-3-3-f BracketWays, pr-5-1-e RootFill).
   One template (tokens from ./tile-template-core.js, drawn left-to-right, big) and its own tray of tiles right under
   it. Controlled: the type owns `at` (tile i → slot or null) and gets every change through onChange(newAt).
   Input (./drag-place.js): drag a tile onto a slot (a full slot swaps; drop on the tray = back);
   or tap a tile (it lifts), then tap a slot; tap a filled slot = its tile goes back (with a lifted tile: they swap).
   Keyboard = the same buttons. A tile in a slot leaves a dashed socket in the tray, so nothing jumps.
   state: '' | 'ok' (green, locked) | 'bad' (red until the student moves a tile) | 'shown' (the answer, grey).
   lead = a fixed piece before the template ("64x⁶ ="): same line when it fits, its own line above on a phone.
   A tile is a number / string, or (added 2026-12-22 for src/components/tiles/TileStep.jsx) an object { v, math, say, w }:
   math = its face in M syntax, say = its spoken name, w = 1 | 2 | 3 (width). Object tiles draw the template "flat"
   (signs centred on the slots); number tiles look exactly as before.
   No feedback classes here (fb/correct/wrong): the type owns the counted message.
   Styles: src/styles/qt-pr-tiles.css (prefix ptt-). */
import React, { useRef, useState } from 'react';
import '@/styles/qt-pr-tiles.css';
import { M } from '../new/rich';
import { Root } from '@/components/Root';
import { useDragPlace } from './drag-place';
import { moveTile } from './tile-template-core.js';

const isObj = (t) => t !== null && typeof t === 'object';
const face = (t) => (isObj(t) ? <M s={t.math} /> : t);
const name = (t) => (isObj(t) ? t.say : t);
const wide = (t) => (isObj(t) ? (t.w > 1 ? ` is-w${t.w}` : '') : String(t).length > 1 ? ' is-wide' : '');

export default function TileTemplate({ tokens, tiles, at, onChange, open = true, state = '', label, trayLabel, lead = null }) {
  const wrap = useRef(null);
  const [sel, setSel] = useState(null);
  const [nudge, setNudge] = useState(0);
  const live = open && state !== 'ok' && state !== 'shown';

  function move(i, p) {
    if (!live) return;
    onChange(moveTile(at, i, p));
    setSel(null);
  }
  const drag = useDragPlace({ wrap, can: () => live, onDrop: (i, t) => move(i, t === 'tray' ? null : Number(t)) });

  function tapTile(i) {
    if (!drag.tapped() || !live) return;
    if (at[i] !== null) { // a tile in a slot: back to the tray, or swap with the lifted one
      if (sel !== null && sel !== i) move(sel, at[i]); else move(i, null);
      return;
    }
    setSel(sel === i ? null : i);
  }
  function tapHole(k) {
    if (!live) return;
    if (sel === null) { setNudge((n) => n + 1); return; } // no tile lifted: the tray shows where to start
    move(sel, k);
  }

  const eq = (() => { const k = tokens.findIndex((x) => x.t === 'tx' && x.v === '='); return k < 0 ? tokens.length : k; })();
  const ghost = drag.ghost;
  const tile = (i, inSlot) => (
    <button
      type="button" key={`t${i}`}
      className={`ptt-tile${inSlot ? ' in-slot' : ''}${sel === i ? ' is-sel' : ''}${ghost && ghost.item === i ? ' is-lifted' : ''}${wide(tiles[i])}`}
      disabled={!live} aria-pressed={live && !inSlot ? sel === i : undefined}
      aria-label={inSlot ? `${name(tiles[i])}, להחזרה` : `אריח ${name(tiles[i])}`}
      onClick={() => tapTile(i)} {...drag.props(i)}
    >
      {face(tiles[i])}
    </button>
  );
  const flat = isObj(tiles[0]);
  const base2 = flat && tiles.every((t) => t.w > 1);
  const cols = flat && tiles.every((t) => t.w === tiles[0].w) ? ` is-c${tiles.length > 6 ? 4 : 3}${base2 ? ' is-tw2' : ''}` : ''; // one width: even rows on a phone
  const slot = (x, key) => {
    const i = at.indexOf(x.k);
    const over = ghost && ghost.over === String(x.k);
    return (
      <span key={key} className={`ptt-slot${x.up ? ' is-up' : ''}${i >= 0 ? ' is-full' : ''}${over ? ' is-over' : ''}${base2 ? ' is-base2' : ''}`} data-drop={x.k}>
        {i >= 0 ? tile(i, true) : (
          <button type="button" className="ptt-hole" disabled={!live} onClick={() => tapHole(x.k)} aria-label={`מקום ריק: ${x.name}`}>
            <span className="ptt-dot" aria-hidden="true" />
          </button>
        )}
      </span>
    );
  };
  const draw = (ts, pre) => ts.map((x, k) => {
    const key = `${pre}${k}`;
    switch (x.t) {
      case 'tx': return <span key={key} className={`ptt-tx${/[·÷=]/.test(x.v) ? ' is-op' : ''}`}>{x.v}</span>;
      case 'v': return <i key={key} className="ptt-v">{x.v}</i>;
      case 'up': return <sup key={key} className="ptt-up">{x.v}</sup>;
      case 'm': return <span key={key} className="ptt-m"><M s={x.s} /></span>;
      case 'cap': return <span key={key} className="ptt-cap" dir="rtl">{x.v}</span>;
      case 'slot': return slot(x, key);
      case 'root': return <Root row key={key} className="ptt-root">{draw(x.b, `${key}.`)}</Root>;
      default: return null;
    }
  });

  return (
    <div className={`ptt${flat ? ' is-flat' : ''}${state ? ` is-${state}` : ''}${ghost ? ' is-dragging' : ''}${live && sel !== null ? ' is-placing' : ''}`} ref={wrap}>
      <div className="ptt-line" dir="ltr">
        {lead && <span className="ptt-lead">{lead}</span>}
        <div className="ptt-expr" role="group" aria-label={label}>
          {/* the "= …" side wraps under the left side when the line is too narrow (never a sideways scroll) */}
          <span className="ptt-side">{draw(tokens.slice(0, eq), 's')}</span>
          {eq < tokens.length && <span className="ptt-side is-rhs">{draw(tokens.slice(eq), 'r')}</span>}
        </div>
      </div>
      {live && (
        <div
          key={`n${nudge}`}
          className={`ptt-tray${cols}${nudge ? ' is-nudge' : ''}${ghost && ghost.over === 'tray' ? ' is-over' : ''}`}
          data-drop="tray" dir="ltr" role="group" aria-label={trayLabel}
          onClick={(e) => { if (e.target === e.currentTarget && sel !== null) setSel(null); }}
        >
          {tiles.map((_, i) => (at[i] === null ? tile(i, false) : <span key={`e${i}`} className={`ptt-socket${wide(tiles[i])}`} aria-hidden="true" />))}
        </div>
      )}
      {ghost && <div className="ptt-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">{face(tiles[ghost.item])}</div>}
    </div>
  );
}
