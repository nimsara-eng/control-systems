/* Endless numerical drills. Each generator returns
 * { u, topic, q (html), fields:[{label, ans, tol, int}], sol (html) }.
 * tol is relative (0.03 = 3%); int means an exact integer. */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  const M = CSD.M;
  const f = (x, s) => M.fmt(x, s || 4).replace('−', '-');
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const tex = (p) => M.polyTex(p);

  const G = [];

  G.push({ id: 'so-specs', u: 2, topic: 'Second-order specs', make() {
    const z = pick([0.2, 0.25, 0.3, 0.4, 0.45, 0.5, 0.6, 0.7]);
    const wn = pick([2, 3, 4, 5, 6, 8, 10]);
    const b = +(2 * z * wn).toFixed(3), c = wn * wn;
    const which = pick(['os', 'ts', 'tp']);
    const os = M.so.overshoot(z), ts = M.so.ts2(z, wn), tp = M.so.tp(z, wn);
    const fields = which === 'os' ? [{ label: '%OS', ans: os, tol: 0.03, unit: '%' }]
      : which === 'ts' ? [{ label: 'Ts (2%)', ans: ts, tol: 0.03, unit: 's' }]
        : [{ label: 'Tp', ans: tp, tol: 0.03, unit: 's' }];
    return {
      q: String.raw`\(T(s)=\dfrac{${c}}{s^2+${b}s+${c}}\). Find the ${which === 'os' ? 'percent overshoot' : which === 'ts' ? '2% settling time' : 'peak time'}.`,
      fields,
      sol: String.raw`\(\omega_n=\sqrt{${c}}=${wn}\), \(2\zeta\omega_n=${b}\Rightarrow\zeta=${z}\).<br>` +
        String.raw`\(\%OS=100e^{-\zeta\pi/\sqrt{1-\zeta^2}}=${f(os)}\%\), \(T_s=4/(\zeta\omega_n)=${f(ts)}\) s, \(T_p=\pi/(\omega_n\sqrt{1-\zeta^2})=${f(tp)}\) s.`,
    };
  } });

  G.push({ id: 'zeta-os', u: 2, topic: 'ζ from overshoot', make() {
    const os = pick([5, 8, 10, 12, 15, 20, 25, 30, 40]);
    const z = M.so.zetaFromOS(os);
    return {
      q: String.raw`A design needs at most \(${os}\%\) overshoot. What is the minimum damping ratio \(\zeta\)? And the phase margin to aim for (use the exact formula)?`,
      fields: [{ label: 'ζ', ans: z, tol: 0.02 }, { label: 'PM', ans: M.so.pmExact(z), tol: 0.03, unit: '°' }],
      sol: String.raw`\(\zeta=\dfrac{-\ln(${os}/100)}{\sqrt{\pi^2+\ln^2(${os}/100)}}=${f(z)}\). ` +
        String.raw`\(PM=\tan^{-1}\dfrac{2\zeta}{\sqrt{\sqrt{1+4\zeta^4}-2\zeta^2}}=${f(M.so.pmExact(z))}^\circ\) (rule of thumb \(100\zeta\approx${f(100 * z, 3)}^\circ\)).`,
    };
  } });

  G.push({ id: 'first-order', u: 2, topic: 'First-order response', make() {
    const a = pick([0.5, 1, 2, 4, 5, 10]), k = pick([2, 3, 5, 10, 20]);
    return {
      q: String.raw`\(G(s)=\dfrac{${k}}{s+${a}}\). Find the time constant, the 2% settling time and the DC gain.`,
      fields: [{ label: 'τ', ans: 1 / a, tol: 0.02, unit: 's' }, { label: 'Ts', ans: 4 / a, tol: 0.02, unit: 's' }, { label: 'DC gain', ans: k / a, tol: 0.02 }],
      sol: String.raw`\(G=\dfrac{${f(k / a)}}{${f(1 / a)}s+1}\): \(\tau=${f(1 / a)}\) s, \(T_s=4\tau=${f(4 / a)}\) s, DC gain \(${f(k / a)}\).`,
    };
  } });

  G.push({ id: 'ess', u: 2, topic: 'Steady-state error', make() {
    for (let tries = 0; tries < 50; tries++) {
      const type = pick([0, 1, 1, 2]);
      const K = pick([2, 4, 5, 10, 20, 50]);
      const z = pick([0, 1, 2, 3]);
      const p1 = pick([1, 2, 3, 4, 5]), p2 = pick([0, 5, 6, 8, 10]);
      let num = z ? [K, K * z] : [K];
      let den = [1, p1];
      if (p2) den = M.pmul(den, [1, p2]);
      for (let i = 0; i < type; i++) den = M.pmul(den, [1, 0]);
      const cl = M.padd(den, num);
      if (!M.isStablePoly(cl)) continue;
      const e = M.errorConstants(M.tf(num, den));
      const inp = type === 0 ? 'unit step' : type === 1 ? 'unit ramp' : 'unit parabola \\(\\tfrac12t^2\\)';
      const ans = type === 0 ? e.essStep : type === 1 ? e.essRamp : e.essParabola;
      const cName = type === 0 ? 'K_p' : type === 1 ? 'K_v' : 'K_a';
      const cVal = type === 0 ? e.Kp : type === 1 ? e.Kv : e.Ka;
      return {
        q: String.raw`Unity feedback, \(G(s)=\dfrac{${tex(num)}}{${tex(den)}}\). Find the steady-state error for a ${inp} input.`,
        fields: [{ label: 'ess', ans, tol: 0.02 }],
        sol: String.raw`Closed loop \(${tex(cl)}\) is stable. System type ${type}. \(${cName}=${f(cVal)}\), so \(e_{ss}=${type === 0 ? '1/(1+K_p)' : type === 1 ? '1/K_v' : '1/K_a'}=${f(ans)}\).`,
      };
    }
    return null;
  } });

  G.push({ id: 'routh-k', u: 2, topic: 'Routh: range of K', make() {
    const a = rint(1, 6), b = rint(a + 1, 10);
    const Kmax = a * b * (a + b), w = Math.sqrt(a * b);
    return {
      q: String.raw`Unity feedback, \(G(s)=\dfrac{K}{s(s+${a})(s+${b})}\). Find the largest \(K\) for stability and the oscillation frequency at that \(K\).`,
      fields: [{ label: 'K max', ans: Kmax, tol: 0.005 }, { label: 'ω', ans: w, tol: 0.01, unit: 'rad/s' }],
      sol: String.raw`\(s^3+${a + b}s^2+${a * b}s+K=0\). \(s^1\) row: \(\dfrac{${(a + b) * a * b}-K}{${a + b}}\) ⇒ \(K_{max}=${Kmax}\). Auxiliary \(${a + b}s^2+${Kmax}=0\) ⇒ \(\omega=\sqrt{${a * b}}=${f(w)}\) rad/s.`,
    };
  } });

  G.push({ id: 'rhp-count', u: 2, topic: 'Routh: count RHP poles', make() {
    for (let t = 0; t < 100; t++) {
      const n = pick([3, 4, 4, 5]);
      const c = [1];
      for (let i = 0; i < n; i++) c.push(rint(-3, 9) || 1);
      const rs = M.roots(c);
      if (rs.some((r) => Math.abs(r.re) < 1e-3)) continue;
      const rhp = rs.filter((r) => r.re > 0).length;
      const r = M.routh(c);
      if (r.changes !== rhp) continue;
      return {
        q: String.raw`How many roots of \(${tex(c)}=0\) lie in the right half-plane?`,
        fields: [{ label: 'RHP roots', ans: rhp, int: true }],
        sol: String.raw`First column of the Routh array: \(${r.first.map((v) => f(v, 3)).join(',\\ ')}\) → ${r.changes} sign change${r.changes === 1 ? '' : 's'}${r.epsUsed ? ' (ε used for a zero in the first column)' : ''}. Roots: \(${rs.map((z) => M.fmtC(z, 3).replace('−', '-')).join(',\\ ')}\).`,
      };
    }
    return null;
  } });

  G.push({ id: 'cl-dc', u: 1, topic: 'Closed-loop DC gain', make() {
    const K = pick([2, 4, 5, 10, 20]), a = pick([2, 3, 4, 5]), b = pick([1, 2, 4, 6, 8]), h = pick([1, 1, 2, 0.5]);
    const T0 = K / (b + K * h);
    return {
      q: String.raw`\(G(s)=\dfrac{${K}}{s^2+${a}s+${b}}\) in a negative feedback loop with \(H=${h}\). Find the steady-state output for a unit step input.`,
      fields: [{ label: 'y(∞)', ans: T0, tol: 0.01 }],
      sol: String.raw`\(T(s)=\dfrac{G}{1+GH}=\dfrac{${K}}{s^2+${a}s+${f(b + K * h)}}\) (stable). \(T(0)=${K}/${f(b + K * h)}=${f(T0)}\).`,
    };
  } });

  G.push({ id: 'rl-centroid', u: 4, topic: 'Root-locus asymptotes', make() {
    const poles = [0];
    const np = pick([3, 3, 4]);
    while (poles.length < np) { const p = -rint(1, 8); if (!poles.includes(p)) poles.push(p); }
    const zeros = Math.random() < 0.5 ? [-rint(1, 9)] : [];
    const nm = poles.length - zeros.length;
    const c = (poles.reduce((s, x) => s + x, 0) - zeros.reduce((s, x) => s + x, 0)) / nm;
    const angs = Array.from({ length: nm }, (_, k) => ((2 * k + 1) * 180) / nm);
    const num = zeros.length ? M.parsePoly('s+' + -zeros[0]) : [1];
    const den = M.polyFromRoots(poles.map((p) => M.C(p, 0)));
    return {
      q: String.raw`Open loop \(\dfrac{K${zeros.length ? '(' + tex(num) + ')' : ''}}{${tex(den)}}\). Find the asymptote centroid and the smallest positive asymptote angle.`,
      fields: [{ label: 'σa', ans: c, tol: 0.01 }, { label: 'θ', ans: angs[0], tol: 0.01, unit: '°' }],
      sol: String.raw`Poles \(${poles.join(', ')}\)${zeros.length ? String.raw`, zero \(${zeros[0]}\)` : ''}; \(n-m=${nm}\). \(\sigma_a=\dfrac{${poles.reduce((s, x) => s + x, 0)}-(${zeros.reduce((s, x) => s + x, 0)})}{${nm}}=${f(c)}\). Angles \(${angs.map((a) => f(a)).join('^\\circ,\\ ')}^\circ\).`,
    };
  } });

  G.push({ id: 'rl-break', u: 4, topic: 'Breakaway point', make() {
    const a = rint(1, 4), b = rint(a + 1, 8);
    // K/(s(s+a)(s+b)): 3s^2 + 2(a+b)s + ab = 0
    const A = 3, B = 2 * (a + b), Cc = a * b;
    const s1 = (-B + Math.sqrt(B * B - 4 * A * Cc)) / (2 * A);
    const K = -(s1 * (s1 + a) * (s1 + b));
    return {
      q: String.raw`Find the breakaway point on the real axis for \(\dfrac{K}{s(s+${a})(s+${b})}\), and the gain there.`,
      fields: [{ label: 's', ans: s1, tol: 0.01 }, { label: 'K', ans: K, tol: 0.02 }],
      sol: String.raw`\(K=-(s^3+${a + b}s^2+${a * b}s)\); \(dK/ds=0\Rightarrow3s^2+${B}s+${Cc}=0\Rightarrow s=${f(s1)}\) (the root between 0 and \(-${a}\)). \(K=|s||s+${a}||s+${b}|=${f(K)}\).`,
    };
  } });

  G.push({ id: 'rl-gain', u: 4, topic: 'Gain from magnitude condition', make() {
    const a = pick([2, 4, 6, 8]), w = pick([1, 2, 3, 4]);
    const s = M.C(-a / 2, w);
    const K = M.gainAt([1], [1, a, 0], s);
    return {
      q: String.raw`The point \(s=${f(-a / 2)}+j${w}\) lies on the root locus of \(\dfrac{K}{s(s+${a})}\). What gain puts a closed-loop pole there? What is \(\zeta\) of that pole?`,
      fields: [{ label: 'K', ans: K, tol: 0.01 }, { label: 'ζ', ans: (a / 2) / Math.hypot(a / 2, w), tol: 0.01 }],
      sol: String.raw`\(K=|s|\,|s+${a}|=${f(Math.hypot(a / 2, w))}\times${f(Math.hypot(a / 2, w))}=${f(K)}\). \(\zeta=\cos\theta=${f(a / 2)}/${f(Math.hypot(a / 2, w))}=${f((a / 2) / Math.hypot(a / 2, w))}\).`,
    };
  } });

  G.push({ id: 'bode-db', u: 5, topic: 'Bode magnitude', make() {
    const K = pick([10, 20, 50, 100]), a = pick([1, 2, 5, 10]), w = pick([a, 10 * a, a / 10]);
    const val = 20 * Math.log10(K / Math.hypot(w, a)), ph = -M.deg(Math.atan(w / a));
    return {
      q: String.raw`\(G(s)=\dfrac{${K}}{s+${a}}\). Find \(|G(j\omega)|\) in dB and \(\angle G(j\omega)\) at \(\omega=${f(w)}\) rad/s (exact values).`,
      fields: [{ label: '|G| dB', ans: val, tol: 0.01, abs: 0.05, unit: 'dB' }, { label: '∠G', ans: ph, tol: 0.01, abs: 0.2, unit: '°' }],
      sol: String.raw`\(|G|=\dfrac{${K}}{\sqrt{${f(w)}^2+${a}^2}}\Rightarrow ${f(val)}\) dB; \(\angle G=-\tan^{-1}(${f(w)}/${a})=${f(ph)}^\circ\). (DC level \(20\log(${K}/${a})=${f(20 * Math.log10(K / a))}\) dB.)`,
    };
  } });

  G.push({ id: 'pm', u: 5, topic: 'Phase margin', make() {
    const a = pick([1, 2, 4, 5]), K = pick([2, 5, 10, 20, 40, 100]);
    const m = M.margins(M.tf([K], [1, a, 0]));
    return {
      q: String.raw`\(G(s)H(s)=\dfrac{${K}}{s(s+${a})}\). Find the gain crossover frequency and the phase margin.`,
      fields: [{ label: 'ωgc', ans: m.wgc, tol: 0.02, unit: 'rad/s' }, { label: 'PM', ans: m.pm, tol: 0.02, abs: 0.5, unit: '°' }],
      sol: String.raw`Solve \(\omega\sqrt{\omega^2+${a * a}}=${K}\): \(\omega^4+${a * a}\omega^2-${K * K}=0\Rightarrow\omega_{gc}=${f(m.wgc)}\). \(PM=180-90-\tan^{-1}(\omega_{gc}/${a})=${f(m.pm)}^\circ\). GM is infinite (phase never reaches −180°).`,
    };
  } });

  G.push({ id: 'lead-alpha', u: 5, topic: 'Lead network α', make() {
    const phi = pick([20, 25, 30, 35, 40, 45, 50, 55]);
    const s = Math.sin(M.rad(phi)), al = (1 - s) / (1 + s);
    return {
      q: String.raw`A lead network must add \(\phi_m=${phi}^\circ\). Find \(\alpha\) and the magnitude (dB) at which the new crossover is placed on the uncompensated \(|KG|\) plot.`,
      fields: [{ label: 'α', ans: al, tol: 0.01 }, { label: 'dB', ans: -10 * Math.log10(1 / al), tol: 0.01, unit: 'dB' }],
      sol: String.raw`\(\alpha=\dfrac{1-\sin${phi}^\circ}{1+\sin${phi}^\circ}=${f(al)}\). New crossover where \(|KG|=-10\log(1/\alpha)=${f(-10 * Math.log10(1 / al))}\) dB.`,
    };
  } });

  G.push({ id: 'zn', u: 3, topic: 'Ziegler–Nichols', make() {
    const Kcr = pick([6, 12, 20, 30, 48, 60]), Pcr = pick([1.2, 1.8, 2.5, 2.81, 3.6, 4.4]);
    const typ = pick(['PI', 'PID']);
    const r = M.zn.ultimate(Kcr, Pcr)[typ];
    const fields = [{ label: 'Kp', ans: r.Kp, tol: 0.01 }, { label: 'Ti', ans: r.Ti, tol: 0.01, unit: 's' }];
    if (typ === 'PID') fields.push({ label: 'Td', ans: r.Td, tol: 0.01, unit: 's' });
    return {
      q: String.raw`A loop under P control oscillates steadily at \(K_{cr}=${Kcr}\) with period \(P_{cr}=${Pcr}\) s. Give the Ziegler–Nichols ${typ} settings.`,
      fields,
      sol: typ === 'PI' ? String.raw`\(K_p=0.45K_{cr}=${f(r.Kp)}\), \(T_i=P_{cr}/1.2=${f(r.Ti)}\) s.` : String.raw`\(K_p=0.6K_{cr}=${f(r.Kp)}\), \(T_i=0.5P_{cr}=${f(r.Ti)}\) s, \(T_d=0.125P_{cr}=${f(r.Td)}\) s.`,
    };
  } });

  G.push({ id: 'pi-place', u: 3, topic: 'PI by pole placement', make() {
    const a = pick([1, 2, 3, 4]), z = pick([0.5, 0.6, 0.7, 0.8]), wn = pick([3, 4, 5, 6, 8]);
    const Kp = 2 * z * wn - a, Ki = wn * wn;
    if (Kp <= 0) return null;
    return {
      q: String.raw`\(G(s)=\dfrac{1}{s+${a}}\) with \(C(s)=K_p+K_i/s\), unity feedback. Choose \(K_p,K_i\) so the closed-loop poles have \(\zeta=${z}\), \(\omega_n=${wn}\) rad/s.`,
      fields: [{ label: 'Kp', ans: Kp, tol: 0.01 }, { label: 'Ki', ans: Ki, tol: 0.01 }],
      sol: String.raw`\(s^2+(${a}+K_p)s+K_i=s^2+${f(2 * z * wn)}s+${wn * wn}\Rightarrow K_p=${f(Kp)}\), \(K_i=${Ki}\).`,
    };
  } });

  G.push({ id: 'kv', u: 2, topic: 'Velocity constant', make() {
    const K = pick([5, 10, 20, 50]), z = pick([1, 2, 3]), p1 = pick([2, 4, 5]), p2 = pick([6, 8, 10]);
    const num = [K, K * z], den = M.pmul(M.pmul([1, 0], [1, p1]), [1, p2]);
    const Kv = (K * z) / (p1 * p2);
    const stable = M.isStablePoly(M.padd(den, num));
    return {
      q: String.raw`\(G(s)=\dfrac{${K}(s+${z})}{s(s+${p1})(s+${p2})}\), unity feedback. Find \(K_v\) and the ramp error.${stable ? '' : ' (Assume it has been made stable.)'}`,
      fields: [{ label: 'Kv', ans: Kv, tol: 0.01 }, { label: 'ess', ans: 1 / Kv, tol: 0.01 }],
      sol: String.raw`\(K_v=\lim_{s\to0}sG=\dfrac{${K}\cdot${z}}{${p1}\cdot${p2}}=${f(Kv)}\), \(e_{ss}=1/K_v=${f(1 / Kv)}\).`,
    };
  } });

  /* first rung of the hint ladder: the method, not the answer */
  const hints = {
    'so-specs': String.raw`Match the denominator to \(s^2+2\zeta\omega_ns+\omega_n^2\): \(\omega_n\) is the square root of the constant term, then \(\zeta\) = (coefficient of s) ÷ \(2\omega_n\).`,
    'zeta-os': String.raw`Write the overshoot as a fraction (e.g. 10% → 0.1) and use \(\zeta=-\ln(OS)/\sqrt{\pi^2+\ln^2(OS)}\).`,
    'first-order': String.raw`Divide top and bottom by the pole value to get the form \(K/(\tau s+1)\).`,
    'ess': 'Count the integrators (poles at s = 0) in G to get the type. Only one error constant gives a finite, non-zero error for this input.',
    'routh-k': String.raw`Expand to \(s^3+as^2+bs+K\). The \(s^1\) row is \((ab-K)/a\); it must stay positive. At the limit the \(s^2\) row gives the auxiliary polynomial.`,
    'rhp-count': 'Build the Routh array row by row and count the sign changes down the first column.',
    'cl-dc': String.raw`At steady state \(s=0\): \(T(0)=\dfrac{G(0)}{1+G(0)H}\).`,
    'rl-centroid': String.raw`\(\sigma_a=\dfrac{\sum\text{poles}-\sum\text{zeros}}{n-m}\); the first angle is \(180^\circ/(n-m)\).`,
    'rl-break': String.raw`Write \(K=-s(s+a)(s+b)\), differentiate, set \(dK/ds=0\) and keep the root that lies between 0 and the first pole.`,
    'rl-gain': String.raw`Magnitude condition: K = (distance from each pole to the point) multiplied together. Then \(\zeta=\cos\theta=|\sigma|/|s|\).`,
    'bode-db': String.raw`\(|G(j\omega)|=K/\sqrt{\omega^2+a^2}\); convert with \(20\log_{10}\). Phase is \(-\tan^{-1}(\omega/a)\).`,
    'pm': String.raw`Set \(|G(j\omega)|=1\): \(\omega\sqrt{\omega^2+a^2}=K\) is a quadratic in \(\omega^2\). Then \(PM=90^\circ-\tan^{-1}(\omega_{gc}/a)\).`,
    'lead-alpha': String.raw`\(\alpha=\dfrac{1-\sin\phi_m}{1+\sin\phi_m}\); the new crossover is where \(|KG|=-10\log_{10}(1/\alpha)\) dB.`,
    'zn': 'Ultimate-gain table: PI uses 0.45 Kcr and Pcr/1.2; PID uses 0.6 Kcr, 0.5 Pcr and 0.125 Pcr.',
    'pi-place': String.raw`The closed loop is \(s^2+(a+K_p)s+K_i\). Match it to \(s^2+2\zeta\omega_ns+\omega_n^2\) term by term.`,
    'kv': String.raw`\(K_v=\lim_{s\to0}sG(s)\): cancel the integrator and put s = 0 in what is left.`,
  };
  G.forEach((g) => { g.hint = hints[g.id]; });
  CSD.generators = G;
})(typeof window !== 'undefined' ? window : globalThis);
