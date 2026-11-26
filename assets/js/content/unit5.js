/* Unit 5 — Frequency-response design (LO-4) */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  CSD.units = CSD.units || [];
  CSD.units.push({
    id: 'unit-5', n: 5, lo: 'LO-4',
    title: 'Frequency response and Bode design',
    short: 'Bode',
    blurb: 'Bode plots by hand, gain and phase margins, lead and lag design on the Bode plot.',
    lessons: [
      {
        id: 'u5-def', title: 'What frequency response means',
        html: String.raw`
<div class="key">
<p>For a <b>stable</b> \(G(s)\) with input \(u(t)=A\sin\omega t\), the steady-state output is</p>
\[ y_{ss}(t)=A\,|G(j\omega)|\,\sin\big(\omega t+\angle G(j\omega)\big) \]
<p>So the frequency response is just \(G(s)\) evaluated at \(s=j\omega\): a gain \(|G(j\omega)|\) and a phase shift \(\angle G(j\omega)\) for every frequency.</p>
</div>
<div class="ex">
<p class="q"><b>Example.</b> \(G(s)=\dfrac{1}{s+1}\), input \(2\sin t\). Find the steady-state output.</p>
<details><summary>Show solution</summary>
<p>\(G(j1)=\dfrac{1}{1+j}\): \(|G|=1/\sqrt2=0.707\), \(\angle G=-45^\circ\).</p>
<p>\(y_{ss}=1.414\sin(t-45^\circ)\).</p>
</details></div>
<p>Three ways to draw it:</p>
<ul>
<li><b>Bode plot</b>: magnitude in dB (\(20\log_{10}|G|\)) and phase in degrees, both against \(\log\omega\). Products become sums, so you can add factors one by one.</li>
<li><b>Polar / Nyquist plot</b>: \(G(j\omega)\) as a curve in the complex plane.</li>
<li><b>Nichols chart</b>: dB against phase.</li>
</ul>
<p>Useful dB values: ×2 → 6 dB, ×√2 → 3 dB, ×10 → 20 dB, ×100 → 40 dB, ×0.1 → −20 dB.</p>`
      },
      {
        id: 'u5-factors', title: 'Bode plots of the basic factors',
        html: String.raw`
<table>
<tr><th>Factor</th><th>Magnitude asymptote</th><th>Phase</th></tr>
<tr><td>Gain \(K\)</td><td>Flat at \(20\log K\)</td><td>0° (−180° if \(K&lt;0\))</td></tr>
<tr><td>Integrator \(1/s\)</td><td>−20 dB/dec, 0 dB at \(\omega=1\)</td><td>−90°</td></tr>
<tr><td>Differentiator \(s\)</td><td>+20 dB/dec, 0 dB at \(\omega=1\)</td><td>+90°</td></tr>
<tr><td>\(1/s^N\)</td><td>\(-20N\) dB/dec</td><td>\(-90N^\circ\)</td></tr>
<tr><td>Pole \(\dfrac{1}{1+s/\omega_c}\)</td><td>0 dB, then −20 dB/dec after the corner \(\omega_c\). Exact value at corner: −3 dB</td><td>0° → −90°; −45° at \(\omega_c\); straight line from \(0.1\omega_c\) to \(10\omega_c\)</td></tr>
<tr><td>Zero \(1+s/\omega_c\)</td><td>0 dB, then +20 dB/dec; +3 dB at corner</td><td>0° → +90°; +45° at \(\omega_c\)</td></tr>
<tr><td>Quadratic pole \(\dfrac{1}{1+2\zeta s/\omega_n+s^2/\omega_n^2}\)</td><td>0 dB, then −40 dB/dec after \(\omega_n\). Resonant peak if \(\zeta&lt;0.707\)</td><td>0° → −180°; −90° at \(\omega_n\); steeper for small \(\zeta\)</td></tr>
<tr><td>Time delay \(e^{-sT}\)</td><td>0 dB (no change)</td><td>\(-\omega T\) rad \(=-57.3\,\omega T\) degrees</td></tr>
</table>
<div class="key">
<p><b>Resonance</b> (quadratic, \(\zeta&lt;0.707\)):</p>
\[ M_r=\frac{1}{2\zeta\sqrt{1-\zeta^2}},\qquad \omega_r=\omega_n\sqrt{1-2\zeta^2} \]
</div>
<div class="warn"><b>Common mistake.</b> Using the pole value instead of the corner frequency in time-constant form. For \(\dfrac{1}{s+5}=\dfrac{0.2}{1+s/5}\) the corner is at 5 rad/s <b>and</b> a gain of 0.2 (−14 dB) must be pulled out.</div>`
      },
      {
        id: 'u5-sketch', title: 'Sketching a Bode plot step by step',
        html: String.raw`
<ol>
<li>Rewrite \(G(s)\) in <b>Bode (time-constant) form</b>: \(G(s)=\dfrac{K_B\prod(1+s/z_i)}{s^N\prod(1+s/p_j)\cdots}\).</li>
<li>List the corner frequencies in increasing order, with the slope change at each (+20 for a zero, −20 for a pole, ±40 for a quadratic).</li>
<li>Low-frequency line: slope \(-20N\) dB/dec, passing through \(20\log K_B\) at \(\omega=1\) (extend it even if a corner comes first).</li>
<li>Walk to the right, changing slope at each corner.</li>
<li>Phase: add the phase of each factor (use the tables, or compute \(\tan^{-1}\) at a few frequencies).</li>
<li>Correct near corners: −3 dB at simple poles; resonant peak at lightly damped quadratics.</li>
</ol>
<div class="ex">
<p class="q"><b>Example (Ogata).</b> Sketch the Bode magnitude of \(G(s)=\dfrac{10(s+3)}{s(s+2)(s^2+s+2)}\).</p>
<details><summary>Show solution</summary>
<p>Bode form: \(G=\dfrac{7.5\,(1+s/3)}{s\,(1+s/2)\,(1+s/2+s^2/2)}\). \(K_B=7.5\) (17.5 dB); \(N=1\).</p>
<table>
<tr><th>Range</th><th>Slope</th><th>Reason</th></tr>
<tr><td>\(\omega&lt;1.414\)</td><td>−20 dB/dec</td><td>Integrator; passes 17.5 dB at \(\omega=1\)</td></tr>
<tr><td>\(1.414&lt;\omega&lt;2\)</td><td>−60</td><td>Quadratic, \(\omega_n=\sqrt2\), \(\zeta=0.354\)</td></tr>
<tr><td>\(2&lt;\omega&lt;3\)</td><td>−80</td><td>Pole at 2</td></tr>
<tr><td>\(\omega&gt;3\)</td><td>−60</td><td>Zero at 3</td></tr>
</table>
<p>The quadratic has \(\zeta=0.354\), so there is a resonant bump of about 3.6 dB above the asymptote near \(\omega\approx1.2\) rad/s. Exact magnitude: 20.0 dB at \(\omega=1\) (asymptote 17.5 dB), −39.7 dB at \(\omega=10\) (asymptote −40 dB).</p>
<p>Phase starts at −90° and falls to \(-90-180-90+90=-270^\circ\). With unity feedback this gain is too high: GM = −17.6 dB, PM = −71°, closed loop unstable.</p>
</details></div>
<p><a class="lablink" href="#lab-bode">Overlay exact and asymptotic curves in the Bode lab →</a></p>`
      },
      {
        id: 'u5-margins', title: 'Gain margin, phase margin and Nyquist',
        html: String.raw`
<div class="key">
<p><b>Gain crossover</b> \(\omega_{gc}\): where \(|GH(j\omega)|=1\) (0 dB). <b>Phase crossover</b> \(\omega_{pc}\): where \(\angle GH(j\omega)=-180^\circ\).</p>
\[ GM=\frac{1}{|GH(j\omega_{pc})|}\ \ \Big(GM_{dB}=-20\log|GH(j\omega_{pc})|\Big),\qquad PM=180^\circ+\angle GH(j\omega_{gc}) \]
<p>For a minimum-phase open loop (no RHP poles or zeros) the closed loop is stable when <b>GM &gt; 0 dB and PM &gt; 0°</b>. Typical targets: GM ≥ 6–10 dB, PM ≥ 30–60°.</p>
</div>
<ul>
<li>GM = how much the gain can be multiplied before instability.</li>
<li>PM = how much extra phase lag (e.g. from a time delay, \(\Delta\phi=\omega_{gc}T\)) can be tolerated.</li>
</ul>
<div class="ex">
<p class="q"><b>Example.</b> \(GH=\dfrac{2}{s(s+1)(s+2)}\). Find GM and PM.</p>
<details><summary>Show solution</summary>
<p>Phase: \(-90^\circ-\tan^{-1}\omega-\tan^{-1}(\omega/2)=-180^\circ\Rightarrow\omega_{pc}=\sqrt2\).</p>
<p>\(|GH(j\sqrt2)|=\dfrac{2}{\sqrt2\cdot\sqrt3\cdot\sqrt6}=\dfrac13\Rightarrow GM=3=9.54\) dB (matches Routh: \(K\) can rise from 2 to 6).</p>
<p>Gain crossover: \(\omega\sqrt{\omega^2+1}\sqrt{\omega^2+4}=2\Rightarrow\omega_{gc}=0.749\). Phase there \(=-147.4^\circ\Rightarrow PM=32.6^\circ\).</p>
</details></div>
<h4>Nyquist criterion in one line</h4>
<p>\(Z=N+P\): closed-loop RHP poles \(Z\) = clockwise encirclements of \(-1\) by the Nyquist plot of \(GH\) \(N\) + open-loop RHP poles \(P\). Stable requires \(Z=0\). Gain and phase margins measure how far the plot stays from \(-1\).</p>
<div class="warn"><b>Common mistake.</b> Quoting GM/PM for a system whose open loop is unstable, or that crosses 0 dB more than once. Then the simple "both positive" rule can be wrong; use Nyquist or Routh.</div>`
      },
      {
        id: 'u5-perf', title: 'Reading closed-loop performance off the open-loop Bode plot',
        html: String.raw`
<table>
<tr><th>Open-loop Bode feature</th><th>Closed-loop meaning</th></tr>
<tr><td>Low-frequency level (type 0)</td><td>\(20\log K_p\) → step error \(1/(1+K_p)\)</td></tr>
<tr><td>Low-frequency −20 dB/dec line (type 1)</td><td>Crosses 0 dB (if extended) at \(\omega=K_v\)</td></tr>
<tr><td>Phase margin</td><td>Damping: \(\zeta\approx PM/100\) for PM &lt; about 60°</td></tr>
<tr><td>Gain crossover \(\omega_{gc}\)</td><td>Speed: bandwidth \(\omega_{BW}\approx\omega_{gc}\) to \(2\omega_{gc}\); \(T_s\approx\dfrac{8}{\omega_{gc}\tan PM}\)</td></tr>
<tr><td>High-frequency slope</td><td>Noise attenuation</td></tr>
</table>
<div class="key">
<p>Exact relations for the standard second-order loop \(\dfrac{\omega_n^2}{s(s+2\zeta\omega_n)}\):</p>
\[ PM=\tan^{-1}\frac{2\zeta}{\sqrt{\sqrt{1+4\zeta^4}-2\zeta^2}}\qquad \omega_{BW}=\omega_n\sqrt{1-2\zeta^2+\sqrt{4\zeta^4-4\zeta^2+2}} \]
</div>
<table class="num">
<tr><th>\(\zeta\)</th><td>0.1</td><td>0.2</td><td>0.3</td><td>0.4</td><td>0.5</td><td>0.6</td><td>0.7</td></tr>
<tr><th>PM (°)</th><td>11.4</td><td>22.6</td><td>33.3</td><td>43.1</td><td>51.8</td><td>59.2</td><td>65.2</td></tr>
</table>
<div class="tip"><b>Exam tip.</b> Specs often come as "%OS ≤ 20%". Convert: %OS → \(\zeta\) (0.456) → PM (about 48°). Then design on the Bode plot.</div>`
      },
      {
        id: 'u5-lead', title: 'Lead compensator design on the Bode plot',
        html: String.raw`
<div class="key">
\[ G_c(s)=K_c\,\alpha\,\frac{Ts+1}{\alpha Ts+1}=K_c\frac{s+1/T}{s+1/(\alpha T)},\quad 0&lt;\alpha&lt;1 \]
\[ \phi_{max}=\sin^{-1}\frac{1-\alpha}{1+\alpha},\quad \alpha=\frac{1-\sin\phi_m}{1+\sin\phi_m},\quad \omega_m=\frac{1}{T\sqrt\alpha} \]
<p>At \(\omega_m\) the network (with its DC gain removed) adds \(\phi_m\) and \(+10\log(1/\alpha)\) dB.</p>
</div>
<h4>Procedure (Ogata)</h4>
<ol>
<li>Choose \(K\) to meet the steady-state spec (\(K_v\), \(K_p\)) and form \(G_1=KG\).</li>
<li>Draw the Bode plot of \(G_1\); read its PM.</li>
<li>\(\phi_m=PM_{req}-PM_{now}+(5^\circ\text{ to }12^\circ)\) — the extra covers the crossover moving right.</li>
<li>\(\alpha=\dfrac{1-\sin\phi_m}{1+\sin\phi_m}\).</li>
<li>New crossover \(\omega_m\): where \(|G_1(j\omega)|=-10\log(1/\alpha)\) dB.</li>
<li>\(T=\dfrac{1}{\omega_m\sqrt\alpha}\): zero at \(1/T\), pole at \(1/(\alpha T)\).</li>
<li>\(K_c=K/\alpha\). Check PM and GM; if short, increase the safety angle and repeat.</li>
</ol>
<div class="ex">
<p class="q"><b>Example (Ogata).</b> \(G(s)=\dfrac{4}{s(s+2)}\). Design a lead compensator for \(K_v=20\ \text{s}^{-1}\), PM ≥ 50°, GM ≥ 10 dB.</p>
<details><summary>Show solution</summary>
<p>\(K_v=\lim sKG=2K=20\Rightarrow K=10\); \(G_1=\dfrac{40}{s(s+2)}\).</p>
<p>\(\omega_{gc}=6.17\) rad/s, PM = 18.0°. Need \(\phi_m=50-18+5=37^\circ\Rightarrow\alpha=0.248\).</p>
<p>\(-10\log(1/0.248)=-6.05\) dB; \(|G_1|=-6.05\) dB at \(\omega_m=8.85\) rad/s.</p>
<p>\(T=1/(8.85\sqrt{0.248})=0.227\): zero 4.41, pole 17.8. \(K_c=10/0.248=40.3\).</p>
\[ G_c(s)=40.3\,\frac{s+4.41}{s+17.8} \]
<p>Result: PM = 49.8° (use 6° extra to get 50.6°), GM = ∞. Closed-loop overshoot falls from 60% to 22%, settling time from 3.7 s to 0.6 s.</p>
</details></div>
<div class="tip"><b>Exam tip.</b> If \(\phi_m\) comes out above about 60°, say so and suggest two lead stages or a lag–lead. Also note that lead increases bandwidth, so noise sensitivity rises.</div>
<p><a class="lablink" href="#lab-lead">Run this exact design in the compensator lab →</a></p>`
      },
      {
        id: 'u5-lag', title: 'Lag compensator design on the Bode plot',
        html: String.raw`
<div class="key">
\[ G_c(s)=K_c\,\beta\,\frac{Ts+1}{\beta Ts+1}=K_c\frac{s+1/T}{s+1/(\beta T)},\quad \beta&gt;1 \]
<p>Lag works by <b>attenuation</b>: it lowers the high-frequency gain by \(20\log\beta\) dB so the crossover moves left to where the phase is healthier, while keeping the low-frequency gain (the error constant).</p>
</div>
<h4>Procedure (Ogata)</h4>
<ol>
<li>Choose \(K\) for the steady-state spec; \(G_1=KG\).</li>
<li>Find the frequency where \(\angle G_1=-180^\circ+PM_{req}+(5^\circ\text{ to }12^\circ)\): that is the new crossover \(\omega_{gc}'\).</li>
<li>Put the zero about one decade below: \(1/T\approx\omega_{gc}'/10\) (an octave to a decade).</li>
<li>\(\beta\): the attenuation needed, \(20\log\beta=|G_1(j\omega_{gc}')|_{dB}\).</li>
<li>Pole at \(1/(\beta T)\); \(K_c=K/\beta\). Check PM and GM.</li>
</ol>
<div class="ex">
<p class="q"><b>Example (Ogata).</b> \(G(s)=\dfrac{1}{s(s+1)(0.5s+1)}\). Design a lag compensator for \(K_v=5\), PM ≥ 40°, GM ≥ 10 dB.</p>
<details><summary>Show solution</summary>
<p>\(K=5\). \(G_1=\dfrac{5}{s(s+1)(0.5s+1)}\) has PM = −13°: unstable.</p>
<p>Target phase \(-180+40+12=-128^\circ\) at \(\omega_{gc}'=0.465\) rad/s, where \(|G_1|=19.6\) dB.</p>
<p>\(\beta=10^{19.6/20}=9.5\). Zero at \(0.465/10=0.0465\), pole at \(0.0465/9.5=0.0049\). \(K_c=5/9.5=0.526\).</p>
\[ G_c(s)=0.526\,\frac{s+0.0465}{s+0.0049} \]
<p>Result: PM = 46.8°, GM = 14.6 dB, \(K_v=5\). (Ogata rounds to \(\omega_{gc}'=0.5\), zero 0.1, \(\beta=10\).)</p>
</details></div>
<table>
<tr><th></th><th>Lead (Bode)</th><th>Lag (Bode)</th></tr>
<tr><td>Uses</td><td>Phase lead near crossover</td><td>Attenuation at high frequency</td></tr>
<tr><td>Crossover frequency</td><td>Moves right (faster)</td><td>Moves left (slower)</td></tr>
<tr><td>Bandwidth</td><td>Larger</td><td>Smaller</td></tr>
<tr><td>Good when</td><td>Fast response needed, phase falls slowly</td><td>Accuracy needed, slow response acceptable</td></tr>
</table>`
      },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
