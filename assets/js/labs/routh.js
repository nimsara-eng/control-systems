/* Routh–Hurwitz lab: table with ε and auxiliary-polynomial handling, and K-range finder. */
(function (root) {
  'use strict';
  const CSD = root.CSD, M = CSD.M, ui = CSD.ui;
  const f = (x, s) => M.fmt(x, s || 4);

  const presets = [
    { name: 'K/(s(s+1)(s+2))', c: '1, 3, 2, K' },
    { name: 'K(s+1)/(s(s−1)(s+6))', c: '1, 5, K-6, K' },
    { name: 'K/((s+1)(s+2)(s+3))', c: '1, 6, 11, 6+K' },
    { name: 'ε case', c: '1, 1, 2, 2, 3' },
    { name: 'Row of zeros', c: '1, 3, 2, 6' },
    { name: 'Nise 5th order', c: '1, 2, 3, 6, 5, 3' },
    { name: 'Two parameters (K, fixed a=4)', c: '1, 4, 2+K, 4K' },
  ];

  function cell(v, epsUsed, isEps) {
    if (isEps) return 'ε';
    if (epsUsed && Math.abs(v) > 1e4) return v < 0 ? '→ −∞' : '→ +∞';
    return f(v);
  }

  CSD.labs['lab-routh'] = {
    title: 'Routh–Hurwitz lab',
    unit: 2,
    blurb: 'Type the characteristic polynomial’s coefficients, highest power first. Use K for an unknown gain to get the stable range, the critical gain and the oscillation frequency.',
    mount(el) {
      const body = ui.labShell(el, this);
      body.innerHTML = `<div class="lab"><div class="main">
<div class="panel o1"><div class="field"><label for="rh-in">Coefficients (highest power first)</label>
<input type="text" id="rh-in" value="1, 3, 2, K" autocomplete="off" spellcheck="false"><span class="hint">Example: <code>1, 3, 2, K</code> means s³ + 3s² + 2s + K. You can also type a polynomial in s, like <code>(s+1)(s+2)(s+3)+10</code>.</span></div>
<div class="presets" id="rh-presets" style="margin-top:10px"></div></div>
<div class="panel o2" id="rh-k"></div>
<div class="panel" id="rh-table"></div>
</div><div class="side">
<div class="panel o3" id="rh-verdict" aria-live="polite"></div>
<div class="panel"><h3 style="margin-top:0">How to read it</h3><ul class="clean small">
<li>Each sign change down the first column = one right half-plane root.</li>
<li><b>ε</b> marks a zero in the first column replaced by a small positive number.</li>
<li>A blue row came from the derivative of the auxiliary polynomial (the row above it was followed by a row of zeros).</li>
<li>The roots are shown so you can check the table.</li></ul></div>
</div></div>`;
      const inp = body.querySelector('#rh-in');
      const pre = body.querySelector('#rh-presets');
      pre.innerHTML = presets.map((p, i) => `<button class="ghost" data-i="${i}">${ui.esc(p.name)}</button>`).join('');
      pre.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; inp.value = presets[+b.dataset.i].c; st.K = null; run(); });
      const st = { K: null };
      inp.addEventListener('input', () => { st.K = null; run(); });

      function parse(str) {
        str = str.trim();
        if (/K/.test(str)) {
          const parts = str.split(',').map((x) => x.trim()).filter(Boolean);
          return { fns: parts.map(M.compileK), hasK: true };
        }
        if (/s/.test(str) || !/[,\s]/.test(str.replace(/^\s+|\s+$/g, ''))) {
          const p = M.parsePoly(str);
          return { fns: p.map((c) => () => c), hasK: false };
        }
        const parts = str.split(/[,\s]+/).filter(Boolean).map(Number);
        if (!parts.every(Number.isFinite)) throw new Error('Could not read the coefficients.');
        return { fns: parts.map((c) => () => c), hasK: false };
      }

      function table(coeffs) {
        const r = M.routh(coeffs);
        let html = '<h3 style="margin-top:0">Routh array</h3><div class="scroll"><table class="data"><thead><tr><th>Row</th>';
        const width = r.rows[0].vals.length;
        for (let i = 0; i < width; i++) html += `<th>${i === 0 ? 'first column' : 'col ' + (i + 1)}</th>`;
        html += '<th></th></tr></thead><tbody>';
        r.rows.forEach((row, idx) => {
          const prev = idx > 0 ? r.rows[idx - 1].vals[0] : null;
          const change = prev !== null && Math.sign(prev) !== Math.sign(row.vals[0]) && row.vals[0] !== 0 && prev !== 0;
          html += `<tr class="${change ? 'flag' : ''}"${row.aux ? ' style="color:var(--blue)"' : ''}><td>${ui.tex('s^{' + row.power + '}')}</td>`;
          row.vals.forEach((v, i) => { html += `<td>${cell(v, r.epsUsed, row.eps && i === 0)}</td>`; });
          html += `<td>${change ? 'sign change' : ''}</td></tr>`;
        });
        html += '</tbody></table></div>';
        const notes = r.notes.map((n) => n.kind === 'epsilon'
          ? `<li>Zero in the first column of row ${ui.tex('s^{' + n.power + '}')}: replaced by ε → 0⁺.</li>`
          : `<li>Row ${ui.tex('s^{' + n.power + '}')} was all zeros. Auxiliary polynomial ${ui.tex('P(s)=' + M.polyTex(n.aux))} from row ${ui.tex('s^{' + n.auxPower + '}')}; its roots ${ui.tex(ui.rootsTex(M.roots(n.aux)))} are symmetric about the origin. Row replaced by ${ui.tex("P'(s)=" + M.polyTex(M.pder(n.aux)))}.</li>`).join('');
        if (notes) html += `<ul class="clean small" style="margin-top:10px">${notes}</ul>`;
        return { html, r };
      }

      function run() {
        const vEl = body.querySelector('#rh-verdict'), tEl = body.querySelector('#rh-table'), kEl = body.querySelector('#rh-k');
        let P;
        try { P = parse(inp.value); } catch (e) { vEl.innerHTML = `<p class="err">${ui.esc(e.message)}</p>`; tEl.innerHTML = ''; kEl.hidden = true; return; }
        if (P.fns.length < 2) { vEl.innerHTML = '<p class="err">Enter at least two coefficients.</p>'; tEl.innerHTML = ''; kEl.hidden = true; return; }
        kEl.hidden = !P.hasK;
        if (P.hasK) {
          const ranges = M.stableKRanges(P.fns);
          const rtxt = ranges.length ? ranges.map(([a, b]) => ui.tex((Number.isFinite(a) ? f(a) + '<' : '') + 'K' + (Number.isFinite(b) ? '<' + f(b) : ''))).join(' and ') : 'no value of K';
          const bounds = [];
          ranges.forEach(([a, b]) => [a, b].forEach((k) => {
            if (!Number.isFinite(k)) return;
            const rts = M.roots(P.fns.map((fn) => fn(k)));
            const jw = rts.filter((z) => Math.abs(z.re) < 1e-4 * Math.max(1, Math.abs(z.im)) && z.im >= 0);
            bounds.push(`At ${ui.tex('K=' + f(k))}: ${jw.length ? 'roots on the jω axis at ' + ui.tex(jw.map((z) => (z.im < 1e-6 ? '0' : '\\pm j' + f(z.im))).join(',\\ ')) + (jw.some((z) => z.im > 1e-6) ? ' (oscillation at ω = ' + f(jw.find((z) => z.im > 1e-6).im) + ' rad/s)' : '') : 'a root crosses the jω axis'}.`);
          }));
          if (st.K === null) {
            const r0 = ranges.find((r) => r[1] > 0);
            st.K = r0 ? (Number.isFinite(r0[1]) ? +(r0[1] / 2).toPrecision(3) : Math.max(1, Number.isFinite(r0[0]) ? r0[0] + 1 : 1)) : 1;
          }
          kEl.innerHTML = `<h3 style="margin-top:0">Stable for ${rtxt}</h3><ul class="clean small">${bounds.map((b) => '<li>' + b + '</li>').join('')}</ul>
<div class="row"><label for="rh-kv">Show the table at K =</label><input type="number" id="rh-kv" step="any" value="${st.K}" style="width:9em"></div>`;
          kEl.querySelector('#rh-kv').addEventListener('input', (e) => { const v = parseFloat(e.target.value); if (Number.isFinite(v)) { st.K = v; draw(); } });
        }
        draw();
        function draw() {
          const coeffs = P.fns.map((fn) => fn(st.K === null ? 0 : st.K));
          if (!coeffs.every(Number.isFinite)) { tEl.innerHTML = '<p class="err">Coefficients are not finite at this K.</p>'; return; }
          if (Math.abs(coeffs[0]) < 1e-12) { tEl.innerHTML = '<p class="err">The leading coefficient is zero at this K.</p>'; return; }
          const { html, r } = table(coeffs);
          tEl.innerHTML = html;
          const rts = M.roots(coeffs);
          const rhp = rts.filter((z) => z.re > 1e-7).length, jw = rts.filter((z) => Math.abs(z.re) <= 1e-7).length;
          const signOk = coeffs.every((c) => Math.sign(c) === Math.sign(coeffs[0]) && c !== 0);
          const verdict = rhp ? `<span class="status bad">Unstable: ${rhp} RHP root${rhp > 1 ? 's' : ''}</span>` : jw ? '<span class="status bad">Marginally stable</span>' : '<span class="status">Stable</span>';
          vEl.innerHTML = `<p style="margin:0 0 10px">${verdict}</p>
<p class="small" style="margin:0 0 6px">${ui.tex(M.polyTex(coeffs) + '=0')}</p>
<p class="small" style="margin:0 0 6px">Necessary condition (all coefficients same sign, none missing): <b>${signOk ? 'met' : 'fails'}</b></p>
<p class="small" style="margin:0 0 6px">Sign changes in the first column: <b>${r.changes}</b></p>
<p class="small" style="margin:0">Roots: ${ui.tex(ui.rootsTex(rts))}</p>`;
        }
      }
      run();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
