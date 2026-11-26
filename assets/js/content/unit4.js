/* Unit 4 — Root-locus design (LO-3) */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  CSD.units = CSD.units || [];
  CSD.units.push({
    id: 'unit-4', n: 4, lo: 'LO-3',
    title: 'Root-locus analysis and design',
    short: 'Root locus',
    blurb: 'Angle and magnitude conditions, sketching rules, gain selection, lead and lag design.',
    lessons: [
      {
        id: 'u4-idea', title: 'What the root locus is',
        html: String.raw`
<p>The root locus is the path of the <b>closed-loop poles</b> as a gain \(K\) goes from 0 to \(\infty\). Closed-loop poles satisfy</p>
\[ 1+KG(s)H(s)=0\quad\Longleftrightarrow\quad KG(s)H(s)=-1 \]
<div class="key">
<p><b>Angle condition</b> (decides <i>where</i> the locus is):</p>
\[ \angle G(s)H(s)=\sum\angle(s-z_i)-\sum\angle(s-p_j)=\pm180^\circ(2k+1) \]
<p><b>Magnitude condition</b> (decides <i>which K</i> puts a pole there):</p>
\[ K=\frac{1}{|G(s)H(s)|}=\frac{\prod |s-p_j|}{\prod |s-z_i|}\quad(\text{with }G H\text{ written with monic factors}) \]
</div>
<div class="ex">
<p class="q"><b>Example.</b> Is \(s=-1+j\) on the root locus of \(\dfrac{K}{s(s+2)}\)? If so, find \(K\).</p>
<details><summary>Show solution</summary>
<p>Angle from pole at 0: \(135^\circ\); from pole at \(-2\): \(45^\circ\). \(\angle GH=-(135^\circ+45^\circ)=-180^\circ\) ✓ — on the locus.</p>
<p>\(K=|s|\,|s+2|=\sqrt2\cdot\sqrt2=2\).</p>
</details></div>`
      },
      {
        id: 'u4-rules', title: 'The sketching rules',
        html: String.raw`
<p>For \(KG(s)H(s)\) with \(n\) open-loop poles and \(m\) zeros:</p>
<ol class="rules">
<li><b>Branches.</b> There are \(n\) branches, one per open-loop pole.</li>
<li><b>Symmetry.</b> The locus is symmetric about the real axis.</li>
<li><b>Start and end.</b> Branches start at the open-loop poles (\(K=0\)) and end at the open-loop zeros (\(K\to\infty\)); \(n-m\) branches go to infinity.</li>
<li><b>Real axis.</b> A point on the real axis is on the locus if the number of real poles + zeros <b>to its right</b> is <b>odd</b>.</li>
<li><b>Asymptotes.</b> The \(n-m\) branches that go to infinity follow straight lines from
\[ \sigma_a=\frac{\sum\text{poles}-\sum\text{zeros}}{n-m},\qquad \theta_a=\frac{(2k+1)180^\circ}{n-m},\ k=0,1,\dots \]
(\(n-m=1\): 180°; 2: ±90°; 3: ±60°, 180°; 4: ±45°, ±135°.)</li>
<li><b>Breakaway / break-in points.</b> Write \(K=-\dfrac{1}{G(s)H(s)}\) and solve \(\dfrac{dK}{ds}=0\). Keep only roots that lie on the locus (real \(K&gt;0\)). Equivalent: \(\sum\dfrac{1}{\sigma-p_j}=\sum\dfrac1{\sigma-z_i}\).</li>
<li><b>\(j\omega\)-axis crossing.</b> Use the Routh array: the \(K\) that makes a row zero; the auxiliary polynomial gives \(\omega\). (Or substitute \(s=j\omega\) and set real and imaginary parts to zero.)</li>
<li><b>Angle of departure</b> from a complex pole \(p\) (arrival at a complex zero \(z\)):
\[ \theta_{dep}=180^\circ-\sum\angle(p-\text{other poles})+\sum\angle(p-\text{zeros}) \]
\[ \theta_{arr}=180^\circ-\sum\angle(z-\text{other zeros})+\sum\angle(z-\text{poles}) \]</li>
</ol>
<div class="tip"><b>Exam tip.</b> Answer root-locus questions as a numbered list that follows these rules, one line each. Then draw. Marks are given per rule even if the sketch is rough.</div>
<p><a class="lablink" href="#lab-rlocus">The root-locus lab prints all eight rules for any G(s) →</a></p>`
      },
      {
        id: 'u4-example', title: 'Worked sketches',
        html: String.raw`
<div class="ex">
<p class="q"><b>Example 1.</b> Sketch the root locus of \(\dfrac{K}{s(s+1)(s+2)}\).</p>
<details><summary>Show solution</summary>
<ol>
<li>Poles \(0,-1,-2\); no zeros; \(n=3\), \(m=0\): 3 branches, all go to infinity.</li>
<li>Real axis: \([-1,0]\) and \((-\infty,-2]\).</li>
<li>Asymptotes: \(\sigma_a=\dfrac{0-1-2}{3}=-1\); angles \(60^\circ,180^\circ,300^\circ\).</li>
<li>Breakaway: \(K=-(s^3+3s^2+2s)\), \(\dfrac{dK}{ds}=-(3s^2+6s+2)=0\Rightarrow s=-0.423\) or \(-1.577\). Only \(-0.423\) is on the locus (\(K=0.385\)).</li>
<li>\(j\omega\) crossing: \(s^3+3s^2+2s+K\); Routh gives \(K=6\), \(\omega=\sqrt2=1.414\).</li>
<li>No complex poles, so no departure angles.</li>
</ol>
<p>Stable for \(0&lt;K&lt;6\). For \(\zeta=0.5\) the locus meets the \(60^\circ\) line at \(s=-0.333\pm j0.577\), \(K=1.04\); the third pole is at \(-2.33\) (7× further left), so the second-order approximation holds.</p>
</details></div>
<div class="ex">
<p class="q"><b>Example 2.</b> Sketch \(\dfrac{K(s+2)}{s^2+2s+2}\).</p>
<details><summary>Show solution</summary>
<ol>
<li>Poles \(-1\pm j\); zero \(-2\); \(n-m=1\): one asymptote along the negative real axis.</li>
<li>Real axis: \((-\infty,-2]\).</li>
<li>Departure from \(-1+j\): angle from the other pole \(=90^\circ\), from the zero \(=45^\circ\): \(\theta_{dep}=180^\circ-90^\circ+45^\circ=135^\circ\).</li>
<li>Break-in: \(\dfrac{d}{ds}\Big[-\dfrac{s^2+2s+2}{s+2}\Big]=0\Rightarrow s^2+4s+2=0\Rightarrow s=-3.414\) (\(K=4.83\)).</li>
</ol>
<p>The branches leave the complex poles at 135°, arc round the zero, meet the real axis at \(-3.41\); one goes to the zero, the other to \(-\infty\). Always stable.</p>
</details></div>
<div class="ex">
<p class="q"><b>Example 3 (classic).</b> Sketch \(\dfrac{K}{s(s+4)(s^2+4s+20)}\).</p>
<details><summary>Show solution</summary>
<ol>
<li>Poles \(0,-4,-2\pm j4\); four asymptotes from \(\sigma_a=-2\) at \(\pm45^\circ,\pm135^\circ\).</li>
<li>Real axis: \([-4,0]\).</li>
<li>\(dK/ds=0\): \(4s^3+24s^2+72s+80=0\Rightarrow s=-2\) (\(K=64\)) and \(s=-2\pm j2.45\) (\(K=100\)). All three are on the locus.</li>
<li>Departure from \(-2+j4\): \(180^\circ-(116.6^\circ+63.4^\circ+90^\circ)=-90^\circ\).</li>
<li>Routh on \(s^4+8s^3+36s^2+80s+K\): \(s^2\) row \(26,K\); \(s^1\) row zero at \(K=260\); \(26s^2+260=0\Rightarrow\omega=\sqrt{10}=3.16\).</li>
</ol>
</details></div>
<p><a class="lablink" href="#lab-rlocus">Plot these in the root-locus lab →</a></p>`
      },
      {
        id: 'u4-gain', title: 'Choosing the gain from the locus',
        html: String.raw`
<ol>
<li>Turn the specification into a pole location or a line: %OS → \(\zeta\) → line at \(\theta=\cos^{-1}\zeta\); \(T_s\) → vertical line \(\sigma=4/T_s\).</li>
<li>Find where the locus crosses that line (trial point + angle condition, or read from the plot).</li>
<li>Get \(K\) from the magnitude condition at that point.</li>
<li>Find the remaining closed-loop poles (divide the characteristic polynomial) and check the second-order approximation.</li>
<li>Compute the steady-state error with this \(K\) (e.g. \(K_v\)).</li>
</ol>
<div class="warn"><b>Common mistake.</b> Using the angle of the \(\zeta\) line measured from the positive real axis. The line makes angle \(\theta=\cos^{-1}\zeta\) with the <b>negative</b> real axis: for \(\zeta=0.5\) it is the 120° ray.</div>
<p>If no gain on the existing locus meets all the specs, you must <b>reshape</b> the locus with a compensator: that is the next two lessons.</p>`
      },
      {
        id: 'u4-lead', title: 'Lead compensation with the root locus',
        html: String.raw`
<div class="key">
\[ G_c(s)=K_c\frac{s+1/T}{s+1/(\alpha T)},\quad 0&lt;\alpha&lt;1 \]
<p>The zero is closer to the origin than the pole, so the network adds <b>positive angle</b>. It pulls the locus to the left: faster, better-damped response.</p>
</div>
<h4>Procedure</h4>
<ol>
<li>From the specs, find the desired dominant pole \(s_d=-\zeta\omega_n+j\omega_n\sqrt{1-\zeta^2}\).</li>
<li>Check the uncompensated locus does not pass through \(s_d\): compute \(\angle G(s_d)\).</li>
<li>Angle deficiency: \(\phi=-180^\circ-\angle G(s_d)\) (taken as a positive angle). The compensator must supply \(\phi=\theta_z-\theta_p\).</li>
<li>Place the zero (directly below \(s_d\), or by Ogata's <b>bisector method</b>), then place the pole so that \(\theta_z-\theta_p=\phi\).</li>
<li>Find \(K_c\) from the magnitude condition \(|G_c(s_d)G(s_d)|=1\).</li>
<li>Check the other closed-loop poles, the static error constant and the simulated step response.</li>
</ol>
<p><b>Bisector method:</b> through \(s_d\) draw a horizontal line \(PA\) and the line \(PO\) to the origin; bisect angle \(APO\); draw two lines at \(\pm\phi/2\) from the bisector. Where they cut the real axis are the zero (nearer the origin) and the pole.</p>
<div class="ex">
<p class="q"><b>Example (Ogata).</b> \(G(s)=\dfrac{10}{s(s+1)}\). Design a lead compensator so the dominant poles have \(\zeta=0.5\), \(\omega_n=3\) rad/s.</p>
<details><summary>Show solution</summary>
<p>Uncompensated poles \(-0.5\pm j3.12\) (\(\zeta=0.16\)). Desired \(s_d=-1.5+j2.598\).</p>
<p>\(\angle G(s_d)=-120^\circ-100.9^\circ=-220.9^\circ\Rightarrow\phi=40.9^\circ\).</p>
<p>Bisector method: zero at \(-1.94\), pole at \(-4.65\). Magnitude condition: \(K_c=1.23\).</p>
\[ G_c(s)=1.23\,\frac{s+1.94}{s+4.65} \]
<p>Third closed-loop pole at \(-2.65\); \(K_v=10\cdot1.23\cdot1.94/4.65=5.1\). Because the third pole is close to the zero, the simulated overshoot is about 26%, not 16%: always verify.</p>
<p>Alternative (zero below \(s_d\), at \(-1.5\)): pole at \(-3.75\), \(K_c=1.05\), \(K_v=4.2\), third pole \(-1.75\).</p>
</details></div>
<p><a class="lablink" href="#lab-lead">Run this design step by step in the compensator lab →</a></p>`
      },
      {
        id: 'u4-lag', title: 'Lag compensation with the root locus',
        html: String.raw`
<div class="key">
\[ G_c(s)=\hat K_c\frac{s+1/T}{s+1/(\beta T)},\quad \beta&gt;1 \]
<p>Pole and zero very close to the origin (pole nearer). It adds almost no angle near the dominant poles (keep it under about 5°), so the transient is nearly unchanged, but it multiplies the low-frequency gain — and so \(K_p\) or \(K_v\) — by about \(\beta\).</p>
</div>
<h4>Procedure</h4>
<ol>
<li>From the uncompensated design, find the current \(K_v\) (or \(K_p\)).</li>
<li>\(\beta\approx K_{v,\text{required}}/K_{v,\text{current}}\) (add 10–20% margin).</li>
<li>Put the zero well to the right of the dominant poles (e.g. at 1/10 of their real part or less), pole at zero/\(\beta\).</li>
<li>Re-find the dominant poles on the same \(\zeta\) line and adjust \(\hat K_c\) with the magnitude condition (close to 1).</li>
</ol>
<div class="ex">
<p class="q"><b>Example (Ogata).</b> \(G(s)=\dfrac{1.06}{s(s+1)(s+2)}\) has dominant poles \(-0.331\pm j0.586\) and \(K_v=0.53\). Raise \(K_v\) to about 5 without changing the dominant poles much.</p>
<details><summary>Show solution</summary>
<p>\(\beta\approx10\). Choose \(G_c=\hat K_c\dfrac{s+0.05}{s+0.005}\).</p>
<p>On the same \(\zeta=0.49\) line the new dominant poles are \(-0.312\pm j0.553\) at \(\hat K_c=0.970\). New \(K_v=1.06\times0.970\times10/2=5.14\). Ramp error drops from 1.89 to 0.19.</p>
<p>Side effect: a closed-loop pole at \(-0.055\) near the zero gives a slow tail, and overshoot rises a little. Settling is slower.</p>
</details></div>
<table>
<tr><th></th><th>Lead</th><th>Lag</th></tr>
<tr><td>Main purpose</td><td>Better transient (speed, damping)</td><td>Better steady-state accuracy</td></tr>
<tr><td>Pole/zero</td><td>Zero nearer origin than pole</td><td>Pole nearer origin than zero, both near 0</td></tr>
<tr><td>Effect on locus</td><td>Pulls it left</td><td>Almost unchanged near dominant poles</td></tr>
<tr><td>Similar to</td><td>PD</td><td>PI</td></tr>
<tr><td>Bandwidth / noise</td><td>Increases / more noise</td><td>Decreases / slower</td></tr>
</table>
<p>Need both? Use a <b>lag–lead</b> compensator: design the lead part for the transient, then the lag part for the error constant.</p>`
      },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
