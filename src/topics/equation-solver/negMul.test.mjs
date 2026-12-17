/* node --test src/topics/equation-solver/negMul.test.mjs
   "המכפיל נכנס פנימה" (qtypes es-3-2-f): every item is true (k(t1 + t2) = p1 + p2), k ≤ −2, D3 number first, no
   number term with |c| = |k|; four different tiles per term, exactly one right; every wrong-tile text is true for
   its tile and never names the right product; texts are clean; the deck starts with −3(x − 4), keeps its shares
   and never repeats an expression twice in a row. The repo's own parser (words.js) is the independent judge. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR } from "../new/core.js";
import { parse, evalAst } from "./words.js";
import { make, build, pick, negDeck, T, par, FIN } from "./negMul.js";

const N = 5000;
const XS = [-4, -1, 0, 2, 5, 9];
const val = (s, x) => { const p = parse(String(s).replace(/·/g, "*")); assert.ok(p.ok, `unreadable: ${s}`); return evalAst(p.ast, x); };
const same = (a, b) => XS.every((x) => Math.abs(val(a, x) - val(b, x)) < 1e-9);
const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
function clean(t) {
  assert.ok(!/undefined|NaN|  |\+ -|- -/.test(t), `junk: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, `brackets: ${t}`);
  assert.ok(!/\]\]\.\s*\[\[/.test(t), `full stop between math: ${t}`);
  for (const m of maths(t)) if (m.includes(" = ")) { const [a, ...r] = m.split(" = "); for (const b of r) assert.ok(same(a, b), `false: ${m}`); }
}

const all = {};
for (const [i, f] of ["D1", "D2", "D3"].entries()) { const R = makeR(seeded(52300 + i)); all[f] = Array.from({ length: N }, () => make(f, R)); }

test("items are true and keep their family rules", () => {
  for (const [f, items] of Object.entries(all)) for (const it of items) {
    assert.ok(it.k <= -2, it.expr);
    assert.ok(same(it.expr, it.answer), it.expr);
    assert.equal(!it.terms[0].x, f === "D3", `order ${it.expr}`);
    const nt = it.terms.find((t) => !t.x);
    assert.notEqual(Math.abs(nt.c), -it.k, it.expr);
    assert.ok(same(it.slots.join(" "), it.answer), it.expr);
  }
});

test("four different tiles per term, exactly one right, every text true and never naming the product", () => {
  let n = 0, longest = 0;
  for (const items of Object.values(all)) for (const it of items) it.tiles.forEach((ts, i) => {
    assert.equal(new Set(ts.map((t) => t.v)).size, 4, it.expr);
    assert.equal(ts.filter((t) => t.kind === "ok").length, 1, it.expr);
    const tt = T(it.terms[i]), prod = `${it.k} * ${par(tt)}`, right = T(it.prods[i]);
    for (const tile of ts) {
      const r = pick(it, i, tile);
      assert.equal(r.kind === "ok", same(tile.v, prod), `${it.expr} ${tile.v}`);
      if (r.kind === "ok") continue;
      n++; longest = Math.max(longest, r.msg.length);
      clean(r.msg);
      assert.ok(!maths(r.msg).includes(right), `gives away: ${r.msg}`);
      if (r.kind === "sign") {
        assert.ok(same(`-(${tile.v})`, prod), tile.v);
        assert.ok(it.terms[i].c > 0 ? it.prods[i].c < 0 : it.prods[i].c > 0, it.expr);
        // a plus is named only where one is shown: term 1 never shows a plus
        if (it.terms[i].c > 0) assert.ok(r.msg.includes(i === 0 ? "אין מינוס" : "יש פלוס"), r.msg);
      }
      if (r.kind === "plain") assert.equal(tile.v, tt);
      if (r.kind === "flip") assert.ok(same(`-(${tile.v})`, tt), tile.v);
    }
  });
  assert.ok(n === 3 * N * 2 * 3, `messages ${n}`);
  assert.ok(longest <= 91, `longest ${longest}`);
});

test("texts are clean and true", () => {
  for (const items of Object.values(all)) for (const it of items) for (const s of [it.ask, ...it.prompt, ...it.lines, ...it.steps]) clean(s);
  clean(FIN);
  const it = build("D1", -3, { c: 1, x: true }, { c: -4, x: false }, null);
  assert.equal(it.aria, "פותחים את הסוגריים: מינוס 3 כפול (x מינוס 4)");
  assert.deepEqual(it.slots, ["-3x", "+ 12"]);
  assert.equal(pick(it, 1, { v: "-4", kind: "plain" }).msg, "[[-3]] כופל כל אחד מהאיברים שבתוך הסוגריים, גם את [[-4]]: כפלו את [[-3]] ב-[[(-4)]].");
  assert.equal(pick(it, 0, { v: "3x", kind: "sign" }).msg, "כפל במספר שלילי הופך את הסימן: לפני [[x]] אין מינוס, ולכן למכפלה יש סימן מינוס.");
  const d2 = build("D2", -2, { c: 3, x: true }, { c: 5, x: false }, null);
  assert.equal(pick(d2, 1, { v: "10", kind: "sign" }).msg, "כפל במספר שלילי הופך את הסימן: לפני [[5]] יש פלוס, ולכן למכפלה יש סימן מינוס.");
  assert.equal(build("D3", -4, { c: 6, x: false }, { c: -1, x: true }, null).steps[2], "התשובה: [[-4(6 - x) = -24 + 4x]]");
});

test("deck: −3(x − 4) first, family shares, never twice in a row, right tile place fair", () => {
  const D = negDeck(seeded(11)); const first = D();
  assert.equal(first.expr, "-3(x - 4)"); assert.equal(first.answer, "-3x + 12");
  const fams = { D1: 0, D2: 0, D3: 0 }, place = [0, 0, 0, 0]; let prev = first; const M = 21000;
  for (let i = 0; i < M; i++) {
    const it = D(); fams[it.fam]++;
    assert.notEqual(it.expr, prev.expr); prev = it;
    for (const ts of it.tiles) place[ts.findIndex((t) => t.kind === "ok")]++;
  }
  assert.ok(Math.abs(fams.D1 / M - 3 / 7) < 0.02 && Math.abs(fams.D2 / M - 2 / 7) < 0.02, JSON.stringify(fams));
  for (const p of place) assert.ok(Math.abs(p / (2 * M) - 0.25) < 0.015, JSON.stringify(place));
});
