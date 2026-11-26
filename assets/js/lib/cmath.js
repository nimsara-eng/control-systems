/* Control-systems maths engine.
 * Polynomials are arrays of real coefficients, highest power first (MATLAB style):
 *   [1, 3, 2]  ->  s^2 + 3s + 2
 * Complex numbers are {re, im}.
 * Works in the browser (window.CSD.M) and in Node (module.exports) for tests. */
(function (root) {
  'use strict';
  const M = {};

  /* ---------- complex ---------- */
  const C = (re, im) => ({ re, im: im || 0 });
  const cadd = (a, b) => C(a.re + b.re, a.im + b.im);
  const csub = (a, b) => C(a.re - b.re, a.im - b.im);
  const cmul = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  const cdiv = (a, b) => {
    const d = b.re * b.re + b.im * b.im;
    return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
  };
  const cabs = (a) => Math.hypot(a.re, a.im);
  const carg = (a) => Math.atan2(a.im, a.re);
  Object.assign(M, { C, cadd, csub, cmul, cdiv, cabs, carg });

  const EPS = 1e-12;
  const deg = (r) => (r * 180) / Math.PI;
  const rad = (d) => (d * Math.PI) / 180;
  M.deg = deg; M.rad = rad;

  /* ---------- number formatting ---------- */
  M.fmt = function (x, sig) {
    sig = sig || 4;
    if (x === Infinity) return '∞';
    if (x === -Infinity) return '−∞';
    if (x === undefined || x === null || Number.isNaN(x)) return '—';
    if (Math.abs(x) < 1e-10) return '0';
    const a = Math.abs(x);
    let s;
    if (a >= 1e5 || a < 1e-3) s = x.toExponential(sig - 1).replace('e+', 'e');
    else s = String(parseFloat(x.toPrecision(sig)));
    return s.replace('-', '−');
  };
  M.fmtC = function (z, sig) {
    if (Math.abs(z.im) < 1e-9 * Math.max(1, Math.abs(z.re))) return M.fmt(z.re, sig);
    const re = Math.abs(z.re) < 1e-9 * Math.abs(z.im) ? '' : M.fmt(z.re, sig);
    const sign = z.im < 0 ? ' − ' : re ? ' + ' : '';
    const im = M.fmt(Math.abs(z.im), sig);
    return (re + sign + (re || z.im >= 0 ? '' : '−') + 'j' + im).replace(/^ \+ /, '');
  };

  /* ---------- polynomials ---------- */
  M.ptrim = function (p) {
    let i = 0;
    while (i < p.length - 1 && Math.abs(p[i]) < EPS) i++;
    return p.slice(i);
  };
  M.padd = function (a, b) {
    const n = Math.max(a.length, b.length), r = new Array(n).fill(0);
    for (let i = 0; i < a.length; i++) r[n - a.length + i] += a[i];
    for (let i = 0; i < b.length; i++) r[n - b.length + i] += b[i];
    return M.ptrim(r);
  };
  M.pscale = (a, k) => a.map((x) => x * k);
  M.psub = (a, b) => M.padd(a, M.pscale(b, -1));
  M.pmul = function (a, b) {
    const r = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) r[i + j] += a[i] * b[j];
    return M.ptrim(r);
  };
  M.ppow = function (a, n) { let r = [1]; for (let i = 0; i < n; i++) r = M.pmul(r, a); return r; };
  M.pder = function (a) {
    const n = a.length - 1;
    if (n <= 0) return [0];
    return a.slice(0, n).map((c, i) => c * (n - i));
  };
  M.pdeg = (a) => M.ptrim(a).length - 1;
  M.pval = function (p, x) { let r = 0; for (const c of p) r = r * x + c; return r; };
  M.pvalC = function (p, z) {
    let r = C(0, 0);
    for (const c of p) r = cadd(cmul(r, z), C(c, 0));
    return r;
  };
  M.isZeroPoly = (p) => M.ptrim(p).every((c) => Math.abs(c) < EPS);

  /* roots by Aberth–Ehrlich iteration, then cleanup of conjugate pairs */
  M.roots = function (pIn) {
    let p = M.ptrim(pIn.slice());
    if (p.length <= 1) return [];
    const out = [];
    // strip zero roots exactly
    while (p.length > 1 && Math.abs(p[p.length - 1]) < EPS * Math.max(1, Math.abs(p[0]))) {
      out.push(C(0, 0));
      p = p.slice(0, -1);
    }
    const n = p.length - 1;
    if (n === 0) return out;
    const a = p.map((c) => c / p[0]);
    if (n === 1) { out.push(C(-a[1], 0)); return out; }
    if (n === 2) {
      const b = a[1], c = a[2], d = b * b - 4 * c;
      if (d >= 0) {
        const q = -0.5 * (b + Math.sign(b || 1) * Math.sqrt(d));
        out.push(C(q, 0), C(Math.abs(q) > EPS ? c / q : -b - q, 0));
      } else {
        out.push(C(-b / 2, Math.sqrt(-d) / 2), C(-b / 2, -Math.sqrt(-d) / 2));
      }
      return out;
    }
    // Cauchy-style radius for initial guesses
    let R = 0;
    for (let i = 1; i <= n; i++) R = Math.max(R, Math.pow(Math.abs(a[i]), 1 / i));
    R = Math.max(R, 1e-3);
    let z = [];
    for (let k = 0; k < n; k++) {
      const th = (2 * Math.PI * k) / n + 0.4;
      z.push(C(R * Math.cos(th), R * Math.sin(th)));
    }
    const da = M.pder(a);
    for (let it = 0; it < 500; it++) {
      let maxStep = 0;
      for (let k = 0; k < n; k++) {
        const pv = M.pvalC(a, z[k]);
        const dv = M.pvalC(da, z[k]);
        if (cabs(pv) === 0) continue;
        const ratio = cdiv(pv, dv);
        let sum = C(0, 0);
        for (let j = 0; j < n; j++) if (j !== k) {
          const diff = csub(z[k], z[j]);
          if (cabs(diff) > 0) sum = cadd(sum, cdiv(C(1, 0), diff));
        }
        const denom = csub(C(1, 0), cmul(ratio, sum));
        const w = cabs(denom) > 0 ? cdiv(ratio, denom) : ratio;
        z[k] = csub(z[k], w);
        maxStep = Math.max(maxStep, cabs(w) / Math.max(1, cabs(z[k])));
      }
      if (maxStep < 1e-14) break;
    }
    // polish with Newton on the original polynomial
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < 3; i++) {
        const pv = M.pvalC(a, z[k]), dv = M.pvalC(da, z[k]);
        if (cabs(dv) < 1e-300) break;
        z[k] = csub(z[k], cdiv(pv, dv));
      }
    }
    // clean tiny imaginary parts and enforce conjugate symmetry
    const scale = Math.max(1, R);
    z = z.map((r) => (Math.abs(r.im) < 1e-7 * scale ? C(r.re, 0) : r));
    const used = new Array(n).fill(false), res = [];
    for (let k = 0; k < n; k++) {
      if (used[k]) continue;
      used[k] = true;
      if (z[k].im === 0) { res.push(z[k]); continue; }
      let best = -1, bd = Infinity;
      for (let j = 0; j < n; j++) if (!used[j]) {
        const d = Math.hypot(z[j].re - z[k].re, z[j].im + z[k].im);
        if (d < bd) { bd = d; best = j; }
      }
      if (best >= 0 && bd < 1e-4 * scale + 1e-6) {
        used[best] = true;
        const re = (z[k].re + z[best].re) / 2, im = Math.abs(z[k].im - z[best].im) / 2;
        res.push(C(re, im), C(re, -im));
      } else res.push(z[k]);
    }
    return out.concat(res).sort((u, v) => v.re - u.re || v.im - u.im);
  };

  M.polyFromRoots = function (rs) {
    let p = [1];
    const used = new Array(rs.length).fill(false);
    for (let i = 0; i < rs.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      const r = rs[i];
      if (Math.abs(r.im) < 1e-12) { p = M.pmul(p, [1, -r.re]); continue; }
      for (let j = i + 1; j < rs.length; j++) {
        if (!used[j] && Math.abs(rs[j].re - r.re) < 1e-9 && Math.abs(rs[j].im + r.im) < 1e-9) { used[j] = true; break; }
      }
      p = M.pmul(p, [1, -2 * r.re, r.re * r.re + r.im * r.im]);
    }
    return p;
  };

  /* ---------- expression parser: "(s+1)(s^2+2s+5)" -> [1,3,7,5] ---------- */
  M.parsePoly = function (str, varName) {
    varName = varName || 's';
    const src = String(str).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/×|·/g, '*').replace(/\*\*/g, '^');
    if (!src) throw new Error('Empty expression');
    // plain list of numbers like "1 3 2" or "1,3,2" or "[1 3 2]"
    const listTry = String(str).trim().replace(/^\[|\]$/g, '');
    if (/^[-+0-9.eE,\s]+$/.test(listTry) && /[,\s]/.test(listTry.trim())) {
      const nums = listTry.split(/[,\s]+/).filter(Boolean).map(Number);
      if (nums.every((x) => Number.isFinite(x))) return M.ptrim(nums);
    }
    let i = 0;
    const peek = () => src[i];
    const err = (m) => { throw new Error(m + ' at position ' + (i + 1)); };
    function parseNumber() {
      const m = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(src.slice(i));
      if (!m) err('Number expected');
      i += m[0].length;
      return [parseFloat(m[0])];
    }
    function parsePrimary() {
      const c = peek();
      if (c === '(') { i++; const v = parseSum(); if (peek() !== ')') err('Missing )'); i++; return v; }
      if (c === varName) { i++; return [1, 0]; }
      if (c !== undefined && /[0-9.]/.test(c)) return parseNumber();
      err('Unexpected "' + (c === undefined ? 'end' : c) + '"');
    }
    function parsePower() {
      let base = parsePrimary();
      while (peek() === '^') {
        i++;
        const m = /^\d+/.exec(src.slice(i));
        if (!m) err('Whole-number power expected');
        i += m[0].length;
        base = M.ppow(base, parseInt(m[0], 10));
      }
      return base;
    }
    function parseProduct() {
      let v = parsePower();
      for (;;) {
        const c = peek();
        if (c === '*') { i++; v = M.pmul(v, parsePower()); }
        else if (c === '/') {
          i++;
          const d = parsePower();
          if (d.length !== 1 || d[0] === 0) err('Only division by a number is allowed');
          v = M.pscale(v, 1 / d[0]);
        } else if (c === '(' || c === varName || (c !== undefined && /[0-9.]/.test(c))) v = M.pmul(v, parsePower());
        else break;
      }
      return v;
    }
    function parseUnary() {
      if (peek() === '-') { i++; return M.pscale(parseUnary(), -1); }
      if (peek() === '+') { i++; return parseUnary(); }
      return parseProduct();
    }
    function parseSum() {
      let v = parseUnary();
      for (;;) {
        const c = peek();
        if (c === '+') { i++; v = M.padd(v, parseUnaryTerm()); }
        else if (c === '-') { i++; v = M.psub(v, parseUnaryTerm()); }
        else break;
      }
      return v;
    }
    function parseUnaryTerm() { return parseProduct(); }
    const v = parseSum();
    if (i < src.length) err('Unexpected "' + src[i] + '"');
    return M.ptrim(v);
  };

  /* polynomial -> LaTeX */
  M.polyTex = function (p, v) {
    v = v || 's';
    p = M.ptrim(p);
    const n = p.length - 1;
    let s = '';
    p.forEach((c, i) => {
      const k = n - i;
      if (Math.abs(c) < 1e-12) return;
      const a = Math.abs(c);
      let cs = M.fmt(a, 4).replace('−', '-');
      if (/e/.test(cs)) { const [m, e] = cs.split('e'); cs = m + '\\times10^{' + Number(e) + '}'; }
      if (a === 1 && k > 0) cs = '';
      const term = cs + (k === 0 ? '' : k === 1 ? v : v + '^{' + k + '}');
      if (!s) s = (c < 0 ? '-' : '') + term;
      else s += (c < 0 ? ' - ' : ' + ') + term;
    });
    return s || '0';
  };
  M.polyText = (p, v) => M.polyTex(p, v).replace(/\^\{(\d+)\}/g, '^$1').replace(/\\times10\^\{(-?\d+)\}/g, 'e$1');

  /* ---------- transfer functions ---------- */
  M.tf = (num, den) => ({ num: M.ptrim(num), den: M.ptrim(den) });
  M.tfSeries = (a, b) => M.tf(M.pmul(a.num, b.num), M.pmul(a.den, b.den));
  M.tfParallel = (a, b) => M.tf(M.padd(M.pmul(a.num, b.den), M.pmul(b.num, a.den)), M.pmul(a.den, b.den));
  /* negative feedback: G/(1+GH) */
  M.tfFeedback = function (g, h, sign) {
    h = h || M.tf([1], [1]);
    sign = sign === undefined ? -1 : sign;
    const num = M.pmul(g.num, h.den);
    const den = M.padd(M.pmul(g.den, h.den), M.pscale(M.pmul(g.num, h.num), -sign));
    return M.tf(num, den);
  };
  M.tfEval = (g, z) => cdiv(M.pvalC(g.num, z), M.pvalC(g.den, z));
  M.dcGain = function (g) {
    const n = M.pval(g.num, 0), d = M.pval(g.den, 0);
    if (Math.abs(d) < EPS) return n === 0 ? NaN : Infinity;
    return n / d;
  };
  M.poles = (g) => M.roots(g.den);
  M.zeros = (g) => M.roots(g.num);

  /* cancel common roots (approximately) */
  M.minreal = function (g, tol) {
    tol = tol || 1e-6;
    const z = M.zeros(g), p = M.poles(g);
    const kz = M.ptrim(g.num)[0], kp = M.ptrim(g.den)[0];
    const zz = [], pp = p.slice();
    for (const r of z) {
      const idx = pp.findIndex((q) => Math.hypot(q.re - r.re, q.im - r.im) < tol * Math.max(1, cabs(r)));
      if (idx >= 0) pp.splice(idx, 1); else zz.push(r);
    }
    return M.tf(M.pscale(M.polyFromRoots(zz), kz), M.pscale(M.polyFromRoots(pp), kp));
  };

  /* system type and static error constants for unity feedback with open loop g */
  M.errorConstants = function (g) {
    const num = M.ptrim(g.num), den = M.ptrim(g.den);
    let type = 0, d = den.slice();
    while (d.length > 1 && Math.abs(d[d.length - 1]) < EPS) { d = d.slice(0, -1); type++; }
    let nz = 0, nn = num.slice();
    while (nn.length > 1 && Math.abs(nn[nn.length - 1]) < EPS) { nn = nn.slice(0, -1); nz++; }
    const net = type - nz; // net integrators
    const k0 = nn[nn.length - 1] / d[d.length - 1]; // gain of s^net * G at s=0
    // lim s^pow G(s), with G ~ k0 / s^net near s = 0
    const L = (pow) => { const e = pow - net; return e < 0 ? Infinity : e > 0 ? 0 : k0; };
    const Kp = L(0), Kv = L(1), Ka = L(2);
    return {
      type: net, Kp, Kv, Ka,
      essStep: Kp === Infinity ? 0 : 1 / (1 + Kp),
      essRamp: Kv === Infinity ? 0 : Kv === 0 ? Infinity : 1 / Kv,
      essParabola: Ka === Infinity ? 0 : Ka === 0 ? Infinity : 1 / Ka,
    };
  };

  M.isStablePoly = function (den) {
    return M.roots(den).every((r) => r.re < -1e-9);
  };

  /* ---------- second-order formulas ---------- */
  M.so = {
    overshoot: (z) => (z >= 1 ? 0 : 100 * Math.exp((-z * Math.PI) / Math.sqrt(1 - z * z))),
    zetaFromOS: (os) => { const L = Math.log(os / 100); return -L / Math.sqrt(Math.PI * Math.PI + L * L); },
    tp: (z, wn) => Math.PI / (wn * Math.sqrt(1 - z * z)),
    ts2: (z, wn) => 4 / (z * wn),
    ts5: (z, wn) => 3 / (z * wn),
    trOgata: (z, wn) => (Math.PI - Math.acos(z)) / (wn * Math.sqrt(1 - z * z)),
    tr1090: (z, wn) => (1 - 0.4167 * z + 2.917 * z * z) / wn,
    pmExact: (z) => deg(Math.atan((2 * z) / Math.sqrt(Math.sqrt(1 + 4 * z ** 4) - 2 * z * z))),
    mr: (z) => (z < Math.SQRT1_2 ? 1 / (2 * z * Math.sqrt(1 - z * z)) : 1),
    wr: (z, wn) => (z < Math.SQRT1_2 ? wn * Math.sqrt(1 - 2 * z * z) : 0),
    bw: (z, wn) => wn * Math.sqrt(1 - 2 * z * z + Math.sqrt(4 * z ** 4 - 4 * z * z + 2)),
  };

  /* ---------- matrices (small, dense) ---------- */
  const zeros2 = (r, c) => Array.from({ length: r }, () => new Array(c).fill(0));
  const eye = (n) => { const I = zeros2(n, n); for (let i = 0; i < n; i++) I[i][i] = 1; return I; };
  const mmul = (A, B) => {
    const r = A.length, c = B[0].length, k = B.length, R = zeros2(r, c);
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) { let s = 0; for (let t = 0; t < k; t++) s += A[i][t] * B[t][j]; R[i][j] = s; }
    return R;
  };
  const madd = (A, B, kb) => A.map((row, i) => row.map((x, j) => x + (kb === undefined ? 1 : kb) * B[i][j]));
  const mscale = (A, k) => A.map((row) => row.map((x) => x * k));
  const mnorm1 = (A) => { let m = 0; for (let j = 0; j < A[0].length; j++) { let s = 0; for (let i = 0; i < A.length; i++) s += Math.abs(A[i][j]); m = Math.max(m, s); } return m; };
  M.mat = { zeros: zeros2, eye, mmul, madd, mscale };

  M.expm = function (A) {
    const n = A.length;
    const nrm = mnorm1(A);
    let s = Math.max(0, Math.ceil(Math.log2(nrm / 0.5)) + 1);
    if (!Number.isFinite(s)) s = 0;
    const As = mscale(A, 1 / Math.pow(2, s));
    let E = eye(n), term = eye(n);
    for (let k = 1; k <= 18; k++) {
      term = mscale(mmul(term, As), 1 / k);
      E = madd(E, term);
    }
    for (let i = 0; i < s; i++) E = mmul(E, E);
    return E;
  };

  /* Faddeev–LeVerrier: characteristic polynomial and adjugate coefficients */
  M.charPoly = function (A) {
    const n = A.length;
    let Mk = zeros2(n, n);
    const c = [1];
    const Ms = [];
    for (let k = 1; k <= n; k++) {
      const AM = mmul(A, Mk);
      Mk = madd(AM, mscale(eye(n), c[k - 1]));
      Ms.push(Mk);
      const AMk = mmul(A, Mk);
      let tr = 0; for (let i = 0; i < n; i++) tr += AMk[i][i];
      c.push(-tr / k);
    }
    return { coeffs: c, Ms };
  };
  /* G(s) = C (sI-A)^-1 B + D  for SISO */
  M.ss2tf = function (A, B, Cm, D) {
    const n = A.length;
    const { coeffs, Ms } = M.charPoly(A);
    // (sI-A)^-1 = (sum_{k=1..n} M_k s^{n-k}) / charpoly
    let num = new Array(n).fill(0);
    for (let k = 1; k <= n; k++) {
      const v = mmul(mmul(Cm, Ms[k - 1]), B)[0][0];
      num[k - 1] = v; // coefficient of s^{n-k}
    }
    num = M.padd(num, M.pscale(coeffs, D || 0));
    return M.tf(num, coeffs);
  };
  /* controllable canonical form (phase variables) */
  M.tf2ss = function (g) {
    let num = M.ptrim(g.num), den = M.ptrim(g.den);
    const a0 = den[0];
    den = den.map((x) => x / a0); num = num.map((x) => x / a0);
    const n = den.length - 1;
    if (num.length - 1 > n) throw new Error('Transfer function must be proper (deg num ≤ deg den).');
    const b = new Array(n + 1 - num.length).fill(0).concat(num); // length n+1
    const D = b[0];
    const A = zeros2(n, n), B = zeros2(n, 1), Cm = zeros2(1, n);
    for (let i = 0; i < n - 1; i++) A[i][i + 1] = 1;
    for (let j = 0; j < n; j++) A[n - 1][j] = -den[n - j];
    if (n > 0) B[n - 1][0] = 1;
    for (let j = 0; j < n; j++) Cm[0][j] = b[n - j] - den[n - j] * D;
    return { A, B, C: Cm, D };
  };

  /* ---------- time simulation (exact ZOH for step-like inputs) ---------- */
  M.suggestTend = function (den) {
    const ps = M.roots(den);
    if (!ps.length) return 5;
    let slow = Infinity, fastIm = 0, unstable = false;
    for (const p of ps) {
      if (p.re < -1e-9) slow = Math.min(slow, -p.re);
      else unstable = true;
      fastIm = Math.max(fastIm, Math.abs(p.im));
    }
    let T;
    if (slow === Infinity) T = 10;
    else T = 6 / slow;
    if (unstable) {
      const grow = Math.max(...ps.map((p) => p.re));
      T = grow > 1e-9 ? Math.min(T, 4 / grow) : Math.min(T, fastIm > 0 ? 6 * Math.PI / fastIm : T);
    }
    if (fastIm > 0) T = Math.max(T, 2.5 * (2 * Math.PI) / fastIm);
    return Math.min(Math.max(T, 1e-3), 1e4);
  };

  /* response of g to a unit step applied at t=0 (or ramp if input==='ramp') */
  M.simulate = function (g, opts) {
    opts = opts || {};
    const N = opts.n || 800;
    const T = opts.tEnd || M.suggestTend(g.den);
    const dt = T / N;
    const { A, B, C: Cm, D } = M.tf2ss(g);
    const n = A.length;
    const t = [], y = [];
    if (n === 0) {
      for (let k = 0; k <= N; k++) { t.push(k * dt); y.push(D * (opts.input === 'ramp' ? k * dt : 1)); }
      return { t, y };
    }
    // augmented exponential for ZOH (step) or FOH-ramp
    const big = zeros2(n + 2, n + 2);
    for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) big[i][j] = A[i][j] * dt; big[i][n] = B[i][0] * dt; }
    big[n][n + 1] = 1 * dt; // for ramp: u' = 1
    const E = M.expm(big);
    let x = new Array(n).fill(0);
    let u = opts.input === 'ramp' ? 0 : 1;
    const du = opts.input === 'ramp' ? 1 : 0;
    for (let k = 0; k <= N; k++) {
      let yk = D * u;
      for (let j = 0; j < n; j++) yk += Cm[0][j] * x[j];
      t.push(k * dt); y.push(yk);
      const xn = new Array(n).fill(0);
      for (let i = 0; i < n; i++) {
        let s = 0;
        for (let j = 0; j < n; j++) s += E[i][j] * x[j];
        s += E[i][n] * u + E[i][n + 1] * du;
        xn[i] = s;
      }
      x = xn;
      u += du * dt;
      if (!x.every(Number.isFinite)) break;
    }
    return { t, y };
  };
  M.impulse = function (g, opts) {
    // impulse of g = step of s*g (if proper)
    const sg = M.tf(M.pmul(g.num, [1, 0]), g.den);
    if (M.pdeg(sg.num) > M.pdeg(sg.den)) throw new Error('Impulse needs strictly proper G(s).');
    return M.simulate(sg, opts);
  };

  M.stepInfo = function (t, y, yss) {
    if (yss === undefined) yss = y[y.length - 1];
    const res = { yss, overshoot: 0, tp: NaN, tr: NaN, ts: NaN, peak: NaN };
    if (!Number.isFinite(yss) || Math.abs(yss) < 1e-12) return res;
    let imax = 0;
    for (let i = 1; i < y.length; i++) if (y[i] * Math.sign(yss) > y[imax] * Math.sign(yss)) imax = i;
    res.peak = y[imax];
    res.tp = t[imax];
    res.overshoot = Math.max(0, ((y[imax] - yss) / Math.abs(yss)) * 100);
    if (res.overshoot < 0.01) res.tp = NaN;
    const cross = (lev) => {
      for (let i = 1; i < y.length; i++) {
        const a = (y[i - 1] - lev * yss) * Math.sign(yss), b = (y[i] - lev * yss) * Math.sign(yss);
        if (a < 0 && b >= 0) return t[i - 1] + ((t[i] - t[i - 1]) * -a) / (b - a);
      }
      return NaN;
    };
    res.tr = cross(0.9) - cross(0.1);
    const band = 0.02 * Math.abs(yss);
    let last = -1;
    for (let i = y.length - 1; i >= 0; i--) if (Math.abs(y[i] - yss) > band) { last = i; break; }
    if (last === y.length - 1) res.ts = NaN;
    else if (last < 0) res.ts = 0;
    else res.ts = t[last + 1];
    return res;
  };

  /* ---------- Routh–Hurwitz ---------- */
  /* coefficients highest power first. Returns rows (arrays), notes, sign changes. */
  M.routh = function (coeffsIn, eps) {
    eps = eps || 1e-6;
    const a = M.ptrim(coeffsIn.slice());
    const n = a.length - 1;
    const width = Math.floor(n / 2) + 1;
    const rows = [];
    const notes = [];
    const r0 = [], r1 = [];
    for (let i = 0; i <= n; i += 2) r0.push(a[i]);
    for (let i = 1; i <= n; i += 2) r1.push(a[i]);
    while (r0.length < width) r0.push(0);
    while (r1.length < width) r1.push(0);
    rows.push({ power: n, vals: r0 });
    if (n >= 1) rows.push({ power: n - 1, vals: r1 });
    let epsUsed = false, auxPoly = null;
    const isZeroRow = (r) => r.every((v) => Math.abs(v) < 1e-10);
    if (n >= 1 && isZeroRow(r1)) {
      // whole s^{n-1} row zero: aux polynomial from row s^n
      const aux = [];
      for (let k = 0; k < width; k++) { aux.push(r0[k]); if (n - 2 * k - 1 >= 0) aux.push(0); }
      auxPoly = M.ptrim(aux.slice(0, n + 1));
      const d = M.pder(auxPoly);
      const nr = [];
      for (let i = 0; i < d.length; i += 2) nr.push(d[i]);
      while (nr.length < width) nr.push(0);
      rows[1] = { power: n - 1, vals: nr, aux: true };
      notes.push({ kind: 'zero-row', power: n - 1, auxPower: n, aux: auxPoly });
    }
    for (let p = n - 2; p >= 0; p--) {
      const A = rows[rows.length - 2].vals, B = rows[rows.length - 1].vals.slice();
      if (Math.abs(B[0]) < 1e-10) {
        if (!isZeroRow(B)) {
          B[0] = eps; epsUsed = true;
          rows[rows.length - 1].vals = B;
          rows[rows.length - 1].eps = true;
          notes.push({ kind: 'epsilon', power: p + 1 });
        }
      }
      const r = new Array(width).fill(0);
      for (let k = 0; k < width - 1; k++) r[k] = (B[0] * A[k + 1] - A[0] * B[k + 1]) / B[0];
      if (isZeroRow(r) && p >= 1) {
        // row of zeros: auxiliary polynomial from previous row (power p+1)
        const pw = p + 1;
        const aux = [];
        for (let k = 0; k < width; k++) {
          const power = pw - 2 * k;
          if (power < 0) break;
          aux.push(B[k]);
          if (power - 1 >= 0) aux.push(0);
        }
        auxPoly = M.ptrim(aux.slice(0, pw + 1));
        const d = M.pder(auxPoly);
        const nr = new Array(width).fill(0);
        for (let i = 0, k = 0; i < d.length; i += 2, k++) nr[k] = d[i];
        rows.push({ power: p, vals: nr, aux: true });
        notes.push({ kind: 'zero-row', power: p, auxPower: pw, aux: auxPoly });
      } else rows.push({ power: p, vals: r });
    }
    const first = rows.map((r) => r.vals[0]);
    let changes = 0;
    for (let i = 1; i < first.length; i++) {
      if (Math.sign(first[i]) !== Math.sign(first[i - 1]) && first[i] !== 0 && first[i - 1] !== 0) changes++;
    }
    return { rows, first, changes, epsUsed, auxPoly, notes, n };
  };

  /* ---------- tiny expression evaluator in K, for Routh K-range ---------- */
  M.compileK = function (expr) {
    const src = String(expr).replace(/\s+/g, '').replace(/[−–]/g, '-');
    if (!/^[-+*/().0-9eEK]*$/.test(src) || !src) throw new Error('Use numbers, K, + − * / ( ) only: "' + expr + '"');
    let i = 0;
    const peek = () => src[i];
    function prim() {
      const c = peek();
      if (c === '(') { i++; const v = sum(); if (peek() !== ')') throw new Error('Missing ) in ' + expr); i++; return v; }
      if (c === 'K') { i++; return (k) => k; }
      const m = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(src.slice(i));
      if (!m) throw new Error('Cannot read "' + expr + '"');
      i += m[0].length;
      const v = parseFloat(m[0]);
      return () => v;
    }
    function prod() {
      let f = un();
      for (;;) {
        const c = peek();
        if (c === '*') { i++; const g = un(), h = f; f = (k) => h(k) * g(k); }
        else if (c === '/') { i++; const g = un(), h = f; f = (k) => h(k) / g(k); }
        else if (c === 'K' || c === '(') { const g = un(), h = f; f = (k) => h(k) * g(k); }
        else break;
      }
      return f;
    }
    function un() {
      if (peek() === '-') { i++; const g = un(); return (k) => -g(k); }
      if (peek() === '+') { i++; return un(); }
      return prim();
    }
    function sum() {
      let f = prod();
      for (;;) {
        const c = peek();
        if (c === '+') { i++; const g = prod(), h = f; f = (k) => h(k) + g(k); }
        else if (c === '-') { i++; const g = prod(), h = f; f = (k) => h(k) - g(k); }
        else break;
      }
      return f;
    }
    const f = sum();
    if (i < src.length) throw new Error('Cannot read "' + expr + '"');
    return f;
  };

  /* stable K ranges for polynomial whose coefficients are functions of K */
  M.stableKRanges = function (coefFns, kmin, kmax) {
    kmin = kmin === undefined ? -1e4 : kmin;
    kmax = kmax === undefined ? 1e4 : kmax;
    const stable = (k) => {
      const c = coefFns.map((f) => f(k));
      if (!c.every(Number.isFinite) || Math.abs(c[0]) < 1e-14) return false;
      if (c.length === 1) return false;
      return M.roots(c).every((r) => r.re < -1e-10);
    };
    // grid: symmetric log-ish
    const grid = [0];
    for (let e = -4; e <= Math.log10(Math.max(Math.abs(kmin), kmax)) + 1e-9; e += 0.01) {
      const v = Math.pow(10, e);
      if (v <= kmax) grid.push(v);
      if (-v >= kmin) grid.push(-v);
    }
    grid.sort((u, v) => u - v);
    const st = grid.map(stable);
    const ranges = [];
    let start = null;
    const refine = (lo, hi, sLo) => {
      for (let it = 0; it < 60; it++) {
        const mid = (lo + hi) / 2;
        if (stable(mid) === sLo) lo = mid; else hi = mid;
      }
      return (lo + hi) / 2;
    };
    for (let i = 0; i < grid.length; i++) {
      if (st[i] && start === null) start = i === 0 ? -Infinity : refine(grid[i - 1], grid[i], false);
      if (!st[i] && start !== null) { ranges.push([start, refine(grid[i - 1], grid[i], true)]); start = null; }
    }
    if (start !== null) ranges.push([start, Infinity]);
    return ranges.map(([a, b]) => [snap(a), snap(b)]);
  };
  function snap(x) {
    if (!Number.isFinite(x)) return x;
    const r = Math.round(x * 1e6) / 1e6;
    const near = Math.round(x);
    return Math.abs(x - near) < 1e-5 * Math.max(1, Math.abs(x)) ? near : r;
  }

  /* ---------- root locus ---------- */
  /* open loop L(s) = K * num/den. Returns branches (arrays of {re,im,K}) and features. */
  M.rootLocus = function (num, den, opts) {
    opts = opts || {};
    num = M.ptrim(num); den = M.ptrim(den);
    const lead = den[0] / num[0];
    // normalise so that num, den are monic-ish: characteristic den + K num
    const n = den.length - 1, m = num.length - 1;
    const P = M.roots(den), Z = M.roots(num);
    const feat = M.locusFeatures(num, den);
    // viewing radius
    const pts = P.concat(Z).concat(feat.breakaway.map((b) => b.s));
    let R = 1;
    for (const p of pts) R = Math.max(R, Math.abs(p.re), Math.abs(p.im));
    if (feat.crossings.length) for (const c of feat.crossings) R = Math.max(R, c.w);
    R *= opts.zoom || 1.6;
    const charRoots = (K) => M.roots(M.padd(den, M.pscale(num, K)));
    // K schedule
    const Ks = [0];
    let Kscale = Math.abs(lead) * Math.pow(R, n - m);
    for (let e = -7; e <= 7; e += 0.025) Ks.push(Kscale * Math.pow(10, e));
    let rootsList = Ks.map(charRoots);
    // adaptive refinement
    const thr = R / 60;
    for (let pass = 0; pass < 4; pass++) {
      const nk = [Ks[0]], nr = [rootsList[0]];
      for (let i = 1; i < Ks.length; i++) {
        const d = matchCost(rootsList[i - 1], rootsList[i]);
        if (d > thr) {
          const km = (Ks[i - 1] + Ks[i]) / 2;
          nk.push(km); nr.push(charRoots(km));
        }
        nk.push(Ks[i]); nr.push(rootsList[i]);
      }
      Ks.length = 0; Ks.push(...nk);
      rootsList = nr;
    }
    // branch tracking
    const branches = rootsList[0].map((r) => [{ re: r.re, im: r.im, K: 0 }]);
    let prev = rootsList[0];
    for (let i = 1; i < Ks.length; i++) {
      const cur = rootsList[i];
      const perm = bestMatch(prev, cur);
      const ordered = perm.map((j) => cur[j]);
      ordered.forEach((r, b) => branches[b].push({ re: r.re, im: r.im, K: Ks[i] }));
      prev = ordered;
      // stop once every asymptotic branch is far outside view
      if (Ks[i] > Kscale && ordered.every((r) => Math.hypot(r.re, r.im) > 3 * R || isNearZero(r, Z, R))) break;
    }
    return { branches, poles: P, zeros: Z, R, ...feat, lead };
  };
  function isNearZero(r, Z, R) { return Z.some((z) => Math.hypot(z.re - r.re, z.im - r.im) < R / 200); }
  function matchCost(a, b) {
    const perm = bestMatch(a, b);
    let mx = 0;
    perm.forEach((j, i) => { mx = Math.max(mx, Math.hypot(a[i].re - b[j].re, a[i].im - b[j].im)); });
    return mx;
  }
  function bestMatch(a, b) {
    const n = a.length;
    const pairs = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pairs.push([Math.hypot(a[i].re - b[j].re, a[i].im - b[j].im), i, j]);
    pairs.sort((u, v) => u[0] - v[0]);
    const perm = new Array(n).fill(-1), usedB = new Array(n).fill(false);
    for (const [, i, j] of pairs) if (perm[i] < 0 && !usedB[j]) { perm[i] = j; usedB[j] = true; }
    return perm;
  }

  /* textbook construction quantities */
  M.locusFeatures = function (num, den) {
    num = M.ptrim(num); den = M.ptrim(den);
    const P = M.roots(den), Z = M.roots(num);
    const n = P.length, m = Z.length;
    const sumP = P.reduce((s, p) => s + p.re, 0), sumZ = Z.reduce((s, z) => s + z.re, 0);
    const asym = n > m ? {
      centroid: (sumP - sumZ) / (n - m),
      angles: Array.from({ length: n - m }, (_, k) => ((2 * k + 1) * 180) / (n - m)),
    } : null;
    // breakaway / break-in: N'D - N D' = 0 with K = -D/N real > 0
    const poly = M.psub(M.pmul(M.pder(num), den), M.pmul(num, M.pder(den)));
    const cand = M.isZeroPoly(poly) ? [] : M.roots(poly);
    const breakaway = [];
    for (const s of cand) {
      const Nv = M.pvalC(num, s), Dv = M.pvalC(den, s);
      if (cabs(Nv) < 1e-12) continue;
      const K = cdiv(Dv, Nv); // K = -D/N
      const Kr = -K.re, Ki = -K.im;
      if (Kr > 1e-9 && Math.abs(Ki) < 1e-6 * Math.max(1, Math.abs(Kr))) {
        breakaway.push({ s, K: Kr, kind: Math.abs(s.im) < 1e-9 ? 'real' : 'complex' });
      }
    }
    // imaginary-axis crossings: solve for w>0 where D(jw)+K N(jw)=0 with K>0
    const crossings = [];
    // Im[D(jw) * conj(N(jw))] = 0 -> polynomial in w; evaluate numerically on a grid
    const f = (w) => {
      const d = M.pvalC(den, C(0, w)), nn = M.pvalC(num, C(0, w));
      return d.im * nn.re - d.re * nn.im;
    };
    const Kat = (w) => {
      const d = M.pvalC(den, C(0, w)), nn = M.pvalC(num, C(0, w));
      const k = cdiv(d, nn);
      return -k.re;
    };
    let Rw = 1;
    for (const p of P.concat(Z)) Rw = Math.max(Rw, cabs(p));
    const W = [];
    for (let e = -4; e <= Math.log10(Rw * 50); e += 0.002) W.push(Math.pow(10, e));
    for (let i = 1; i < W.length; i++) {
      const a = f(W[i - 1]), b = f(W[i]);
      if (a === 0 || Math.sign(a) !== Math.sign(b)) {
        let lo = W[i - 1], hi = W[i], flo = a;
        for (let it = 0; it < 80; it++) {
          const mid = (lo + hi) / 2, fm = f(mid);
          if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else hi = mid;
        }
        const w = (lo + hi) / 2, K = Kat(w);
        const resid = cabs(M.pvalC(M.padd(den, M.pscale(num, K)), C(0, w))) / Math.max(1, cabs(M.pvalC(den, C(0, w))));
        if (K > 1e-9 && Number.isFinite(K) && resid < 1e-6) {
          if (!crossings.some((c) => Math.abs(c.w - w) < 1e-6 * Math.max(1, w))) crossings.push({ w, K });
        }
      }
    }
    // crossing at origin (w = 0): D(0)+K N(0)=0
    const d0 = M.pval(den, 0), n0 = M.pval(num, 0);
    if (Math.abs(n0) > 1e-12 && -d0 / n0 > 1e-9) crossings.push({ w: 0, K: -d0 / n0 });
    // angles of departure / arrival
    const departure = [], arrival = [];
    P.forEach((p, i) => {
      if (p.im <= 1e-9) return;
      let ang = 180;
      P.forEach((q, j) => { if (j !== i) ang -= deg(carg(csub(p, q))); });
      Z.forEach((z) => { ang += deg(carg(csub(p, z))); });
      departure.push({ s: p, angle: norm180(ang) });
    });
    Z.forEach((z, i) => {
      if (z.im <= 1e-9) return;
      let ang = 180;
      Z.forEach((q, j) => { if (j !== i) ang -= deg(carg(csub(z, q))); });
      P.forEach((p) => { ang += deg(carg(csub(z, p))); });
      arrival.push({ s: z, angle: norm180(ang) });
    });
    // real-axis segments
    const reals = P.concat(Z).filter((r) => Math.abs(r.im) < 1e-9).map((r) => r.re).sort((a, b) => b - a);
    const segments = [];
    for (let i = 0; i < reals.length; i++) {
      // segment to the left of reals[i]: count of real poles+zeros to the right of a test point
      const right = reals[i], left = i + 1 < reals.length ? reals[i + 1] : -Infinity;
      if ((i + 1) % 2 === 1 && right - left > 1e-12) segments.push([left, right]);
    }
    return { asym, breakaway, crossings: crossings.sort((a, b) => a.K - b.K), departure, arrival, segments, n, m };
  };
  function norm180(a) { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a; }
  M.norm180 = norm180;

  /* gain K that puts a closed-loop pole at s (magnitude condition) */
  M.gainAt = function (num, den, s) {
    return cabs(M.pvalC(den, s)) / cabs(M.pvalC(num, s));
  };
  M.angleAt = function (num, den, s) {
    return deg(carg(M.pvalC(num, s)) - carg(M.pvalC(den, s)));
  };
  /* where the locus meets the ray of constant zeta: search along ray s = r(-zeta + j sqrt(1-zeta^2)) */
  M.locusZeta = function (num, den, zeta) {
    const dir = C(-zeta, Math.sqrt(1 - zeta * zeta));
    const lead = Math.sign(M.ptrim(den)[0] / M.ptrim(num)[0]);
    const g = (r) => {
      const s = C(r * dir.re, r * dir.im);
      const v = cdiv(M.pvalC(num, s), M.pvalC(den, s));
      // angle condition: angle(N/D) = 180 (with positive K, positive leading ratio)
      let a = deg(carg(v)) * 1;
      if (lead < 0) a += 180;
      return norm180(a - 180);
    };
    const hits = [];
    let Rmax = 1;
    for (const p of M.roots(den).concat(M.roots(num))) Rmax = Math.max(Rmax, cabs(p));
    Rmax *= 20;
    let prev = null, prevR = 0;
    for (let e = -4; e <= Math.log10(Rmax); e += 0.002) {
      const r = Math.pow(10, e);
      const v = g(r);
      if (prev !== null && Math.sign(v) !== Math.sign(prev) && Math.abs(v - prev) < 90) {
        let lo = prevR, hi = r, flo = prev;
        for (let it = 0; it < 80; it++) {
          const mid = (lo + hi) / 2, fm = g(mid);
          if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else hi = mid;
        }
        const rr = (lo + hi) / 2, s = C(rr * dir.re, rr * dir.im);
        hits.push({ s, K: M.gainAt(num, den, s), wn: rr });
      }
      prev = v; prevR = r;
    }
    return hits;
  };

  /* ---------- frequency response ---------- */
  M.logspace = function (a, b, n) {
    const r = [];
    for (let i = 0; i < n; i++) r.push(Math.pow(10, a + ((b - a) * i) / (n - 1)));
    return r;
  };
  M.freqRange = function (g, delay) {
    const rs = M.roots(g.num).concat(M.roots(g.den)).map(cabs).filter((x) => x > 1e-9);
    let lo = rs.length ? Math.min(...rs) : 1, hi = rs.length ? Math.max(...rs) : 1;
    if (delay) hi = Math.max(hi, 10 / delay);
    return [Math.floor(Math.log10(lo)) - 1, Math.ceil(Math.log10(hi)) + 1];
  };
  M.bode = function (g, opts) {
    opts = opts || {};
    const delay = opts.delay || 0;
    const [a, b] = opts.range || M.freqRange(g, delay);
    const w = M.logspace(a, b, opts.n || 600);
    const mag = [], ph = [];
    const Z = M.roots(g.num), P = M.roots(g.den);
    const k = M.ptrim(g.num)[0] / M.ptrim(g.den)[0];
    const facAng = (r, wv) => {
      // angle of (jw - r) chosen continuous: LHP/origin roots in (-90, 90], RHP in (90, 270)
      let a1 = Math.atan2(wv - r.im, -r.re);
      if (r.re > 1e-12 && a1 < 0) a1 += 2 * Math.PI;
      return a1;
    };
    let prevPh = null;
    for (const wv of w) {
      const val = M.tfEval(g, C(0, wv));
      mag.push(20 * Math.log10(cabs(val)));
      let p = 0;
      for (const z of Z) p += facAng(z, wv);
      for (const q of P) p -= facAng(q, wv);
      if (k < 0) p -= Math.PI;
      p -= delay * wv;
      let pd = deg(p);
      if (prevPh !== null) { while (pd - prevPh > 180) pd -= 360; while (pd - prevPh < -180) pd += 360; }
      ph.push(pd); prevPh = pd;
    }
    return { w, mag, ph };
  };
  /* straight-line asymptote of magnitude (dB) */
  M.bodeAsymptote = function (g, w) {
    const Z = M.roots(g.num), P = M.roots(g.den);
    let K = M.ptrim(g.num)[0] / M.ptrim(g.den)[0];
    let N = 0;
    const corners = [];
    for (const z of Z) { if (cabs(z) < 1e-9) N--; else { K *= cabs(z); corners.push({ w: cabs(z), slope: 20, kind: 'zero', r: z }); } }
    for (const p of P) { if (cabs(p) < 1e-9) N++; else { K /= cabs(p); corners.push({ w: cabs(p), slope: -20, kind: 'pole', r: p }); } }
    const Kb = Math.abs(K);
    const mag = w.map((wv) => {
      let db = 20 * Math.log10(Kb) - 20 * N * Math.log10(wv);
      for (const c of corners) if (wv > c.w) db += c.slope * Math.log10(wv / c.w);
      return db;
    });
    return { mag, Kbode: K, N, corners: corners.sort((u, v) => u.w - v.w) };
  };
  M.margins = function (g, opts) {
    opts = opts || {};
    const delay = opts.delay || 0;
    const range = M.freqRange(g, delay);
    const { w, mag, ph } = M.bode(g, { delay, range: [range[0] - 1, range[1] + 1], n: 4000 });
    const res = { gm: Infinity, gmDb: Infinity, pm: Infinity, wgc: NaN, wpc: NaN, wgcs: [], wpcs: [] };
    const interp = (i, arr, target) => {
      const a = arr[i - 1], b = arr[i];
      const t = (target - a) / (b - a);
      return Math.pow(10, Math.log10(w[i - 1]) + t * (Math.log10(w[i]) - Math.log10(w[i - 1])));
    };
    for (let i = 1; i < w.length; i++) {
      if ((mag[i - 1] - 0) * (mag[i] - 0) <= 0 && mag[i - 1] !== mag[i]) {
        const wc = interp(i, mag, 0);
        res.wgcs.push(wc);
      }
      // phase crossing of -180 + 360k
      const k1 = Math.floor((ph[i - 1] + 180) / 360), k2 = Math.floor((ph[i] + 180) / 360);
      if (k1 !== k2) {
        const target = -180 + 360 * Math.max(k1, k2);
        res.wpcs.push(interp(i, ph, target));
      }
    }
    const phaseAt = (wv) => {
      // reuse continuous phase by interpolation on the grid
      let i = w.findIndex((x) => x >= wv);
      if (i <= 0) i = 1;
      const t = (Math.log10(wv) - Math.log10(w[i - 1])) / (Math.log10(w[i]) - Math.log10(w[i - 1]));
      return ph[i - 1] + t * (ph[i] - ph[i - 1]);
    };
    const magAt = (wv) => cabs(M.tfEval(g, C(0, wv)));
    if (res.wgcs.length) {
      let best = Infinity;
      for (const wc of res.wgcs) {
        let pm = 180 + phaseAt(wc);
        pm = ((pm + 180) % 360 + 360) % 360 - 180;
        if (Math.abs(pm) < Math.abs(best)) { best = pm; res.wgc = wc; }
      }
      res.pm = best;
    }
    if (res.wpcs.length) {
      let best = Infinity;
      for (const wp of res.wpcs) {
        const gm = 1 / magAt(wp);
        if (Math.abs(Math.log(gm)) < Math.abs(Math.log(best))) { best = gm; res.wpc = wp; }
      }
      res.gm = best; res.gmDb = 20 * Math.log10(best);
    }
    return res;
  };

  /* ---------- design helpers ---------- */
  M.zn = {
    ultimate: (Kcr, Pcr) => ({
      P: { Kp: 0.5 * Kcr, Ti: Infinity, Td: 0 },
      PI: { Kp: 0.45 * Kcr, Ti: Pcr / 1.2, Td: 0 },
      PID: { Kp: 0.6 * Kcr, Ti: 0.5 * Pcr, Td: 0.125 * Pcr },
    }),
    reaction: (L, T) => ({
      P: { Kp: T / L, Ti: Infinity, Td: 0 },
      PI: { Kp: (0.9 * T) / L, Ti: L / 0.3, Td: 0 },
      PID: { Kp: (1.2 * T) / L, Ti: 2 * L, Td: 0.5 * L },
    }),
  };
  /* ultimate gain of plant under P control: first K>0 where closed loop hits jw axis */
  M.ultimateGain = function (g) {
    const f = M.locusFeatures(g.num, g.den);
    const c = f.crossings.filter((x) => x.w > 1e-9 && x.K > 0).sort((a, b) => a.K - b.K)[0];
    if (!c) return null;
    return { Kcr: c.K, wcr: c.w, Pcr: (2 * Math.PI) / c.w };
  };
  /* PID as TF: Kp + Ki/s + Kd s/(Tf s+1) */
  M.pidTf = function (Kp, Ki, Kd, Tf) {
    Tf = Tf || 0;
    // common denominator s (Tf s + 1)
    if (Tf > 0) {
      const den = [Tf, 1, 0];
      // Kp s (Tf s+1) + Ki (Tf s+1) + Kd s^2
      let num = M.pmul([Kp, 0], [Tf, 1]);
      num = M.padd(num, M.pscale([Tf, 1], Ki));
      num = M.padd(num, [Kd, 0, 0]);
      if (Ki === 0) return M.minreal(M.tf(num, den));
      return M.tf(num, den);
    }
    if (Ki === 0) return M.tf(Kd ? [Kd, Kp] : [Kp], [1]);
    return M.tf([Kd, Kp, Ki], [1, 0]);
  };

  /* Bode lead design (Ogata procedure). g = plant without gain K adjustment. */
  M.designLeadBode = function (g, Kv, pmReq, extra) {
    extra = extra === undefined ? 5 : extra;
    const ec = M.errorConstants(g);
    let K = 1;
    if (ec.type === 0) K = Kv / ec.Kp; // here Kv acts as required Kp for type-0
    else if (ec.type === 1) K = Kv / ec.Kv;
    else if (ec.type === 2) K = Kv / ec.Ka;
    const G1 = M.tf(M.pscale(g.num, K), g.den);
    const m0 = M.margins(G1);
    const phiM = pmReq - m0.pm + extra;
    const res = { K, G1, m0, phiM, type: ec.type };
    if (phiM <= 0) { res.noLeadNeeded = true; return res; }
    if (phiM >= 75) res.warning = 'Required phase lead is large (>75°); a single lead stage may not be enough — consider two stages or lag–lead.';
    const sphi = Math.sin(rad(Math.min(phiM, 89)));
    const alpha = (1 - sphi) / (1 + sphi);
    const targetDb = -20 * Math.log10(1 / Math.sqrt(alpha));
    // find wm where |G1| = targetDb
    const { w, mag } = M.bode(G1, { range: (() => { const r = M.freqRange(G1); return [r[0] - 1, r[1] + 1]; })(), n: 4000 });
    let wm = NaN;
    for (let i = 1; i < w.length; i++) {
      if ((mag[i - 1] - targetDb) * (mag[i] - targetDb) <= 0) {
        const t = (targetDb - mag[i - 1]) / (mag[i] - mag[i - 1]);
        wm = Math.pow(10, Math.log10(w[i - 1]) + t * (Math.log10(w[i]) - Math.log10(w[i - 1])));
        break;
      }
    }
    const T = 1 / (wm * Math.sqrt(alpha));
    const zero = 1 / T, pole = 1 / (alpha * T);
    const Kc = K / alpha;
    // Gc(s) = Kc * alpha * (Ts+1)/(alpha T s+1) = Kc (s + 1/T)/(s + 1/(alpha T))
    const Gc = M.tf(M.pscale([1, zero], Kc), [1, pole]);
    const L = M.tfSeries(Gc, g);
    const m1 = M.margins(L);
    return Object.assign(res, { alpha, targetDb, wm, T, zero, pole, Kc, Gc, L, m1 });
  };
  /* Bode lag design */
  M.designLagBode = function (g, Kv, pmReq, extra, ratio) {
    extra = extra === undefined ? 10 : extra;
    ratio = ratio || 10; // zero placed a decade below new crossover
    const ec = M.errorConstants(g);
    let K = 1;
    if (ec.type === 0) K = Kv / ec.Kp;
    else if (ec.type === 1) K = Kv / ec.Kv;
    else if (ec.type === 2) K = Kv / ec.Ka;
    const G1 = M.tf(M.pscale(g.num, K), g.den);
    const m0 = M.margins(G1);
    const phTarget = -180 + pmReq + extra;
    const r = M.freqRange(G1);
    const { w, mag, ph } = M.bode(G1, { range: [r[0] - 1, r[1] + 1], n: 4000 });
    let wgc = NaN, magdb = NaN;
    for (let i = 1; i < w.length; i++) {
      if ((ph[i - 1] - phTarget) * (ph[i] - phTarget) <= 0) {
        const t = (phTarget - ph[i - 1]) / (ph[i] - ph[i - 1]);
        wgc = Math.pow(10, Math.log10(w[i - 1]) + t * (Math.log10(w[i]) - Math.log10(w[i - 1])));
        magdb = mag[i - 1] + t * (mag[i] - mag[i - 1]);
        break;
      }
    }
    const res = { K, G1, m0, phTarget, wgcNew: wgc, magAtNew: magdb, type: ec.type };
    if (!Number.isFinite(wgc)) { res.error = 'Phase never reaches the target; lag compensation alone cannot meet the phase margin.'; return res; }
    if (magdb <= 0) { res.noLagNeeded = true; return res; }
    const beta = Math.pow(10, magdb / 20);
    const zero = wgc / ratio, pole = zero / beta, T = 1 / zero;
    const Kc = K / beta;
    const Gc = M.tf(M.pscale([1, zero], Kc), [1, pole]);
    const L = M.tfSeries(Gc, g);
    const m1 = M.margins(L);
    return Object.assign(res, { beta, zero, pole, T, Kc, Gc, L, m1 });
  };
  /* Root-locus lead design: desired dominant pole sd, zero location chosen by method */
  M.designLeadRL = function (g, sd, method, zeroAt) {
    const angG = M.angleAt(g.num, g.den, sd); // degrees
    let phi = norm180(-180 - angG);
    if (phi < 0) phi += 360;
    if (phi > 180) phi -= 360;
    const res = { angG, phi, sd };
    if (Math.abs(phi) < 0.5) { res.onLocus = true; }
    if (phi <= 0) { res.noLeadNeeded = true; res.K = M.gainAt(g.num, g.den, sd); return res; }
    if (phi >= 90) res.warning = 'Angle deficiency is large; one lead network may give a poor design.';
    const sigma = sd.re, wd = sd.im;
    let zc, pc;
    const thetaZ = (z) => deg(Math.atan2(wd, sigma + z)); // angle from zero at -z to sd
    if (method === 'bisector') {
      // Ogata's bisector construction. From sd draw PA (horizontal, pointing left) and PO (to the origin).
      // Bisect angle APO; lines at ±phi/2 about the bisector cut the real axis at the zero and the pole.
      const dirO = Math.atan2(-wd, -sigma); // direction sd -> origin, in (-pi/2, 0) for an LHP pole
      const bisDir = (dirO - Math.PI) / 2; // halfway between PA (pi = -pi) and PO
      const dz = bisDir + rad(phi / 2), dp = bisDir - rad(phi / 2);
      const hit = (d) => { const t = -wd / Math.sin(d); return sigma + t * Math.cos(d); };
      zc = -hit(dz); pc = -hit(dp);
      if (!(pc > 0) || !(zc > -1e9)) { res.error = 'Bisector construction failed for this point.'; return res; }
    } else {
      // zero directly below the desired pole (or at user location)
      zc = method === 'custom' && zeroAt > 0 ? zeroAt : -sigma;
      const thZ = thetaZ(zc);
      const thP = thZ - phi;
      if (thP <= 0) { res.error = 'Zero is too far left for this angle; move it right.'; return res; }
      pc = wd / Math.tan(rad(thP)) - sigma;
    }
    const Gc0 = M.tf([1, zc], [1, pc]);
    const L0 = M.tfSeries(Gc0, g);
    const K = M.gainAt(L0.num, L0.den, sd);
    const Gc = M.tf(M.pscale([1, zc], K), [1, pc]);
    const L = M.tfSeries(Gc, g);
    return Object.assign(res, { zc, pc, K, Gc, L, angCheck: M.angleAt(L0.num, L0.den, sd) });
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
  else { root.CSD = root.CSD || {}; root.CSD.M = M; }
})(typeof window !== 'undefined' ? window : globalThis);
