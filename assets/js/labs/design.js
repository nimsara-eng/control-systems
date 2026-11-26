/* Compensator design lab: lead / lag on the Bode plot and lead on the root locus, step by step. */
(function (root) {
  'use strict';
  const CSD = root.CSD, M = CSD.M, ui = CSD.ui;
  const f = (x, s) => M.fmt(x, s || 4);
  const t = (x, s) => f(x, s).replace(/−/g, '-');

  const modes = [
    { id: 'lead', name: 'Lead (Bode)' },
    { id: 'lag', name: 'Lag (Bode)' },
    { id: 'rl', name: 'Lead (root locus)' },
  ];
  const presets = {
    lead: [
      { name: 'Ogata: 4/(s(s+2)), Kv 20, PM 50°', n: '4', d: 's(s+2)', kv: 20, pm: 50, ex: 6 },
      { name: '1/(s(s+1)), Kv 10, PM 45°', n: '1', d: 's(s+1)', kv: 10, pm: 45, ex: 5 },
      { name: 'Hard case: 1/(s(s+1)(s+4)), Kv 2, PM 45°', n: '1', d: 's(s+1)(s+4)', kv: 2, pm: 45, ex: 8 },
    ],
    lag: [
      { name: 'Ogata: 1/(s(s+1)(0.5s+1)), Kv 5, PM 40°', n: '1', d: 's(s+1)(0.5s+1)', kv: 5, pm: 40, ex: 12 },
      { name: '1/((s+1)(s+2)(s+3)), Kp 20, PM 45°', n: '1', d: '(s+1)(s+2)(s+3)', kv: 20, pm: 45, ex: 10 },
    ],
    rl: [
      { name: 'Ogata: 10/(s(s+1)), ζ 0.5, ωn 3', n: '10', d: 's(s+1)', z: 0.5, wn: 3 },
      { name: '4/(s(s+2)), ζ 0.5, ωn 4', n: '4', d: 's(s+2)', z: 0.5, wn: 4 },
      { name: '1/(s(s+4)(s+6)), ζ 0.5, ωn 4', n: '1', d: 's(s+4)(s+6)', z: 0.5, wn: 4 },
    ],
  };

  CSD.labs['lab-lead'] = {
    title: 'Compensator design lab',
    unit: 5,
    blurb: 'Lead and lag design exactly as in Ogata, one numbered step at a time, with before/after Bode plots, root loci and step responses. Change the numbers and the steps update.',
    mount(el) {
      const body = ui.labShell(el, this);
      body.innerHTML = `<div class="row" style="margin-bottom:14px"><div class="seg" id="dz-mode">${modes.map((m) => `<button data-m="${m.id}">${m.name}</button>`).join('')}</div></div>
<div class="lab"><div class="main">
<div class="panel o2" id="dz-figs"></div>
<div class="panel"><h3 style="margin-top:0">Design steps</h3><div id="dz-steps"></div></div>
</div><div class="side"><div class="panel o1" id="dz-inputs"></div><div class="panel o3" id="dz-result" aria-live="polite"></div></div></div>`;
      const st = { mode: 'lead' };
      const modeEl = body.querySelector('#dz-mode');
      modeEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.mode = b.dataset.m; setup(); });

      function setup() {
        modeEl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.m === st.mode));
        const inp = body.querySelector('#dz-inputs');
        const p0 = presets[st.mode][0];
        if (st.mode === 'rl') {
          inp.innerHTML = `<h3 style="margin-top:0">Plant and specs</h3><div class="fields">
<div class="field"><label for="dz-n">Numerator</label><input type="text" id="dz-n" value="${p0.n}"></div>
<div class="field"><label for="dz-d">Denominator</label><input type="text" id="dz-d" value="${p0.d}"></div>
<div class="field"><label for="dz-z">Damping ζ</label><input type="number" id="dz-z" value="${p0.z}" step="0.05" min="0.1" max="0.95"></div>
<div class="field"><label for="dz-wn">ωn (rad/s)</label><input type="number" id="dz-wn" value="${p0.wn}" step="0.5" min="0.1"></div>
<div class="field"><label for="dz-meth">Zero placement</label><select id="dz-meth"><option value="bisector">Bisector method</option><option value="below">Zero below the desired pole</option><option value="custom">Zero at a chosen point</option></select></div>
<div class="field" id="dz-zc-f" hidden><label for="dz-zc">Zero at s = −</label><input type="number" id="dz-zc" value="1" step="0.1" min="0.01"></div></div>
<p class="err" id="dz-err" role="alert" hidden></p><div class="presets" id="dz-pre" style="margin-top:10px"></div>`;
        } else {
          inp.innerHTML = `<h3 style="margin-top:0">Plant and specs</h3><div class="fields">
<div class="field"><label for="dz-n">Numerator</label><input type="text" id="dz-n" value="${p0.n}"></div>
<div class="field"><label for="dz-d">Denominator</label><input type="text" id="dz-d" value="${p0.d}"></div>
<div class="field"><label for="dz-kv" id="dz-kvl">Required error constant</label><input type="number" id="dz-kv" value="${p0.kv}" step="any" min="0.001"><span class="hint" id="dz-kvh"></span></div>
<div class="field"><label for="dz-pm">Required PM (°)</label><input type="number" id="dz-pm" value="${p0.pm}" step="1" min="5" max="85"></div>
<div class="field"><label for="dz-ex">Safety angle (°)</label><input type="number" id="dz-ex" value="${p0.ex}" step="1" min="0" max="25"></div></div>
<p class="err" id="dz-err" role="alert" hidden></p><div class="presets" id="dz-pre" style="margin-top:10px"></div>`;
        }
        const pre = inp.querySelector('#dz-pre');
        pre.innerHTML = presets[st.mode].map((p, i) => `<button class="ghost" data-i="${i}">${ui.esc(p.name)}</button>`).join('');
        pre.addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b) return;
          const p = presets[st.mode][+b.dataset.i];
          inp.querySelector('#dz-n').value = p.n; inp.querySelector('#dz-d').value = p.d;
          if (st.mode === 'rl') { inp.querySelector('#dz-z').value = p.z; inp.querySelector('#dz-wn').value = p.wn; }
          else { inp.querySelector('#dz-kv').value = p.kv; inp.querySelector('#dz-pm').value = p.pm; inp.querySelector('#dz-ex').value = p.ex; }
          run();
        });
        inp.querySelectorAll('input,select').forEach((i) => i.addEventListener('change', run));
        const figs = body.querySelector('#dz-figs');
        if (st.mode === 'rl') {
          figs.innerHTML = `<div class="grid2"><div><p class="small muted" style="margin:0 0 4px">Root locus after compensation</p><div class="fig" id="dz-rl"></div></div><div><p class="small muted" style="margin:0 0 4px">Closed-loop step response</p><div class="fig" id="dz-step"></div></div></div>
<div class="legend"><span><i class="alt"></i>before</span><span><i class="accent"></i>after</span><span><i></i>compensated locus</span></div>`;
          st.rlPlot = CSD.Plot.create(figs.querySelector('#dz-rl'), { equal: true, zeroAxes: true, xlabel: 'σ', ylabel: 'jω' });
        } else {
          figs.innerHTML = `<div class="fig" id="dz-mag"></div><div class="fig short" id="dz-ph" style="margin-top:6px"></div>
<div class="legend"><span><i class="alt"></i>K·G(s) before</span><span><i class="accent"></i>Gc(s)·G(s) after</span></div>
<p class="small muted" style="margin:14px 0 4px">Closed-loop step response</p><div class="fig short" id="dz-step"></div>`;
          st.mag = CSD.Plot.create(figs.querySelector('#dz-mag'), { xlog: true, ylabel: 'magnitude (dB)', onHover: (x) => CSD.labs['lab-bode'].hoverMag(st.mag)(x) });
          st.ph = CSD.Plot.create(figs.querySelector('#dz-ph'), { xlog: true, xlabel: 'ω (rad/s)', ylabel: 'phase (°)', onHover: (x) => CSD.labs['lab-bode'].hoverPh(st.ph)(x) });
        }
        st.step = CSD.Plot.create(figs.querySelector('#dz-step'), { xlabel: 'time (s)', ylabel: 'y(t)' });
        run();
      }

      function stepCompare(T0, T1) {
        const ok0 = M.isStablePoly(T0.den), ok1 = M.isStablePoly(T1.den);
        let tEnd = 10;
        if (ok1) tEnd = Math.min(M.suggestTend(T1.den), 60);
        if (ok0) tEnd = Math.max(tEnd, Math.min(M.suggestTend(T0.den), 3 * tEnd));
        const lines = [];
        const i0 = ok0 ? M.simulate(T0, { tEnd, n: 700 }) : null, i1 = ok1 ? M.simulate(T1, { tEnd, n: 700 }) : null;
        if (i0) lines.push({ x: i0.t, y: i0.y, cls: 'alt' });
        if (i1) lines.push({ x: i1.t, y: i1.y, cls: 'accent' });
        const all = [].concat(i0 ? i0.y : [], i1 ? i1.y : []);
        st.step.set({ lines, hlines: [{ y: 1 }], xRange: [0, tEnd], yRange: [Math.min(0, ...all) - 0.05, Math.min(Math.max(1.3, ...all) * 1.05, 3)] });
        return { s0: i0 ? M.stepInfo(i0.t, i0.y) : null, s1: i1 ? M.stepInfo(i1.t, i1.y) : null, ok0, ok1 };
      }

      function run() {
        const inp = body.querySelector('#dz-inputs'), err = inp.querySelector('#dz-err');
        const nIn = inp.querySelector('#dz-n'), dIn = inp.querySelector('#dz-d');
        let g;
        try { g = ui.parseTF(nIn.value, dIn.value); } catch (e) { ui.fieldError(body, err, nIn, dIn, e); return; }
        ui.fieldError(body, err, nIn, dIn, null);
        if (st.mode === 'rl') return runRL(g, inp, err);
        const ec = M.errorConstants(g);
        const cName = ec.type === 0 ? 'K_p' : ec.type === 1 ? 'K_v' : 'K_a';
        inp.querySelector('#dz-kvl').textContent = 'Required ' + (ec.type === 0 ? 'Kp' : ec.type === 1 ? 'Kv' : 'Ka');
        inp.querySelector('#dz-kvh').textContent = `Plant is type ${ec.type}, so the spec is ${ec.type === 0 ? 'Kp' : ec.type === 1 ? 'Kv' : 'Ka'}.`;
        if (ec.type > 2) { err.textContent = 'Type 3+ plants are not handled here.'; err.hidden = false; return; }
        const Kreq = parseFloat(inp.querySelector('#dz-kv').value), pm = parseFloat(inp.querySelector('#dz-pm').value), ex = parseFloat(inp.querySelector('#dz-ex').value);
        if (!(Kreq > 0 && pm > 0 && ex >= 0)) { err.textContent = 'Enter positive specs.'; err.hidden = false; return; }
        const d = st.mode === 'lead' ? M.designLeadBode(g, Kreq, pm, ex) : M.designLagBode(g, Kreq, pm, ex, 10);
        const steps = [];
        const cNow = ec.type === 0 ? ec.Kp : ec.type === 1 ? ec.Kv : ec.Ka;
        steps.push(`Error constant of the plant: ${ui.tex(cName + '=' + t(cNow))}. Required ${ui.tex(cName + '=' + t(Kreq))}, so ${ui.tex('K=' + t(d.K))} and ${ui.tex(ui.tfTex(d.G1, 'G_1=KG'))}.`);
        steps.push(`Bode plot of ${ui.tex('G_1')}: ${ui.tex('\\omega_{gc}=' + t(d.m0.wgc, 3) + '\\ \\text{rad/s}')}, ${ui.tex('PM=' + t(d.m0.pm, 3) + '^\\circ')}${Number.isFinite(d.m0.gmDb) ? ', ' + ui.tex('GM=' + t(d.m0.gmDb, 3) + '\\ \\text{dB}') : ''}${d.m0.pm < 0 ? ' — the uncompensated loop is unstable' : ''}.`);
        let Gc = null, L = null;
        if (st.mode === 'lead') {
          if (d.noLeadNeeded) steps.push(`The phase margin is already met with ${ui.tex('K=' + t(d.K))}. No lead network is needed.`);
          else {
            steps.push(`Lead angle needed: ${ui.tex('\\phi_m=' + t(pm) + '-' + t(d.m0.pm, 3) + '+' + t(ex) + '=' + t(d.phiM, 3) + '^\\circ')}.${d.warning ? ' <span class="err">' + d.warning + '</span>' : ''}`);
            steps.push(`${ui.tex('\\alpha=\\dfrac{1-\\sin\\phi_m}{1+\\sin\\phi_m}=' + t(d.alpha))}.`);
            steps.push(`New crossover where ${ui.tex('|G_1|=-10\\log(1/\\alpha)=' + t(d.targetDb, 3) + '\\ \\text{dB}')}: ${ui.tex('\\omega_m=' + t(d.wm) + '\\ \\text{rad/s}')}.`);
            steps.push(`${ui.tex('T=\\dfrac{1}{\\omega_m\\sqrt\\alpha}=' + t(d.T))}: zero at ${ui.tex('1/T=' + t(d.zero))}, pole at ${ui.tex('1/(\\alpha T)=' + t(d.pole))}.`);
            steps.push(`${ui.tex('K_c=K/\\alpha=' + t(d.Kc))}, so ${ui.tex('G_c(s)=' + t(d.Kc) + '\\dfrac{s+' + t(d.zero) + '}{s+' + t(d.pole) + '}')}.`);
            steps.push(`Check: ${ui.tex('PM=' + t(d.m1.pm, 3) + '^\\circ')} at ${ui.tex('\\omega_{gc}=' + t(d.m1.wgc, 3))}, ${ui.tex('GM=' + (Number.isFinite(d.m1.gmDb) ? t(d.m1.gmDb, 3) + '\\ \\text{dB}' : '\\infty'))}. ${d.m1.pm >= pm ? '<b>Spec met.</b>' : '<span class="err">Short of the spec. Raise the safety angle and redo steps 3–7; if that stops helping, the phase falls too steeply near crossover for a single lead — use lag or lag–lead.</span>'}`);
            Gc = d.Gc; L = d.L;
          }
        } else {
          if (d.error) steps.push(`<span class="err">${d.error}</span>`);
          else if (d.noLagNeeded) steps.push('The phase margin is already met; no lag network is needed.');
          else {
            steps.push(`Target phase ${ui.tex('-180^\\circ+' + t(pm) + '^\\circ+' + t(ex) + '^\\circ=' + t(d.phTarget) + '^\\circ')} occurs at ${ui.tex('\\omega_{gc}\'=' + t(d.wgcNew) + '\\ \\text{rad/s}')}: this becomes the new crossover.`);
            steps.push(`There ${ui.tex('|G_1|=' + t(d.magAtNew, 3) + '\\ \\text{dB}')}, so the network must attenuate by that much: ${ui.tex('\\beta=10^{' + t(d.magAtNew, 3) + '/20}=' + t(d.beta))}.`);
            steps.push(`Zero one decade below: ${ui.tex('1/T=\\omega_{gc}\'/10=' + t(d.zero))}; pole ${ui.tex('1/(\\beta T)=' + t(d.pole))}.`);
            steps.push(`${ui.tex('K_c=K/\\beta=' + t(d.Kc))}, so ${ui.tex('G_c(s)=' + t(d.Kc) + '\\dfrac{s+' + t(d.zero) + '}{s+' + t(d.pole) + '}')}.`);
            steps.push(`Check: ${ui.tex('PM=' + t(d.m1.pm, 3) + '^\\circ')}, ${ui.tex('GM=' + (Number.isFinite(d.m1.gmDb) ? t(d.m1.gmDb, 3) + '\\ \\text{dB}' : '\\infty'))}. ${d.m1.pm >= pm ? '<b>Spec met.</b>' : '<span class="err">Short of the spec — add more safety angle.</span>'}`);
            Gc = d.Gc; L = d.L;
          }
        }
        body.querySelector('#dz-steps').innerHTML = '<ol class="steps">' + steps.map((s) => `<li><div>${s}</div></li>`).join('') + '</ol>';
        const systems = [{ g: d.G1, cls: 'alt' }];
        if (L) systems.push({ g: L, cls: 'accent' });
        CSD.labs['lab-bode'].drawBode(st.mag, st.ph, systems);
        const T0 = M.tfFeedback(d.G1), T1 = L ? M.tfFeedback(L) : T0;
        const s = stepCompare(T0, T1);
        const ec1 = L ? M.errorConstants(L) : M.errorConstants(d.G1);
        body.querySelector('#dz-result').innerHTML = `<h3 style="margin-top:0">Result</h3>${Gc ? `<div>${ui.tex(ui.tfTex(Gc, 'G_c(s)'), true)}</div>` : ''}` + ui.readouts([
          { k: 'PM before', v: f(d.m0.pm, 3), u: '°' },
          { k: 'PM after', v: L ? f(d.m1.pm, 3) : '—', u: '°', hot: true },
          { k: 'GM after', v: L ? (Number.isFinite(d.m1.gmDb) ? f(d.m1.gmDb, 3) : '∞') : '—', u: 'dB' },
          { k: ec.type === 0 ? 'Kp after' : ec.type === 1 ? 'Kv after' : 'Ka after', v: f(ec.type === 0 ? ec1.Kp : ec.type === 1 ? ec1.Kv : ec1.Ka, 4) },
          { k: '%OS before', v: s.ok0 && s.s0 ? f(s.s0.overshoot, 3) : 'unstable', u: s.ok0 ? '%' : '' },
          { k: '%OS after', v: s.ok1 && s.s1 ? f(s.s1.overshoot, 3) : 'unstable', u: s.ok1 ? '%' : '', hot: true },
        ]);
      }

      function runRL(g, inp, err) {
        const z = parseFloat(inp.querySelector('#dz-z').value), wn = parseFloat(inp.querySelector('#dz-wn').value);
        const meth = inp.querySelector('#dz-meth').value;
        inp.querySelector('#dz-zc-f').hidden = meth !== 'custom';
        if (!(z > 0 && z < 1 && wn > 0)) { err.textContent = 'Need 0 < ζ < 1 and ωn > 0.'; err.hidden = false; return; }
        const sd = M.C(-z * wn, wn * Math.sqrt(1 - z * z));
        const d = M.designLeadRL(g, sd, meth, parseFloat(inp.querySelector('#dz-zc').value));
        const steps = [];
        const T0 = M.tfFeedback(g);
        steps.push(`Uncompensated closed-loop poles: ${ui.tex(ui.rootsTex(M.roots(T0.den)))}.`);
        steps.push(`Desired dominant pole: ${ui.tex('s_d=-\\zeta\\omega_n+j\\omega_n\\sqrt{1-\\zeta^2}=' + M.fmtC(sd, 4).replace(/−/g, '-'))} (gives ${f(M.so.overshoot(z), 3)}% OS, ${ui.tex('T_s=' + t(4 / (z * wn), 3) + '\\ \\text{s}')}).`);
        const angShow = M.norm180(d.angG) > 0 ? M.norm180(d.angG) - 360 : M.norm180(d.angG);
        steps.push(`Angle of the plant there: ${ui.tex('\\angle G(s_d)=' + t(angShow, 4) + '^\\circ')}. Angle deficiency ${ui.tex('\\phi=-180^\\circ-\\angle G(s_d)=' + t(d.phi, 4) + '^\\circ')}.${d.warning ? ' <span class="err">' + d.warning + '</span>' : ''}`);
        let L = null;
        if (d.noLeadNeeded) steps.push(`No lead needed: the locus already passes through ${ui.tex('s_d')} (or the angle has the wrong sign). Gain there ${ui.tex('K=' + t(d.K))}.`);
        else if (d.error) steps.push(`<span class="err">${d.error}</span>`);
        else {
          steps.push(meth === 'bisector'
            ? `Bisector method: bisect the angle between the horizontal through ${ui.tex('s_d')} and the line to the origin; lines at ${ui.tex('\\pm\\phi/2')} give zero at ${ui.tex('s=-' + t(d.zc))} and pole at ${ui.tex('s=-' + t(d.pc))}.`
            : `Zero at ${ui.tex('s=-' + t(d.zc))}; its angle to ${ui.tex('s_d')} is ${ui.tex(t(M.deg(Math.atan2(sd.im, sd.re + d.zc)), 4) + '^\\circ')}. The pole must subtend ${ui.tex(t(M.deg(Math.atan2(sd.im, sd.re + d.zc)) - d.phi, 4) + '^\\circ')}, so it sits at ${ui.tex('s=-' + t(d.pc))}.`);
          steps.push(`Magnitude condition at ${ui.tex('s_d')}: ${ui.tex('K_c=\\dfrac{1}{|G_c\'(s_d)G(s_d)|}=' + t(d.K))}, so ${ui.tex('G_c(s)=' + t(d.K) + '\\dfrac{s+' + t(d.zc) + '}{s+' + t(d.pc) + '}')}.`);
          L = d.L;
          const cl = M.roots(M.tfFeedback(L).den);
          const others = cl.filter((p) => Math.hypot(p.re - sd.re, Math.abs(p.im) - sd.im) > 1e-3 * wn);
          steps.push(`Check the other closed-loop poles: ${ui.tex(ui.rootsTex(others))}. ${others.every((p) => p.re < 5 * sd.re) ? 'They are far enough left.' : 'One is close to the dominant pair (or to the zero), so expect the overshoot to differ from the target: check the step response.'}`);
        }
        body.querySelector('#dz-steps').innerHTML = '<ol class="steps">' + steps.map((s) => `<li><div>${s}</div></li>`).join('') + '</ol>';
        const target = L || g;
        const rl = M.rootLocus(target.num, target.den);
        const pts = [{ x: sd.re, y: sd.im, shape: 'dot', cls: 'alt', r: 7, label: 'sd' }, { x: sd.re, y: -sd.im, shape: 'dot', cls: 'alt', r: 7 }];
        if (L) M.roots(M.tfFeedback(L).den).forEach((p) => pts.push({ x: p.re, y: p.im, shape: 'dot', r: 5 }));
        CSD.labs['lab-rlocus'].drawLocus(st.rlPlot, rl, { zeta: z, extraPoints: pts });
        const s = stepCompare(T0, L ? M.tfFeedback(L) : T0);
        const ec0 = M.errorConstants(g), ec1 = M.errorConstants(L || g);
        body.querySelector('#dz-result').innerHTML = `<h3 style="margin-top:0">Result</h3>${L ? `<div>${ui.tex(ui.tfTex(d.Gc, 'G_c(s)'), true)}</div>` : ''}` + ui.readouts([
          { k: '%OS before', v: s.ok0 ? f(s.s0.overshoot, 3) : 'unstable', u: s.ok0 ? '%' : '' },
          { k: '%OS after', v: s.ok1 ? f(s.s1.overshoot, 3) : 'unstable', u: s.ok1 ? '%' : '', hot: true },
          { k: 'Ts before', v: s.ok0 && Number.isFinite(s.s0.ts) ? f(s.s0.ts, 3) : '—', u: 's' },
          { k: 'Ts after', v: s.ok1 && Number.isFinite(s.s1.ts) ? f(s.s1.ts, 3) : '—', u: 's', hot: true },
          { k: 'Kv before', v: f(ec0.Kv, 3) },
          { k: 'Kv after', v: f(ec1.Kv, 3) },
        ]);
      }
      setup();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
