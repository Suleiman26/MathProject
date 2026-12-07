'use client';
/* ═══════════════════════════════════════════════════════════════════════════
   EqBox — the site's ONE "same operation on both sides" equation tool
   (Abed + Sulaiman 2026-12-07, spec design/eq-tools/eqbox-spec.md).
   Sulaiman's circled op box (equation-solver ch.4) made shared: pick + − × ÷ and a number (or a term
   chip like x, x², y, and π), see the step faintly on both sides, ✓ applies it; tap like terms on one
   side → "פשט"; tap brackets → "פתח סוגריים"; undo / swap sides / start over; the steps notebook grows
   under the equation. Model: ./eq-core.js (tests: node --test src/components/eqbox/eq-core.test.mjs).
   Styles: src/styles/eqbox.css (prefix eqb-, loaded on every topic page). Preview: /dev/eqbox.

   USAGE (a topic only mounts it; a later improvement here shows up everywhere)
     import EqBox from '@/components/eqbox/EqBox';

     x = number (equation-solver, intersection ch.1, quadrilaterals…; any letter works):
       <EqBox key={eqStr} equation="2x+3=5x-1" onSolved={(r, steps) => r.value} />
     two letters → y = mx + b (linear-function 9–10):
       <EqBox equation="2y-4x=6" goal="slope" chips={['y', 'x']} onSolved={(r) => [r.m, r.b]} />
     x² terms → ax² + bx + c = 0 (quadratic-solver step 1, intersection ch.2, equations-advanced ch.5):
       <EqBox equation="3x²-6x-4=2x²-2x-4" goal="zero" chips={['x²', 'x']} onSolved={(r) => [r.a, r.b, r.c]} />
     x² = number, then the page's own ± root step (quadratic-solver בידוד x², circle r² = 25):
       <EqBox equation="2x²-8=42" goal="square" onSolved={(r) => r.value} />
     fractions, (x + 1)/3 cleared by × the common denominator (equations-advanced ch.4–7):
       <EqBox equation="(x+1)/3 + x/2 = 4" />
     π as a factor (circle): <EqBox equation="2πr=14π" pi />          (÷ 2π = number 2 + the π chip)
     proportion with the unknown in a denominator (similar-triangles):
       <EqBox equation="2/4 = 6/x" cross />                             (adds "הכפלה בהצלבה"; keeps 2/4 as written)
     no solution / infinitely many (intersection ch.1, equations-advanced): automatic. When the letters are
       gone and each side is one number, the student picks "אין פתרון" / "אינסוף פתרונות" (special="ask",
       default) or the tool just says it (special="tell"). onSolved gets {kind: 'none' | 'all'}.

   PROPS
     equation   string ("2x+3=5x-1", "(x+1)/3 + x/2 = 4", "2πr=14π", "2/4=6/x") or a model {left, right}.
                A new string starts over; give a key too when the same string can come twice.
     goal       'value' (x = number, default) | 'square' (x² = number) | 'zero' (… = 0) | 'slope' (y = mx + b)
     chips      term chips for + and −, e.g. ['x'], ['x²', 'x'], ['y', 'x'] (default: the letters in the equation)
     pi         show the π chip (default: when the equation has π)
     cross      offer "הכפלה בהצלבה" and keep a lone fraction as written (default: a letter in a denominator)
     special    'ask' | 'tell' (no solution / infinitely many)
     numbers    'fraction' (default, stacked) | 'decimal' (2.5 instead of 5/2 when it ends)
     hint       the line above the tool (string), or false for none
     showGoal   the "המטרה: …" pill (default true)       showDone  the success row (default true)
     bare       no card of its own (inside a page's step card)
     tone       'teal' (default, the circled tool's look) | 'topic' (the page's accent colour)
     onStep(step, steps)     every step: {eq, desc, kind: 'op'|'merge'|'expand'|'cross'|'swap'|'order'|'undo'|'reset'}
     onSolved(result, steps) once, at the goal. result:
                {kind:'value'|'square', letter, value (number), exact {n,d}, pi, text: 'x = 4/3'}
                {kind:'zero', a, b, c, text} · {kind:'slope', m, b, text} · {kind:'none'|'all', text}
                steps = [{eq: '2x + 3 = 5x − 1', desc: 'המשוואה המקורית', kind}, …] (plain text)
   Phone keypad: the number box asks for number keys (data-kp-mode="num"); ✓ on the keypad presses
   this tool's ✓ אישור (data-kp-scope / data-kp-ok). Keyboard: Enter applies, Esc clears the picked terms.
   ═══════════════════════════════════════════════════════════════════════════ */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as C from './eq-core';

const OPS = ['+', '−', '×', '÷'];
const OP_NAME = { '+': 'חיבור', '−': 'חיסור', '×': 'כפל', '÷': 'חילוק' };
const CANCEL_MS = 460;
const MIN_FS = 20;   // below this the sides wrap instead of shrinking further

const reduceMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const parseChip = (s) => { const m = /^([a-zA-Z])(²|\^2)?$/.exec(String(s).trim()); return m ? { p: m[2] ? 2 : 1, v: m[1].toLowerCase(), key: `${m[1].toLowerCase()}${m[2] ? '²' : ''}` } : null; };

/* ── math pieces (shared by the live line and the notebook) ─────────────── */
const Frac = ({ n, d }) => <span className="eqb-fr"><span className="eqb-fn">{n}</span><span className="eqb-fd">{d}</span></span>;
const Sym = ({ t }) => <>{t.pi ? <span className="eqb-pi">π</span> : null}{t.p ? <span className="eqb-v">{t.v}</span> : null}{t.p === 2 ? <sup className="eqb-sq">2</sup> : null}</>;
function Mono({ t, nums }) {
  const a = Math.abs(t.c.n), d = t.c.d, sym = t.pi || t.p;
  const dec = d !== 1 && nums === 'decimal' ? C.ratDecimal({ n: a, d }) : null;
  if (d === 1 || dec) return <>{a === 1 && d === 1 && sym ? null : <span className="eqb-n">{dec ?? a}</span>}{sym ? <Sym t={t} /> : null}</>;
  return <Frac n={<>{a === 1 && sym ? null : <span className="eqb-n">{a}</span>}{sym ? <Sym t={t} /> : null}</>} d={<span className="eqb-n">{d}</span>} />;
}
const Sign = ({ neg }) => <span className="eqb-s">{neg ? '−' : '+'}</span>;
const Par = ({ c }) => <span className="eqb-par">{c}</span>;
function Poly({ ts, nums }) {
  return ts.map((t, i) => <React.Fragment key={t.id}>{(i > 0 || t.c.n < 0) && <Sign neg={t.c.n < 0} />}<Mono t={t} nums={nums} /></React.Fragment>);
}
const negOf = (it) => (it.g ? it.mul.n < 0 : it.r ? false : it.c.n < 0);
function Body({ it, nums }) {
  if (it.r) return <Frac n={<Poly ts={it.num} nums={nums} />} d={<Poly ts={it.den} nums={nums} />} />;
  if (it.g) {
    const a = Math.abs(it.mul.n), d = it.mul.d;
    const coef = a !== 1 ? <span className="eqb-n">{a}</span> : null;
    const br = <>{coef}<Par c="(" /><Poly ts={it.inner} nums={nums} /><Par c=")" /></>;
    if (d === 1) return br;
    return <Frac n={a !== 1 ? br : <Poly ts={it.inner} nums={nums} />} d={<span className="eqb-n">{d}</span>} />;
  }
  return <Mono t={it} nums={nums} />;
}
/** one item with its sign (first item: only a minus) */
const ItemInner = ({ it, first, nums }) => <>{(!first || negOf(it)) && <Sign neg={negOf(it)} />}<Body it={it} nums={nums} /></>;
/** an operand as shown after · or ÷, in brackets when negative */
const Operand = ({ k, nums }) => (k.c.n < 0 ? <><Par c="(" /><Sign neg /><Mono t={k} nums={nums} /><Par c=")" /></> : <Mono t={k} nums={nums} />);

/** a whole equation, read-only (notebook lines, the result) */
function StaticEq({ eq, nums }) {
  const side = (items) => items.map((it, i) => <span className="eqb-st" key={it.id}><ItemInner it={it} first={i === 0} nums={nums} /></span>);
  return <span className="eqb-steq" dir="ltr">{side(eq.left)}<span className="eqb-eq">=</span>{side(eq.right)}</span>;
}
/** a step description: Hebrew with math parts drawn as math */
function Desc({ parts, nums }) {
  return parts.map((p, i) => {
    if (p.t != null) return <React.Fragment key={i}>{p.t}</React.Fragment>;
    if (p.k) return <bdi key={i} dir="ltr" className="eqb-dm"><Operand k={p.k} nums={nums} /></bdi>;
    if (p.items) return <bdi key={i} dir="ltr" className="eqb-dm">{p.items.map((it, j) => <ItemInner key={it.id} it={it} first={j === 0} nums={nums} />)}</bdi>;
    return <bdi key={i} dir="ltr" className="eqb-dm">{p.m}</bdi>;
  });
}

/* ── small line icons (no emoji) ── */
const Ic = {
  undo: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg>,
  swap: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 3 4 4-4 4" /><path d="M20 7H4" /><path d="m8 21-4-4 4-4" /><path d="M4 17h16" /></svg>,
  reset: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>,
  check: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>,
  cross: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14" /><path d="M19 5 5 19" /></svg>,
};

/* ── the tool ───────────────────────────────────────────────────────────── */
export default function EqBox({
  equation, goal = 'value', chips, pi, cross, special = 'ask', numbers = 'fraction', hint, showGoal = true,
  showDone = true, bare = false, tone = 'teal', onStep, onSolved, className = '',
}) {
  const eqKey = typeof equation === 'string' ? equation : null;
  const loaded = useMemo(() => {
    if (equation && typeof equation === 'object') return { ok: true, eq: equation };
    const first = C.parseEquation(equation);
    const wantKeep = cross === true || (first.ok && C.hasRatio(first.eq));
    return wantKeep ? C.parseEquation(equation, { keep: true }) : first;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eqKey ?? equation]);
  const eq0 = loaded.ok ? loaded.eq : { left: [], right: [] };

  const [cur, setCur] = useState(eq0);
  const [prev, setPrev] = useState(eq0);           // the line before the last change (new items pop in)
  const [hist, setHist] = useState([]);            // [{eq, desc, kind}]
  const [op, setOp] = useState('+');
  const [num, setNum] = useState('');
  const [chip, setChip] = useState(null);          // a chip key ('x', 'x²', 'y') or null = a plain number
  const [piOn, setPiOn] = useState(false);
  const [sel, setSel] = useState(() => new Set());
  const [msg, setMsg] = useState(null);            // {err: true, text, n}
  const [pending, setPending] = useState(null);    // the cancelled pair fading out: {left, right, fade:Set}
  const [lineKey, setLineKey] = useState(0);
  const [answer, setAnswer] = useState(null);      // special: the student's pick
  const doneRef = useRef(false);
  const timer = useRef(0);

  // a new equation string starts over
  const firstLoad = useRef(true);
  useEffect(() => {
    if (firstLoad.current) { firstLoad.current = false; return; }
    clearTimeout(timer.current);
    setCur(eq0); setPrev(eq0); setHist([]); setOp('+'); setNum(''); setChip(null); setPiOn(false);
    setSel(new Set()); setMsg(null); setPending(null); setAnswer(null); doneRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const chipList = useMemo(() => {
    const src = chips || C.families(eq0).map((f) => f.replace('π', '')).filter((f) => f && f !== '1');
    const seen = new Set();
    return src.map(parseChip).filter((c) => c && !seen.has(c.key) && seen.add(c.key));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, chips && chips.join()]);
  const piChip = pi ?? C.hasPi(eq0);
  const crossOn = (cross ?? C.hasRatio(eq0)) && C.canCross(cur);
  const letter = C.letters(eq0)[0] || 'x';
  const gopt = useMemo(() => { const ls = C.letters(eq0); return { y: ls.includes('y') ? 'y' : undefined, x: ls.find((l) => l !== 'y') }; }, [eq0]);

  const g = useMemo(() => C.checkGoal(cur, goal, gopt), [cur, goal, gopt]);
  const isSpecial = g && (g.kind === 'none' || g.kind === 'all');
  const solved = !!g && !pending && (!isSpecial || special === 'tell' || answer === g.kind);
  const steps = useMemo(() => [{ eq: C.eqText(eq0), desc: 'המשוואה המקורית', kind: 'start' }, ...hist.map((h) => ({ eq: C.eqText(h.eq), desc: C.descText(h.desc), kind: h.kind }))], [eq0, hist]);

  useEffect(() => {
    if (!solved || doneRef.current) return;
    doneRef.current = true;
    onSolved && onSolved(C.resultOf(g), steps);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  /* ── actions ── */
  const err = (text) => setMsg((m) => ({ err: true, text, n: (m?.n || 0) + 1 }));
  function commit(next, desc, kind, rekey) {
    const add = [{ eq: next, desc, kind }];
    const ng = C.checkGoal(next, goal, gopt);
    if (ng && ng.reordered) {
      add.push({
        eq: ng.ordered, kind: 'order',
        desc: goal === 'zero' ? [{ t: 'מסדרים לפי החזקות: ' }, { m: `a${ng.letter}² + b${ng.letter} + c = 0` }] : [{ t: 'מסדרים לפי הצורה ' }, { m: `${ng.letter} = m${ng.x} + b` }],
      });
    }
    setPrev(cur); setCur(add[add.length - 1].eq);
    const nh = [...hist, ...add];
    setHist(nh);
    setSel(new Set()); setMsg(null);
    if (rekey) setLineKey((k) => k + 1);
    if (onStep) {
      const all = [steps[0], ...nh.map((h) => ({ eq: C.eqText(h.eq), desc: C.descText(h.desc), kind: h.kind }))];
      add.forEach((s, i) => onStep(all[all.length - add.length + i], all));
    }
  }
  function apply() {
    if (pending || solved) return;
    const famPick = chipList.find((c) => c.key === chip) || null;
    const k = C.readOperand(op, num, famPick, piChip && piOn);
    if (k.err) return err(k.msg);
    const r = C.applyOp(cur, op, k);
    if (r.err) return err(r.msg);
    setNum(''); setChip(null); setPiOn(false);
    const fades = r.cancelled && [r.cancelled.left, r.cancelled.right].filter(Boolean);
    if (fades && fades.length && !reduceMotion()) {
      // show the pair (e.g. +3 and −3) striking out together, then the new line
      const view = {};
      const fade = new Set(fades);
      for (const s of ['left', 'right']) {
        const keep = cur[s].filter((it) => !(C.isTerm(it) && C.isZero(it.c)));
        view[s] = [...keep, r.ghosts[s]];
        if (r.cancelled[s]) fade.add(r.ghosts[s].id);
      }
      setPending({ ...view, fade }); setSel(new Set()); setMsg(null);
      timer.current = setTimeout(() => { setPending(null); commit(r.eq, r.desc, 'op', false); }, CANCEL_MS);
      return;
    }
    commit(r.eq, r.desc, 'op', op === '×' || op === '÷');
  }
  function simplify() {
    if (pending || solved) return;
    const r = C.simplifyPicked(cur, sel);
    if (!r) return err(sel.size ? 'בחרו עוד איבר מאותה משפחה' : 'לחצו קודם על איברים מאותה משפחה באותו אגף');
    if (r.err) return err(r.msg);
    commit(r.eq, r.desc, r.kind, false);
  }
  function doCross() {
    if (pending || solved) return;
    const r = C.crossMultiply(cur);
    if (r.err) return err(r.msg);
    commit(r.eq, r.desc, 'cross', true);
  }
  function swap() { if (pending || solved) return; commit(C.swapSides(cur), [{ t: 'מחליפים בין האגפים' }], 'swap', true); }
  function undo() {
    if (pending || !hist.length) return;
    let nh = hist.slice(0, -1);
    if (hist[hist.length - 1].kind === 'order') nh = nh.slice(0, -1);   // the automatic ordering goes with its step
    const back = nh.length ? nh[nh.length - 1].eq : eq0;
    setPrev(cur); setCur(back); setHist(nh); setSel(new Set()); setMsg(null); setAnswer(null); setLineKey((k) => k + 1);
    doneRef.current = false;
    onStep && onStep({ eq: C.eqText(back), desc: 'צעד אחורה', kind: 'undo' }, steps.slice(0, nh.length + 1));
  }
  function reset() {
    if (pending || !hist.length) return;
    setPrev(cur); setCur(eq0); setHist([]); setSel(new Set()); setMsg(null); setAnswer(null); setLineKey((k) => k + 1);
    setNum(''); setChip(null); setPiOn(false); doneRef.current = false;
    onStep && onStep({ eq: C.eqText(eq0), desc: 'מתחילים מההתחלה', kind: 'reset' }, steps.slice(0, 1));
  }
  function pick(id) {
    if (pending || solved) return;
    setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
    setMsg(null);
  }
  function choose(kind) {
    if (!isSpecial || answer === g.kind) return;
    if (kind === g.kind) { setAnswer(kind); setMsg(null); }
    else err('לא בדיוק. בדקו: האם השוויון שנשאר נכון? אם הוא אף פעם לא נכון, אין פתרון. אם הוא תמיד נכון, כל מספר הוא פתרון.');
  }

  /* ── what the live line shows ── */
  const kPreview = useMemo(() => {
    if (pending || solved || isSpecial) return null;
    const famPick = chipList.find((c) => c.key === chip) || null;
    const k = C.readOperand(op, num, famPick, piChip && piOn);
    if (k.err) return null;
    if (C.hasRatio(cur)) return null;
    return k;
  }, [op, num, chip, piOn, piChip, chipList, cur, pending, solved, isSpecial]);
  const view = pending || cur;
  const prevIds = useMemo(() => { const s = new Set(); for (const it of [...prev.left, ...prev.right]) s.add(it.id); return s; }, [prev]);

  const pickedOne = sel.size === 1 ? [...cur.left, ...cur.right].find((it) => sel.has(it.id)) : null;
  const opensBrackets = pickedOne && pickedOne.g && C.isInt(pickedOne.mul);
  const simpReady = sel.size >= 2 || opensBrackets;
  const simpAny = C.canSimplify(cur);
  const swapHint = !solved && C.goalHint(cur, goal, gopt) === 'swap';

  /* ── fit the line to the card: shrink type for long equations, wrap only below MIN_FS ── */
  const stageRef = useRef(null), lineRef = useRef(null), opRef = useRef(null), svgRef = useRef(null), lRef = useRef(null), rRef = useRef(null);
  const fit = useCallback(() => {
    const st = stageRef.current, ln = lineRef.current;
    if (!st || !ln) return;
    const base = parseFloat(getComputedStyle(st).getPropertyValue('--eqb-fs')) || 30;
    const avail = st.clientWidth - 4;
    ln.classList.remove('is-wrap');
    let fs = base;
    ln.style.fontSize = `${fs}px`;
    for (let i = 0; i < 4 && ln.offsetWidth > avail && fs > MIN_FS; i++) {
      fs = Math.max(MIN_FS, Math.floor(((fs * avail) / ln.offsetWidth) * 10) / 10 - 0.3);
      ln.style.fontSize = `${fs}px`;
    }
    if (ln.offsetWidth > avail) ln.classList.add('is-wrap');
    // the two links from the op box to the middle of each side
    const op = opRef.current, svg = svgRef.current, l = lRef.current, r = rRef.current;
    if (!op || !svg || !l || !r) return;
    const s = st.getBoundingClientRect(), o = op.getBoundingClientRect(), lb = l.getBoundingClientRect(), rb = r.getBoundingClientRect();
    const top = o.bottom - s.top, h = Math.max(12, Math.min(lb.top, rb.top) - o.bottom);
    const cx = o.left + o.width / 2 - s.left, xl = lb.left + lb.width / 2 - s.left, xr = rb.left + rb.width / 2 - s.left;
    svg.style.top = `${top}px`; svg.setAttribute('width', s.width); svg.setAttribute('height', h); svg.setAttribute('viewBox', `0 0 ${s.width} ${h}`);
    const y = h - 3, path = (x) => `M${cx} 1 C${cx} ${h * 0.55} ${x} ${h * 0.3} ${x} ${y}`;
    const head = (x) => `M${x - 4.5} ${y - 5.5} L${x} ${y} L${x + 4.5} ${y - 5.5}`;
    const ps = svg.querySelectorAll('path');
    if (ps.length === 4) { ps[0].setAttribute('d', path(xl)); ps[1].setAttribute('d', head(xl)); ps[2].setAttribute('d', path(xr)); ps[3].setAttribute('d', head(xr)); }
  }, []);
  useLayoutEffect(() => { fit(); });
  useEffect(() => {
    const st = stageRef.current;
    if (!st || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(st);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit()).catch(() => {});
    return () => ro.disconnect();
  }, [fit]);

  if (!loaded.ok) {
    return <div className={`eqb eqb-card eqb-broken ${className}`} dir="rtl" data-tone={tone}>המשוואה לא נטענה: {loaded.msg}</div>;
  }

  /* ── render one side of the live line ── */
  function sideNodes(items) {
    const live = !pending && !solved && !isSpecial;
    const pills = items.map((it, i) => {
      const cls = ['eqb-t'];
      if (sel.has(it.id)) cls.push('is-sel');
      if (pending && pending.fade.has(it.id)) cls.push('is-gone');
      else if (!prevIds.has(it.id)) cls.push('is-new');
      if (it.g || it.r) cls.push('is-grp');
      return (
        <button type="button" key={it.id} className={cls.join(' ')} aria-pressed={sel.has(it.id)} disabled={!live}
          onClick={() => pick(it.id)}>
          <ItemInner it={it} first={i === 0} nums={numbers} />
        </button>
      );
    });
    const k = kPreview;
    if (!k) return pills;
    if (op === '+' || op === '−') {
      const gt = { id: 'ghost', c: op === '+' ? k.c : C.neg(k.c), p: k.p, v: k.v, pi: k.pi };
      return <>{pills}<span className="eqb-ghost eqb-gt" aria-hidden="true"><ItemInner it={gt} first={false} nums={numbers} /></span></>;
    }
    if (op === '×') {
      const many = items.length > 1;
      return <>
        {many && <span className="eqb-ghost eqb-gp" aria-hidden="true">(</span>}
        {pills}
        {many && <span className="eqb-ghost eqb-gp" aria-hidden="true">)</span>}
        <span className="eqb-ghost eqb-gm" aria-hidden="true"><span className="eqb-s">·</span><Operand k={k} nums={numbers} /></span>
      </>;
    }
    return <span className="eqb-dv"><span className="eqb-dv-t">{pills}</span><span className="eqb-ghost eqb-dv-b" aria-hidden="true"><Operand k={k} nums={numbers} /></span></span>;
  }

  const hintText = hint === false ? null : (hint ?? 'בצעו את אותה פעולה על שני אגפי המשוואה');
  const letterChips = op === '+' || op === '−';
  let tip = null;
  if (!msg && !solved && !isSpecial && !pending) {
    if (sel.size === 1 && opensBrackets) tip = 'הסוגריים נבחרו — לחצו ״פתח סוגריים״';
    else if (pickedOne && pickedOne.g) tip = C.errMsg('fracFirst', pickedOne.mul.d);
    else if (pickedOne && pickedOne.r) tip = C.errMsg('ratioFirst');
    else if (sel.size === 1) tip = 'איבר אחד נבחר — בחרו עוד איבר מאותה משפחה';
    else if (sel.size >= 2) tip = `${sel.size} איברים נבחרו — לחצו פשט לאיחוד`;
    else if (crossOn && C.hasRatio(cur)) tip = 'כשהנעלם במכנה, מתחילים בהכפלה בהצלבה';
    else if (swapHint) tip = 'כמעט! החליפו בין האגפים';
    else if (simpAny) tip = 'לפישוט: לחצו על איברים מאותה משפחה באותו אגף, ואז על פשט';
  }
  const result = solved ? C.resultOf(g) : null;
  const doneText = !result ? '' : result.kind === 'none' ? 'למשוואה אין פתרון' : result.kind === 'all' ? 'כל מספר הוא פתרון של המשוואה'
    : goal === 'zero' ? 'המשוואה בצורה הנדרשת' : goal === 'slope' ? 'המשוואה בצורה y = mx + b' : 'פתרתם את המשוואה';

  return (
    <section className={`eqb${bare ? ' eqb-bare' : ' eqb-card'}${solved ? ' is-solved' : ''} ${className}`} dir="rtl" data-tone={tone} data-kp-scope="">
      {showGoal && !solved && <div className="eqb-goal"><Desc parts={C.goalLabel(goal, goal === 'slope' ? 'y' : letter, gopt)} nums={numbers} /></div>}
      {hintText && !solved && !isSpecial && <p className="eqb-hint">{hintText}</p>}

      <div className="eqb-stage" ref={stageRef}>
        {!solved && !isSpecial && (
          <div className="eqb-op" ref={opRef} role="group" aria-label="פעולה על שני האגפים">
            <div className="eqb-ops" dir="ltr">
              {OPS.map((o) => (
                <button type="button" key={o} className={`eqb-opb${op === o ? ' is-on' : ''}`} aria-pressed={op === o} aria-label={OP_NAME[o]}
                  onClick={() => { setOp(o); setMsg(null); }}>{o}</button>
              ))}
            </div>
            <div className="eqb-oprow" dir="ltr">
              <input className="eqb-num" value={num} placeholder="מספר" inputMode="numeric" autoComplete="off" enterKeyHint="done"
                aria-label="המספר" data-kp-mode="num" data-kp-extras="/"
                onChange={(e) => { setNum(e.target.value.replace(/[^\d.\-−/]/g, '').slice(0, 8)); setMsg(null); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } else if (e.key === 'Escape') setSel(new Set()); }} />
              {(chipList.length > 0 || piChip) && (
                <span className="eqb-chips">
                  {chipList.map((c) => (
                    <button type="button" key={c.key} className={`eqb-chip${chip === c.key && letterChips ? ' is-on' : ''}`} disabled={!letterChips}
                      aria-pressed={chip === c.key && letterChips} title={letterChips ? `הוספה או חיסור של כפולת ${c.key}` : 'כופלים ומחלקים רק במספר'}
                      onClick={() => { setChip((v) => (v === c.key ? null : c.key)); setMsg(null); }}>
                      <span className="eqb-v">{c.v}</span>{c.p === 2 && <sup className="eqb-sq">2</sup>}
                    </button>
                  ))}
                  {piChip && (
                    <button type="button" className={`eqb-chip eqb-chip-pi${piOn ? ' is-on' : ''}`} aria-pressed={piOn} title="המספר כפול π"
                      onClick={() => { setPiOn((v) => !v); setMsg(null); }}>π</button>
                  )}
                </span>
              )}
            </div>
          </div>
        )}
        {!solved && !isSpecial && (
          <svg className={`eqb-links${kPreview ? ' is-live' : ''}`} ref={svgRef} aria-hidden="true" focusable="false"><path /><path /><path /><path /></svg>
        )}
        <div className={`eqb-linewrap${solved ? ' is-solved' : ''}`}>
          <div className="eqb-line" dir="ltr" ref={lineRef} key={lineKey}>
            <span className="eqb-side" ref={lRef}>{sideNodes(view.left)}</span>
            <span className="eqb-eq">{result && result.kind === 'none' ? '≠' : '='}</span>
            <span className="eqb-side" ref={rRef}>{sideNodes(view.right)}</span>
          </div>
        </div>
      </div>

      {isSpecial && !solved && (
        <div className="eqb-ask">
          <p>ה-<bdi dir="ltr">{letter}</bdi> נעלם מהמשוואה ונשאר <bdi dir="ltr"><StaticEq eq={cur} nums={numbers} /></bdi>. מה זה אומר?</p>
          <div className="eqb-ask-b">
            <button type="button" className="eqb-btn" onClick={() => choose('none')}>אין פתרון</button>
            <button type="button" className="eqb-btn" onClick={() => choose('all')}>אינסוף פתרונות</button>
          </div>
        </div>
      )}

      <div className="eqb-msg" aria-live="polite">
        {msg ? <span key={msg.n} className="eqb-err">{msg.text}</span> : tip ? <span className="eqb-tip">{tip}</span> : null}
      </div>

      {!solved && !isSpecial && (
        <div className="eqb-actions">
          <button type="button" className="eqb-btn eqb-main" data-kp-ok="" onClick={apply} disabled={!!pending}>
            <span className="eqb-ic">{Ic.check}</span>אישור
          </button>
          <button type="button" className={`eqb-btn eqb-simp${simpReady ? ' is-ready' : ''}`} onClick={simplify} disabled={!simpReady || !!pending}>
            {opensBrackets ? 'פתח סוגריים' : 'פשט'}{sel.size >= 2 && <span className="eqb-badge">{sel.size}</span>}
          </button>
          {crossOn && (
            <button type="button" className={`eqb-btn eqb-crossb${C.hasRatio(cur) ? ' is-ready' : ''}`} onClick={doCross} disabled={!!pending}>
              <span className="eqb-ic">{Ic.cross}</span>הכפלה בהצלבה
            </button>
          )}
        </div>
      )}

      {!solved && (hist.length > 0 || swapHint) && (
        <div className="eqb-tools">
          <button type="button" className="eqb-tool" onClick={undo} disabled={!hist.length || !!pending}><span className="eqb-ic">{Ic.undo}</span>צעד אחורה</button>
          <button type="button" className={`eqb-tool${swapHint ? ' is-hint' : ''}`} onClick={swap} disabled={!!pending || isSpecial}><span className="eqb-ic">{Ic.swap}</span>החלפת אגפים</button>
          <button type="button" className="eqb-tool" onClick={reset} disabled={!hist.length || !!pending}><span className="eqb-ic">{Ic.reset}</span>מההתחלה</button>
        </div>
      )}

      {solved && showDone && (
        <div className="eqb-done" role="status">
          <span className="eqb-done-ic">{Ic.check}</span>
          <span className="eqb-done-t">{doneText}</span>
          {result && (result.kind === 'value' || result.kind === 'square') && result.exact.d !== 1 && !result.pi && C.ratDecimal(result.exact) && numbers !== 'decimal' && (
            <span className="eqb-done-x" dir="ltr">{result.letter}{result.kind === 'square' ? '²' : ''} = {C.ratDecimal(result.exact).replace('-', '−')}</span>
          )}
        </div>
      )}

      {hist.length > 0 && (
        <div className="eqb-nb">
          <div className="eqb-nb-h">שלבי הפתרון</div>
          <ol className="eqb-nb-list">
            {[{ eq: eq0, desc: [{ t: 'המשוואה המקורית' }] }, ...hist].map((s, i, all) => (
              <li className={`eqb-nb-row${i === all.length - 1 ? ' is-last' : ''}`} key={i}>
                <span className="eqb-nb-n">{i + 1}</span>
                <div className="eqb-nb-b">
                  <div className="eqb-nb-eq"><StaticEq eq={s.eq} nums={numbers} /></div>
                  <div className="eqb-nb-d"><Desc parts={s.desc} nums={numbers} /></div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
