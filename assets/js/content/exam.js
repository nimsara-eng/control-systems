/* Exam-style structured questions with step-by-step marking. */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  CSD.examQs = [
    {
      id: 'eq1', u: [1, 2], marks: 20, title: 'Position servo: gain design and specs',
      q: String.raw`<p>A position servo has open-loop transfer function \(G(s)=\dfrac{2K}{s(s+4)}\) in a unity-feedback loop.</p>
<ol type="a"><li>Find the closed-loop transfer function. <span class="mk">[3]</span></li>
<li>Find \(K\) so that \(\zeta=0.5\). <span class="mk">[4]</span></li>
<li>For this \(K\) find \(\omega_n\), \(T_s\) (2%), \(T_p\) and %OS. <span class="mk">[6]</span></li>
<li>Find the steady-state error for a unit-ramp input. <span class="mk">[3]</span></li>
<li>If \(K\) is doubled, which specs change and which stay the same? Explain. <span class="mk">[4]</span></li></ol>`,
      steps: [
        String.raw`(a) \(T(s)=\dfrac{G}{1+G}=\dfrac{2K}{s^2+4s+2K}\).`,
        String.raw`(b) Compare with \(s^2+2\zeta\omega_ns+\omega_n^2\): \(2\zeta\omega_n=4\), \(\zeta=0.5\Rightarrow\omega_n=4\). \(\omega_n^2=2K=16\Rightarrow K=8\).`,
        String.raw`(c) \(\omega_n=4\) rad/s; \(T_s=4/(\zeta\omega_n)=4/2=2\) s; \(\omega_d=4\sqrt{0.75}=3.464\), \(T_p=\pi/3.464=0.907\) s; %OS = 16.3%.`,
        String.raw`(d) Type 1, \(K_v=\lim sG=2K/4=4\), so \(e_{ss}=1/K_v=0.25\).`,
        String.raw`(e) \(K=16\): \(\omega_n=\sqrt{32}=5.66\), \(\zeta=4/(2\times5.66)=0.354\). %OS rises to 30.5%, \(T_p\) falls to 0.59 s, ramp error falls to 0.125. \(T_s\) stays 2 s because the real part \(\zeta\omega_n=2\) is fixed by the "4" in the denominator.`,
      ],
    },
    {
      id: 'eq2', u: [2, 3], marks: 20, title: 'Routh range of K, then Ziegler–Nichols PID',
      q: String.raw`<p>Unity feedback with \(G(s)=\dfrac{K}{(s+1)(s+2)(s+3)}\).</p>
<ol type="a"><li>Use the Routh–Hurwitz criterion to find the range of \(K\) for stability. <span class="mk">[8]</span></li>
<li>Find the frequency of sustained oscillation at the critical gain. <span class="mk">[4]</span></li>
<li>Using the ultimate-gain Ziegler–Nichols rules, find \(K_p\), \(T_i\), \(T_d\) for a PID controller. <span class="mk">[6]</span></li>
<li>State one reason the ZN design usually needs fine tuning. <span class="mk">[2]</span></li></ol>`,
      steps: [
        String.raw`(a) \((s+1)(s+2)(s+3)+K=s^3+6s^2+11s+(6+K)\).<br>Routh: \(s^3: 1,\ 11\); \(s^2: 6,\ 6+K\); \(s^1: \dfrac{66-(6+K)}{6}=\dfrac{60-K}{6}\); \(s^0: 6+K\).<br>Need \(K&lt;60\) and \(K&gt;-6\): \(-6&lt;K&lt;60\) (for positive gain, \(0&lt;K&lt;60\)).`,
        String.raw`(b) At \(K=60\): auxiliary polynomial \(6s^2+66=0\Rightarrow\omega=\sqrt{11}=3.32\) rad/s.`,
        String.raw`(c) \(K_{cr}=60\), \(P_{cr}=2\pi/3.317=1.894\) s. \(K_p=0.6K_{cr}=36\), \(T_i=0.5P_{cr}=0.947\) s, \(T_d=0.125P_{cr}=0.237\) s.`,
        String.raw`(d) ZN aims for quarter-amplitude decay, giving large overshoot (often 40–60%); the rules are empirical and ignore the specific specs.`,
      ],
    },
    {
      id: 'eq3', u: [4], marks: 25, title: 'Full root-locus sketch and gain selection',
      q: String.raw`<p>\(G(s)H(s)=\dfrac{K}{s(s+2)(s+4)}\).</p>
<ol type="a"><li>Sketch the root locus, showing real-axis segments, asymptotes, breakaway point and \(j\omega\)-axis crossings. <span class="mk">[12]</span></li>
<li>Find \(K\) for dominant poles with \(\zeta=0.5\), and the third pole. <span class="mk">[8]</span></li>
<li>Is the second-order approximation valid? Find \(K_v\). <span class="mk">[5]</span></li></ol>`,
      steps: [
        String.raw`Poles \(0,-2,-4\); \(n=3,m=0\). Real axis: \([-2,0]\) and \((-\infty,-4]\).`,
        String.raw`Asymptotes: \(\sigma_a=(0-2-4)/3=-2\); angles \(\pm60^\circ,180^\circ\).`,
        String.raw`Breakaway: \(K=-(s^3+6s^2+8s)\); \(3s^2+12s+8=0\Rightarrow s=-0.845\) (on locus) or \(-3.155\) (not on locus). \(K=3.08\).`,
        String.raw`\(j\omega\) crossing: \(s^3+6s^2+8s+K\); \(s^1\) row \((48-K)/6\Rightarrow K=48\); \(6s^2+48=0\Rightarrow\omega=2\sqrt2=2.83\) rad/s.`,
        String.raw`(b) On the \(\zeta=0.5\) ray (120°): \(s=-0.667\pm j1.155\) (\(\omega_n=1.333\)). \(K=|s||s+2||s+4|=8.30\). Third pole: sum of poles is −6, so \(-6-2(-0.667)=-4.67\).`,
        String.raw`(c) \(4.67/0.667=7\) times further left → approximation valid. \(K_v=K/8=1.04\ \text{s}^{-1}\).`,
      ],
    },
    {
      id: 'eq4', u: [5], marks: 20, title: 'Bode sketch, margins and gain adjustment',
      q: String.raw`<p>\(G(s)H(s)=\dfrac{20}{s(s+1)(s+5)}\).</p>
<ol type="a"><li>Write \(GH\) in Bode form and sketch the asymptotic magnitude. <span class="mk">[6]</span></li>
<li>Find the gain and phase margins. <span class="mk">[8]</span></li>
<li>Find the gain \(K\) (replacing 20) that gives PM = 45°. <span class="mk">[6]</span></li></ol>`,
      steps: [
        String.raw`(a) \(GH=\dfrac{4}{s(1+s)(1+s/5)}\). Low frequency: −20 dB/dec through \(20\log4=12\) dB at \(\omega=1\). Corners at 1 (→ −40) and 5 (→ −60).`,
        String.raw`(b) Phase \(-90-\tan^{-1}\omega-\tan^{-1}(\omega/5)=-180\Rightarrow\omega_{pc}=\sqrt5=2.236\). \(|GH|=\dfrac{20}{2.236\times2.449\times5.477}=0.667\Rightarrow GM=1.5=3.52\) dB.`,
        String.raw`\(|GH|=1\) at \(\omega_{gc}=1.81\) rad/s; phase \(=-171.1^\circ\Rightarrow PM=8.9^\circ\). Stable but very poorly damped.`,
        String.raw`(c) PM = 45° needs phase −135°: \(\tan^{-1}\omega+\tan^{-1}(\omega/5)=45^\circ\Rightarrow\dfrac{1.2\omega}{1-0.2\omega^2}=1\Rightarrow\omega^2+6\omega-5=0\Rightarrow\omega=0.742\).`,
        String.raw`Set \(|GH|=1\) there: \(K=\omega\sqrt{\omega^2+1}\sqrt{\omega^2+25}=0.742\times1.245\times5.055=4.67\). (Lower gain → slower, larger steady-state error: a lead compensator would avoid that.)`,
      ],
    },
    {
      id: 'eq5', u: [5], marks: 20, title: 'Lead compensator on the Bode plot',
      q: String.raw`<p>\(G(s)=\dfrac{1}{s(s+1)}\). Design a lead compensator so that \(K_v=10\ \text{s}^{-1}\) and PM ≥ 45°.</p>`,
      steps: [
        String.raw`\(K_v=\lim sKG=K=10\). \(G_1=\dfrac{10}{s(s+1)}\).`,
        String.raw`\(\dfrac{10}{\omega\sqrt{\omega^2+1}}=1\Rightarrow\omega^4+\omega^2-100=0\Rightarrow\omega_{gc}=3.08\) rad/s; PM \(=180-90-\tan^{-1}3.08=18.0^\circ\).`,
        String.raw`\(\phi_m=45-18+5=32^\circ\Rightarrow\alpha=\dfrac{1-\sin32^\circ}{1+\sin32^\circ}=0.307\).`,
        String.raw`\(-10\log(1/0.307)=-5.13\) dB; \(|G_1|=-5.13\) dB at \(\omega_m=4.19\) rad/s (new crossover).`,
        String.raw`\(T=1/(\omega_m\sqrt\alpha)=0.431\): zero at 2.32, pole at 7.57. \(K_c=K/\alpha=32.6\).`,
        String.raw`\(G_c(s)=32.6\dfrac{s+2.32}{s+7.57}\). Check: PM = 45.5° ✓, GM = ∞, \(K_v=10\) ✓.`,
      ],
    },
    {
      id: 'eq6', u: [1, 2], marks: 15, title: 'State space to transfer function and stability',
      q: String.raw`<p>\(\dot{\mathbf x}=\begin{bmatrix}0&1\\-5&-2\end{bmatrix}\mathbf x+\begin{bmatrix}0\\1\end{bmatrix}u,\quad y=[2\ \ 1]\,\mathbf x\).</p>
<ol type="a"><li>Find \(G(s)=Y/U\). <span class="mk">[6]</span></li>
<li>Find the poles, \(\zeta\) and \(\omega_n\). <span class="mk">[4]</span></li>
<li>The system is placed in a unity-feedback loop. Find the closed-loop TF and its steady-state step error. <span class="mk">[5]</span></li></ol>`,
      steps: [
        String.raw`(a) \(sI-A=\begin{bmatrix}s&-1\\5&s+2\end{bmatrix}\), \(\det=s^2+2s+5\). \((sI-A)^{-1}B=\dfrac{1}{s^2+2s+5}\begin{bmatrix}1\\s\end{bmatrix}\).`,
        String.raw`\(G=[2\ 1]\dfrac{[1\ s]^T}{s^2+2s+5}=\dfrac{s+2}{s^2+2s+5}\).`,
        String.raw`(b) Poles \(-1\pm j2\). \(\omega_n=\sqrt5=2.236\), \(\zeta=1/\sqrt5=0.447\).`,
        String.raw`(c) \(T=\dfrac{s+2}{s^2+3s+7}\) (stable). Type 0 with \(K_p=G(0)=2/5=0.4\): \(e_{ss}=1/(1+0.4)=0.714\).`,
      ],
    },
  ];

  CSD.mistakes = [
    'Using the open-loop denominator when the question asks for closed-loop poles.',
    'Applying the final value theorem to an unstable system.',
    'Reading the time constant from K/(s+a) as a instead of 1/a.',
    'Measuring the ζ-line angle from the positive real axis.',
    'Forgetting to put G(s) in Bode form (1 + s/ωc) before reading the low-frequency gain.',
    'Counting integrators in the closed loop to find the system type.',
    'Missing the auxiliary polynomial when a Routh row is all zeros.',
    'Keeping a breakaway candidate that is not on the real-axis part of the locus.',
    'Forgetting that the lead network’s DC gain α must be compensated (Kc = K/α).',
    'Quoting second-order formulas for a third-order system without justifying dominance.',
    'Writing phase in radians in one place and degrees in another.',
    'Leaving out units (s, rad/s, dB, degrees) in final answers.',
  ];
})(typeof window !== 'undefined' ? window : globalThis);
