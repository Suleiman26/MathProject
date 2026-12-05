// node --test src/topics/triangles/eq-tool.test.mjs   (board #135 / #136)
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAngleEquation, equationTerms } from './eq-tool.js';

const leg = { answer: 40, given: 50 };   // base angle 50° → angle between height and leg = 40°
const half = { answer: 62, given: 28 };  // half the apex angle 28° → base angle 62°

test('correct equations are accepted in any equivalent form', () => {
  for (const s of ['x+50+90=180', 'x + 50 = 90', '180 = 90 + 50 + x', '90-x=50', '2x+2*50=180', '2x+100=180',
    '2(x+50)=180', 'x+50°+90°=180°', '50+x+90=180']) {
    assert.equal(checkAngleEquation(s, leg).ok, true, s);
  }
  for (const s of ['x+28+90=180', '2x+56=180', 'x+28=90', '90=28+x']) assert.equal(checkAngleEquation(s, half).ok, true, s);
});

test('the bare answer, identities and wrong equations are rejected', () => {
  for (const s of ['x=40', '40=x', 'x=90-50', '(x)=180-140']) {
    const r = checkAngleEquation(s, leg); assert.equal(r.ok, false, s); assert.equal(r.format, true, s);
  }
  assert.match(checkAngleEquation('x+50=x+50', leg).msg, /לכל x/);
  assert.equal(checkAngleEquation('x+50+90=360', leg).ok, false);
  assert.equal(checkAngleEquation('x+50=180', leg).ok, false);
  assert.equal(checkAngleEquation('x*x=1600', leg).ok, false);
  assert.match(checkAngleEquation('x+20=60', leg).msg, /50°/); // right root but the given is not used
  assert.equal(checkAngleEquation('40+50+90=180', leg).ok, false);
  assert.equal(checkAngleEquation('x+50+90', leg).ok, false);
  assert.equal(checkAngleEquation('x+50=90=x+50', leg).ok, false);
  assert.equal(checkAngleEquation('y+50=90', leg).ok, false);
});

test('the solver starts from the student\'s own terms', () => {
  assert.deepEqual(equationTerms('x+50+90=180'), { left: [{ type: 'x', num: 1 }, { type: 'const', num: 50 }, { type: 'const', num: 90 }], right: [{ type: 'const', num: 180 }] });
  assert.deepEqual(equationTerms('180 = 2x + 100'), { left: [{ type: 'const', num: 180 }], right: [{ type: 'x', num: 2 }, { type: 'const', num: 100 }] });
  assert.deepEqual(equationTerms('90-x=50'), { left: [{ type: 'const', num: 90 }, { type: 'x', num: -1 }], right: [{ type: 'const', num: 50 }] });
  assert.deepEqual(equationTerms('2(x+50)=180'), { left: [{ type: 'x', num: 2 }, { type: 'const', num: 100 }], right: [{ type: 'const', num: 180 }] });
  assert.deepEqual(equationTerms('x+50°=90°'), { left: [{ type: 'x', num: 1 }, { type: 'const', num: 50 }], right: [{ type: 'const', num: 90 }] });
  assert.equal(equationTerms('x/2+25=45'), null); // not whole numbers → the page uses its standard equation
});
