/* Unit 2 — Dynamic response and stability (LO-1) */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  CSD.units = CSD.units || [];
  CSD.units.push({
    id: 'unit-2', n: 2, lo: 'LO-1',
    title: 'Time response and stability',
    short: 'Response',
    blurb: 'Poles and zeros, first and second-order specs, steady-state error, Routh–Hurwitz.',
    lessons: [
      {
        id: 'u2-splane', title: 'Pole location tells you the response',
        html: String.raw`
<p>Write \(s=\sigma+j\omega\). Each closed-loop pole produces one term (a <b>mode</b>) in the natural response:</p>
<table>
<tr><th>Pole location</th><th>Mode in \(y(t)\)</th><th>Behaviour</th></tr>
<tr><td>Real, negative: \(s=-a\)</td><td>\(Ae^{-at}\)</td><td>Decays, no oscillation. Further left = faster.</td></tr>
<tr><td>Complex LHP: \(-\sigma\pm j\omega_d\)</td><td>\(Ae^{-\sigma t}\sin(\omega_dt+\phi)\)</td><td>Decaying oscillation. \(\sigma\) sets decay, \(\omega_d\) sets frequency.</td></tr>
<tr><td>On the \(j\omega\) axis: \(\pm j\omega\)</td><td>\(A\sin(\omega t+\phi)\)</td><td>Sustained oscillation: <b>marginally stable</b>.</td></tr>
<tr><td>At the origin</td><td>constant (or ramp if repeated)</td><td>Integrator.</td></tr>
<tr><td>Right half-plane</td><td>\(Ae^{+at}\), growing</td><td><b>Unstable.</b></td></tr>
</table>
<figure class="diagram" data-diagram="splane"></figure>
<div class="tip"><b>Exam tip.</b> Total response = forced response (from input poles) + natural response (from system poles). Stability depends only on the system (closed-loop) poles.</div>
<p><a class="lablink" href="#lab-step">Drag the poles in the step-response lab →</a></p>`
      },
      {
        id: 'u2-first', title: 'First-order systems',
        html: String.raw`
<div class="key">
\[ G(s)=\frac{K}{\tau s+1},\qquad y(t)=K\big(1-e^{-t/\tau}\big)\ \text{for a unit step} \]
<table>
<tr><th>Spec</th><th>Value</th></tr>
<tr><td>Pole</td><td>\(s=-1/\tau\)</td></tr>
<tr><td>Output at \(t=\tau\)</td><td>63.2% of final value</td></tr>
<tr><td>Rise time (10→90%)</td><td>\(T_r=2.2\tau\)</td></tr>
<tr><td>Settling time (2%)</td><td>\(T_s=4\tau\) (5%: \(3\tau\))</td></tr>
<tr><td>Initial slope</td><td>\(K/\tau\)</td></tr>
</table></div>
<div class="ex">
<p class="q"><b>Example.</b> \(G(s)=\dfrac{5}{s+2}\). Find \(K\), \(\tau\), \(T_r\), \(T_s\).</p>
<details><summary>Show solution</summary>
<p>Rewrite as \(\dfrac{2.5}{0.5s+1}\): \(K=2.5\), \(\tau=0.5\) s, \(T_r=1.1\) s, \(T_s=2\) s.</p>
</details></div>
<div class="warn"><b>Common mistake.</b> Reading \(\tau\) straight off \(\frac{5}{s+2}\) as 2. Always put the denominator in the form \(\tau s+1\) first: \(\tau=1/2\).</div>`
      },
      {
        id: 'u2-second', title: 'Second-order systems and time-domain specs',
        html: String.raw`
<div class="key">
\[ G(s)=\frac{\omega_n^2}{s^2+2\zeta\omega_ns+\omega_n^2},\qquad s_{1,2}=-\zeta\omega_n\pm j\omega_n\sqrt{1-\zeta^2}=-\sigma\pm j\omega_d \]
<p>\(\omega_n\) = natural frequency (distance of the pole from the origin), \(\zeta\) = damping ratio, \(\zeta=\cos\theta\) where \(\theta\) is the angle from the negative real axis.</p>
</div>
<table>
<tr><th>\(\zeta\)</th><th>Name</th><th>Poles</th><th>Step response</th></tr>
<tr><td>\(0\)</td><td>Undamped</td><td>\(\pm j\omega_n\)</td><td>Pure oscillation</td></tr>
<tr><td>\(0&lt;\zeta&lt;1\)</td><td>Underdamped</td><td>Complex pair</td><td>Overshoot, decaying ripple</td></tr>
<tr><td>\(1\)</td><td>Critically damped</td><td>Repeated real \(-\omega_n\)</td><td>Fastest with no overshoot</td></tr>
<tr><td>\(&gt;1\)</td><td>Overdamped</td><td>Two real</td><td>Sluggish, no overshoot</td></tr>
</table>
<p>Underdamped unit-step response: \(y(t)=1-\dfrac{e^{-\zeta\omega_nt}}{\sqrt{1-\zeta^2}}\sin(\omega_dt+\theta)\), \(\theta=\cos^{-1}\zeta\).</p>
<div class="key">
<p><b>The formulas you must know by heart</b></p>
\[ T_p=\frac{\pi}{\omega_d}=\frac{\pi}{\omega_n\sqrt{1-\zeta^2}}\qquad \%OS=100\,e^{-\zeta\pi/\sqrt{1-\zeta^2}} \]
\[ T_s\,(2\%)=\frac{4}{\zeta\omega_n}=\frac4\sigma\qquad T_s\,(5\%)=\frac{3}{\zeta\omega_n}\qquad T_r\,(0\text{–}100\%)=\frac{\pi-\theta}{\omega_d} \]
\[ \zeta=\frac{-\ln(\%OS/100)}{\sqrt{\pi^2+\ln^2(\%OS/100)}} \]
<p>10–90% rise time has no exact formula; \(T_r\approx\dfrac{1-0.4167\zeta+2.917\zeta^2}{\omega_n}\) (≈ \(1.8/\omega_n\) near \(\zeta=0.5\)).</p>
</div>
<table class="num">
<tr><th>\(\zeta\)</th><td>0.1</td><td>0.2</td><td>0.3</td><td>0.4</td><td>0.5</td><td>0.6</td><td>0.7</td><td>0.8</td><td>0.9</td></tr>
<tr><th>%OS</th><td>72.9</td><td>52.7</td><td>37.2</td><td>25.4</td><td>16.3</td><td>9.48</td><td>4.60</td><td>1.52</td><td>0.15</td></tr>
</table>
<h4>Specs as regions of the s-plane</h4>
<ul>
<li>Constant \(T_s\) → vertical line \(\sigma=4/T_s\). Faster settling = poles further left.</li>
<li>Constant \(T_p\) → horizontal line \(\omega_d=\pi/T_p\).</li>
<li>Constant %OS (\(\zeta\)) → radial line at angle \(\theta=\cos^{-1}\zeta\). Less overshoot = poles closer to the real axis.</li>
</ul>
<div class="ex">
<p class="q"><b>Example.</b> \(G(s)=\dfrac{36}{s^2+4.2s+36}\). Find \(\omega_n,\zeta,T_p,T_s,\%OS\).</p>
<details><summary>Show solution</summary>
<p>\(\omega_n^2=36\Rightarrow\omega_n=6\); \(2\zeta\omega_n=4.2\Rightarrow\zeta=0.35\).</p>
<p>\(\omega_d=6\sqrt{1-0.35^2}=5.62\) rad/s, \(T_p=\pi/5.62=0.559\) s, \(T_s=4/(0.35\times6)=1.90\) s, \(\%OS=100e^{-0.35\pi/0.9367}=30.9\%\).</p>
</details></div>
<div class="ex">
<p class="q"><b>Example (design).</b> Unity feedback, \(G(s)=\dfrac{K}{s(s+4)}\). Find \(K\) for \(\zeta=0.5\), then \(T_s\), \(T_p\) and %OS.</p>
<details><summary>Show solution</summary>
<p>\(T(s)=\dfrac{K}{s^2+4s+K}\Rightarrow\omega_n=\sqrt K\), \(2\zeta\omega_n=4\Rightarrow\omega_n=4\), so \(K=16\).</p>
<p>\(T_s=4/(\zeta\omega_n)=2\) s, \(T_p=\pi/(4\sqrt{0.75})=0.907\) s, %OS = 16.3%.</p>
</details></div>
<p><a class="lablink" href="#lab-step">See every formula move in the step-response lab →</a></p>`
      },
      {
        id: 'u2-higher', title: 'Extra poles, zeros and dominant poles',
        html: String.raw`
<ul>
<li><b>Dominant poles</b> are the closed-loop poles nearest the \(j\omega\) axis; they decay slowest and dominate the response.</li>
<li>Rule of thumb: if every other pole has a real part at least <b>5 times</b> further left than the dominant pair, the second-order formulas are a good approximation.</li>
<li>When you drop a far pole, keep the <b>DC gain</b>: \(\dfrac{50}{(s+10)(s^2+2s+5)}\approx\dfrac{5}{s^2+2s+5}\) (both have DC gain 1).</li>
<li>A pole and zero very close together almost <b>cancel</b>: that mode has a tiny residue.</li>
</ul>
<h4>Effect of an added zero at \(s=-a\)</h4>
<p>The response becomes \(y(t)+\frac1a\dot y(t)\): faster rise and <b>more overshoot</b>, more so the closer the zero is to the origin. A right-half-plane zero gives an initial <b>undershoot</b> (non-minimum-phase system).</p>
<h4>Effect of an added pole</h4>
<p>An extra LHP pole slows the response, reduces overshoot and adds phase lag. Close to the dominant pair it makes the system less stable in closed loop.</p>
<div class="tip"><b>Exam tip.</b> After using second-order formulas on a higher-order closed loop, write one sentence justifying it ("third pole at −2.33 is 7× further left than −0.33, so the approximation is valid"). Examiners give marks for that sentence.</div>`
      },
      {
        id: 'u2-ess', title: 'Steady-state error',
        html: String.raw`
<p>For unity feedback with open loop \(G(s)\): \(E(s)=\dfrac{R(s)}{1+G(s)}\) and \(e_{ss}=\lim_{s\to0}sE(s)\) — valid only if the closed loop is stable.</p>
<div class="key">
<p>The <b>system type</b> is the number of pure integrators (poles at \(s=0\)) in the open loop \(G(s)\).</p>
\[ K_p=\lim_{s\to0}G(s),\qquad K_v=\lim_{s\to0}sG(s),\qquad K_a=\lim_{s\to0}s^2G(s) \]
<table>
<tr><th>Input</th><th>\(e_{ss}\)</th><th>Type 0</th><th>Type 1</th><th>Type 2</th></tr>
<tr><td>Step \(A\,u(t)\)</td><td>\(\dfrac{A}{1+K_p}\)</td><td>\(\dfrac{A}{1+K_p}\)</td><td>0</td><td>0</td></tr>
<tr><td>Ramp \(At\)</td><td>\(\dfrac{A}{K_v}\)</td><td>\(\infty\)</td><td>\(\dfrac{A}{K_v}\)</td><td>0</td></tr>
<tr><td>Parabola \(\tfrac12At^2\)</td><td>\(\dfrac{A}{K_a}\)</td><td>\(\infty\)</td><td>\(\infty\)</td><td>\(\dfrac{A}{K_a}\)</td></tr>
</table></div>
<div class="ex">
<p class="q"><b>Example.</b> \(G(s)=\dfrac{10(s+2)}{s(s+5)}\), unity feedback. Find the steady-state errors for a unit step and a unit ramp.</p>
<details><summary>Show solution</summary>
<p>Closed loop \(s^2+15s+20\): stable. Type 1, so step error \(=0\).</p>
<p>\(K_v=\lim sG=\dfrac{10\cdot2}{5}=4\), so ramp error \(=1/4=0.25\).</p>
</details></div>
<h4>Non-unity feedback</h4>
<p>If \(H(s)\ne1\) and the error is defined as \(r-y\), convert to an equivalent unity-feedback loop with forward path \(G_e=\dfrac{G}{1+GH-G}\), then use the table on \(G_e\).</p>
<h4>Error caused by a disturbance</h4>
<p>Controller \(G_1\), plant \(G_2\), disturbance \(D\) entering between them: \(E_D(s)=-\dfrac{G_2}{1+G_1G_2}D(s)\). For a unit step disturbance \(e_{ss}=-\dfrac{1}{1/G_2(0)+G_1(0)}\). A large DC gain in the <b>controller</b> \(G_1\) (or an integrator in it) suppresses the disturbance.</p>
<div class="warn"><b>Common mistake.</b> Counting integrators in the <b>closed-loop</b> transfer function. System type is always read from the <b>open-loop</b> \(G(s)H(s)\).</div>
<p><a class="lablink" href="#lab-tf">Check \(K_p, K_v, K_a\) in the calculator →</a></p>`
      },
      {
        id: 'u2-routh', title: 'Stability and the Routh–Hurwitz criterion',
        html: String.raw`
<p>A linear system is <b>BIBO stable</b> if every bounded input gives a bounded output: all closed-loop poles strictly in the left half-plane. Poles on the \(j\omega\) axis (non-repeated) give marginal stability.</p>
<div class="key">
<p><b>Necessary condition:</b> all coefficients of the characteristic polynomial present and of the same sign. If not, stop: unstable (or marginal).</p>
<p><b>Routh array</b> for \(a_ns^n+a_{n-1}s^{n-1}+\dots+a_0\):</p>
<table class="routh">
<tr><th>\(s^n\)</th><td>\(a_n\)</td><td>\(a_{n-2}\)</td><td>\(a_{n-4}\)</td></tr>
<tr><th>\(s^{n-1}\)</th><td>\(a_{n-1}\)</td><td>\(a_{n-3}\)</td><td>\(a_{n-5}\)</td></tr>
<tr><th>\(s^{n-2}\)</th><td>\(b_1\)</td><td>\(b_2\)</td><td>…</td></tr>
<tr><th>\(s^{n-3}\)</th><td>\(c_1\)</td><td>\(c_2\)</td><td>…</td></tr>
</table>
\[ b_1=\frac{a_{n-1}a_{n-2}-a_na_{n-3}}{a_{n-1}},\quad b_2=\frac{a_{n-1}a_{n-4}-a_na_{n-5}}{a_{n-1}},\quad c_1=\frac{b_1a_{n-3}-a_{n-1}b_2}{b_1} \]
<p><b>Number of sign changes in the first column = number of right half-plane poles.</b></p>
</div>
<h4>Special case 1: a zero in the first column only</h4>
<p>Replace the 0 by a small positive \(\varepsilon\), carry on, then let \(\varepsilon\to0^+\) and count sign changes.</p>
<div class="ex">
<p class="q"><b>Example.</b> \(s^4+s^3+2s^2+2s+3\)</p>
<details><summary>Show solution</summary>
<table class="routh">
<tr><th>\(s^4\)</th><td>1</td><td>2</td><td>3</td></tr>
<tr><th>\(s^3\)</th><td>1</td><td>2</td><td></td></tr>
<tr><th>\(s^2\)</th><td>\(0\to\varepsilon\)</td><td>3</td><td></td></tr>
<tr><th>\(s^1\)</th><td>\(2-3/\varepsilon\ (&lt;0)\)</td><td></td><td></td></tr>
<tr><th>\(s^0\)</th><td>3</td><td></td><td></td></tr>
</table>
<p>First column: \(+,+,+,-,+\): two sign changes → <b>two RHP poles</b>, unstable.</p>
</details></div>
<h4>Special case 2: an entire row of zeros</h4>
<p>Form the <b>auxiliary polynomial</b> \(P(s)\) from the row above the zero row, replace the zero row by the coefficients of \(dP/ds\), and continue. The roots of \(P(s)\) are symmetric about the origin, often a pair on the \(j\omega\) axis.</p>
<div class="ex">
<p class="q"><b>Example (range of \(K\)).</b> Unity feedback, \(G(s)=\dfrac{K}{s(s+1)(s+2)}\). Find the range of \(K\) for stability and the frequency of oscillation at the limit.</p>
<details><summary>Show solution</summary>
<p>Characteristic equation: \(s^3+3s^2+2s+K=0\).</p>
<table class="routh">
<tr><th>\(s^3\)</th><td>1</td><td>2</td></tr>
<tr><th>\(s^2\)</th><td>3</td><td>\(K\)</td></tr>
<tr><th>\(s^1\)</th><td>\(\dfrac{6-K}{3}\)</td><td></td></tr>
<tr><th>\(s^0\)</th><td>\(K\)</td><td></td></tr>
</table>
<p>Need \(6-K&gt;0\) and \(K&gt;0\): <b>\(0&lt;K&lt;6\)</b>. At \(K=6\) the \(s^1\) row is zero; auxiliary polynomial \(3s^2+6=0\Rightarrow s=\pm j\sqrt2\). The system oscillates at \(\omega=\sqrt2=1.414\) rad/s.</p>
</details></div>
<div class="ex">
<p class="q"><b>Example.</b> Unity feedback, \(G(s)=\dfrac{K(s+1)}{s(s-1)(s+6)}\). For what \(K\) is the closed loop stable?</p>
<details><summary>Show solution</summary>
<p>\(s(s-1)(s+6)+K(s+1)=s^3+5s^2+(K-6)s+K\).</p>
<p>Rows: \(s^3: 1,\ K-6\); \(s^2: 5,\ K\); \(s^1: \dfrac{5(K-6)-K}{5}=\dfrac{4K-30}{5}\); \(s^0: K\).</p>
<p>Need \(4K-30&gt;0\) and \(K&gt;0\): <b>\(K&gt;7.5\)</b>. At \(K=7.5\): \(5s^2+7.5=0\Rightarrow\omega=1.225\) rad/s.</p>
</details></div>
<div class="tip"><b>Exam tip.</b> You may multiply or divide any row by a <b>positive</b> number to simplify the arithmetic; the signs do not change.</div>
<p><a class="lablink" href="#lab-routh">Build any Routh table (with ε and auxiliary rows) →</a></p>`
      },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
