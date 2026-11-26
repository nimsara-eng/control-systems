/* Run with:  node tests/cmath.test.js
 * Checks the maths engine against textbook results used in the lessons. */
'use strict';
const assert = require('assert');
const M = require('../assets/js/lib/cmath.js');

let passed = 0;
const close = (a, b, tol, msg) => {
  tol = tol === undefined ? 1e-6 : tol;
  assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
};
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ' + name); }
  catch (e) { console.error('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; }
}

test('parser: products, powers, implicit multiplication', () => {
  assert.deepStrictEqual(M.parsePoly('(s+1)(s+2)'), [1, 3, 2]);
  assert.deepStrictEqual(M.parsePoly('s^2+2s+5'), [1, 2, 5]);
  assert.deepStrictEqual(M.parsePoly('1 3 2'), [1, 3, 2]);
  assert.deepStrictEqual(M.parsePoly('10'), [10]);
  assert.deepStrictEqual(M.parsePoly('s(s+1)(s+2)'), [1, 3, 2, 0]);
  assert.deepStrictEqual(M.parsePoly('2(s+3)^2'), [2, 12, 18]);
  assert.deepStrictEqual(M.parsePoly('-s+4'), [-1, 4]);
});

test('roots of cubic and quartic', () => {
  const r = M.roots([1, 6, 11, 6]).map((z) => z.re).sort((a, b) => a - b);
  close(r[0], -3); close(r[1], -2); close(r[2], -1);
  const q = M.roots(M.parsePoly('(s^2+2s+5)(s+4)(s+0.5)'));
  const cx = q.filter((z) => Math.abs(z.im) > 1e-6);
  assert.strictEqual(cx.length, 2);
  close(cx[0].re, -1); close(Math.abs(cx[0].im), 2);
});

test('Routh: s^3+3s^2+2s+6 has a zero row (poles at ±j√2)', () => {
  const r = M.routh([1, 3, 2, 6]);
  assert.strictEqual(r.changes, 0);
  assert.ok(r.notes.some((n) => n.kind === 'zero-row'));
  assert.deepStrictEqual(r.auxPoly, [3, 0, 6]);
});

test('Routh: s^4+s^3+2s^2+2s+3 has epsilon case, 2 RHP poles', () => {
  const r = M.routh([1, 1, 2, 2, 3]);
  assert.ok(r.epsUsed);
  assert.strictEqual(r.changes, 2);
});

test('Routh: s^5+2s^4+3s^3+6s^2+5s+3 -> 2 RHP poles (Nise 6.2)', () => {
  const r = M.routh([1, 2, 3, 6, 5, 3]);
  assert.strictEqual(r.changes, 2);
});

test('stable K range for K/(s(s+1)(s+2)): 0<K<6', () => {
  const f = ['1', '3', '2', 'K'].map(M.compileK);
  const rg = M.stableKRanges(f);
  assert.strictEqual(rg.length, 1);
  close(rg[0][0], 0, 1e-4, 'lower'); close(rg[0][1], 6, 1e-4, 'upper');
});

test('ultimate gain of 1/(s(s+1)(s+2)): Kcr=6, w=√2', () => {
  const u = M.ultimateGain(M.tf([1], [1, 3, 2, 0]));
  close(u.Kcr, 6, 1e-5, 'Kcr'); close(u.wcr, Math.SQRT2, 1e-5, 'wcr');
});

test('root locus features of K/(s(s+1)(s+2))', () => {
  const f = M.locusFeatures([1], [1, 3, 2, 0]);
  close(f.asym.centroid, -1, 1e-9, 'centroid');
  assert.deepStrictEqual(f.asym.angles, [60, 180, 300]);
  const b = f.breakaway.find((x) => x.kind === 'real');
  close(b.s.re, -0.42265, 1e-4, 'breakaway');
  close(b.K, 0.3849, 1e-3, 'K at breakaway');
  assert.ok(f.crossings.some((c) => Math.abs(c.w - Math.SQRT2) < 1e-5 && Math.abs(c.K - 6) < 1e-4));
});

test('zeta = 0.5 line meets K/(s(s+1)(s+2)) at K≈1.04', () => {
  const h = M.locusZeta([1], [1, 3, 2, 0], 0.5);
  assert.ok(h.length >= 1);
  close(h[0].s.re, -0.3337, 2e-3, 're'); close(h[0].K, 1.0383, 2e-3, 'K');
});

test('angle of departure: K(s+2)/(s^2+2s+2) style', () => {
  // poles -1±j, zero -2: departure = 180 - 90 + 45 = 135
  const f = M.locusFeatures([1, 2], [1, 2, 2]);
  close(f.departure[0].angle, 135, 1e-6, 'departure');
});

test('second-order formulas', () => {
  close(M.so.overshoot(0.5), 16.303, 1e-3, '%OS');
  close(M.so.zetaFromOS(16.303), 0.5, 1e-4, 'zeta');
  close(M.so.pmExact(0.5), 51.83, 1e-3, 'PM');
});

test('step response of wn^2/(s^2+2ζwn s+wn^2) matches formulas', () => {
  const z = 0.4, wn = 3;
  const g = M.tf([wn * wn], [1, 2 * z * wn, wn * wn]);
  const { t, y } = M.simulate(g, { tEnd: 8, n: 4000 });
  const info = M.stepInfo(t, y, 1);
  close(info.overshoot, M.so.overshoot(z), 2e-3, '%OS');
  close(info.tp, M.so.tp(z, wn), 3e-3, 'Tp');
});

test('state space round trip', () => {
  const g = M.tf([2, 3], [1, 4, 5, 6]);
  const ss = M.tf2ss(g);
  const back = M.ss2tf(ss.A, ss.B, ss.C, [[ss.D]].length ? ss.D : 0);
  back.num.forEach((c, i) => close(c, [2, 3][i], 1e-9, 'num'));
  back.den.forEach((c, i) => close(c, [1, 4, 5, 6][i], 1e-9, 'den'));
});

test('ss2tf of A=[[0,1],[-2,-3]], B=[0;1], C=[1 0]', () => {
  const g = M.ss2tf([[0, 1], [-2, -3]], [[0], [1]], [[1, 0]], 0);
  assert.deepStrictEqual(M.ptrim(g.num).map((x) => +x.toFixed(9)), [1]);
  assert.deepStrictEqual(g.den, [1, 3, 2]);
});

test('error constants', () => {
  const e = M.errorConstants(M.tf([10], [1, 1, 0])); // 10/(s(s+1))
  assert.strictEqual(e.type, 1); close(e.Kv, 10); assert.strictEqual(e.Kp, Infinity);
  close(e.essRamp, 0.1);
  const e0 = M.errorConstants(M.tf([5], [1, 3, 2]));
  assert.strictEqual(e0.type, 0); close(e0.Kp, 2.5); close(e0.essStep, 1 / 3.5);
});

test('margins of 40/(s(s+2)) (Ogata lead example)', () => {
  const m = M.margins(M.tf([40], [1, 2, 0]));
  close(m.pm, 17.96, 2e-3, 'PM'); close(m.wgc, 6.168, 2e-3, 'wgc');
  assert.strictEqual(m.gm, Infinity);
});

test('Bode lead design for 4/(s(s+2)), Kv=20, PM 50°', () => {
  const d = M.designLeadBode(M.tf([4], [1, 2, 0]), 20, 50, 5);
  close(d.K, 10, 1e-9, 'K');
  // PM before = 17.96°, so phi_m = 50 - 17.96 + 5 = 37.04° (Ogata rounds PM to 17° and gets 0.24)
  close(d.alpha, 0.2482, 2e-3, 'alpha');
  close(d.wm, 8.85, 0.01, 'wm');
  assert.ok(d.m1.pm >= 49, 'PM after = ' + d.m1.pm);
});

test('Bode lag design for 1/(s(s+1)(0.5s+1)), Kv=5, PM 40°', () => {
  const d = M.designLagBode(M.tf([1], M.parsePoly('s(s+1)(0.5s+1)')), 5, 40, 12);
  close(d.K, 5, 1e-9, 'K');
  close(d.wgcNew, 0.49, 0.06, 'new wgc');
  assert.ok(d.m1.pm >= 38, 'PM after ' + d.m1.pm);
});

test('RL lead (bisector) for 10/(s(s+1)), ζ=0.5, wn=3 (Ogata)', () => {
  const sd = M.C(-1.5, 3 * Math.sqrt(0.75));
  const d = M.designLeadRL(M.tf([10], [1, 1, 0]), sd, 'bisector');
  close(d.phi, 40.89, 1e-3, 'deficiency');
  // Ogata prints zero -1.9432 (rounding); the exact construction gives -1.9373
  close(d.zc, 1.9373, 1e-3, 'zero'); close(d.pc, 4.6458, 1e-3, 'pole');
  close(d.K, 1.2292, 1e-3, 'Kc');
  close(M.norm180(d.angCheck), 180, 1e-6, 'angle condition');
});

test('PID TF and ZN rules', () => {
  const c = M.pidTf(2, 3, 1);
  assert.deepStrictEqual(c.num, [1, 2, 3]); assert.deepStrictEqual(c.den, [1, 0]);
  const z = M.zn.ultimate(6, Math.PI * Math.SQRT2);
  close(z.PID.Kp, 3.6); close(z.PID.Ti, Math.PI * Math.SQRT2 / 2); close(z.PID.Td, Math.PI * Math.SQRT2 / 8);
});

test('feedback algebra', () => {
  const T = M.tfFeedback(M.tf([10], [1, 1, 0]), M.tf([1], [1]));
  assert.deepStrictEqual(T.den, [1, 1, 10]);
  const T2 = M.tfFeedback(M.tf([1], [1, 1]), M.tf([2], [1, 3]));
  assert.deepStrictEqual(T2.num, [1, 3]); assert.deepStrictEqual(T2.den, [1, 4, 5]);
});

test('root locus branches end near zeros/asymptotes', () => {
  const rl = M.rootLocus([1, 3], [1, 3, 2, 0]);
  assert.strictEqual(rl.branches.length, 3);
  const ends = rl.branches.map((b) => b[b.length - 1]);
  assert.ok(ends.some((e) => Math.hypot(e.re + 3, e.im) < 0.2), 'one branch reaches zero at -3');
});

console.log(`\n${passed} tests passed${process.exitCode ? ', some FAILED' : ''}.`);
